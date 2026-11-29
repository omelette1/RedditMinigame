import { randomInt, createHash } from "node:crypto";
import { applyProgressAction, emptyProfile, normalizeProfile, projectProfile, ProgressError } from "../../public/progress.js";

// Devvit Redis is namespaced by subreddit installation. Keys deliberately use
// the server-supplied context.userId, never a username or client-provided ID.
export const PROGRESS_TTL_SECONDS = 60 * 60 * 24 * 30;

export function accountKey(userId) {
  if (typeof userId !== "string" || !/^t2_[a-zA-Z0-9]+$/.test(userId)) {
    throw new ProgressError("Sign in to Reddit to save your adventure", 401);
  }
  return "unreliable-map:player:v1:" + userId;
}

async function load(redis, key) {
  const stored = await redis.get(key);
  if (stored == null) return emptyProfile();
  let profile;
  try { profile = JSON.parse(stored); }
  catch { throw new ProgressError("Saved adventure could not be read. Nothing was overwritten.", 500); }
  if (!profile || profile.schema !== 1) throw new ProgressError("Unsupported saved adventure version.", 500);
  return normalizeProfile(profile);
}

const communityKey=day=>"unreliable-map:community:v6:"+day;
const communityMember=userId=>createHash("sha256").update("unreliable-map:daily:"+userId).digest("hex");
export function communitySummary(rows){
 const results=Object.values(rows||{}).map(x=>{try{return JSON.parse(x)}catch{return null}}).filter(x=>x&&Number.isFinite(x.score)&&typeof x.keptPromise==="boolean");
 const made=results.filter(x=>x.keptPromise).length;
 return {total:results.length,made,notMade:results.length-made,classes:Object.fromEntries(["warden","scribe","tinker"].map(id=>{const a=results.filter(x=>x.heroId===id);return [id,{total:a.length,made:a.filter(x=>x.keptPromise).length}]})),top:results.filter(x=>x.keptPromise).sort((a,b)=>b.score-a.score).slice(0,10).map(({score,heroId})=>({score,heroId}))};
}
export async function getCommunity(redis,day){
 return communitySummary(await redis.hGetAll(communityKey(day)));
}
async function recordCommunity(redis,userId,day,profile){
 const first=profile.firstByDay[day];
 if(!first||first.rulesVersion!==6)return;
 const key=communityKey(day),member=communityMember(userId);
 // Same first result is written idempotently on reads and actions; no client score accepted.
 await redis.hSet(key,{[member]:JSON.stringify({score:first.score,keptPromise:first.keptPromise,heroId:first.heroId})});
 await redis.expire(key,PROGRESS_TTL_SECONDS);
}
export async function getAccountProgress(redis, userId, dayKey) {
  const key = accountKey(userId);
  const profile = await load(redis, key);
  // Auto-delete account-linked data after 30 days without use, per Reddit guidance.
  if (profile.revision) await redis.expire(key, PROGRESS_TTL_SECONDS);
  try { await recordCommunity(redis,userId,dayKey,profile); } catch(error) { console.error('Community tally delayed',error); }
  return projectProfile(profile, dayKey);
}

export async function updateAccountProgress(redis, userId, dayKey, expectedRevision, action) {
  const key = accountKey(userId);
  if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0) {
    throw new ProgressError("Missing or invalid revision number");
  }
  // WATCH prevents two devices from overwriting one another's progress after
  // both read the same revision. A transaction failure returns a conflict.
  const tx = await redis.watch(key);
  let finished = false;
  try {
    const previousValue = await tx.get(key);
    let previous;
    if (previousValue == null) previous = emptyProfile();
    else {
      try { previous = JSON.parse(previousValue); }
      catch { throw new ProgressError("Saved adventure could not be read. Nothing was overwritten.", 500); }
      if (previous?.schema !== 1) throw new ProgressError("Unsupported saved adventure version.", 500);
      previous = normalizeProfile(previous);
    }
    if (previous.revision !== expectedRevision) {
      throw new ProgressError("Another device updated this adventure. Reload to continue.", 409);
    }
    // Secure and authoritative: the client chooses an action, never the die.
    // Revisions/phase are checked before rolling; the result is committed with
    // the full player state so reloads cannot request a free reroll.
    const trustedDie = ["roll","passage"].includes(action?.type) ? randomInt(1, 21) : undefined;
    const next = applyProgressAction(previous, dayKey, action, trustedDie);
    await tx.multi();
    await tx.set(key, JSON.stringify(next));
    await tx.expire(key, PROGRESS_TTL_SECONDS);
    const result = await tx.exec();
    finished = true;
    if (result === null || result === false) {
      throw new ProgressError("Another device updated this adventure. Reload to continue.", 409);
    }
    try { await recordCommunity(redis,userId,dayKey,next); } catch(error) { console.error("Community tally delayed",error); }
    return projectProfile(next, dayKey);
  } finally {
    if (!finished) {
      try { await tx.unwatch(); } catch { /* an aborted transaction is already closed */ }
    }
  }
}

export async function deleteAccountProgress(redis, userId, dayKey) {
  const key=accountKey(userId);
  const profile=await load(redis,key);
  for(const day of Object.keys(profile.firstByDay)){if(profile.firstByDay[day]?.rulesVersion===6)await redis.hDel(communityKey(day),[communityMember(userId)]);}
  await redis.del(key);
  return projectProfile(emptyProfile(), dayKey);
}
