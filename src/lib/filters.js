export const emptyFilters = { dateRange: 'all', categories: {}, numberRanges: {} };

export function toApiFilters(f) {
  const out = {};
  if (f.dateRange !== 'all') out.dateRange = f.dateRange;
  const categories = Object.entries(f.categories)
    .filter(([, values]) => values.length > 0)
    .map(([column, values]) => ({ column, values }));
  if (categories.length) out.categories = categories;
  const numberRanges = Object.entries(f.numberRanges).map(([column, r]) => ({ column, ...r }));
  if (numberRanges.length) out.numberRanges = numberRanges;
  return out;
}

export function hasActiveFilters(f) {
  return (
    f.dateRange !== 'all' ||
    Object.values(f.categories).some((v) => v.length > 0) ||
    Object.keys(f.numberRanges).length > 0
  );
}

const DATE_LABELS = {
  all: 'All time',
  last7: 'Last 7 days',
  last30: 'Last 30 days',
  last90: 'Last 90 days',
};

export function describeFilters(f) {
  const parts = [];
  if (f.dateRange !== 'all') parts.push(DATE_LABELS[f.dateRange]);
  for (const [col, values] of Object.entries(f.categories)) {
    if (values.length) parts.push(`${col}: ${values.join(', ')}`);
  }
  for (const [col, r] of Object.entries(f.numberRanges)) {
    parts.push(`${col}: ${r.min ?? '…'} to ${r.max ?? '…'}`);
  }
  return parts.length ? parts.join(' | ') : 'No filters';
}
