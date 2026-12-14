import {useEffect, useRef, useState} from 'react';
import {Discover} from '../discovery/Discover';
import {Overview, type OverviewNavigation} from './Overview';
import {Campaigns} from '../campaign-journey/Campaigns';
import {KnowledgeSection} from '../knowledge-versioning/KnowledgeSection';
import {AssistantSection} from '../features/assistant/AssistantSection';
import {OperationsSection} from '../features/operations/OperationsSection';
import type {DraftRequest} from '../skill-draft/api';
import './overview.css';
import {makePreviewData} from './previewData';

type Surface='overview'|'discover'|'campaigns'|'knowledge'|'assistant'|'operations';
const destinations: {id: Surface; label: string; path: string}[] = [
  {id:'overview',label:'Overview',path:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'},
  {id:'discover',label:'Discover',path:'M21 21l-5-5 M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0'},
  {id:'campaigns',label:'Campaigns',path:'M3 11v4h4l12 5V4L7 9H3z M7 15l2 6'},
  {id:'knowledge',label:'Knowledge',path:'M4 4h7a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H4z M14 7a3 3 0 0 1 3-3h3v14h-3a3 3 0 0 0-3 3'},
  {id:'assistant',label:'Assistant',path:'M4 4h16v12H9l-5 4z M8 9h8 M8 12h5'},
  {id:'operations',label:'Operations',path:'M4 6h16 M4 12h16 M4 18h16 M8 3v6 M16 9v6 M10 15v6'},
];
const view = ():Surface => {
  const params=new URL(window.location.href).searchParams;
  const value=params.get('view');
  if(value==='overview'||value==='discover'||value==='campaigns'||value==='knowledge'||value==='assistant'||value==='operations')return value;
  // Preserve bookmarked legacy Discover URLs while making a fresh visit Overview.
  return ['q','offset','company','section','run'].some(key=>params.has(key))?'discover':'overview';
};
const selectedCampaign=()=>{
  const id=new URL(window.location.href).searchParams.get('campaign');
  return id&&/^[A-Za-z0-9_-]{1,80}$/.test(id)?id:undefined;
};

export function WorkspaceApp() {
  const [previewData] = useState(()=>window.location.pathname.replace(/\/$/,'')==='/preview'?makePreviewData():undefined);
  const [previewSelection,setPreviewSelection] = useState<string|null>(null);
  const [sidebarCollapsed,setSidebarCollapsed] = useState(()=>{
    try {return window.localStorage.getItem('vsph.sidebar.collapsed')==='true';}
    catch {return false;}
  });
  useEffect(()=>{
    try {window.localStorage.setItem('vsph.sidebar.collapsed',String(sidebarCollapsed));}
    catch { /* Navigation still works if storage is unavailable. */ }
  },[sidebarCollapsed]);
  const [surface, setSurface] = useState<Surface>(()=>previewData?'overview':view());
  const [compareOpen, setCompareOpen] = useState(false);
  const [campaignSkill,setCampaignSkill]=useState<DraftRequest|undefined>();
  const [campaignKey,setCampaignKey]=useState(0);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const pop = () => {if(previewData)return;setSurface(view());setCampaignSkill(undefined);setCampaignKey(n=>n+1);};
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, [previewData]);
  function navigate(next: Surface, target?: {id: string; section: string; runId?: string}) {
    if(previewData){
      const company=target&&previewData.recent_companies.find(c=>c.id===target.id);
      setPreviewSelection(company&&target?company.business_name+' · '+target.section+(target.runId?' · '+target.runId:''):next==='overview'?null:'This destination is outside the read-only preview.');
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.set('view',next);
    if (target) {
      setCompareOpen(false);
      url.searchParams.set('company', target.id);
      url.searchParams.set('section', target.section);
      if (target.runId) url.searchParams.set('run', target.runId);
      else url.searchParams.delete('run');
    }
    if (url.href !== window.location.href) window.history.pushState(null, '', url);
    setSurface(next);
    window.scrollTo(0, 0);
    nav.current?.querySelector<HTMLButtonElement>(`[data-view="${next}"]`)?.focus({preventScroll: true});
  }
  const callbacks: OverviewNavigation = {
    onDiscover: () => navigate('discover'),
    onOperations: () => navigate('operations'),
    onCompany: (id, section) => navigate('discover', {id, section}),
    onRun: (id, runId, handler) => navigate('discover', {id, runId:handler==='synthetic_browser_audit_v1'?undefined:runId, section:
      handler === 'synthetic_contact_research_v1' ? 'Contacts' :
      handler === 'synthetic_adaptive_research_v1' ? 'Investigation' : 'Audit'})
  };
  return <div className="workspace-shell" data-sidebar={sidebarCollapsed?'collapsed':'expanded'}>
    <a className="workspace-skip" href="#workspace-content">Skip to content</a>
    <aside className="workspace-sidebar">
      <div className="workspace-brand">
        <div className="workspace-brand-copy">
          <img className="workspace-brand-full" src="/branding/vsph-logo.svg" alt="VSPH" width="154" height="58" />
          <img className="workspace-brand-mark" src="/branding/vsph-mark.svg" alt="VSPH" width="36" height="38" />
        </div>
        <button type="button" className="workspace-toggle secondary" aria-label={sidebarCollapsed?'Expand sidebar':'Collapse sidebar'} title={sidebarCollapsed?'Expand sidebar':'Collapse sidebar'} aria-expanded={!sidebarCollapsed} aria-controls="workspace-navigation" onClick={()=>setSidebarCollapsed(value=>!value)}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/><path className="workspace-toggle-chevron" d="m16 9-3 3 3 3"/></svg>
        </button>
      </div>
      <nav id="workspace-navigation" className="workspace-nav" aria-label="Workspace navigation" ref={nav}>
        {destinations.map(({id,label,path}) => <button key={id} data-view={id} className="secondary"
          aria-label={'Workspace '+label} title={sidebarCollapsed?label:undefined} aria-current={surface === id ? 'page' : undefined}
          onClick={() => {if(id==='campaigns') setCampaignSkill(undefined); navigate(id);}}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={path}/></svg>
          <span className="workspace-nav-label">{label}</span>
        </button>)}
      </nav>
    </aside>
    <div className="workspace-body">
      {surface!=='overview'&&<header className="workspace-topbar"><strong>{destinations.find(item=>item.id===surface)?.label}</strong></header>}
      <div id="workspace-content" className="workspace-content" tabIndex={-1}>
    {surface==='overview'?<Overview {...callbacks} previewData={previewData}/>:surface==='campaigns'?
      <Campaigns key={campaignKey} initialSkill={campaignSkill} initialRunId={campaignSkill?undefined:selectedCampaign()}
        onCompany={id=>navigate('discover',{id,section:'Opportunity'})}/>:
      surface==='knowledge'?<KnowledgeSection/>:
      surface==='assistant'?<AssistantSection/>:
      surface==='operations'?<OperationsSection/>:
      <Discover compareOpen={compareOpen} setCompareOpen={setCompareOpen} onCampaign={skill=>{
        setCampaignSkill(skill);setCampaignKey(n=>n+1);navigate('campaigns');
      }}/>}

      {previewData&&previewSelection&&<aside className="ov-preview-inspector" role="status"><div><strong>Preview selection</strong><p>{previewSelection}</p><small>Example only. No live record was opened.</small></div><button className="secondary" onClick={()=>setPreviewSelection(null)}>Close</button></aside>}
      </div>
    </div>
  </div>;
}
