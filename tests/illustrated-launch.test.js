import test from "node:test";
import assert from "node:assert/strict";
import { getDispatch, QUESTS, ILLUSTRATED_LAUNCH, pacificDayKey } from "../public/story.js";
import { artSlug } from "../public/scene-art.js";

const preview=["glass-orchard","bell-marsh","ember-rail","hollow-festival","ghost-ridge","salt-basilica","threadwood","drowned-library"];
const judging=["ember-rail","glass-orchard","bell-marsh","drowned-library","hollow-festival","ghost-ridge","salt-basilica","threadwood"];
const expected=[...preview,...judging];
test("every December 1–16 Pacific date has a scheduled illustrated quest",()=>{
  assert.equal(Object.keys(ILLUSTRATED_LAUNCH).length,16);
  for(let i=0;i<16;i++){
    const date="2026-12-"+String(i+1).padStart(2,"0");
    const d=getDispatch(date);
    assert.equal(ILLUSTRATED_LAUNCH[date],expected[i]);
    assert.equal(d.id,expected[i]);
    assert.equal(d.dayKey,date);
    assert.equal(d.routes.length,3);
    assert.equal(d.chapterIndex,QUESTS.findIndex(q=>q.id===d.id));
    assert.deepEqual(d,getDispatch(date));
    assert.ok(d.routes.some(route=>route.reliable),date);
    assert.equal(new Set(d.routes.map(route=>artSlug(route.name))).size,3);
    if(i>0)assert.notEqual(d.id,expected[i-1]);
  }
  assert.equal(new Set(preview).size,8);
  assert.equal(new Set(judging).size,8);
  assert.deepEqual(new Set(preview),new Set(judging));
});
test("outside the extended launch window the original full rotation stays unchanged",()=>{
  assert.equal(QUESTS.length,24);
  for(const date of ["2026-11-29","2026-11-30","2026-12-17","2027-01-01"]){
    const n=Math.floor(Date.parse(date+"T00:00:00Z")/86400000);
    assert.equal(getDispatch(date).id,QUESTS[((n%QUESTS.length)+QUESTS.length)%QUESTS.length].id);
  }
  assert.equal(getDispatch("2026-11-30").id,"drowned-library");
});
test("Pacific midnight switches to the next scheduled quest for everyone",()=>{
  for(const [date,id] of [["2026-11-30T07:59:59Z",null],["2026-12-01T07:59:59Z","drowned-library"],["2026-12-01T08:00:00Z",preview[0]],["2026-12-09T07:59:59Z",preview[7]],["2026-12-09T08:00:00Z",judging[0]],["2026-12-17T07:59:59Z",judging[7]]]){
    if(id)assert.equal(getDispatch(pacificDayKey(new Date(date))).id,id);
  }
  assert.equal(pacificDayKey(new Date("2026-12-17T08:00:00Z")),"2026-12-17");
  assert.equal(ILLUSTRATED_LAUNCH["2026-12-17"],undefined);
});
