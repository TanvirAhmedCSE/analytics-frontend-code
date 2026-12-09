const fmt = (n) => (n === null ? '—' : n.toLocaleString('en-US', { maximumFractionDigits: 2 }));

export default function KpiCards({ data }) {
  const { kpis, filteredRows, totalRows } = data;
  const numeric = kpis.numeric.slice(0, 2);

  return (
    <div className="kpi-grid">
      <div className="kpi">
        <span className="kpi-label">Total Responses</span>
        <strong className="kpi-value">{fmt(kpis.totalResponses)}</strong>
        <span className="kpi-sub">
          {filteredRows === totalRows ? 'all rows' : `${fmt(filteredRows)} of ${fmt(totalRows)} rows`}
        </span>
      </div>
      <div className="kpi">
        <span className="kpi-label">Completion Rate</span>
        <strong className="kpi-value">{fmt(kpis.completionRate)}%</strong>
        <span className="kpi-sub">rows with no empty cell</span>
      </div>
      {numeric.map((k) => (
        <div className="kpi" key={k.column}>
          <span className="kpi-label">Average {k.column}</span>
          <strong className="kpi-value">{fmt(k.avg)}</strong>
          <span className="kpi-sub">
            min {fmt(k.min)} · max {fmt(k.max)}
          </span>
        </div>
      ))}
    </div>
  );
}
