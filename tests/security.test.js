import test from "node:test";
import assert from "node:assert/strict";
import {readAction,rateLimit,requireModerator} from "../src/server/security.js";
const request=(body,type="application/json")=>({headers:{"content-type":type},async *[Symbol.asyncIterator](){yield Buffer.from(body);}});
test("action body is strictly JSON and limited by bytes",async()=>{
 assert.deepEqual(await readAction(request('{"revision":0}')),{revision:0});
 await assert.rejects(readAction(request("{}","application/jsonp")),e=>e.status===415);
 await assert.rejects(readAction(request("[]")),e=>e.status===400);
 await assert.rejects(readAction(request('"'+"é".repeat(2100)+'"')),e=>e.status===413);
});
test("rate limit uses account and endpoint scoped counters",async()=>{
 const map=new Map();const redis={async set(k,v,o){assert.equal(o.nx,true);assert.ok(o.expiration instanceof Date);if(!map.has(k))map.set(k,Number(v));},async incrBy(k,n){const v=map.get(k)+n;map.set(k,v);return v;}};
 await rateLimit(redis,"t2_a","action",2,0);await rateLimit(redis,"t2_a","action",2,0);
 await assert.rejects(rateLimit(redis,"t2_a","action",2,0),e=>e.status===429);
 await rateLimit(redis,"t2_b","action",2,0);await rateLimit(redis,"t2_a","read",2,0);await rateLimit(redis,"t2_a","action",2,15000);
});
test("moderator authorization fails closed",async()=>{
 const reddit={getCurrentUsername:async()=>"alice",getCurrentSubreddit:async()=>({name:"test"}),getModerators:()=>({all:async()=>[{username:"bob"}]})};
 await assert.rejects(requireModerator(reddit,{userId:"t2_a"}),e=>e.status===403);
 reddit.getModerators=()=>({all:async()=>[{username:"Alice"}]});await requireModerator(reddit,{userId:"t2_a"});
});
