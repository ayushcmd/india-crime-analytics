import snapshot from './dashboard-snapshot.json' with { type: 'json' }

export { snapshot }

const rows = snapshot.rows.map(([state, year, category, count, crimeRate]) => ({
  state: snapshot.states[state], year, category: snapshot.categories[category], count, crimeRate,
}))

function totals(records, key) {
  const groups = new Map()
  for (const row of records) {
    const id = key(row)
    const group = groups.get(id) || { total: 0, rate: 0, size: 0 }
    group.total += row.count
    group.rate += row.crimeRate
    group.size++
    groups.set(id, group)
  }
  return [...groups].sort((a, b) => b[1].total - a[1].total)
}

export function getSnapshotData({ year, state, category }) {
  const byYear = rows.filter(row => row.year === year)
  const byState = row => state === 'all' || row.state === state
  const byCategory = row => category === 'all' || row.category === category
  // Match the existing API: dashboard ignores category; comparison ignores state.
  const dashboardRows = byYear.filter(byState)
  const trendGroups = totals(rows.filter(row => byState(row) && byCategory(row)), row => JSON.stringify([row.year, row.category]))
  return {
    dashboard: {
      totalCrimes: dashboardRows.reduce((sum, row) => sum + row.count, 0),
      topCategory: totals(dashboardRows, row => row.category)[0]?.[0] || 'N/A',
      topState: totals(dashboardRows, row => row.state)[0]?.[0] || 'N/A',
    },
    crimes: byYear.filter(row => byState(row) && byCategory(row)),
    trends: trendGroups.map(([key, group]) => {
      const [year, category] = JSON.parse(key)
      return { _id: { year, category }, total: group.total }
    }).sort((a, b) => a._id.year - b._id.year),
    comparison: totals(byYear.filter(byCategory), row => row.state).map(([_id, group]) => ({
      _id, total: group.total, avgRate: group.rate / group.size,
    })),
  }
}
