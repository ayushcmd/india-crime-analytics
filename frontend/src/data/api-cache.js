import {responseValidators} from './api-contracts.ts'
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

export const validators=responseValidators
