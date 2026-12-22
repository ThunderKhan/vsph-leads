import {useCallback,useEffect,useRef,useState} from 'react';
import {approveVersion,listVersions,previewEffect,proposeVersion,type KnowledgePage} from './api';
import './knowledge.css';

type Kind = 'service_catalog'|'exclusion_rules'|'targeting_rules'|'qualification_rules';
type Draft = {rows:{id:string;name:string;pattern:string;reason:string;sector:string}[];rubric:string;weights:Record<string,number>};

const KIND_META:Record<Kind,{label:string;singular:string;summary:string;scope:string}> = {
  service_catalog:{label:'Service catalog',singular:'service',summary:'Services the research workspace can qualify a business for.',scope:'Applied when a campaign qualifies a candidate.'},
  exclusion_rules:{label:'Exclusion rules',singular:'rule',summary:'Patterns the operator has decided to keep out of research.',scope:'Applied before discovery results enter research.'},
  targeting_rules:{label:'Targeting rules',singular:'sector',summary:'Sectors this team pursues in research and campaigns.',scope:'Informs campaign targeting defaults; it does not filter stored records.'},
  qualification_rules:{label:'Qualification rules',singular:'rubric',summary:'Factor weights used by the deterministic qualification rubric.',scope:'Applied to every new qualification; historical assessments keep their rubric.'},
};
const FACTORS:{key:string;label:string}[]= [
  {key:'improvement_need',label:'Improvement need'},
  {key:'service_fit',label:'Service fit'},
  {key:'commercial_potential',label:'Commercial potential'},
  {key:'contact_availability',label:'Contact availability'},
  {key:'evidence_quality',label:'Evidence quality'},
];
const KINDS:Kind[] = ['service_catalog','exclusion_rules','targeting_rules','qualification_rules'];
const RESERVED_RUBRIC = 'qualification-fixture-v1';
const operator = 'operator';

const blankDraft = ():Draft => ({rows:[{id:'',name:'',pattern:'',reason:'',sector:''}],rubric:'',weights:{}});
const texts = (value:unknown):Record<string,unknown>[] =>
  Array.isArray(value)?value.filter((item):item is Record<string,unknown>=>typeof item==='object'&&item!==null):[];

function approvedVersion(page:KnowledgePage|undefined){
  return page?.items.find(version=>version.approval_status==='approved');
}
function pendingVersion(page:KnowledgePage|undefined){
  return page?.items.find(version=>version.approval_status==='pending');
}

const withBlank = (rows:Draft['rows']):Draft['rows'] => rows.length?rows:blankDraft().rows;

function draftFrom(kind:Kind,content:Record<string,unknown>):Draft{
  if(kind==='service_catalog'){
    const services=texts(content.services);
    return {...blankDraft(),rows:withBlank(services.map(s=>({id:String(s.id??''),name:String(s.name??''),pattern:'',reason:'',sector:''})))};
  }
  if(kind==='exclusion_rules'){
    const rules=texts(content.rules);
    return {...blankDraft(),rows:withBlank(rules.map(r=>({id:String(r.id??''),name:'',pattern:String(r.pattern??''),reason:String(r.reason??''),sector:''})))};
  }
  if(kind==='targeting_rules'){
    const sectors=Array.isArray(content.sectors)?content.sectors.filter((s):s is string=>typeof s==='string'):[];
    return {...blankDraft(),rows:withBlank(sectors.map(sector=>({id:'',name:'',pattern:'',reason:'',sector})))};
  }
  const raw=typeof content.weights==='object'&&content.weights!==null?content.weights as Record<string,unknown>:{};
  const weights:Record<string,number>={};
  for(const {key} of FACTORS)weights[key]=typeof raw[key]==='number'?raw[key] as number:0;
  return {...blankDraft(),rubric:typeof content.rubric_version==='string'?content.rubric_version:'',weights};
}

