import test from "node:test";
import assert from "node:assert/strict";
import { ensureDailyPost, editionFor } from "../src/server/daily-post.js";

function mocks() {
  const values = new Map(), calls = [];
  return { calls, redis: {
    async hSetNX(key, field, value) { const k=key+":"+field; if(values.has(k))return 0; values.set(k,value);return 1; },
    async hGet(key,field){return values.get(key+":"+field);},
    async hSet(key,fields){for(const [field,value] of Object.entries(fields))values.set(key+":"+field,value);}
  }, reddit: { async submitCustomPost(options){calls.push(options);return {url:"https://www.reddit.com/r/test/comments/abc/"};} } };
}

test("manual and scheduled posts share an atomic daily reservation", async () => {
  const {redis,reddit,calls}=mocks();
  const args=[redis,reddit,"test","2026-11-29"];
  await Promise.all([ensureDailyPost(...args),ensureDailyPost(...args)]);
  assert.equal(calls.length,1);
  assert.deepEqual(calls[0].postData,{dayKey:"2026-11-29"});
  assert.equal(calls[0].subredditName,"test");
  assert.match(calls[0].title,/2026-11-29/);
  assert.equal((await ensureDailyPost(...args)).created,false);
  assert.ok((await ensureDailyPost(...args)).url);
  await ensureDailyPost(redis,reddit,"test","2026-11-30");
  assert.equal(calls.length,2);
});

test("ambiguous submission is not blindly retried", async () => {
  const {redis,reddit}=mocks();
  let attempts=0;
  reddit.submitCustomPost=async()=>{attempts++;throw Error("network");};
  await assert.rejects(ensureDailyPost(redis,reddit,"test","2026-11-29"));
  assert.deepEqual(await ensureDailyPost(redis,reddit,"test","2026-11-29"),{created:false,url:null});
  assert.equal(attempts,1);
});

test("dated posts retain their edition and old posts are read only", () => {
  const today="2026-11-30";
  assert.deepEqual(editionFor({dayKey:"2026-11-29"},today),{dayKey:"2026-11-29",archived:true});
  for(const data of [undefined,{}, {dayKey:"2026-11-31"},{dayKey:"2026-12-01"},{dayKey:12}])
    assert.deepEqual(editionFor(data,today),{dayKey:today,archived:false});
});
