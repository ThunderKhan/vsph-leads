const record = (v:unknown):v is Record<string,unknown> => typeof v==='object'&&v!==null&&!Array.isArray(v);
const str = (v:unknown,max=2048):v is string => typeof v==='string'&&v.length>0&&v.length<=max;
const num = (v:unknown,max:number):v is number => typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=max;
const utc = (v:unknown):v is string => typeof v==='string'&&/(?:Z|\+00:00)$/.test(v)&&Number.isFinite(Date.parse(v));
const oneOf = <T extends string>(values:readonly T[],v:unknown):v is T => values.some(x=>x===v);

export interface KnowledgeVersionRead {id:string;kind:'service_catalog'|'exclusion_rules'|'targeting_rules'|'qualification_rules';version:number;content:Record<string,unknown>;content_schema:string;digest:string;approval_status:'pending'|'approved'|'superseded';operator:string;created_at:string;approved_at:string|null;}
export interface KnowledgePage {items:KnowledgeVersionRead[];total:number;limit:number;offset:number}
interface EffectPreview {kind:string;affected_scope:string;impact_summary:string;recompute_required:boolean}

const kinds = ['service_catalog','exclusion_rules','targeting_rules','qualification_rules'] as const;
const statuses = ['pending','approved','superseded'] as const;

function versionRead(v:unknown):v is KnowledgeVersionRead {
  return record(v)&&str(v.id,80)&&oneOf(kinds,v.kind)&&num(v.version,1000)&&
    record(v.content)&&str(v.content_schema,120)&&str(v.digest,120)&&
    oneOf(statuses,v.approval_status)&&str(v.operator,80)&&utc(v.created_at)&&
    (v.approved_at===null||utc(v.approved_at));
}
function pageRead(v:unknown):v is KnowledgePage {
  return record(v)&&Array.isArray(v.items)&&v.items.every(versionRead)&&
    num(v.total,100000)&&num(v.limit,100)&&num(v.offset,10000);
}
function previewRead(v:unknown):v is EffectPreview {
  return record(v)&&oneOf(kinds,v.kind)&&str(v.affected_scope,512)&&
    str(v.impact_summary,512)&&typeof v.recompute_required==='boolean';
}
const kindPath = (kind:string) => '/api/knowledge/'+encodeURIComponent(kind);

export async function listVersions(kind:string,signal:AbortSignal):Promise<KnowledgePage>{
  const r=await fetch(kindPath(kind)+'?limit=100&offset=0',{signal,redirect:'error'});
  if(!r.ok)throw new Error('Knowledge versions unavailable.');
  const value:unknown=await r.json();
  if(!pageRead(value))throw new Error('Invalid or foreign version data.');
  return value;
}
export async function getVersion(kind:string,version:number,signal:AbortSignal):Promise<KnowledgeVersionRead|null>{
  const r=await fetch(kindPath(kind)+'/'+Math.max(1,version),{signal,redirect:'error'});
  if(r.status===404)return null;
  if(!r.ok)throw new Error('Version unavailable.');
  const value:unknown=await r.json();
  if(!versionRead(value))throw new Error('Invalid or foreign version response.');
  return value;
}
export async function proposeVersion(kind:string,content:Record<string,unknown>,contentSchema:string,operator:string,signal:AbortSignal):Promise<KnowledgeVersionRead>{
  const session=await fetch('/api/session',{signal,redirect:'error'});
  if(!session.ok)throw new Error('Session unavailable.');
  const token:unknown=await session.json();
  if(!record(token)||!str(token.csrf_token,200))throw new Error('Invalid local session.');
  const r=await fetch(kindPath(kind),{method:'POST',signal,redirect:'error',
    headers:{'Content-Type':'application/json','X-CSRF-Token':token.csrf_token},
    body:JSON.stringify({kind,content,content_schema:contentSchema,operator})});
  if(!r.ok)throw new Error('Version could not be proposed.');
  const value:unknown=await r.json();
  if(!versionRead(value))throw new Error('Invalid or foreign version response.');
  return value;
}
export async function approveVersion(kind:string,version:number,operator:string,reason:string|null,signal:AbortSignal):Promise<KnowledgeVersionRead>{
  const session=await fetch('/api/session',{signal,redirect:'error'});
  if(!session.ok)throw new Error('Session unavailable.');
  const token:unknown=await session.json();
  if(!record(token)||!str(token.csrf_token,200))throw new Error('Invalid session.');
  const r=await fetch(kindPath(kind)+'/'+Math.max(1,version)+'/approve',{method:'POST',signal,redirect:'error',
    headers:{'Content-Type':'application/json','X-CSRF-Token':token.csrf_token},
    body:JSON.stringify({operator,reason})});
  if(!r.ok)throw new Error('Version could not be approved.');
  const value:unknown=await r.json();
  if(!versionRead(value))throw new Error('Invalid or foreign version response.');
  return value;
}
export async function previewEffect(kind:string,signal:AbortSignal):Promise<EffectPreview>{
  const r=await fetch(kindPath(kind)+'/preview',{signal,redirect:'error'});
  if(!r.ok)throw new Error('Preview unavailable.');
  const value:unknown=await r.json();
  if(!previewRead(value))throw new Error('Invalid or foreign preview response.');
  return value;
}
export {kinds,statuses};
