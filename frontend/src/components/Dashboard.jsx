import React, { useEffect, useState } from 'react'
import {filtersFromSearch,filterSearch} from '../data/filterState.js'
import useDashboardData from '../hooks/useDashboardData'
import Filters from './Filters'
import SummaryCards from './SummaryCards'
import CrimeMap from './CrimeMap'
import TrendChart from './TrendChart'
import StateComparison from './StateComparison'
import CategoryDistribution from './CategoryDistribution'
import DataTable from './DataTable'
import StateReportCard from './StateReportCard'
import LiteracyCorrelation from './LiteracyCorrelation'
import CrimeCalendar from './CrimeCalendar'
import StateComparator from './StateComparator'
import NewsFeed from './NewsFeed'
import AIChatBot from './AIChatBot'
import HelplinePopup from './HelplinePopup'
import IndiaMapBackground from './IndiaMapBackground'
import HomeMap from './HomeMap'


const NAV_SECTIONS = [
  { id:'home',        label:'Home',        icon:'⌂' },
  { id:'heatmap',     label:'States',     icon:'▲' },
  { id:'trends',      label:'Trends',      icon:'↗' },
  { id:'reportcard',  label:'Report Card', icon:'◎' },
  { id:'comparator',  label:'Compare',     icon:'⇄' },
  { id:'calendar',    label:'Annual counts',    icon:'▦' },
  { id:'correlation', label:'Literacy',    icon:'∿' },
  { id:'categories',  label:'Categories',  icon:'◉' },
  { id:'news',        label:'News',        icon:'⊗' },
  { id:'records',     label:'Records',     icon:'⊞' },
]

function Card({ id, title, icon, children, className='', badge }) {
  return (
    <div id={id} className={`animate-fade-up ${className}`} style={{
      background:'var(--bg-card)', border:'1px solid var(--border)',
      borderRadius:'var(--radius-lg)', padding:'24px',
      position:'relative', overflow:'hidden',
    }}>
      <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(90deg, var(--accent) 0%, transparent 55%)', opacity:0.45 }} />
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:22 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ color:'var(--accent)', fontSize:13, fontFamily:'var(--font-mono)' }}>{icon}</span>
          <h3 style={{ fontFamily:'var(--font-display)', color:'var(--text-secondary)', letterSpacing:2.5, fontSize:13 }}>{title}</h3>
        </div>
        {badge && (
          <span style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-bright)', borderRadius:4, padding:'3px 10px', color:'var(--text-muted)', fontFamily:'var(--font-mono)', fontSize:10, letterSpacing:1 }}>{badge}</span>
        )}
      </div>
      {children}
    </div>
  )
}

