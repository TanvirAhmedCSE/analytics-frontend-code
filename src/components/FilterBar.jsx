import { useState } from 'react';
import { emptyFilters, hasActiveFilters } from '../lib/filters';

export default function FilterBar({ meta, value, onChange }) {
  const hasDate = meta.columns.some((c) => c.type === 'date');
  const catCols = meta.columns.filter((c) => c.type === 'category' && c.values && c.values.length > 0);
  const numCols = meta.columns.filter((c) => c.type === 'number');

  const [catCol, setCatCol] = useState(catCols[0]?.name ?? '');
  const [catVal, setCatVal] = useState('');
  const [numCol, setNumCol] = useState(numCols[0]?.name ?? '');
  const [numMin, setNumMin] = useState('');
  const [numMax, setNumMax] = useState('');

  const catValues = catCols.find((c) => c.name === catCol)?.values ?? [];

  function addCategory() {
    if (!catCol || !catVal) return;
    const current = value.categories[catCol] ?? [];
    if (current.includes(catVal)) return;
    onChange({ ...value, categories: { ...value.categories, [catCol]: [...current, catVal] } });
    setCatVal('');
  }

  function removeCategory(col, val) {
    const next = (value.categories[col] ?? []).filter((v) => v !== val);
    const categories = { ...value.categories };
    if (next.length) categories[col] = next;
    else delete categories[col];
    onChange({ ...value, categories });
  }

  function addRange() {
    if (!numCol || (numMin === '' && numMax === '')) return;
    const min = numMin === '' ? undefined : Number(numMin);
    const max = numMax === '' ? undefined : Number(numMax);
    if ((min !== undefined && Number.isNaN(min)) || (max !== undefined && Number.isNaN(max))) return;
    onChange({ ...value, numberRanges: { ...value.numberRanges, [numCol]: { min, max } } });
    setNumMin('');
    setNumMax('');
  }

  function removeRange(col) {
    const numberRanges = { ...value.numberRanges };
    delete numberRanges[col];
    onChange({ ...value, numberRanges });
  }

  return (
    <section className="card filter-bar">
      <div className="filter-row">
        {hasDate && (
          <label className="field">
            <span>Date range</span>
            <select value={value.dateRange} onChange={(e) => onChange({ ...value, dateRange: e.target.value })}>
              <option value="all">All time</option>
              <option value="last7">Last 7 days</option>
              <option value="last30">Last 30 days</option>
              <option value="last90">Last 90 days</option>
            </select>
          </label>
        )}

        {catCols.length > 0 && (
          <div className="field-group">
            <label className="field">
              <span>Category</span>
              <select
                value={catCol}
                onChange={(e) => {
                  setCatCol(e.target.value);
                  setCatVal('');
                }}
              >
                {catCols.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Value</span>
              <select value={catVal} onChange={(e) => setCatVal(e.target.value)}>
                <option value="">Select…</option>
                {catValues.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <button className="btn btn-small" type="button" onClick={addCategory} disabled={!catVal}>
              Add
            </button>
          </div>
        )}

        {numCols.length > 0 && (
          <div className="field-group">
            <label className="field">
              <span>Number</span>
              <select value={numCol} onChange={(e) => setNumCol(e.target.value)}>
                {numCols.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field narrow">
              <span>Min</span>
              <input type="number" value={numMin} onChange={(e) => setNumMin(e.target.value)} />
            </label>
            <label className="field narrow">
              <span>Max</span>
              <input type="number" value={numMax} onChange={(e) => setNumMax(e.target.value)} />
            </label>
            <button className="btn btn-small" type="button" onClick={addRange} disabled={numMin === '' && numMax === ''}>
              Add
            </button>
          </div>
        )}
      </div>

      {hasActiveFilters(value) && (
        <div className="chips">
          {Object.entries(value.categories).flatMap(([col, values]) =>
            values.map((v) => (
              <span className="chip" key={`${col}:${v}`}>
                {col}: {v}
                <button type="button" aria-label={`Remove ${col} ${v}`} onClick={() => removeCategory(col, v)}>
                  ×
                </button>
              </span>
            )),
          )}
          {Object.entries(value.numberRanges).map(([col, r]) => (
            <span className="chip" key={`range:${col}`}>
              {col}: {r.min ?? '…'} – {r.max ?? '…'}
              <button type="button" aria-label={`Remove ${col} range`} onClick={() => removeRange(col)}>
                ×
              </button>
            </span>
          ))}
          <button className="btn btn-link" type="button" onClick={() => onChange(emptyFilters)}>
            Clear all
          </button>
        </div>
      )}
    </section>
  );
}
