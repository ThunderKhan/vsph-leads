import {useEffect,useRef,useState} from 'react';
import {assistantTurn,companyName,type TurnResponse} from './api';
import './assistant.css';

export interface AskAiContext {surface:string;companyId:string|null;}
type Entry = {role:'user'|'assistant';text:string;status?:TurnResponse['status'];facts?:string[];inference?:string[];unknowns?:string[];citations?:TurnResponse['citations'];draft?:TurnResponse['draft']};
type Intent = 'explain'|'lookup'|'draft';

const INTENTS:{id:Intent;label:string}[] = [
  {id:'explain',label:'Explain evidence'},
  {id:'lookup',label:'Look up record'},
  {id:'draft',label:'Draft a plan'},
];
const SURFACE_HINT:Record<string,string> = {
  overview:'Overview',discover:'Discover',campaigns:'Campaigns',knowledge:'Knowledge',operations:'Operations',
};

export function AssistantDrawer({open,onClose,context}:{open:boolean;onClose:()=>void;context:AskAiContext}){
  const [entries,setEntries]=useState<Entry[]>([]);
  const [input,setInput]=useState('');
  const [intent,setIntent]=useState<Intent>('explain');
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  const [company,setCompany]=useState<{id:string;name:string}|null>(null);
  const mutation=useRef<AbortController|null>(null);
  const composer=useRef<HTMLTextAreaElement|null>(null);
  const log=useRef<HTMLDivElement|null>(null);

  useEffect(()=>{
    if(!open)return;
    composer.current?.focus();
  },[open]);
  useEffect(()=>{
    setCompany(null);
    if(!context.companyId)return;
    const controller=new AbortController();
    companyName(context.companyId,controller.signal).then(name=>{
      if(!controller.signal.aborted&&name)setCompany({id:context.companyId as string,name});
    }).catch(()=>{});
    return ()=>controller.abort();
  },[context.companyId]);
  useEffect(()=>()=>mutation.current?.abort(),[]);
  useEffect(()=>{
    const node=log.current;
    if(node){node.scrollTop=node.scrollHeight;}
  },[entries,loading]);

  const scope=[SURFACE_HINT[context.surface]??context.surface,company?.name??(context.companyId?'Selected business':'No business selected')].join(' · ');

  async function send(text:string){
    const message=text.trim();
    if(!message||loading||mutation.current)return;
    const controller=new AbortController();
    mutation.current=controller;setLoading(true);setError('');setInput('');
    setEntries(previous=>[...previous,{role:'user',text:message}]);
    try{
      const response=await assistantTurn(message,intent,context.companyId,[],controller.signal);
      if(controller.signal.aborted)return;
      setEntries(previous=>[...previous,{role:'assistant',text:message,status:response.status,facts:response.facts,inference:response.inference,unknowns:response.unknowns,citations:response.citations,draft:response.draft}]);
    }catch{
      if(!controller.signal.aborted)setError(controller.signal.aborted?'':'The assistant could not answer. The stored workspace is unaffected.');
    }finally{
      if(!controller.signal.aborted){setLoading(false);mutation.current=null;}
    }
  }

  const suggestions=company
    ? ['What evidence is stored for this business?','What about this business is still unknown?','Draft a research plan for this business']
    : ['Which businesses still need a human review?','Explain how qualification evidence is recorded'];

  return <>
    <div className={'ws-ai-scrim'+(open?' is-open':'')} aria-hidden="true" onClick={onClose}/>
    <aside id="workspace-ai" className={'ws-ai'+(open?' is-open':'')} role="complementary" aria-label="Ask AI assistant" aria-hidden={!open} inert={!open?true:undefined}
      onKeyDown={event=>{if(event.key==='Escape'){event.stopPropagation();onClose();}}}>
      <header className="ws-ai-head">
        <div>
          <h2>Ask AI</h2>
          <p className="ws-ai-scope"><span className="ws-ai-scope-dot" aria-hidden="true"/>Scope: {scope}</p>
        </div>
        <button type="button" className="ws-ai-close" aria-label="Close Ask AI" onClick={onClose}>Close</button>
      </header>
      <div className="ws-ai-body" ref={log} tabIndex={0} aria-label="Conversation">
        {entries.length===0?<div className="ws-ai-intro">
          <p>Ask about the record in front of you. Answers separate recorded facts from interpretation, and unknown values stay unknown.</p>
          <ul className="ws-ai-suggestions">{suggestions.map(text=>
            <li key={text}><button type="button" onClick={()=>void send(text)} disabled={loading}>{text}</button></li>)}
          </ul>
        </div>:entries.map((entry,index)=>entry.role==='user'
          ?<div className="ws-ai-turn is-user" key={index}><p>{entry.text}</p></div>
          :<div className="ws-ai-turn is-assistant" key={index}>
            {entry.facts?.length?<section><h3>Recorded</h3><ul>{entry.facts.map(fact=><li key={fact}>{fact}</li>)}</ul></section>:null}
            {entry.inference?.length?<section><h3>Interpretation</h3><ul>{entry.inference.map(line=><li key={line}>{line}</li>)}</ul></section>:null}
            {entry.unknowns?.length?<section><h3>Unknown</h3><ul>{entry.unknowns.map(line=><li key={line}>{line}</li>)}</ul></section>:null}
            {!entry.facts?.length&&!entry.inference?.length&&!entry.unknowns?.length?<section><h3>No stored answer</h3><p>The assistant found no stored evidence for this question.</p></section>:null}
            {entry.citations?.length?<p className="ws-ai-citations">{entry.citations.map(citation=>citation.label).join(' · ')}</p>:null}
            {entry.draft?<p className="ws-ai-draft">Draft prepared: {entry.draft.skill_id} v{entry.draft.skill_version}. Confirm it in Campaigns before anything runs.</p>:null}
            {entry.status&&entry.status!=='ok'?<p className="ws-ai-status" role="status">{entry.status==='provider_unavailable'?'No provider is configured, so drafting is unavailable.':entry.status==='ambiguous'?'Select a business to continue.':'This request is outside the assistant’s supported scope.'}</p>:null}
          </div>)}
        {loading?<p className="ws-ai-pending" role="status">Reading stored evidence…</p>:null}
      </div>
      {error?<p className="ws-ai-error" role="alert">{error}</p>:null}
      <form className="ws-ai-composer" onSubmit={event=>{event.preventDefault();void send(input);}}>
        <div className="ws-ai-intents" role="group" aria-label="Answer intent">
          {INTENTS.map(option=><button key={option.id} type="button" aria-pressed={intent===option.id} disabled={loading} onClick={()=>setIntent(option.id)}>{option.label}</button>)}
        </div>
        <label className="ws-ai-input">
          <span className="ws-ai-sr-only">Ask about the current business</span>
          <textarea ref={composer} rows={2} value={input} maxLength={2000} disabled={loading}
            placeholder={context.companyId?'Ask about this business…':'Select a business in Discover to ask about it'}
            onChange={event=>setInput(event.target.value)}
            onKeyDown={event=>{if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();void send(input);}}}/>
        </label>
        <div className="ws-ai-actions">
          <small>Read-only. Nothing is launched or changed by chat.</small>
          {loading?<button type="button" className="ws-ai-send" onClick={()=>{mutation.current?.abort();setLoading(false);setError('Request cancelled.');}}>Stop</button>
            :<button type="submit" className="ws-ai-send" disabled={!input.trim()}>Send</button>}
        </div>
      </form>
    </aside>
  </>;
}