function QuickStats({ crimes }) {
  const states  = [...new Set(crimes.map(c => c.state))].length
  const cats    = [...new Set(crimes.map(c => c.category))].length
    const peak    = crimes.length ? Math.max(...crimes.map(c => c.count)) : 0
  const items = [
    { label:'States/UT Tracked', value:states,                unit:'',      color:'var(--cyan)'   },
    { label:'Categories',        value:cats,                  unit:'',      color:'var(--purple)' },
    { label:'Combined rate', value:'N/A', unit:'', color:'var(--accent)' },
    { label:'Peak Count',        value:peak.toLocaleString(), unit:'',      color:'var(--red)'    },
  ]
  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
      {items.map((s,i) => (
        <div key={i} style={{ background:'var(--bg-surface)', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', padding:'16px' }}>
          <p style={{ color:'var(--text-muted)', fontSize:10, fontFamily:'var(--font-mono)', textTransform:'uppercase', letterSpacing:1.5, marginBottom:10 }}>{s.label}</p>
          <p style={{ color:s.color, fontSize:30, fontFamily:'var(--font-display)', letterSpacing:2, lineHeight:1 }}>
            {s.value}{s.unit && <span style={{ fontSize:11, color:'var(--text-muted)', marginLeft:4, fontFamily:'var(--font-mono)' }}>{s.unit}</span>}
          </p>
        </div>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const [activeNav,  setActiveNav]  = useState('home')
  const [filters,setFilters]=useState(()=>filtersFromSearch(window.location.search))
  useEffect(()=>{
    const onPop=()=>setFilters(filtersFromSearch(window.location.search))
    window.addEventListener('popstate',onPop)
    return ()=>window.removeEventListener('popstate',onPop)
  },[])
  useEffect(()=>{window.history.replaceState(window.history.state,'',window.location.pathname+'?'+filterSearch(filters,window.location.search)+window.location.hash)},[filters])
  const { dash, crimes, records, trends, comparison, refreshing, failed, live, fetchedAt, retry } = useDashboardData(filters, activeNav)
  const mapComparison = comparison.map(row => ({ ...row, state: row._id, totalCrimes: row.total }))

  const renderContent = () => {
    switch (activeNav) {
      case 'home':
        return (
          <div style={{ display:'flex', flexDirection:'column', gap:24 }}>
            {dash && <SummaryCards data={dash} />}
           <HomeMap comparisonData={mapComparison} year={filters.year} />
         </div>
        )
      

      case 'overview':
        return (
          <div style={{ display:'flex', flexDirection:'column', gap:24 }}>
            {dash && <SummaryCards data={dash} />}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
              <Card title="STATE HEATMAP" icon="▲" badge="TOP 10"><CrimeMap data={comparison} /></Card>
              <Card title="CRIME TRENDS" icon="↗" badge="ALL AVAILABLE YEARS"><TrendChart data={trends} /></Card>
            </div>
          </div>
        )

      case 'heatmap':
        return <Card title="STATE HEATMAP" icon="▲" badge="TOP 10"><CrimeMap data={comparison} /></Card>

      case 'trends':
        return <Card title="CRIME TRENDS" icon="↗" badge="ALL AVAILABLE YEARS"><TrendChart data={trends} /></Card>

      case 'states':
        return <Card title="STATE COMPARISON" icon="≡" badge="BY VOLUME"><StateComparison data={comparison} /></Card>

      case 'reportcard':
        return <Card title="STATE REPORT CARD" icon="◎" badge="RECORDED INDICATORS"><StateReportCard data={comparison} /></Card>

      case 'comparator':
        return <Card title="STATE COMPARATOR" icon="⇄" badge="SIDE BY SIDE"><StateComparator crimes={crimes} /></Card>

      case 'calendar':
        return (
          <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:20 }}>
            <Card title="ANNUAL CRIME COUNTS" icon="▦" badge={`FY ${filters.year}`}>
              <CrimeCalendar crimes={crimes} filters={filters} />
            </Card>
            <Card title="QUICK STATS" icon="◈">
              <QuickStats crimes={crimes} />
            </Card>
          </div>
        )

      case 'correlation':
        return <Card title="CRIME vs LITERACY CORRELATION" icon="∿" badge="SELECTED SCOPE"><LiteracyCorrelation data={comparison} /></Card>

      case 'categories':
        return <Card title="CATEGORY BREAKDOWN" icon="◉"><CategoryDistribution data={crimes} /></Card>

      case 'news':
        return <Card title="OFFICIAL NEWS SOURCES" icon="⊗"><NewsFeed filters={filters} /></Card>

      case 'records':
        return (
          <Card title="ALL RECORDS" icon="⊞" badge={`${records.length.toLocaleString()} ENTRIES`}>
            {records.length > 0 ? <DataTable data={records} /> : (
              <p style={{ color:'var(--text-muted)', fontFamily:'var(--font-mono)', fontSize:12 }}>
                {refreshing ? 'Fetching detailed records. Analytics remain available in the other tabs.' : failed ? 'Detailed records are unavailable. Retry the connection above.' : 'No records match these filters.'}
              </p>
            )}
          </Card>
        )

      default:
        return null
    }
  }

  return (
    <div style={{ minHeight:'100vh' }}>

      {/* Animated background — only on home */}
      {activeNav === 'home' && <IndiaMapBackground comparisonData={mapComparison} />}

      {/* ── HEADER ── */}
      <header style={{ position:'sticky', top:0, zIndex:50, background:'rgba(245,240,235,0.96)', borderBottom:'1px solid var(--border)', backdropFilter:'blur(18px)' }}>
        <div style={{ maxWidth:1440, margin:'0 auto', padding:'0 24px', height:60, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:14 }}>
            <div style={{ width:38, height:38, background:'linear-gradient(135deg, var(--accent), #c2410c)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:19, boxShadow:'0 0 18px var(--accent-glow)' }}>
              🇮🇳
            </div>
            <div>
              <h1 style={{ fontFamily:'var(--font-display)', color:'var(--text-primary)', letterSpacing:3.5, fontSize:20, lineHeight:1 }}>CRIME ANALYTICS</h1>
              <p style={{ color:'var(--text-muted)', fontSize:9, fontFamily:'var(--font-mono)', letterSpacing:2, marginTop:2 }}>INDIA · EXPERIMENTAL DATA</p>
            </div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:20 }}>
            {dash?.totalCrimes != null && (
              <div style={{ textAlign:'right' }}>
                <p style={{ color:'var(--text-muted)', fontFamily:'var(--font-mono)', fontSize:9, letterSpacing:1 }}>SELECTED RECORD SUM</p>
                <p style={{ color:'var(--accent)', fontFamily:'var(--font-display)', fontSize:20, letterSpacing:1, lineHeight:1 }}>{Number(dash.totalCrimes).toLocaleString()}</p>
              </div>
            )}
          </div>
        </div>

        {/* ── NAV TABS ── */}
        <div style={{
          maxWidth:1440, margin:'0 auto', padding:'0 24px',
          borderTop:'1px solid var(--border)',
          display:'flex', alignItems:'center', gap:1,
          height:44, overflowX:'auto', scrollbarWidth:'none',
        }}>
          {NAV_SECTIONS.map(nav => {
            const isActive = activeNav === nav.id
            return (
              <button
                key={nav.id}
                onClick={() => setActiveNav(nav.id)}
                style={{
                  display:'flex', alignItems:'center', gap:7,
                  padding:'0 15px', height:'100%',
                  background: isActive ? 'rgba(217,95,2,0.1)' : 'transparent',
                  border:'none',
                  borderBottom: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                  borderTop: isActive ? '2px solid rgba(217,95,2,0.2)' : '2px solid transparent',
                  color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                  fontFamily:'var(--font-mono)', fontSize:10, letterSpacing:0.5,
                  cursor:'pointer', transition:'all 0.15s', whiteSpace:'nowrap',
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    e.currentTarget.style.color = 'var(--text-primary)'
                    e.currentTarget.style.background = 'rgba(0,0,0,0.04)'
                    e.currentTarget.style.borderBottom = '2px solid rgba(217,95,2,0.4)'
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    e.currentTarget.style.color = 'var(--text-secondary)'
                    e.currentTarget.style.background = 'transparent'
                    e.currentTarget.style.borderBottom = '2px solid transparent'
                  }
                }}
              >
                <span style={{ fontSize:13, color: isActive ? 'var(--accent)' : 'var(--text-muted)', transition:'all 0.15s', lineHeight:1 }}>
                  {nav.icon}
                </span>
                {nav.label}
              </button>
            )
          })}
        </div>
      </header>

      {/* ── MAIN ── */}
      <main style={{ maxWidth:1440, margin:'0 auto', padding:'36px 24px', display:'flex', flexDirection:'column', gap:24 }}>

        {/* Page title */}
        <div className="animate-fade-up" style={{ paddingBottom:8 }}>
          <div style={{ display:'flex', alignItems:'flex-end', gap:16, flexWrap:'wrap' }}>
            <h2 style={{ fontFamily:'var(--font-display)', color:'var(--text-primary)', fontSize:58, letterSpacing:5, lineHeight:1 }}>CRIME STATISTICS</h2>
            <span style={{ fontFamily:'var(--font-mono)', fontSize:11, color:'var(--accent)', border:'1px solid var(--accent)', borderRadius:4, padding:'4px 10px', marginBottom:8, letterSpacing:1 }}>FY {filters.year}</span>
          </div>
          <p style={{ color:'var(--text-muted)', fontSize:12, marginTop:6, fontFamily:'var(--font-mono)', letterSpacing:0.5 }}>
            Experimental crime analytics · Dataset source not independently verified
          </p>
        </div>
       

        <div role="status" style={{ display:'flex', alignItems:'center', flexWrap:'wrap', gap:12, color:'var(--text-muted)', fontFamily:'var(--font-mono)', fontSize:11 }}>
          <span>{live ? 'Live data fetched' : 'Saved data captured'} · {new Date(fetchedAt).toLocaleString('en-IN', { dateStyle:'medium', timeStyle:'short' })}</span>
          {refreshing && <span>Refreshing in the background. The server may need a minute to wake up.</span>}
          {failed && <>
            <span>Could not refresh. Saved analytics remain available.</span>
            <button onClick={retry} style={{ background:'var(--bg-card)', color:'var(--accent)', border:'1px solid var(--border)', borderRadius:4, padding:'5px 10px', cursor:'pointer', font:'inherit' }}>Retry</button>
          </>}
        </div>

        <aside aria-label="Dataset provenance" style={{border:"1px solid var(--accent)",borderRadius:8,padding:14,color:"var(--text-primary)",background:"var(--bg-surface)"}}>
          <strong>Data verification pending</strong>
          <p>Live and saved figures may include synthetic or otherwise unverified records. Do not treat them as official NCRB statistics or use them to assess actual safety.</p>
        </aside>

        <Filters filters={filters} setFilters={setFilters} />
        {activeNav==='trends'&&<p style={{color:'var(--text-muted)'}}>Trend charts span all available years for the selected state and category.</p>}
        {renderContent()}

      </main>

      <AIChatBot filters={filters} dash={dash} />
      <HelplinePopup />

      <footer style={{ borderTop:'1px solid var(--border)', padding:'20px 24px', maxWidth:1440, margin:'0 auto', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <p style={{ color:'var(--text-muted)', fontFamily:'var(--font-mono)', fontSize:10, letterSpacing:1 }}>INDIA CRIME ANALYTICS · UNVERIFIED DATA</p>
      </footer>
    </div>
  )
}
