export const CACHE_KEY = 'crime-analytics:responses:v2'

export function readCache(key, validate, minimumDate = '') {
  try {
    const entry = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')[key]
    if (entry && Number.isFinite(Date.parse(entry.fetchedAt)) && entry.fetchedAt >= minimumDate && validate(entry.data)) return entry
  } catch { /* Private browsing, quota limits, and corrupt storage must not block rendering. */ }
  return null
}

export function writeCache(key, entry) {
  try {
    let cache
    try { cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') } catch { cache = {} }
    const entries = Object.entries(cache && typeof cache === 'object' ? cache : {})
      .filter(([existingKey, value]) => existingKey !== key && value?.fetchedAt)
      .sort((a, b) => b[1].fetchedAt.localeCompare(a[1].fetchedAt))
      .slice(0, 39)
    localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries([[key, entry], ...entries])))
  } catch { /* The bundled snapshot remains available when storage is unavailable. */ }
}

const record = row => row && typeof row.state === 'string' && typeof row.category === 'string'
  && Number.isFinite(row.year) && Number.isFinite(row.count) && (row.crimeRate===null || Number.isFinite(row.crimeRate))

export const validators = {
  dashboard: data => data && Number.isFinite(data.totalCrimes) && typeof data.topCategory === 'string' && typeof data.topState === 'string',
  crimes: data => Array.isArray(data) && data.every(record),
  trends: data => Array.isArray(data) && data.every(row => row?._id && Number.isFinite(row._id.year) && typeof row._id.category === 'string' && Number.isFinite(row.total)),
  comparison: data => Array.isArray(data) && data.every(row => typeof row?._id === 'string' && Number.isFinite(row.total) && (row.avgRate === null || (Number.isFinite(row.avgRate) && row.avgRate >= 0)) && row.rateMethod === 'single-record-population-v1'),
}
