import React, { useEffect, useState, useRef, lazy, Suspense } from 'react'
import {navigation,parseView,viewSearch} from '../data/navigation.js'
import {usesExperimentalData} from '../data/referenceViews.js'
import OfficialOverview from './OfficialOverview'
import NavIcon from './NavIcon'
import './intelligence.css'
import OfflineStatus from './OfflineStatus'
import {filtersFromSearch,filterSearch} from '../data/filterState.js'
import useDashboardData from '../hooks/useDashboardData'
import Filters from './Filters'
import HelplinePopup from './HelplinePopup'



const ResearchWorkspace=lazy(()=>import('./ResearchWorkspace'))
const PublishedGeo=lazy(()=>import('./PublishedGeo'))
const CyberExplorer=lazy(()=>import('./CyberExplorer'))
const DataExport=lazy(()=>import('./DataExport'))
const SummaryCards=lazy(()=>import('./SummaryCards'))
const CrimeMap=lazy(()=>import('./CrimeMap'))
const TrendChart=lazy(()=>import('./TrendChart'))
const StateComparison=lazy(()=>import('./StateComparison'))
const CategoryDistribution=lazy(()=>import('./CategoryDistribution'))
const DataTable=lazy(()=>import('./DataTable'))
const StateReportCard=lazy(()=>import('./StateReportCard'))
const LiteracyCorrelation=lazy(()=>import('./LiteracyCorrelation'))
const CrimeCalendar=lazy(()=>import('./CrimeCalendar'))
const StateComparator=lazy(()=>import('./StateComparator'))
const NewsFeed=lazy(()=>import('./NewsFeed'))
const AIChatBot=lazy(()=>import('./AIChatBot'))
const HomeMap=lazy(()=>import('./HomeMap'))

class SectionBoundary extends React.Component {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?<div role="alert" className="intel-warning"><p>{this.props.language==='hi'?'यह अनुभाग लोड नहीं हो सका।':'This section could not load.'}</p><button className="intel-button" onClick={()=>window.location.reload()}>{this.props.language==='hi'?'पृष्ठ फिर खोलें':'Reload page'}</button></div>:this.props.children}
}

