import React, { useMemo } from 'react'
import { annualCounts } from '../data/annualCounts.js'

export default function CrimeCalendar({ crimes, filters }) {
  const annual = useMemo(() => annualCounts(crimes), [crimes])
  const max = Math.max(1, ...annual.map(row => row.count))
  return (
    <section aria-label="Annual crime counts">
      <p style={{ color:'var(--text-secondary)', marginBottom:16 }}>
        Monthly observations are not available in the current dataset. The values below are annual totals for the selected filters, not monthly estimates. Dataset provenance is not yet verified.
      </p>
      {annual.length === 0 ? <p role="status">No annual data available for {filters?.year ?? 'the selected filters'}.</p> :
        <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:12 }}>
          {annual.map(({year,count}) => (
            <div key={year} style={{background:'var(--bg-surface)',border:'1px solid var(--border)',borderRadius:'var(--radius-sm)',padding:14}}>
              <p style={{color:'var(--text-muted)'}}>{year}</p>
              <strong style={{fontSize:22,color:'var(--text-primary)'}}>{count.toLocaleString('en-IN')}</strong>
              <div aria-hidden="true" style={{marginTop:8,height:5,background:'var(--border)',borderRadius:3}}>
                <div style={{height:'100%',width:(count/max*100)+'%',background:'var(--accent)',borderRadius:3}} />
              </div>
            </div>
          ))}
        </div>
      }
    </section>
  )
}
