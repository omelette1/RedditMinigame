import { randomInt, createHash } from "node:crypto";
import { applyProgressAction, emptyProfile, normalizeProfile, projectProfile, ProgressError } from "../../public/progress.js";

export const PROGRESS_TTL_SECONDS = 30*24*60*60;
const COMMUNITY_TTL_SECONDS = 48*60*60;
const HEROES = ["warden","scribe","tinker"];
export function accountKey(userId) {
  if (typeof userId !== "string" || !/^t2_[a-zA-Z0-9]{1,64}$/.test(userId)) throw new ProgressError("Sign in to Reddit to save your adventure",401);
  return "unreliable-map:player:v1:"+userId;
}
function decode(stored) {
  if (stored == null) return emptyProfile();
  let p;
  try { p=JSON.parse(stored); } catch { throw new ProgressError("Saved adventure could not be read. Nothing was overwritten.",500); }
  if (!p || p.schema!==1 || !Number.isSafeInteger(p.revision) || p.revision<0 ||
      !Array.isArray(p.history) || !Number.isSafeInteger(p.totalCompleted) ||
      !p.firstByDay || typeof p.firstByDay!=="object" || Array.isArray(p.firstByDay))
    throw new ProgressError("Unsupported saved adventure version.",500);
  return normalizeProfile(p);
}
export function publicProgress(profile,dayKey) {
  const view=projectProfile(profile,dayKey);
  if(!view.run)return view;
  const run={...view.run};
  delete run.threatRoll;delete run.threatKind;delete run.routeThreats;
  if(run.step<8 || (run.finished&&!run.history?.some(h=>h.step>=8)))delete run.hazardIndex;
  return {...view,run};
}
const memberFor=(id,day)=>createHash("sha256").update("unreliable-map:ledger:"+day+":"+id).digest("hex");
const oldMember=id=>createHash("sha256").update("unreliable-map:daily:"+id).digest("hex");
const ledgerKey=(day,hero,wins)=>"unreliable-map:community:v7:"+day+":"+hero+":"+(wins?"wins":"all");
export function communitySummary(rows){
  const results=Object.values(rows||{}).map(x=>{try{return JSON.parse(x)}catch{return null}}).filter(x=>x&&Number.isFinite(x.score)&&typeof x.keptPromise==="boolean"&&HEROES.includes(x.heroId));
  const made=results.filter(x=>x.keptPromise).length;
  return {total:results.length,made,notMade:results.length-made,classes:Object.fromEntries(HEROES.map(id=>{const a=results.filter(x=>x.heroId===id);return [id,{total:a.length,made:a.filter(x=>x.keptPromise).length}]})),top:results.filter(x=>x.keptPromise).sort((a,b)=>b.score-a.score).slice(0,10).map(({score,heroId})=>({score,heroId}))};
}
// Read only counts and at most 30 entries, not the full daily ledger.
export async function getCommunity(redis,day){
  const groups=await Promise.all(HEROES.map(async heroId=>{
    const all=ledgerKey(day,heroId,false),wins=ledgerKey(day,heroId,true);
    const [total,made,top]=await Promise.all([redis.zCard(all),redis.zCard(wins),redis.zRange(wins,-10,-1,{by:"rank"})]);
    return {heroId,total,made:Math.min(total,made),top:top.map(({score})=>({score,heroId}))};
  }));
  const total=groups.reduce((n,g)=>n+g.total,0),made=groups.reduce((n,g)=>n+g.made,0);
  return {total,made,notMade:total-made,classes:Object.fromEntries(groups.map(g=>[g.heroId,{total:g.total,made:g.made}])),top:groups.flatMap(g=>g.top).sort((a,b)=>b.score-a.score).slice(0,10)};
}
async function queueCommunity(tx,id,day,r){
  if(!r||r.rulesVersion!==6||!HEROES.includes(r.heroId))return;
  const member=memberFor(id,day),all=ledgerKey(day,r.heroId,false);
  await tx.zAdd(all,{member,score:r.score});await tx.expire(all,COMMUNITY_TTL_SECONDS);
  if(r.keptPromise){const wins=ledgerKey(day,r.heroId,true);await tx.zAdd(wins,{member,score:r.score});await tx.expire(wins,COMMUNITY_TTL_SECONDS);}
}
function conflict(){return new ProgressError("Another device updated this adventure. Reload to continue.",409);}
async function finishTx(tx){
  const result=await tx.exec();
  if(result==null||result===false)throw conflict();
  if(Array.isArray(result)&&result.some(x=>x instanceof Error||x?.error))throw new ProgressError("Unable to commit the adventure.",500);
}
export async function getAccountProgress(redis,id,day){
  // Read-only: never recreate an erased result or extend retention.
  return publicProgress(decode(await redis.get(accountKey(id))),day);
}
export async function updateAccountProgress(redis,id,day,revision,action){
  const key=accountKey(id);
  if(!Number.isSafeInteger(revision)||revision<0)throw new ProgressError("Missing or invalid revision number");
  const tx=await redis.watch(key);let done=false,multi=false;
  try{
    const previous=decode(await redis.get(key));
    if(previous.revision!==revision)throw conflict();
    const die=["roll","passage"].includes(action?.type)?randomInt(1,21):undefined;
    const next=applyProgressAction(previous,day,action,die);
    await tx.multi();multi=true;
    await tx.set(key,JSON.stringify(next));await tx.expire(key,PROGRESS_TTL_SECONDS);
    if(next.firstByDay[day]?.rulesVersion===6&&previous.firstByDay[day]?.rulesVersion!==6)
      await queueCommunity(tx,id,day,next.firstByDay[day]);
    await finishTx(tx);done=true;return publicProgress(next,day);
  }finally{if(!done){try{if(multi&&tx.discard)await tx.discard();else await tx.unwatch();}catch{}}}
}
export async function deleteAccountProgress(redis,id,dayKey){
  const key=accountKey(id),tx=await redis.watch(key);let done=false,multi=false;
  try{
    const profile=decode(await redis.get(key));await tx.multi();multi=true;
    for(const [day,r] of Object.entries(profile.firstByDay)){
      if(r?.rulesVersion!==6||!/^\d{4}-\d{2}-\d{2}$/.test(day))continue;
      await tx.hDel("unreliable-map:community:v6:"+day,[oldMember(id)]);
      if(HEROES.includes(r.heroId)){
        const member=memberFor(id,day);
        await tx.zRem(ledgerKey(day,r.heroId,false),[member]);
        if(r.keptPromise)await tx.zRem(ledgerKey(day,r.heroId,true),[member]);
      }
    }
    await tx.del(key);await finishTx(tx);done=true;return publicProgress(emptyProfile(),dayKey);
  }finally{if(!done){try{if(multi&&tx.discard)await tx.discard();else await tx.unwatch();}catch{}}}
}