function Card({ id, title, icon, children, className='', badge }) {
  return (
    <div id={id} className={`intel-card animate-fade-up ${className}`} style={{
      background:'var(--bg-card)', border:'1px solid var(--border)',
      borderRadius:'var(--radius-lg)', padding:'clamp(14px,2.4vw,24px)', minWidth:0,
      position:'relative',
    }}>
      <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(90deg, var(--accent) 0%, transparent 55%)', opacity:0.45 }} />
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:10, marginBottom:22 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <span aria-hidden="true" style={{ color:'var(--accent)', fontSize:13, fontFamily:'var(--font-mono)' }}>{icon}</span>
          <h2 style={{ color:'var(--text-secondary)', fontWeight:650, letterSpacing:'.04em', fontSize:15 }}>{title}</h2>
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
  const [activeNav,setActiveNav]=useState(()=>parseView(window.location.search))
  const [collapsed,setCollapsed]=useState(true)
  const menuRef=useRef(null),mainRef=useRef(null)
  const focusNext=useRef(false)
  useEffect(()=>{if(focusNext.current){focusNext.current=false;mainRef.current?.focus()}},[activeNav])
  function navigate(id){
    setCollapsed(true)
    if(id===activeNav){mainRef.current?.focus();return}
    focusNext.current=true
    window.history.pushState(window.history.state,'',window.location.pathname+'?'+viewSearch(window.location.search,id))
    setActiveNav(id)
  }
  const [language,setLanguage]=useState(()=>{try{return localStorage.getItem('intel-language')==='hi'?'hi':'en'}catch{return 'en'}})
  useEffect(()=>{document.documentElement.lang=language;try{localStorage.setItem('intel-language',language)}catch{}},[language])
  const t=(en,hi)=>language==='hi'?hi:en
  const [filters,setFilters]=useState(()=>filtersFromSearch(window.location.search))
  useEffect(()=>{
    const onPop=()=>{setFilters(filtersFromSearch(window.location.search));setActiveNav(parseView(window.location.search));setCollapsed(true)}
    window.addEventListener('popstate',onPop)
    return ()=>window.removeEventListener('popstate',onPop)
  },[])
  useEffect(()=>{window.history.replaceState(window.history.state,'',window.location.pathname+'?'+viewSearch(filterSearch(filters,window.location.search),activeNav)+window.location.hash)},[filters,activeNav])
  const { dash, crimes, records, trends, comparison, refreshing, failed, live, fetchedAt, retry } = useDashboardData(filters, activeNav)
  const mapComparison = comparison.map(row => ({ ...row, state: row._id, totalCrimes: row.total }))

  const renderContent = () => {
    switch (activeNav) {
      case 'home':
        return <OfficialOverview language={language} onExplore={()=>navigate('experimental')} onGeography={()=>navigate('official-map')} onCyber={()=>navigate('cyber')} onResearch={()=>navigate('research')}/>
      case 'official-map':
        return <PublishedGeo/>
      case 'experimental':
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
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,320px),1fr))', gap:20 }}>
            <Card title="ANNUAL CRIME COUNTS" icon="▦" badge={`FY ${filters.year}`}>
              <CrimeCalendar crimes={crimes} filters={filters} />
            </Card>
            <Card title="QUICK STATS" icon="◈">
              <QuickStats crimes={crimes} />
            </Card>
          </div>
        )

      case 'correlation':
        return <Card title={t("LITERACY REFERENCE","साक्षरता संदर्भ")} icon="∿" badge="PLFS 2023–24"><LiteracyCorrelation language={language} /></Card>

      case 'categories':
        return <Card title="CATEGORY BREAKDOWN" icon="◉"><CategoryDistribution data={crimes} /></Card>

      case 'cyber':
        return <Card title={t("CYBERCRIME EXPLORER","साइबर अपराध विश्लेषण")} icon="⌘"><CyberExplorer language={language} /></Card>
      case 'research':
        return <Card title="RESEARCH WORKSPACE" icon="◇"><ResearchWorkspace /></Card>
      case 'news':
        return <Card title={t("OFFICIAL NEWS SOURCES","आधिकारिक समाचार स्रोत")} icon="⊗"><NewsFeed language={language} /></Card>

      case 'records':
        return (
          <Card title="ALL RECORDS" icon="⊞" badge={`${records.length.toLocaleString()} ENTRIES`}>
            <DataExport records={records} filters={filters} live={live} refreshing={refreshing} failed={failed} fetchedAt={fetchedAt} />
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

  const experimental=usesExperimentalData(activeNav)
  const selected=navigation.find(n=>n.id===activeNav)||navigation[0]
  return (
    <div className="intel-shell">
      <a className="intel-skip" href="#main-content">{t('Skip to content','मुख्य सामग्री पर जाएँ')}</a>
      <aside className="intel-sidebar" onKeyDown={e=>{if(e.key==="Escape"&&!collapsed){setCollapsed(true);menuRef.current?.focus()}}}>
        <div className="intel-brand"><img src="/brand-logo.svg" alt="India Crime Intelligence" width="960" height="272" /></div>
        <div className="intel-tools">
          <button ref={menuRef} className="intel-button intel-mobile-menu" aria-expanded={!collapsed} aria-controls="intel-navigation" onClick={()=>setCollapsed(v=>!v)}>{t('Menu','मेनू')}</button>
          <label>{t('Language','भाषा')} <select aria-label={t("Navigation language","नेविगेशन की भाषा")} value={language} onChange={e=>setLanguage(e.target.value)}><option value="en">English</option><option value="hi">हिन्दी</option></select></label>
        </div>
        <nav id="intel-navigation" className="intel-nav" aria-label={t("Dashboard sections","डैशबोर्ड के अनुभाग")} data-collapsed={collapsed}>
          {[false,true].map(isExperimental=><div className="intel-nav-group" key={String(isExperimental)}>
            <h2>{isExperimental?t('Experimental analytics','प्रायोगिक विश्लेषण'):t('Published data & research','प्रकाशित डेटा और शोध')}</h2>
            {navigation.filter(n=>usesExperimentalData(n.id)===isExperimental).map(n=><button key={n.id} aria-current={activeNav===n.id?'page':undefined} onClick={()=>navigate(n.id)}><NavIcon id={n.id}/><span>{n[language]}</span></button>)}
          </div>)}
        </nav>
        <small>{t('Published references + experimental analytics','प्रकाशित संदर्भ और प्रायोगिक विश्लेषण')}</small>
        {language==='hi'&&<small>मुख्य प्रकाशित आँकड़े हिन्दी में उपलब्ध हैं; शोध उपकरण, मानचित्र, प्रायोगिक चार्ट और डाउनलोड की गई रिपोर्ट आंशिक या पूर्णतः अंग्रेज़ी में हैं।</small>}
      </aside>
      <main ref={mainRef} id="main-content" className="intel-main" tabIndex={-1}>
        <header className="intel-page-header"><div><p className="intel-breadcrumb">{t('INDIA','भारत')} / {experimental?t('ANALYTICS','विश्लेषण')+' / '+filters.year:t('REFERENCE / RESEARCH','संदर्भ / शोध')}</p><h1 className="intel-page-title">{selected[language]}</h1></div><span className={experimental?"intel-view-type intel-view-experimental":"intel-view-type"}>{experimental?t("Experimental data","प्रायोगिक डेटा"):t("Published data & research","प्रकाशित डेटा और शोध")}</span></header>
        {experimental&&<>
        <div role="status" className="intel-status">
          <span>{live?'Live response':'Saved data'} · {new Date(fetchedAt).toLocaleString('en-IN')}</span>
          {refreshing&&<span>Refreshing…</span>}
          {failed&&<><span>Refresh failed; showing available saved data.</span><button className="intel-button" onClick={retry}>Retry</button></>}
        </div>
        <aside className="intel-warning"><strong>{t('Data verification pending','डेटा सत्यापन बाकी है')}</strong><p>{t('Figures may include synthetic or unverified records. Do not use them as official NCRB statistics or safety assessments.','आँकड़े कृत्रिम या असत्यापित हो सकते हैं। इन्हें आधिकारिक अपराध आँकड़े या सुरक्षा का आकलन न मानें।')}</p></aside>
        <Filters filters={filters} setFilters={setFilters}/>
        </>}
        {activeNav==='trends'&&<p>Trend charts span all available years for the selected state and category.</p>}
        <OfflineStatus language={language}/>
        <SectionBoundary key={activeNav} language={language}><Suspense fallback={<div className="intel-loading" role="status"><img src="/app-icon.svg" alt="" width="36" height="36"/>{t('Loading section…','अनुभाग लोड हो रहा है…')}</div>}>{renderContent()}</Suspense></SectionBoundary>
        <footer className="intel-footer"><img src="/app-icon.svg" alt="" width="28" height="28"/><span>India Crime Intelligence · {experimental?t('Experimental data','प्रायोगिक डेटा'):t('Published references and research','प्रकाशित संदर्भ और शोध')} · v3</span></footer>
      </main>
      {experimental&&<SectionBoundary key={'assistant-'+activeNav} language={language}><Suspense fallback={null}><AIChatBot filters={filters} dash={dash}/></Suspense></SectionBoundary>}
      <HelplinePopup/>
    </div>
  )
}
