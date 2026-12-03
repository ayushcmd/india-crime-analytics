import {availableYears} from './snapshot.js'
export function defaultFilters(){return {year:availableYears[0]??new Date().getFullYear(),state:'all',category:'all'}}
export function filtersFromSearch(search) {
 const p=new URLSearchParams(search),d=defaultFilters()
 const y=Number(p.get('year'))
 const validText=value=>typeof value==='string'&&value.trim()&&value.length<=100&&!/[\x00-\x1f\x7f]/.test(value)
 return {year:availableYears.includes(y)?y:d.year,state:validText(p.get('state'))?p.get('state'):'all',category:validText(p.get('category'))?p.get('category'):'all'}
}
export function filterSearch(filters,search='') {
 const p=new URLSearchParams(search)
 p.set('year',String(filters.year));p.set('state',filters.state);p.set('category',filters.category)
 return p.toString()
}
