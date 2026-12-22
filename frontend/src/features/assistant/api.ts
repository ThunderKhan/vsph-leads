const record = (v:unknown):v is Record<string,unknown> => typeof v==='object'&&v!==null&&!Array.isArray(v);
const str = (v:unknown,max=2048):v is string => typeof v==='string'&&v.length>0&&v.length<=max;
const num = (v:unknown,max:number):v is number => typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=max;

interface Citation {kind:'company'|'audit'|'opportunity'|'contact'|'run';id:string;label:string;}
interface DraftSkillInput {skill_id:string;skill_version:number;inputs:Record<string,string|number|null>;note:string|null;}
export interface TurnResponse {turn_id:string;status:'ok'|'ambiguous'|'provider_unavailable'|'unsupported'|'error';facts:string[];inference:string[];unknowns:string[];citations:Citation[];draft:DraftSkillInput|null;generated:boolean;}

function citation(v:unknown):v is Citation {
  return record(v)&&str(v.kind,20)&&str(v.id,80)&&str(v.label,200);
}
function draftInput(v:unknown):v is DraftSkillInput {
  return record(v)&&str(v.skill_id,80)&&num(v.skill_version,10)&&record(v.inputs)&&
    (v.note===null||str(v.note,512));
}
function turnResponse(v:unknown):v is TurnResponse {
  return record(v)&&str(v.turn_id,80)&&
    ['ok','ambiguous','provider_unavailable','unsupported','error'].some(s=>s===v.status)&&
    Array.isArray(v.facts)&&v.facts.every(x=>str(x,512))&&
    Array.isArray(v.inference)&&v.inference.every(x=>str(x,512))&&
    Array.isArray(v.unknowns)&&v.unknowns.every(x=>str(x,512))&&
    Array.isArray(v.citations)&&v.citations.every(citation)&&
    (v.draft===null||draftInput(v.draft))&&typeof v.generated==='boolean';
}

export async function companyName(id:string,signal:AbortSignal):Promise<string|null>{
  const r=await fetch('/api/companies/'+encodeURIComponent(id),{signal,redirect:'error'});
  if(!r.ok)return null;
  const value:unknown=await r.json();
  if(!record(value)||typeof value.business_name!=='string')return null;
  return value.business_name;
}

export async function assistantTurn(message:string,intent:string,companyId:string|null,companyIds:string[],signal:AbortSignal):Promise<TurnResponse> {
  const session=await fetch('/api/session',{signal,redirect:'error'});
  if(!session.ok)throw new Error('Session unavailable.');
  const token:unknown=await session.json();
  if(!record(token)||!str(token.csrf_token,200))throw new Error('Invalid local session.');
  const body:any={message,intent,company_id:companyId,company_ids:companyIds};
  const r=await fetch('/api/assistant/turn',{method:'POST',signal,redirect:'error',
    headers:{'Content-Type':'application/json','X-CSRF-Token':token.csrf_token},
    body:JSON.stringify(body)});
  if(!r.ok)throw new Error('Assistant turn unavailable.');
  const value:unknown=await r.json();
  if(!turnResponse(value))throw new Error('Invalid or foreign assistant response.');
  return value;
}
