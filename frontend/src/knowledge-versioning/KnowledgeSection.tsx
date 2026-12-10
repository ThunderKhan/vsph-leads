import {useCallback,useEffect,useRef,useState} from 'react';
import {kinds,approveVersion,listVersions,previewEffect,proposeVersion,type KnowledgePage,type KnowledgeVersionRead} from './api';

const label = (value:string) => value.replaceAll('_',' ');
const kindLabel = (value:string) => value.replaceAll('_',' ');

export function KnowledgeSection() {
  const [pages,setPages]=useState<Record<string,KnowledgePage|null>>({});
  const [previews,setPreviews]=useState<Record<string,{affected_scope:string;impact_summary:string;recompute_required:boolean}|null>>({});
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [busy,setBusy]=useState(false);
  const [attempt,setAttempt]=useState(0);
  const [selectedKind,setSelectedKind]=useState<string>(kinds[0]);
  const [proposeContent,setProposeContent]=useState<string>('');
  const [contentSchema,setContentSchema]=useState<string>('');
  const [approveVersionNum,setApproveVersionNum]=useState<number|undefined>(undefined);
  const [approveReason,setApproveReason]=useState<string>('');
  const mutation=useRef<AbortController|null>(null);

  const load=useCallback((signal:AbortSignal)=>Promise.all(kinds.map(kind=>
    listVersions(kind,signal).then(page=>[kind,page] as [string,KnowledgePage])
  )), []);

  useEffect(()=>{
    const controller=new AbortController();
    setLoading(true);setError('');
    load(controller.signal).then(results=>{
      if(controller.signal.aborted)return;
      const next:Record<string,KnowledgePage|null>={};
      results.forEach(([kind,page])=>{next[kind]=page;});
      setPages(next);
      setLoading(false);
    }).catch(()=>{
      if(controller.signal.aborted)return;
      setError('Knowledge versions could not be loaded.');setLoading(false);
    });
    return ()=>controller.abort();
  },[load,attempt]);
  useEffect(()=>()=>mutation.current?.abort(),[]);

  const loadPreview=useCallback(async(kind:string,signal:AbortSignal)=>{
    try{
      const preview=await previewEffect(kind,signal);
      setPreviews(previous=>({...previous,[kind]:{
        affected_scope:preview.affected_scope,
        impact_summary:preview.impact_summary,
        recompute_required:preview.recompute_required,
      }}));
    }catch{/* keep last preview state */}
  },[]);

  useEffect(()=>{
    const controller=new AbortController();
    kinds.forEach(kind=>void loadPreview(kind,controller.signal));
    return ()=>controller.abort();
  },[]);

  const currentVersion=(kind:string)=>pages[kind]?.items.find((v:KnowledgeVersionRead)=>v.approval_status==='approved');

  async function propose(){
    if(busy||mutation.current)return;
    if(!selectedKind)return;
    let content:Record<string,unknown>;
    try{content=JSON.parse(proposeContent||'{}');}catch{
      setNotice('Content must be valid JSON.');return;
    }
    const controller=new AbortController();
    mutation.current=controller;setBusy(true);setError('');setNotice('');
    try{
      const version=await proposeVersion(selectedKind,content,contentSchema||'knowledge-v1','operator',controller.signal);
      if(controller.signal.aborted)return;
      setPages(previous=>({...previous,[selectedKind]:previous[selectedKind]?{...previous[selectedKind],items:[version,...previous[selectedKind].items.filter((v:KnowledgeVersionRead)=>v.id!==version.id)],total:(previous[selectedKind].total||0)+1}:null}));
      setProposeContent('');setContentSchema('');
      setNotice(`Proposed ${kindLabel(selectedKind)} v${version.version}.`);
    }catch{
      if(!controller.signal.aborted)setError('Version could not be proposed.');
    }finally{
      if(!controller.signal.aborted){setBusy(false);mutation.current=null;}
    }
  }

  async function approve(){
    if(busy||mutation.current||approveVersionNum===undefined)return;
    const controller=new AbortController();
    mutation.current=controller;setBusy(true);setError('');setNotice('');
    try{
      const version=await approveVersion(selectedKind,approveVersionNum,'operator',approveReason.trim()||null,controller.signal);
      if(controller.signal.aborted)return;
      setPages(previous=>({...previous,[selectedKind]:previous[selectedKind]?{...previous[selectedKind],items:previous[selectedKind].items.map((v:KnowledgeVersionRead)=>v.version===version.version?version:v)}:null}));
      setApproveVersionNum(undefined);setApproveReason('');
      setNotice(`Approved ${kindLabel(selectedKind)} v${version.version}.`);
    }catch{
      if(!controller.signal.aborted)setError('Version could not be approved.');
    }finally{
      if(!controller.signal.aborted){setBusy(false);mutation.current=null;}
    }
  }

  return <section aria-label="Knowledge versioning" aria-busy={loading||busy}>
    <h3>Knowledge versioning</h3>
    <p>Versioned service catalog, exclusion and rule definitions. Propose a new version, approve it, and inspect the effect before it is used by future campaigns.</p>
    {loading&&<p role="status">Loading knowledge versions…</p>}
    {error&&(
      <>
        <p role="alert">{error}</p>
        <button className="secondary" onClick={()=>setAttempt(n=>n+1)}>Retry knowledge versions</button>
      </>
    )}
    {!loading&&(
      <>
        <h4>Knowledge catalogs</h4>
        {kinds.map(kind=>{const page=pages[kind];const current=currentVersion(kind);const preview=previews[kind];return (
          <section key={kind} className="evidence profile-source">
            <h4>{kindLabel(kind)}</h4>
            <dl>
              <dt>Current approved</dt><dd>{current?`v${current.version} · ${current.operator} · ${current.created_at}`:'None yet'}</dd>
              <dt>Total versions</dt><dd>{page?.total??0}</dd>
            </dl>
            <p>Preview: {preview?preview.impact_summary:'Loading…'}</p>
            {page?.items.length?<ul className="profile-observations">
              {page.items.map((v:KnowledgeVersionRead)=><li key={v.id}>
                <strong>v{v.version}</strong> · {label(v.approval_status)}
                <span>· {v.operator} · <time dateTime={v.created_at}>{v.created_at}</time></span>
                {!v.approved_at&&<button className="secondary" disabled={busy} onClick={()=>{
                  setApproveVersionNum(v.version);setSelectedKind(kind);setApproveReason('');setNotice('');
                }}>Approve</button>}
              </li>)}</ul> : <p>No versions yet.</p>}
            {page?.items.length?<details><summary>Version history</summary>
              <ul className="profile-observations">{page.items.map((v:KnowledgeVersionRead)=><li key={v.id}>
                <strong>v{v.version}</strong> · {label(v.approval_status)} · {v.content_schema}
                <span>· digest {v.digest.slice(0,12)}…</span>
              </li>)}</ul>
            </details> : null}
          </section>
        );})}
      </>
    )}
    <h4>Propose a new version</h4>
    <div className="evidence profile-source">
      <label>Kind <select disabled={busy} value={selectedKind} onChange={e=>setSelectedKind(e.target.value)}>
        {kinds.map(k=><option value={k} key={k}>{kindLabel(k)}</option>)}</select></label>
      <p><label>Content schema <input type="text" disabled={busy} value={contentSchema}
        onChange={e=>setContentSchema(e.target.value)} placeholder="knowledge-v1"/></label></p>
      <p><label>Content (JSON) <textarea disabled={busy} value={proposeContent}
        onChange={e=>setProposeContent(e.target.value)} rows={4}
        placeholder='{"services":[{"id":"web-modernization","name":"Website modernization"}]}'/></label></p>
      <button disabled={busy||!selectedKind} onClick={propose}>
        {busy?'Proposing…':'Propose version'}
      </button>
      {notice&&<p role="status">{notice}</p>}
    </div>
    <h4>Approve a pending version</h4>
    <div className="evidence profile-source">
      <p>Approving supersedes the previously approved version for this kind. History is immutable.</p>
      <label>Version to approve <select disabled={busy} value={approveVersionNum??''} onChange={e=>{
        const v=Number(e.target.value);setApproveVersionNum(isNaN(v)?undefined:v);setNotice('');
      }}>
        <option value="">Select version</option>
        {pages[selectedKind]?.items.filter((v:KnowledgeVersionRead)=>v.approval_status!=='approved').map((v:KnowledgeVersionRead)=>
          <option value={v.version} key={v.id}>v{v.version} · {label(v.approval_status)}</option>)}</select></label>
      <p><label>Reason (optional) <input type="text" disabled={busy} value={approveReason}
        onChange={e=>setApproveReason(e.target.value)} placeholder="Why approve this version?"/></label></p>
      <button disabled={busy||approveVersionNum===undefined} onClick={approve}>
        {busy?'Approving…':'Approve version'}
      </button>
      {notice&&<p role="status">{notice}</p>}
    </div>
  </section>;
}
