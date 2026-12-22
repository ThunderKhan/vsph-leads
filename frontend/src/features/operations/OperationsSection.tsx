import {useCallback,useEffect,useRef,useState} from 'react';
import {ProviderSettings} from '../../provider-settings/ProviderSettings';
import {listDrafts} from '../../campaign-journey/api';
import {operationsHealth,operationsBackup,operationsRestore,listSchedules,createSchedule as createScheduleApi,enableSchedule,disableSchedule,runDueSchedules,type Schedule,type HealthView} from './api';
import './operations.css';

const label = (value:string) => value.replaceAll('_',' ');
const stamp = (value:string|null) => value ? new Date(value).toLocaleString() : '—';

export function OperationsSection({compact=false}:{compact?:boolean}={}) {
  const [health,setHealth]=useState<HealthView|null>(null);
  const [schedules,setSchedules]=useState<Schedule[]>([]);
  const [drafts,setDrafts]=useState<{id:string;name:string;revision:number}[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [busy,setBusy]=useState(false);
  const [attempt,setAttempt]=useState(0);
  const [backupDir,setBackupDir]=useState<string>('.vsph-leads/backups');
  const [restorePath,setRestorePath]=useState<string>('');
  const [confirmRestore,setConfirmRestore]=useState(false);
  const [scheduleCampaignId,setScheduleCampaignId]=useState<string>('');
  const [scheduleRevision,setScheduleRevision]=useState<number>(1);
  const [scheduleTimezone,setScheduleTimezone]=useState<string>('UTC');
  const [scheduleRecurrence,setScheduleRecurrence]=useState<string>('daily 02:00');
  const [scheduleMissedPolicy,setScheduleMissedPolicy]=useState<'skip'|'catchup'>('skip');
  const [showScheduleForm,setShowScheduleForm]=useState(false);
  const mutation=useRef<AbortController|null>(null);

  const loadHealth=useCallback((signal:AbortSignal)=>{
    operationsHealth(signal).then(h=>{if(!signal.aborted)setHealth(h);})
      .catch(()=>{if(!signal.aborted)setError('Health check unavailable.');});
  },[]);

  const loadSchedules=useCallback((signal:AbortSignal)=>{
    listSchedules(signal).then(s=>{if(!signal.aborted)setSchedules(s);})
      .catch(()=>{if(!signal.aborted)setError('Schedules unavailable.');});
  },[]);

  const loadDrafts=useCallback((signal:AbortSignal)=>{
    listDrafts(signal,0).then(page=>{
      if(signal.aborted)return;
      setDrafts(page.items.map(d=>({id:d.id,name:d.request.name,revision:d.revision})));
    }).catch(()=>{if(!signal.aborted)setDrafts([]);});
  },[]);

  useEffect(()=>{
    setLoading(true);setError('');
    const controller=new AbortController();
    loadHealth(controller.signal);
    loadSchedules(controller.signal);
    loadDrafts(controller.signal);
    setLoading(false);
    return ()=>controller.abort();
  },[loadHealth,loadSchedules,loadDrafts,attempt]);
  useEffect(()=>()=>mutation.current?.abort(),[]);

  async function backup(){
    if(busy||mutation.current)return;
    const controller=new AbortController();
    mutation.current=controller;setBusy(true);setError('');setNotice('');
    try{
      const result=await operationsBackup(backupDir,controller.signal);
      if(controller.signal.aborted)return;
      setNotice(`Backup created at ${result.database_path} with ${result.artifact_manifest.length} stored artifacts.`);
    }catch{
      if(!controller.signal.aborted)setError('Backup failed.');
    }finally{
      if(!controller.signal.aborted){setBusy(false);mutation.current=null;}
    }
  }

  async function restore(){
    if(busy||mutation.current||!restorePath||!confirmRestore)return;
    const controller=new AbortController();
    mutation.current=controller;setBusy(true);setError('');setNotice('');
    try{
      const result=await operationsRestore(restorePath,false,controller.signal);
      if(controller.signal.aborted)return;
      setNotice(`Validated an isolated copy at ${result.restored_to}. The active workspace was not changed.`);
      setConfirmRestore(false);
    }catch{
      if(!controller.signal.aborted)setError('Restore failed.');
    }finally{
      if(!controller.signal.aborted){setBusy(false);mutation.current=null;}
    }
  }

  async function createSchedule(){
    if(busy||mutation.current)return;
    const controller=new AbortController();
    mutation.current=controller;setBusy(true);setError('');setNotice('');
    try{
      const result=await createScheduleApi({
        campaign_id:scheduleCampaignId,
        campaign_revision:scheduleRevision,
        timezone:scheduleTimezone,
        recurrence:scheduleRecurrence,
        missed_policy:scheduleMissedPolicy,
      },controller.signal);
      if(controller.signal.aborted)return;
      setSchedules([result,...schedules]);
      setShowScheduleForm(false);setScheduleCampaignId('');
      setNotice(`Schedule created for ${scheduleRecurrence} (${scheduleTimezone}).`);
    }catch{
      if(!controller.signal.aborted)setError('Schedule could not be created. Check the draft revision and recurrence format.');
    }finally{
      if(!controller.signal.aborted){setBusy(false);mutation.current=null;}
    }
  }

  async function toggleSchedule(id:string,enable:boolean){
    if(busy||mutation.current)return;
    const controller=new AbortController();
    mutation.current=controller;setBusy(true);setError('');setNotice('');
    try{
      const result=await (enable?enableSchedule(id,controller.signal):disableSchedule(id,controller.signal));
      if(controller.signal.aborted)return;
      setSchedules(schedules.map(s=>s.id===id?result:s));
      setNotice(`Schedule ${enable?'enabled':'disabled'}.`);
    }catch{
      if(!controller.signal.aborted)setError('Schedule update failed.');
    }finally{
      if(!controller.signal.aborted){setBusy(false);mutation.current=null;}
    }
  }

  async function runSchedules(){
    if(busy||mutation.current)return;
    const controller=new AbortController();
    mutation.current=controller;setBusy(true);setError('');setNotice('');
    try{
      const result=await runDueSchedules(controller.signal);
      if(controller.signal.aborted)return;
      setNotice(`Processed ${result.processed} due schedule(s).`);
      loadSchedules(controller.signal);
    }catch{
      if(!controller.signal.aborted)setError('Schedule run failed.');
    }finally{
      if(!controller.signal.aborted){setBusy(false);mutation.current=null;}
    }
  }

  const selectedDraft=drafts.find(d=>d.id===scheduleCampaignId);

  return <div className={'operations-page'+(compact?' is-compact':'')} aria-busy={loading||busy}>
    {compact?<div className="ops-compact-bar"><h3>Local operations</h3>
      <button type="button" className="ops-secondary" onClick={()=>setAttempt(n=>n+1)}>Recheck status</button></div>:<header className="ops-header">
      <div className="ops-heading">
        <p className="ops-lede">Provider configuration, local storage, schedules and diagnostics. Everything here acts on this machine only; nothing is deployed or sent to a third party.</p>
      </div>
      <button type="button" className="ops-secondary" onClick={()=>setAttempt(n=>n+1)}>Recheck status</button>
    </header>}
    {error&&<p className="ops-notice is-error" role="alert">{error}</p>}
    {notice&&<p className="ops-notice" role="status">{notice}</p>}

    <section className="ops-card" aria-label="Provider configuration">
      <ProviderSettings/>
    </section>

    <section className="ops-card" aria-labelledby="ops-health-heading">
      <div className="ops-card-head"><h2 id="ops-health-heading">System health</h2>
        <p>Recorded state of the local database, worker and provider configuration.</p></div>
      {loading&&!health?<div className="ops-skeleton" aria-hidden="true"><span/><span/><span/></div>:null}
      {health?<ul className="ops-checks">{health.checks.map(check=>
        <li key={check.name} data-state={check.status}>
          <div className="ops-check-head"><strong>{label(check.name)}</strong><span className="ops-chip" data-state={check.status}>{label(check.status)}</span></div>
          <p>{check.detail}</p>
        </li>)}</ul>:null}
    </section>

    <div className="ops-columns">
      <section className="ops-card" aria-labelledby="ops-backup-heading">
        <div className="ops-card-head"><h2 id="ops-backup-heading">Backup and restore</h2>
          <p>Backups copy the workspace database and stored artifacts. Restore only validates an isolated copy; the active workspace is never replaced here.</p></div>
        <div className="ops-form">
          <label className="ops-field">Backup directory
            <input type="text" disabled={busy} value={backupDir} onChange={e=>setBackupDir(e.target.value)} placeholder=".vsph-leads/backups"/></label>
          <div className="ops-actions"><button type="button" className="ops-primary" disabled={busy} onClick={()=>void backup()}>{busy?'Backing up…':'Backup now'}</button></div>
        </div>
        <div className="ops-form">
          <label className="ops-field">Restore from
            <input type="text" disabled={busy} value={restorePath} onChange={e=>setRestorePath(e.target.value)} placeholder="path/to/backup.sqlite3"/></label>
          <label className="ops-check"><input type="checkbox" disabled={busy} checked={confirmRestore} onChange={e=>setConfirmRestore(e.target.checked)}/>
            <span>I confirm creation of an isolated validated restore copy. Active replacement is disabled.</span></label>
          <div className="ops-actions"><button type="button" className="ops-secondary" disabled={busy||!restorePath||!confirmRestore} onClick={()=>void restore()}>{busy?'Validating…':'Validate and stage restore'}</button></div>
        </div>
      </section>

      <section className="ops-card" aria-labelledby="ops-schedules-heading">
        <div className="ops-card-head"><h2 id="ops-schedules-heading">Schedules <span className="ops-count">{schedules.length}</span></h2>
          <p>A schedule launches one saved draft revision on a local recurrence. One campaign runs at a time; overlapping runs are skipped.</p></div>
        {schedules.length===0?<p className="ops-empty">No schedules defined. Schedules only launch drafts you have already saved.</p>:
          <div className="ops-table-wrap"><table className="ops-table">
            <thead><tr><th scope="col">Campaign</th><th scope="col">Status</th><th scope="col">Next due</th><th scope="col">Last outcome</th><th scope="col"><span className="ops-sr-only">Action</span></th></tr></thead>
            <tbody>{schedules.map(s=><tr key={s.id}>
              <td>{drafts.find(d=>d.id===s.campaign_id)?.name??label(s.campaign_id)}<span className="ops-cell-note">revision {s.campaign_revision}</span></td>
              <td><span className="ops-chip" data-state={s.status}>{label(s.status)}</span></td>
              <td>{stamp(s.next_due)}</td>
              <td>{s.last_outcome?label(s.last_outcome):'—'}</td>
              <td><button type="button" className="ops-link" disabled={busy} aria-pressed={s.status==='enabled'} onClick={()=>void toggleSchedule(s.id,s.status!=='enabled')}>{s.status==='enabled'?'Disable':'Enable'}</button></td>
            </tr>)}</tbody>
          </table></div>}
        <div className="ops-actions">
          <button type="button" className="ops-secondary" onClick={()=>setShowScheduleForm(v=>!v)} aria-expanded={showScheduleForm}>{showScheduleForm?'Cancel new schedule':'New schedule'}</button>
          <button type="button" className="ops-secondary" disabled={busy||!schedules.length} onClick={()=>void runSchedules()}>{busy?'Running…':'Run due schedules now'}</button>
        </div>
        {showScheduleForm?<div className="ops-form ops-form-inline">
          <label className="ops-field">Saved draft
            {drafts.length?<select disabled={busy} value={scheduleCampaignId} onChange={e=>{
              const id=e.target.value;setScheduleCampaignId(id);
              const draft=drafts.find(d=>d.id===id);if(draft)setScheduleRevision(draft.revision);}}>
              <option value="">Select a saved draft</option>
              {drafts.map(d=><option key={d.id} value={d.id}>{d.name} · revision {d.revision}</option>)}
            </select>:<input type="text" disabled={busy} value={scheduleCampaignId} onChange={e=>setScheduleCampaignId(e.target.value)} placeholder="campaign draft ID"/>}</label>
          <label className="ops-field">Revision<input type="number" disabled={busy||Boolean(selectedDraft)} value={scheduleRevision} onChange={e=>setScheduleRevision(Number(e.target.value)||1)} min="1"/></label>
          <label className="ops-field">Timezone<input type="text" disabled={busy} value={scheduleTimezone} onChange={e=>setScheduleTimezone(e.target.value)} placeholder="UTC"/></label>
          <label className="ops-field">Recurrence<input type="text" disabled={busy} value={scheduleRecurrence} onChange={e=>setScheduleRecurrence(e.target.value)} placeholder="daily 02:00"/></label>
          <label className="ops-field">Missed policy<select disabled={busy} value={scheduleMissedPolicy} onChange={e=>setScheduleMissedPolicy(e.target.value as 'skip'|'catchup')}>
            <option value="skip">Skip missed</option><option value="catchup">Catch up missed</option></select></label>
          <div className="ops-actions"><button type="button" className="ops-primary" disabled={busy||!scheduleCampaignId} onClick={()=>void createSchedule()}>{busy?'Creating…':'Create schedule'}</button></div>
        </div>:null}
      </section>
    </div>
  </div>;
}