// Mirrors the server contract so an operator sees the same rejection reason the API would return.
function validate(kind:Kind,draft:Draft):{content:Record<string,unknown>|null;problem:string}{
  if(kind==='service_catalog'){
    const rows=draft.rows.filter(r=>r.id.trim()||r.name.trim());
    if(!rows.length)return {content:null,problem:'Add at least one service with an identifier and a name.'};
    if(rows.some(r=>!r.id.trim()||!r.name.trim()))return {content:null,problem:'Every service needs both an identifier and a name.'};
    return {content:{services:rows.map(r=>({id:r.id.trim(),name:r.name.trim()}))},problem:''};
  }
  if(kind==='exclusion_rules'){
    const rows=draft.rows.filter(r=>r.id.trim()||r.pattern.trim()||r.reason.trim());
    if(!rows.length)return {content:null,problem:'Add at least one exclusion rule.'};
    if(rows.some(r=>!r.id.trim()||!r.pattern.trim()||!r.reason.trim()))return {content:null,problem:'Every rule needs an identifier, a pattern and a reason.'};
    return {content:{rules:rows.map(r=>({id:r.id.trim(),pattern:r.pattern.trim(),reason:r.reason.trim()}))},problem:''};
  }
  if(kind==='targeting_rules'){
    const sectors=[...new Set(draft.rows.map(r=>r.sector.trim()).filter(Boolean))];
    if(!sectors.length)return {content:null,problem:'Add at least one target sector.'};
    return {content:{sectors},problem:''};
  }
  const rubric=draft.rubric.trim();
  if(!/^[A-Za-z0-9_-]{1,80}$/.test(rubric))return {content:null,problem:'Rubric version must be 1–80 characters of letters, digits, hyphen or underscore.'};
  const weights:Record<string,number>={};
  for(const {key} of FACTORS){
    const value=draft.weights[key];
    if(!Number.isInteger(value)||value<0||value>100)return {content:null,problem:'Weights are whole numbers between 0 and 100.'};
    weights[key]=value;
  }
  const total=FACTORS.reduce((sum,{key})=>sum+weights[key],0);
  if(total!==100)return {content:null,problem:`Weights total ${total}; they must total exactly 100.`};
  if(rubric===RESERVED_RUBRIC)return {content:null,problem:'That rubric identifier is reserved for the original fixture weights; choose a new identifier.'};
  return {content:{rubric_version:rubric,weights},problem:''};
}

function ContentView({kind,content}:{kind:Kind;content:Record<string,unknown>}){
  if(kind==='service_catalog'){
    const services=texts(content.services);
    return <table className="kn-table"><thead><tr><th scope="col">Identifier</th><th scope="col">Service</th></tr></thead>
      <tbody>{services.map((s,i)=><tr key={i}><td><code>{String(s.id??'')}</code></td><td>{String(s.name??'')}</td></tr>)}</tbody></table>;
  }
  if(kind==='exclusion_rules'){
    const rules=texts(content.rules);
    return <table className="kn-table"><thead><tr><th scope="col">Identifier</th><th scope="col">Pattern</th><th scope="col">Reason</th></tr></thead>
      <tbody>{rules.map((r,i)=><tr key={i}><td><code>{String(r.id??'')}</code></td><td><code>{String(r.pattern??'')}</code></td><td>{String(r.reason??'')}</td></tr>)}</tbody></table>;
  }
  if(kind==='targeting_rules'){
    const sectors=Array.isArray(content.sectors)?content.sectors:[];
    return <ul className="kn-chips">{sectors.map((sector,i)=><li key={i}>{String(sector)}</li>)}</ul>;
  }
  const weights=typeof content.weights==='object'&&content.weights!==null?content.weights as Record<string,unknown>:{};
  return <div className="kn-weights">
    <p className="kn-rubric">Rubric <code>{String(content.rubric_version??'—')}</code></p>
    <ul>{FACTORS.map(({key,label})=>{
      const value=typeof weights[key]==='number'?weights[key] as number:0;
      return <li key={key}><span>{label}</span><span className="kn-weight-track" aria-hidden="true"><span style={{width:value+'%'}}/></span><strong>{value}</strong></li>;
    })}</ul>
  </div>;
}

