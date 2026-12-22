import {useCallback,useEffect,useRef,useState} from 'react';
import {ProviderSettings} from '../../provider-settings/ProviderSettings';
import {operationsHealth,operationsBackup,operationsRestore,listSchedules,createSchedule as createScheduleApi,enableSchedule,disableSchedule,runDueSchedules,type Schedule,type HealthView} from './api';

const label = (value:string) => value.replaceAll('_',' ');

export function OperationsSection() {
  const [health,setHealth]=useState<HealthView|null>(null);
  const [schedules,setSchedules]=useState<Schedule[]>([]);
  const [healthState,setHealthState]=useState<'loading'|'ready'|'failed'>('loading');
  const [scheduleState,setScheduleState]=useState<'loading'|'ready'|'failed'>('loading');
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [action,setAction]=useState<null|'backup'|'restore'|'create'|'toggle'|'run'>(null);
  const busy=action!==null;
  const [healthAttempt,setHealthAttempt]=useState(0);
  const [scheduleAttempt,setScheduleAttempt]=useState(0);
  const [backupDir,setBackupDir]=useState<string>('.vsph-leads/backups');
  const [restorePath,setRestorePath]=useState<string>('');
  const [confirmRestore,setConfirmRestore]=useState(false);
  const [scheduleCampaignId,setScheduleCampaignId]=useState<string>('');
  const [scheduleRevision,setScheduleRevision]=useState<number>(1);
  const [scheduleTimezone,setScheduleTimezone]=useState<string>('UTC');
  const [scheduleRecurrence,setScheduleRecurrence]=useState<string>('daily 02:00');
  const [scheduleMissedPolicy,setScheduleMissedPolicy]=useState<'skip'|'catchup'>('skip');
  const mutation=useRef<AbortController|null>(null);

  const loadHealth=useCallback((signal:AbortSignal)=>{
    setHealthState('loading');
    operationsHealth(signal).then(h=>{if(!signal.aborted){setHealth(h);setHealthState('ready');}})
      .catch(()=>{if(!signal.aborted)setHealthState('failed');});
  },[]);

  const loadSchedules=useCallback(async(signal:AbortSignal)=>{
    setScheduleState('loading');
    try{
      const rows=await listSchedules(signal);
      if(!signal.aborted){setSchedules(rows);setScheduleState('ready');}
    }catch{if(!signal.aborted)setScheduleState('failed');}
  },[]);

  useEffect(()=>{
    const controller=new AbortController();
    loadHealth(controller.signal);
    return ()=>controller.abort();
  },[loadHealth,healthAttempt]);
  useEffect(()=>{
    const controller=new AbortController();
    void loadSchedules(controller.signal);
    return ()=>controller.abort();
  },[loadSchedules,scheduleAttempt]);
  useEffect(()=>()=>mutation.current?.abort(),[]);

  async function backup(){
    if(busy||mutation.current)return;
    const controller=new AbortController();
    mutation.current=controller;setAction('backup');setError('');setNotice('');
    try{
      const result=await operationsBackup(backupDir,controller.signal);
      if(controller.signal.aborted)return;
      setNotice(`Backup created: ${result.database_path} (${result.artifact_manifest.length} artifacts).`);
    }catch{
      if(!controller.signal.aborted)setError('Backup failed.');
    }finally{
      if(!controller.signal.aborted){setAction(null);mutation.current=null;}
    }
  }

  async function restore(){
    if(busy||mutation.current||!restorePath||!confirmRestore)return;
    const controller=new AbortController();
    mutation.current=controller;setAction('restore');setError('');setNotice('');
    try{
      const result=await operationsRestore(restorePath,false,controller.signal);
      if(controller.signal.aborted)return;
      setNotice(`Validated isolated workspace: ${result.restored_to}. Active workspace unchanged.`);
      setConfirmRestore(false);
    }catch{
      if(!controller.signal.aborted)setError('Restore failed.');
    }finally{
      if(!controller.signal.aborted){setAction(null);mutation.current=null;}
    }
  }

  async function createSchedule(){
    if(busy||mutation.current)return;
    const controller=new AbortController();
    mutation.current=controller;setAction('create');setError('');setNotice('');
    try{
      const result=await createScheduleApi({
        campaign_id:scheduleCampaignId,
        campaign_revision:scheduleRevision,
        timezone:scheduleTimezone,
        recurrence:scheduleRecurrence,
        missed_policy:scheduleMissedPolicy,
      },controller.signal);
      if(controller.signal.aborted)return;
      setSchedules(rows=>[result,...rows.filter(s=>s.id!==result.id)]);
      setNotice(`Schedule created: ${result.id}.`);
    }catch{
      if(!controller.signal.aborted)setError('Schedule could not be created.');
    }finally{
      if(!controller.signal.aborted){setAction(null);mutation.current=null;}
    }
  }

  async function toggleSchedule(id:string,enable:boolean){
    if(busy||mutation.current)return;
    const controller=new AbortController();
    mutation.current=controller;setAction('toggle');setError('');setNotice('');
    try{
      const result=await (enable?enableSchedule(id,controller.signal):disableSchedule(id,controller.signal));
      if(controller.signal.aborted)return;
      setSchedules(rows=>rows.map(s=>s.id===id?result:s));
      setNotice(`Schedule ${enable?'enabled':'disabled'}.`);
    }catch{
      if(!controller.signal.aborted)setError('Schedule update failed.');
    }finally{
      if(!controller.signal.aborted){setAction(null);mutation.current=null;}
    }
  }

  async function runSchedules(){
    if(busy||mutation.current)return;
    const controller=new AbortController();
    mutation.current=controller;setAction('run');setError('');setNotice('');
    try{
      const result=await runDueSchedules(controller.signal);
      if(controller.signal.aborted)return;
      setNotice(`Processed ${result.processed} schedule(s).`);
      await loadSchedules(controller.signal);
    }catch{
      if(!controller.signal.aborted)setError('Schedule run failed.');
    }finally{
      if(!controller.signal.aborted){setAction(null);mutation.current=null;}
    }
  }

  return (
    <section aria-label="Local operations">
      <ProviderSettings/>
      <h3>Local operations</h3>
      <p>Backup/restore, schedule management, and system health. Local-only; no external actions.</p>
      {notice&&<p role="status">{notice}</p>}
      {error&&<p role="alert">{error}</p>}
      <h4>System health</h4>
      {healthState==='loading'&&<p role="status">Checking system health…</p>}
      {healthState==='failed'&&<p role="alert">Health check unavailable. <button className="secondary" disabled={busy} onClick={()=>setHealthAttempt(n=>n+1)}>Retry status</button></p>}
      {healthState==='ready'&&health&&(
          <div style={{display:'flex',gap:'16px',flexWrap:'wrap',marginBottom:'12px'}}>
            {health.checks.map((c)=>(<div key={c.name} style={{padding:'8px 12px',border:'1px solid var(--border)',borderRadius:'6px',minWidth:'140px'}}>
              <strong>{label(c.name)}</strong>
              <span style={{marginLeft:'8px',padding:'2px 6px',borderRadius:'4px',fontSize:'11px',
                background:(c.status==='ok'?'var(--success-bg)':c.status==='warn'?'var(--warn-bg)':'var(--danger-bg)'),
                color:(c.status==='ok'?'var(--success-fg)':c.status==='warn'?'var(--warn-fg)':'var(--danger-fg)')}}>
                {label(c.status)}
              </span>
              <p style={{fontSize:'12px',marginTop:'4px',color:'var(--muted)'}}>{c.detail}</p>
            </div>))}
          </div>
      )}
          <h4>Backup / restore</h4>
          <div className="evidence profile-source">
            <label>Backup directory <input type="text" disabled={busy} value={backupDir}
              onChange={e=>setBackupDir(e.target.value)} placeholder=".vsph-leads/backups"/></label>
            <button disabled={busy} onClick={backup}>
              {action==='backup'?'Backing up…':'Backup now'}
            </button>
            <label>Restore from <input type="text" disabled={busy} value={restorePath}
              onChange={e=>setRestorePath(e.target.value)} placeholder="path/to/backup.sqlite3"/></label>
            <label><input type="checkbox" disabled={busy} checked={confirmRestore}
              onChange={e=>setConfirmRestore(e.target.checked)}/>
              I confirm creation of an isolated validated restore copy. Active replacement is disabled.</label>
            <button disabled={busy||!restorePath||!confirmRestore} onClick={restore}>
              {action==='restore'?'Restoring…':'Validate and stage restore'}
            </button>
          </div>
          <h4>Schedules</h4>
          <div className="evidence profile-source">
            <label>Campaign ID <input type="text" disabled={busy} value={scheduleCampaignId}
              onChange={e=>setScheduleCampaignId(e.target.value)} placeholder="campaign draft ID"/></label>
            <label>Revision <input type="number" disabled={busy} value={scheduleRevision}
              onChange={e=>setScheduleRevision(Number(e.target.value)||1)} min="1"/></label>
            <label>Timezone <input type="text" disabled={busy} value={scheduleTimezone}
              onChange={e=>setScheduleTimezone(e.target.value)} placeholder="UTC"/></label>
            <label>Recurrence <input type="text" disabled={busy} value={scheduleRecurrence}
              onChange={e=>setScheduleRecurrence(e.target.value)} placeholder="daily 02:00"/></label>
            <label>Missed policy <select disabled={busy} value={scheduleMissedPolicy}
              onChange={e=>setScheduleMissedPolicy(e.target.value as 'skip'|'catchup')}>
              <option value="skip">Skip missed</option>
              <option value="catchup">Catch up missed</option>
            </select></label>
            <button disabled={busy||scheduleState!=='ready'||!scheduleCampaignId} onClick={createSchedule}>
              {action==='create'?'Creating…':'Create schedule'}
            </button>
            <div style={{marginTop:'8px'}}>
              <button disabled={busy||scheduleState!=='ready'||!schedules.length} onClick={runSchedules}>
                {action==='run'?'Running…':'Run due schedules now'}
              </button>
              <span style={{marginLeft:'8px',fontSize:'12px',color:'var(--muted)'}}>
                One campaign at a time; skips overlaps
              </span>
            </div>
            {scheduleState==='loading'&&<p role="status">Loading schedules…</p>}
            {scheduleState==='failed'&&<p role="alert">Schedules unavailable. <button className="secondary" disabled={busy} onClick={()=>setScheduleAttempt(n=>n+1)}>Retry status</button></p>}
            {scheduleState==='ready'&&(schedules.length===0?(
              <p>No schedules defined.</p>
            ):(
              <table style={{width:'100%',borderCollapse:'collapse',marginTop:'8px'}}>
                <thead>
                  <tr>
                    <th style={{textAlign:'left',padding:'4px'}}>Campaign</th>
                    <th style={{textAlign:'left',padding:'4px'}}>Status</th>
                    <th style={{textAlign:'left',padding:'4px'}}>Next due</th>
                    <th style={{textAlign:'left',padding:'4px'}}>Outcome</th>
                    <th style={{textAlign:'right',padding:'4px'}}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {schedules.map((s)=>(<tr key={s.id}>
                    <td style={{padding:'4px'}}>{label(s.campaign_id)}</td>
                    <td style={{padding:'4px'}}>{label(s.status)}</td>
                    <td style={{padding:'4px'}}>{s.next_due??'—'}</td>
                    <td style={{padding:'4px'}}>{s.last_outcome??'—'}</td>
                    <td style={{padding:'4px'}}>
                      <button disabled={busy} onClick={()=>s.status==='enabled'?toggleSchedule(s.id,false):toggleSchedule(s.id,true)}>
                        {s.status==='enabled'?'Disable':'Enable'}
                      </button>
                    </td>
                  </tr>))}
                </tbody>
              </table>
            ))}
          </div>
    </section>
  );
}
