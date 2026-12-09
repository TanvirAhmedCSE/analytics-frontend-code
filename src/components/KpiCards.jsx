const fmt = (n) => (n === null ? '—' : n.toLocaleString('en-US', { maximumFractionDigits: 2 }));

const svg = (d) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {d}
  </svg>
);
const ICONS = {
  rows: svg(<path d="M4 6h16M4 12h16M4 18h16" />),
  complete: svg(<path d="M5 12.5l4.5 4.5L19 7.5" />),
  average: svg(<path d="M5 19V9m7 10V5m7 14v-7" />),
};

function Kpi({ icon, label, value, foot }) {
  return (
    <div className="kpi">
      <div className="kpi-top">
        <div>
          <span className="kpi-label">{label}</span>
          <strong className="kpi-value">{value}</strong>
        </div>
        <span className="kpi-icon">{icon}</span>
      </div>
      <p className="kpi-foot">{foot}</p>
    </div>
  );
}

export default function KpiCards({ data }) {
  const { kpis, filteredRows, totalRows } = data;
  const numeric = kpis.numeric.slice(0, 2);
  const share = totalRows ? Math.round((filteredRows / totalRows) * 100) : 0;

  return (
    <div className="kpi-grid">
      <Kpi
        icon={ICONS.rows}
        label="Total Responses"
        value={fmt(kpis.totalResponses)}
        foot={
          filteredRows === totalRows ? (
            'All rows included'
          ) : (
            <>
              <strong className="pos">{share}%</strong> of {fmt(totalRows)} rows match the filters
            </>
          )
        }
      />
      <Kpi
        icon={ICONS.complete}
        label="Completion Rate"
        value={`${fmt(kpis.completionRate)}%`}
        foot="Rows with no empty cell"
      />
      {numeric.map((k) => (
        <Kpi
          key={k.column}
          icon={ICONS.average}
          label={`Average ${k.column}`}
          value={fmt(k.avg)}
          foot={
            <>
              Lowest <strong>{fmt(k.min)}</strong>, highest <strong>{fmt(k.max)}</strong>
            </>
          }
        />
      ))}
    </div>
  );
}