function DraftEditor({kind,draft,onChange,disabled,problem}:{kind:Kind;draft:Draft;onChange:(next:Draft)=>void;disabled:boolean;problem:string}){
  const setRow=(index:number,key:'id'|'name'|'pattern'|'reason'|'sector',value:string)=>{
    onChange({...draft,rows:draft.rows.map((row,i)=>i===index?{...row,[key]:value}:row)});
  };
  const removeRow=(index:number)=>onChange({...draft,rows:draft.rows.filter((_,i)=>i!==index)});
  const addRow=()=>onChange({...draft,rows:[...draft.rows,{id:'',name:'',pattern:'',reason:'',sector:''}]});
  if(kind==='targeting_rules'){
    return <div className="kn-editor">
      <ul className="kn-edit-rows">{draft.rows.map((row,index)=>
        <li key={index}><label className="kn-field"><span className="kn-sr-only">Sector {index+1}</span>
          <input value={row.sector} disabled={disabled} placeholder="e.g. dental clinics" onChange={e=>setRow(index,'sector',e.target.value)}/></label>
          <button type="button" className="kn-icon" disabled={disabled||draft.rows.length===1} aria-label={'Remove sector '+(index+1)} onClick={()=>removeRow(index)}>Remove</button></li>)}
      </ul>
      <button type="button" className="kn-secondary" disabled={disabled} onClick={addRow}>Add sector</button>
      {problem&&<p className="kn-problem" role="status">{problem}</p>}
    </div>;
  }
  if(kind==='qualification_rules'){
    const total=FACTORS.reduce((sum,{key})=>sum+(draft.weights[key]??0),0);
    return <div className="kn-editor">
      <label className="kn-field"><span>Rubric version</span>
        <input value={draft.rubric} disabled={disabled} maxLength={80} placeholder="e.g. q1-2026" onChange={e=>onChange({...draft,rubric:e.target.value})}/></label>
      <ul className="kn-edit-rows kn-weight-rows">{FACTORS.map(({key,label})=>
        <li key={key}><label className="kn-field"><span>{label}</span>
          <input type="number" min={0} max={100} step={1} disabled={disabled} value={draft.weights[key]??0}
            onChange={e=>onChange({...draft,weights:{...draft.weights,[key]:e.target.value===''?0:Number(e.target.value)}})}/></label></li>)}
      </ul>
      <p className={'kn-total'+(total===100?' is-valid':'')} role="status">Total weight {total} / 100</p>
      {problem&&<p className="kn-problem" role="status">{problem}</p>}
    </div>;
  }
  const columns=kind==='service_catalog'
    ?[{key:'id' as const,label:'Identifier',placeholder:'e.g. website-modernization'},{key:'name' as const,label:'Service name',placeholder:'e.g. Website modernization'}]
    :[{key:'id' as const,label:'Identifier',placeholder:'e.g. blocked-domain'},{key:'pattern' as const,label:'Pattern',placeholder:'e.g. *.malicious.test'},{key:'reason' as const,label:'Reason',placeholder:'Why this pattern is excluded'}];
  return <div className="kn-editor">
    <ul className="kn-edit-rows">{draft.rows.map((row,index)=>
      <li key={index} className="kn-edit-row">
        {columns.map(column=><label className="kn-field" key={column.key}><span>{column.label}</span>
          <input value={row[column.key]} disabled={disabled} placeholder={column.placeholder} onChange={e=>setRow(index,column.key,e.target.value)}/></label>)}
        <button type="button" className="kn-icon" disabled={disabled||draft.rows.length===1} aria-label={'Remove row '+(index+1)} onClick={()=>removeRow(index)}>Remove</button>
      </li>)}
    </ul>
    <button type="button" className="kn-secondary" disabled={disabled} onClick={addRow}>{kind==='service_catalog'?'Add service':'Add rule'}</button>
    {problem&&<p className="kn-problem" role="status">{problem}</p>}
  </div>;
}

