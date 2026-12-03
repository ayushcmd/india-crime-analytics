import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import {usesExperimentalData} from '../data/referenceViews.js'
import {collectCrimePages} from '../data/collectCrimePages.js'
import { getSnapshotData, snapshot } from '../data/snapshot'
import { readCache, writeCache, validators } from '../data/api-cache'
import { API_URL } from '../data/api'

function useResource(resource, params, fallback, enabled, retry) {
  const key = JSON.stringify([API_URL, resource, params])
  const initial = useMemo(() => readCache(key, validators[resource], snapshot.capturedAt), [key, resource])
  const [response, setResponse] = useState(null)
  const current = response?.key === key ? response : null
  const entry = current?.entry || initial

  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    setResponse(previous => ({ key, entry: previous?.key === key ? previous.entry : initial, status: 'refreshing' }))
    const path = resource === 'crimes' ? '/api/crimes' : `/api/analytics/${resource}`
    const request=resource==='crimes'
      ? collectCrimePages(async(page,limit)=>{
        try{return (await axios.get(`${API_URL}${path}`,{params:{...params,page,limit},signal:controller.signal,timeout:65000})).data}
        catch(error){
          if(page===1&&error?.response?.status===400&&error.response.data?.error==='Unsupported query parameter')return (await axios.get(`${API_URL}${path}`,{params,signal:controller.signal,timeout:65000})).data
          throw error
        }
      })
      : axios.get(`${API_URL}${path}`,{params,signal:controller.signal,timeout:65000}).then(result=>result.data)
    request.then(data=>{
        if (!validators[resource](data)) throw new Error('Unexpected API response')
        if (controller.signal.aborted) return
        const entry = { data, fetchedAt: new Date().toISOString() }
        writeCache(key, entry)
        setResponse({ key, entry, status: 'live' })
      })
      .catch(() => {
        if (!controller.signal.aborted) setResponse(previous => ({ ...previous, key, status: 'error' }))
      })
    return () => controller.abort()
    // key contains all request parameters; fallback changes never restart a request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled, retry])

  return {
    data: entry ? entry.data : fallback,
    fetchedAt: entry?.fetchedAt || snapshot.capturedAt,
    status: enabled ? current?.status || 'refreshing' : 'saved',
    source: current?.status === 'live' ? 'live' : entry ? 'cache' : 'snapshot',
  }
}

export default function useDashboardData(filters, activeNav) {
  const [retry, setRetry] = useState(0)
  const [online,setOnline]=useState(()=>typeof navigator==='undefined'||navigator.onLine!==false)
  useEffect(()=>{
    if(typeof window==='undefined')return
    const status=()=>setOnline(navigator.onLine!==false)
    window.addEventListener('online',status);window.addEventListener('offline',status)
    return()=>{window.removeEventListener('online',status);window.removeEventListener('offline',status)}
  },[])
  const fallback = useMemo(() => getSnapshotData(filters), [filters])
  const year = filters.year
  const state = filters.state === 'all' ? undefined : filters.state
  const category = filters.category === 'all' ? undefined : filters.category
  const experimental=usesExperimentalData(activeNav)
  const needsCrimes = ['calendar', 'comparator', 'categories', 'records'].includes(activeNav)
  const dashboard = useResource('dashboard', { year, state, category }, fallback.dashboard, online&&experimental, retry)
  const comparison = useResource('comparison', { year, state, category }, fallback.comparison, online&&experimental, retry)
  const trends = useResource('trends', { state, category }, fallback.trends, online&&experimental, retry)
  const crimes = useResource('crimes', { year, state, category }, fallback.crimes, online&&experimental&&needsCrimes, retry)
  const visible = !experimental ? [] : activeNav === 'experimental' ? [dashboard, comparison]
    : activeNav === 'overview' ? [dashboard, comparison, trends]
    : activeNav === 'trends' ? [trends] : needsCrimes ? [crimes] : [comparison]
  return {
    dash: dashboard.data, comparison: comparison.data, trends: trends.data,
    crimes: crimes.data,
    // Snapshot analytics omit record metadata; never present them as raw database records.
    records: crimes.source === 'snapshot' ? [] : crimes.data,
    refreshing: visible.some(item => item.status === 'refreshing'),
    failed: visible.some(item => item.status === 'error'),
    live: online && visible.length>0 && visible.every(item => item.status === 'live'),
    fetchedAt: visible.map(item => item.fetchedAt).sort()[0] || snapshot.capturedAt,
    retry: () => setRetry(value => value + 1),
  }
}
