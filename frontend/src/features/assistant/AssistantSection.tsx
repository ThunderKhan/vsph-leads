import {useEffect,useRef,useState} from 'react';
import {assistantTurn} from './api';

const label = (value:string) => value.replaceAll('_',' ');

export function AssistantSection() {
  const [messages,setMessages]=useState<{role:'user'|'assistant';text:string;status?:string}[]>([]);
  const [scope,setScope]=useState<{companyId:string|null;runId:string|null;companyIds:string[]}>(
    {companyId:null,runId:null,companyIds:[]});
  const [input,setInput]=useState('');
  const [intent,setIntent]=useState<'lookup'|'explain'|'compare'|'draft'>('lookup');
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const mutation=useRef<AbortController|null>(null);

  useEffect(()=>{
    setMessages(prev=>[...prev,{role:'assistant',text:'Assistant ready. Select a company and ask about stored evidence, or choose an intent and send a message.'}]);
  },[]);

  const send=async()=>{
    if(loading||mutation.current||!input.trim())return;
    const text=input.trim();setInput('');setLoading(true);setError('');setNotice('');
    const controller=new AbortController();
    mutation.current=controller;
    setMessages(prev=>[...prev,{role:'user',text}]);
    try{
      const response=await assistantTurn(text,intent,scope.companyId,scope.companyIds,controller.signal);
      if(controller.signal.aborted)return;
      const parts:string[]=[];
      if(response.facts.length)parts.push('Facts: '+response.facts.join(' '));
      if(response.inference.length)parts.push('Inference: '+response.inference.join(' '));
      if(response.unknowns.length)parts.push('Unknowns: '+response.unknowns.join(' '));
      const textOut=parts.length?parts.join(' ; '):'No additional information.';
      setMessages(prev=>[...prev,{role:'assistant',text:textOut,status:response.status}]);
      if(response.draft)setNotice(`Draft prepared: ${response.draft.skill_id} v${response.draft.skill_version}.`);
      if(response.status==='provider_unavailable')setNotice('No provider configured; drafting unavailable.');
      if(response.status==='ambiguous')setNotice('Select a company to continue.');
    }catch{
      if(!controller.signal.aborted)setError('Assistant turn failed.');
    }finally{
      if(!controller.signal.aborted){setLoading(false);mutation.current=null;}
    }
  };

  return <section aria-label="Contextual assistant" aria-busy={loading}>
    <h3>Contextual assistant</h3>
    <p>Optional, context-aware assistant. Explain stored evidence, compare leads, or draft a research plan. Nothing is launched or changed by chat.</p>
    <div style={{display:'flex',gap:'8px',flexWrap:'wrap',marginBottom:'12px'}}>
      <label>Intent <select value={intent} onChange={e=>setIntent(e.target.value as any)}>
        {['lookup','explain','compare','draft'].map(i=><option value={i} key={i}>{label(i)}</option>)}</select></label>
      <label>Company <select value={scope.companyId??''} onChange={e=>{
        const v=e.target.value;setScope({...scope,companyId:v||null,runId:null});
      }}>
        <option value="">None selected</option>
      </select></label>
    </div>
    <div style={{border:'1px solid var(--border)',borderRadius:'6px',padding:'10px',maxHeight:'400px',overflowY:'auto',marginBottom:'10px'}}>
      {messages.map((m,i)=><div key={i} style={{marginBottom:'8px',fontSize:'13px'}}>
        <strong>{m.role==='user'?'You':'Assistant'}</strong>{m.status?` [${label(m.status)}]`:''}
        <p>{m.text}</p>
      </div>)}</div>
    {error&&<p role="alert" style={{color:'var(--danger)'}}>{error}</p>}
    {notice&&<p role="status">{notice}</p>}
    <div style={{display:'flex',gap:'6px'}}>
      <input value={input} onChange={e=>setInput(e.target.value)}
        onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();void send();}}}
        placeholder="Ask about the selected company or stored evidence…" disabled={loading}
        style={{flex:'1',padding:'6px 10px',border:'1px solid var(--border)',borderRadius:'4px'}}/>
      <button disabled={loading||!input.trim()} onClick={send}>
        {loading?'Sending…':'Send'}
      </button>
    </div>
    <p style={{fontSize:'12px',color:'var(--muted)',marginTop:'8px'}}>
      Assistant is read-only and synthetic. It does not run audits, contact collection, or campaigns, and never changes qualification or budget.
    </p>
  </section>;
}