export function KnowledgeSection({compact=false}:{compact?:boolean}={}){
  const [pages,setPages]=useState<Record<string,KnowledgePage|undefined>>({});
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [busy,setBusy]=useState(false);
  const [kind,setKind]=useState<Kind>('service_catalog');
  const [draft,setDraft]=useState<Draft|null>(null);
  const [approving,setApproving]=useState(false);
  const [reason,setReason]=useState('');
  const [effect,setEffect]=useState<{summary:string;recompute:boolean}|null>(null);
  const mutation=useRef<AbortController|null>(null);

  const load=useCallback((signal:AbortSignal)=>Promise.all(KINDS.map(k=>listVersions(k,signal).then(page=>[k,page] as [string,KnowledgePage]))),[]);

  useEffect(()=>{
    const controller=new AbortController();
    setLoading(true);setError('');
    load(controller.signal).then(results=>{
      if(controller.signal.aborted)return;
      const next:Record<string,KnowledgePage>={};
      for(const [key,page] of results)next[key]=page;
      setPages(next);setLoading(false);
    }).catch(()=>{
      if(controller.signal.aborted)return;
      setError('Knowledge versions could not be loaded.');setLoading(false);
    });
    return ()=>controller.abort();
  },[load]);
  useEffect(()=>()=>mutation.current?.abort(),[]);

  useEffect(()=>{
    const controller=new AbortController();
    setEffect(null);
    previewEffect(kind,controller.signal).then(value=>{
      if(!controller.signal.aborted)setEffect({summary:value.impact_summary,recompute:value.recompute_required});
    }).catch(()=>{if(!controller.signal.aborted)setEffect(null);});
    return ()=>controller.abort();
  },[kind]);

  const approved=approvedVersion(pages[kind]);
  const pending=pendingVersion(pages[kind]);
  const validation=draft?validate(kind,draft):{content:null,problem:''};
  const meta=KIND_META[kind];

  function selectKind(next:Kind){
    setKind(next);setDraft(null);setApproving(false);setReason('');setNotice('');setError('');
  }
  function startEdit(source?:Record<string,unknown>|null){
    setDraft(draftFrom(kind,source??approved?.content??{}));setApproving(false);setNotice('');setError('');
  }

  async function propose(){
    if(!draft||busy||mutation.current||!validation.content)return;
    const controller=new AbortController();
    mutation.current=controller;setBusy(true);setError('');setNotice('');
    try{
      const version=await proposeVersion(kind,validation.content,'v1',operator,controller.signal);
      if(controller.signal.aborted)return;
      setPages(previous=>{
        const page=previous[kind];
        const items=page?[version,...page.items.filter(item=>item.id!==version.id)]:[version];
        return {...previous,[kind]:{items,total:items.length,limit:100,offset:0}};
      });
      setDraft(null);
      setNotice(`Proposed ${meta.label.toLowerCase()} v${version.version}. It stays pending until a human approves it.`);
    }catch{
      if(!controller.signal.aborted)setError('The version was rejected. Check the fields and try again.');
    }finally{
      if(!controller.signal.aborted){setBusy(false);mutation.current=null;}
    }
  }

  async function approve(){
    if(!pending||busy||mutation.current)return;
    const controller=new AbortController();
    mutation.current=controller;setBusy(true);setError('');setNotice('');
    try{
      const version=await approveVersion(kind,pending.version,operator,reason.trim()||null,controller.signal);
      if(controller.signal.aborted)return;
      setPages(previous=>{
        const page=previous[kind];
        if(!page)return previous;
        return {...previous,[kind]:{...page,items:page.items.map(item=>item.version===version.version?version:(item.approval_status==='approved'?{...item,approval_status:'superseded' as const}:item))}};
      });
      setApproving(false);setReason('');
      setNotice(`Approved ${meta.label.toLowerCase()} v${version.version}. Earlier versions remain in the history.`);
    }catch{
      if(!controller.signal.aborted)setError('The version could not be approved.');
    }finally{
      if(!controller.signal.aborted){setBusy(false);mutation.current=null;}
    }
  }

  const history=pages[kind]?.items??[];

  return <div className={'knowledge-page'+(compact?' is-compact':'')} aria-busy={loading||busy}>
    {compact?<div className="kn-compact-bar"><h3>Qualification knowledge</h3>
      <button type="button" className="kn-secondary" disabled={busy||Boolean(draft)} onClick={()=>startEdit()}>Propose version</button></div>:<header className="kn-header">
      <div className="kn-heading">
        <p className="kn-lede">Approved rules the research workspace applies. Approved versions are immutable; a proposal is created as a new pending version.</p>
      </div>
      <button type="button" className="kn-primary" disabled={busy||Boolean(draft)} onClick={()=>startEdit()}>Propose version</button>
    </header>}
    {error&&<p className="kn-notice is-error" role="alert">{error}<button type="button" className="kn-secondary" onClick={()=>{setError('');setLoading(true);setPages({});}}>Reload</button></p>}
    {notice&&<p className="kn-notice" role="status">{notice}</p>}
    <div className="kn-layout">
      <nav className="kn-kinds" aria-label="Knowledge kinds">
        <h2>Rule sets</h2>
        <ul>{KINDS.map(item=>{
          const current=approvedVersion(pages[item]);
          const waiting=pendingVersion(pages[item]);
          return <li key={item}>
            <button type="button" aria-label={KIND_META[item].label} aria-current={kind===item?'true':undefined}
              title={`${KIND_META[item].label} · ${current?`approved v${current.version}`:'no approved version'}${waiting?' · 1 pending approval':''}`}
              onClick={()=>selectKind(item)}>
              <span className="kn-kind-name">{KIND_META[item].label}</span>
              <span className="kn-kind-meta">{current?`v${current.version}`:'No version'}{waiting?' · 1 pending':''}</span>
            </button>
          </li>;
        })}</ul>
      </nav>
      <section className="kn-document" aria-label={meta.label}>
        <header className="kn-document-head">
          <div>
            <h2>{meta.label}</h2>
            <p>{meta.summary}</p>
          </div>
          {approved?<span className="kn-badge is-approved">Approved v{approved.version}</span>:<span className="kn-badge">No approved version</span>}
        </header>
        {loading&&!pages[kind]?<div className="kn-skeleton" aria-hidden="true"><span/><span/><span/></div>:null}
        {!loading&&!approved&&!pending?<div className="kn-empty">
          <h3>No approved {meta.label.toLowerCase()} yet</h3>
          <p>Research runs use built-in fixture values until a version is approved. Propose a version to record this team's rules.</p>
          <button type="button" className="kn-primary" disabled={busy||Boolean(draft)} onClick={()=>startEdit({})}>Propose first version</button>
        </div>:null}
        {approved?<div className="kn-block">
          <div className="kn-block-head"><h3>Approved content</h3><span>{new Date(approved.created_at).toLocaleString()} · approved by {approved.operator}</span></div>
          <ContentView kind={kind} content={approved.content}/>
          <p className="kn-footnote">{meta.scope} Digest <code>{approved.digest.slice(0,12)}</code></p>
        </div>:null}
        {pending?<div className="kn-block is-pending">
          <div className="kn-block-head"><h3>Pending version v{pending.version}</h3><span>Proposed {new Date(pending.created_at).toLocaleString()} by {pending.operator}</span></div>
          <ContentView kind={kind} content={pending.content}/>
          {approving?<div className="kn-confirm">
            <label className="kn-field"><span>Approval note (optional)</span>
              <input value={reason} maxLength={200} disabled={busy} onChange={e=>setReason(e.target.value)} placeholder="Why this version is approved"/></label>
            <div className="kn-confirm-actions">
              <button type="button" className="kn-primary" disabled={busy} onClick={()=>void approve()}>{busy?'Approving…':`Approve v${pending.version}`}</button>
              <button type="button" className="kn-secondary" disabled={busy} onClick={()=>{setApproving(false);setReason('');}}>Keep pending</button>
            </div>
            <p className="kn-footnote">Approving supersedes v{approved?.version??'—'} for this rule set. History stays immutable.</p>
          </div>:<div className="kn-actions">
            <button type="button" className="kn-primary" disabled={busy} onClick={()=>{setApproving(true);setNotice('');}}>Review and approve</button>
            <button type="button" className="kn-secondary" disabled={busy||Boolean(draft)} onClick={()=>startEdit(pending.content)}>Edit as new proposal</button>
          </div>}
        </div>:null}
        {draft?<div className="kn-block is-editing" aria-label="New proposal">
          <div className="kn-block-head"><h3>{approved?`Proposed replacement for v${approved.version}`:'First version'}</h3><span>{meta.scope}</span></div>
          <DraftEditor kind={kind} draft={draft} onChange={setDraft} disabled={busy} problem={validation.problem}/>
          <div className="kn-actions">
            <button type="button" className="kn-primary" disabled={busy||!validation.content} onClick={()=>void propose()}>{busy?'Proposing…':'Propose version'}</button>
            <button type="button" className="kn-secondary" disabled={busy} onClick={()=>setDraft(null)}>Cancel</button>
          </div>
        </div>:null}
        {effect?<p className="kn-footnote kn-effect">Effect of a new version: {effect.summary}{effect.recompute?' Existing assessments keep their recorded rubric.':''}</p>:null}
        <div className="kn-block kn-history">
          <div className="kn-block-head"><h3>Version history</h3><span>{history.length} recorded</span></div>
          {history.length===0?<p className="kn-footnote">No versions recorded for this rule set.</p>:
            <table className="kn-table kn-history-table">
              <thead><tr><th scope="col">Version</th><th scope="col">Status</th><th scope="col">Operator</th><th scope="col">Created</th><th scope="col">Digest</th></tr></thead>
              <tbody>{history.map(version=><tr key={version.id}>
                <td>v{version.version}</td>
                <td><span className={'kn-status is-'+version.approval_status}>{version.approval_status}</span></td>
                <td>{version.operator}</td>
                <td>{new Date(version.created_at).toLocaleString()}</td>
                <td><code title={version.digest}>{version.digest.slice(0,12)}</code></td>
              </tr>)}</tbody>
            </table>}
        </div>
      </section>
    </div>
  </div>;
}
