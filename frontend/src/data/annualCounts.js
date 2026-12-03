// Annual source rows are never redistributed into months.
export function annualCounts(crimes = []) {
  const totals = new Map()
  for (const row of crimes) {
    if (!Number.isInteger(row.year) || !Number.isSafeInteger(row.count) || row.count < 0) continue
    totals.set(row.year, (totals.get(row.year) || 0) + row.count)
  }
  return [...totals].sort(([a],[b])=>a-b).map(([year,count])=>({year,count}))
}
