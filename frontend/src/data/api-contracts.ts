/** Shared application DTO definitions; unknown provenance is not official data. */
export interface CrimeFilters { year: number; state: string; category: string }
export interface CrimeRecord {
  _id?: string
  state: string
  stateCode?: string
  year: number
  category: string
  count: number
  population?: number | null
  crimeRate: number | null
  datasetVersion?: string
  dataKind?: 'synthetic-demo' | 'unverified' | 'verified'
}
export interface CrimePage { success: boolean; count: number; total: number; page: number; limit: number; hasMore: boolean; data: CrimeRecord[] }
export interface DashboardSummary { totalCrimes: number; topCategory: string; topState: string }
export interface StateComparison { _id: string; total: number; avgRate: number | null; rateMethod?: string }
export interface TrendRow { _id: { year: number; category: string }; total: number }

function object(value: unknown): value is Record<string,unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
function count(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}
function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}
export function isCrimeRecord(value: unknown): value is CrimeRecord {
  if (!object(value)) return false
  return text(value.state) && text(value.category) && count(value.year) && value.year >= 1900 && value.year <= 2100
    && count(value.count) && (value.crimeRate === null || (typeof value.crimeRate === 'number' && Number.isFinite(value.crimeRate) && value.crimeRate >= 0))
    && (value.population === undefined || value.population === null || (count(value.population) && value.population > 0))
    && (value._id === undefined || text(value._id))
    && (value.stateCode === undefined || text(value.stateCode))
    && (value.datasetVersion === undefined || text(value.datasetVersion))
    && (value.dataKind === undefined || value.dataKind === 'synthetic-demo' || value.dataKind === 'unverified' || value.dataKind === 'verified')
}
export function isCrimePage(value: unknown): value is CrimePage {
  if (!object(value)) return false
  return typeof value.success === 'boolean' && count(value.count) && count(value.total) && count(value.page) && value.page > 0
    && count(value.limit) && value.limit > 0 && value.limit <= 500 && typeof value.hasMore === 'boolean'
    && Array.isArray(value.data) && value.data.every(isCrimeRecord) && value.count === value.data.length && value.count <= value.limit && value.count <= value.total
}

function rate(value:unknown):value is number|null {
 return value===null || (typeof value==='number' && Number.isFinite(value) && value>=0)
}
export function isDashboardSummary(value:unknown):value is DashboardSummary {
 return object(value)&&count(value.totalCrimes)&&text(value.topCategory)&&text(value.topState)
}
export function isTrendRow(value:unknown):value is TrendRow {
 return object(value)&&object(value._id)&&count(value._id.year)&&value._id.year>=1900&&value._id.year<=2100&&text(value._id.category)&&count(value.total)
}
export function isStateComparison(value:unknown):value is StateComparison {
 return object(value)&&text(value._id)&&count(value.total)&&rate(value.avgRate)&&value.rateMethod==='single-record-population-v1'
}
export const responseValidators={
 dashboard:isDashboardSummary,
 crimes:(value:unknown):value is CrimeRecord[]=>Array.isArray(value)&&value.every(isCrimeRecord),
 trends:(value:unknown):value is TrendRow[]=>Array.isArray(value)&&value.every(isTrendRow),
 comparison:(value:unknown):value is StateComparison[]=>Array.isArray(value)&&value.every(isStateComparison)
}
