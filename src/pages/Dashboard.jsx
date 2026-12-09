import { useEffect, useRef, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';
import ChartPanel from '../components/ChartPanel';
import DataTable from '../components/DataTable';
import FilterBar from '../components/FilterBar';
import KpiCards from '../components/KpiCards';
import UploadForm from '../components/UploadForm';
import { exportElementToPdf, filenameFromResponse, saveBlob } from '../lib/export';
import { describeFilters, emptyFilters, toApiFilters } from '../lib/filters';

const AGGREGATIONS = ['avg', 'sum', 'min', 'max'];
const AGG_LABEL = { avg: 'Average', sum: 'Total', min: 'Lowest', max: 'Highest' };

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [datasets, setDatasets] = useState([]);
  const [datasetId, setDatasetId] = useState('');
  const [meta, setMeta] = useState(null);

  const [filters, setFilters] = useState(emptyFilters);
  const [xColumn, setXColumn] = useState('');
  const [yColumn, setYColumn] = useState('');
  const [aggregation, setAggregation] = useState('count');
  const [chartType, setChartType] = useState('bar');

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(null); // 'csv' | 'pdf' | null

  const reportRef = useRef(null);
  const requestId = useRef(0);

  // 1) load the dataset list
  async function loadDatasets(selectId) {
    try {
      const list = await api.get('/datasets');
      setDatasets(list);
      setDatasetId((current) => selectId ?? (list.some((d) => d.id === current) ? current : (list[0]?.id ?? '')));
      if (list.length === 0) setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDatasets();
  }, []);

  // 2) when the dataset changes, load its columns and pick sensible defaults
  useEffect(() => {
    if (!datasetId) return;
    let cancelled = false;
    setMeta(null);
    setResult(null);
    setLoading(true);
    api
      .get(`/datasets/${datasetId}`)
      .then((m) => {
        if (cancelled) return;
        const x =
          m.columns.find((c) => c.type === 'category') ??
          m.columns.find((c) => c.type === 'date') ??
          m.columns.find((c) => c.type === 'number') ??
          m.columns[0];
        setFilters(emptyFilters);
        setXColumn(x?.name ?? '');
        setYColumn('');
        setAggregation('count');
        setChartType(x?.type === 'date' ? 'line' : 'bar');
        setMeta(m);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [datasetId]);

  // 3) recompute charts whenever the selection or filters change (no page reload)
  useEffect(() => {
    if (!meta || meta.id !== datasetId || !meta.columns.some((c) => c.name === xColumn)) return;
    const id = ++requestId.current;
    const timer = setTimeout(() => {
      setLoading(true);
      setError('');
      api
        .post(`/datasets/${meta.id}/analytics`, {
          xColumn,
          yColumn: yColumn || undefined,
          aggregation,
          filters: toApiFilters(filters),
        })
        .then((res) => {
          if (id === requestId.current) setResult(res);
        })
        .catch((err) => {
          if (id === requestId.current) setError(err.message);
        })
        .finally(() => {
          if (id === requestId.current) setLoading(false);
        });
    }, 200);
    return () => clearTimeout(timer);
  }, [meta, datasetId, xColumn, yColumn, aggregation, filters]);

  function onXChange(value) {
    setXColumn(value);
    const col = meta?.columns.find((c) => c.name === value);
    if (col?.type === 'date') setChartType('line');
    else if (chartType === 'line') setChartType('bar');
  }

  function onYChange(value) {
    setYColumn(value);
    if (!value) setAggregation('count');
    else if (aggregation === 'count') setAggregation('avg');
  }

  async function deleteDataset() {
    if (!meta || !window.confirm(`Delete "${meta.name}" and all of its rows?`)) return;
    try {
      await api.del(`/datasets/${meta.id}`);
      setDatasetId('');
      setMeta(null);
      setResult(null);
      await loadDatasets();
    } catch (err) {
      setError(err.message);
    }
  }

  async function exportCsv() {
    if (!meta) return;
    setExporting('csv');
    setError('');
    try {
      const res = await api.download(`/datasets/${meta.id}/export`, { filters: toApiFilters(filters) });
      saveBlob(await res.blob(), filenameFromResponse(res) ?? `${meta.name}.csv`);
    } catch (err) {
      setError(err.message);
    } finally {
      setExporting(null);
    }
  }

  async function exportPdf() {
    if (!meta || !reportRef.current) return;
    setExporting('pdf');
    setError('');
    try {
      await exportElementToPdf(reportRef.current, {
        title: 'Analytics Report',
        subtitle: `${meta.name} | ${describeFilters(filters)}`,
        filename: `${meta.name.replace(/[^a-z0-9_-]+/gi, '_')}.pdf`,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setExporting(null);
    }
  }

  const apiFilters = toApiFilters(filters);
  const numberColumns = meta?.columns.filter((c) => c.type === 'number') ?? [];

  if (!loading && datasets.length === 0) {
    return (
      <div className="page">
        <h1>Dashboard</h1>
        {error && <div className="alert alert-error">{error}</div>}
        <p className="muted">There is no data yet.{isAdmin ? ' Upload a CSV or JSON file to get started.' : ' Ask an admin to upload a dataset.'}</p>
        {isAdmin && <UploadForm onUploaded={(d) => void loadDatasets(d.id)} />}
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Filter your data and watch every chart and number update.</p>
        </div>
        <div className="actions">
          <select value={datasetId} onChange={(e) => setDatasetId(e.target.value)} aria-label="Dataset">
            <button type="button">
              <selectedcontent />
            </button>
            {datasets.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.rowCount.toLocaleString('en-US')} rows)
              </option>
            ))}
          </select>
          {isAdmin && meta && (
            <>
              <button className="btn btn-small" onClick={() => void exportCsv()} disabled={exporting !== null}>
                {exporting === 'csv' ? 'Exporting…' : 'Export CSV'}
              </button>
              <button className="btn btn-small" onClick={() => void exportPdf()} disabled={exporting !== null || !result}>
                {exporting === 'pdf' ? 'Exporting…' : 'Export PDF'}
              </button>
              {!meta.isDemo && (
                <button className="btn btn-small btn-danger" onClick={() => void deleteDataset()}>
                  Delete
                </button>
              )}
            </>
          )}
        </div>
      </header>

      {!isAdmin && <p className="muted small">You have view-only access.</p>}
      {isAdmin && <UploadForm onUploaded={(d) => void loadDatasets(d.id)} />}
      {error && <div className="alert alert-error">{error}</div>}

      {meta && <FilterBar key={meta.id} meta={meta} value={filters} onChange={setFilters} />}

      {meta && (
        <section className="card controls">
          <label className="field">
            <span>X axis (group by)</span>
            <select value={xColumn} onChange={(e) => onXChange(e.target.value)}>
              {meta.columns.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.type})
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Y axis (value)</span>
            <select value={yColumn} onChange={(e) => onYChange(e.target.value)}>
              <option value="">Count of rows</option>
              {numberColumns.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Calculation</span>
            <select value={aggregation} disabled={!yColumn} onChange={(e) => setAggregation(e.target.value)}>
              {!yColumn && <option value="count">count</option>}
              {AGGREGATIONS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Chart</span>
            <select value={chartType} onChange={(e) => setChartType(e.target.value)}>
              <option value="bar">Bar</option>
              <option value="pie">Pie / Donut</option>
              <option value="line">Line</option>
            </select>
          </label>
        </section>
      )}

      <div ref={reportRef} className="report">
        {result && meta ? (
          <>
            <div className="report-head">
              <h2>{meta.name}</h2>
            </div>
            <KpiCards data={result} />
            <section className="card chart-card">
              <h3>
                {result.chart.yColumn
                  ? `${AGG_LABEL[result.chart.aggregation] ?? result.chart.aggregation} ${result.chart.yColumn} by ${result.chart.xColumn}`
                  : `Count by ${result.chart.xColumn}`}
              </h3>
              <p className="chart-sub">{result.filteredRows.toLocaleString('en-US')} rows included</p>
              <ChartPanel chart={result.chart} type={chartType} />
              <p className="card-foot">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <circle cx="8" cy="8" r="6" />
                  <path d="M8 4.5V8l2.2 1.4" />
                </svg>
                {describeFilters(filters)}
              </p>
            </section>
          </>
        ) : (
          <p className="muted">{loading ? 'Loading…' : ''}</p>
        )}
      </div>

      {meta && (
        <section className="card">
          <h3>Data preview</h3>
          <p className="chart-sub">The first rows that match your filters.</p>
          <DataTable key={`${meta.id}:${JSON.stringify(apiFilters)}`} datasetId={meta.id} filters={apiFilters} />
        </section>
      )}
    </div>
  );
}
