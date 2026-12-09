import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const COLORS = ['#43a047', '#344767', '#fb8c00', '#1a73e8', '#e91e63', '#00acc1', '#8e24aa', '#f44336', '#7b809a', '#ffb300'];

// presentation only
const TICK = { fontSize: 12, fill: '#67748e' };
const AXIS_LINE = { stroke: '#e9ecef' };
const GRID = '#e9ecef';
const TOOLTIP_STYLE = { border: 'none', borderRadius: 8, boxShadow: '0 4px 20px rgba(52, 71, 103, 0.18)', fontSize: 13 };

export default function ChartPanel({ chart, type }) {
  const data = chart.data;
  const seriesName = chart.aggregation === 'count' ? 'Count' : `${chart.aggregation} of ${chart.yColumn}`;

  if (data.length === 0) return <div className="empty">No data matches the current filters.</div>;

  const pieData = data.filter((d) => d.value > 0);

  return (
    <div>
      <div className={type === 'pie' ? 'pie-box' : undefined}>
        <ResponsiveContainer width="100%" height={type === 'pie' ? '100%' : 340}>
          {type === 'pie' ? (
            <PieChart margin={{ top: 32, right: 40, bottom: 32, left: 40 }}>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="label"
                cx="50%"
                cy="50%"
                innerRadius="55%"
                outerRadius="85%"
                paddingAngle={2}
                stroke="#ffffff"
                isAnimationActive={false}
                label={({ value, x, y, textAnchor }) => (
                  <text x={x} y={y} textAnchor={textAnchor} dominantBaseline="central" fill="#344767" fontSize={12} fontWeight={600}>
                    {value}
                  </text>
                )}
                labelLine={{ stroke: '#9aa0a6', strokeWidth: 1 }}
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} />
            </PieChart>
          ) : type === 'line' ? (
            <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid stroke={GRID} vertical={false} />
              <XAxis dataKey="label" minTickGap={24} tick={TICK} axisLine={AXIS_LINE} tickLine={false} />
              <YAxis tick={TICK} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Line
                type="monotone"
                dataKey="value"
                name={seriesName}
                stroke={COLORS[0]}
                strokeWidth={2}
                dot={data.length < 60}
                isAnimationActive={false}
              />
            </LineChart>
          ) : (
            <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid stroke={GRID} vertical={false} />
              <XAxis dataKey="label" interval="preserveStartEnd" minTickGap={8} tick={TICK} axisLine={AXIS_LINE} tickLine={false} />
              <YAxis tick={TICK} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: '#f0f2f5' }} />
              <Bar dataKey="value" name={seriesName} fill={COLORS[0]} radius={[4, 4, 0, 0]} isAnimationActive={false} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
      {type === 'pie' && (
        <ul className="pie-legend">
          {pieData.map((d, i) => (
            <li key={`${d.label}:${i}`}>
              <span className="dot" style={{ background: COLORS[i % COLORS.length] }} />
              {d.label}
            </li>
          ))}
        </ul>
      )}
      {chart.truncated && <p className="muted small">Showing the top 30 categories.</p>}
    </div>
  );
}
