import test from "node:test";
import assert from "node:assert/strict";
import { getDispatch, QUESTS, ILLUSTRATED_LAUNCH, pacificDayKey } from "../public/story.js";
import { artSlug } from "../public/scene-art.js";

const expected=["ember-rail","glass-orchard","bell-marsh","drowned-library","hollow-festival","ghost-ridge","salt-basilica","threadwood"];
test("eight consecutive Pacific dates have distinct illustrated launch quests",()=>{
  assert.equal(Object.keys(ILLUSTRATED_LAUNCH).length,8);
  for(let i=0;i<8;i++){
    const date="2026-12-"+String(9+i).padStart(2,"0");
    const d=getDispatch(date);
    assert.equal(d.id,expected[i]);
    assert.equal(d.dayKey,date);
    assert.equal(d.routes.length,3);
    assert.equal(d.chapterIndex,QUESTS.findIndex(q=>q.id===d.id));
    assert.deepEqual(d,getDispatch(date));
    for(const route of d.routes) assert.ok(artSlug(route.name));
  }
  assert.equal(new Set(Object.values(ILLUSTRATED_LAUNCH)).size,8);
});
test("outside the launch window the original full rotation stays unchanged",()=>{
  assert.equal(QUESTS.length,24);
  for(const date of ["2026-11-29","2026-12-08","2026-12-17","2027-01-01"]){
    const n=Math.floor(Date.parse(date+"T00:00:00Z")/86400000);
    assert.equal(getDispatch(date).id,QUESTS[((n%QUESTS.length)+QUESTS.length)%QUESTS.length].id);
  }
});
test("Pacific midnight switches to the next scheduled quest for everyone",()=>{
  assert.equal(pacificDayKey(new Date("2026-12-09T07:59:59Z")),"2026-12-08");
  assert.equal(getDispatch(pacificDayKey(new Date("2026-12-09T08:00:00Z"))).id,expected[0]);
  assert.equal(getDispatch(pacificDayKey(new Date("2026-12-17T07:59:59Z"))).id,expected[7]);
});
