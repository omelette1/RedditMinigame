import test from "node:test";
import assert from "node:assert/strict";
import {makeArtManifest,CHAPTER_STAGES} from "../scripts/art-manifest.mjs";
import {QUESTS} from "../public/story.js";
test("art manifest covers 24 authored quests with 312 unique asset paths",()=>{
 const rows=makeArtManifest();assert.equal(QUESTS.length,24);assert.equal(rows.length,312);
 assert.equal(new Set(rows.map(r=>r.path)).size,312);
 for(const q of QUESTS){const group=rows.filter(r=>r.quest===q.id);assert.equal(group.length,13);assert.equal(group.filter(r=>r.kind==="route").length,3);assert.equal(group.filter(r=>r.kind==="ending").length,2);assert.deepEqual(group.filter(r=>r.kind==="chapter").map(r=>Number(r.key.slice(8))),CHAPTER_STAGES);assert.ok(group.every(r=>r.prompt.includes(q.introduction)));}
 assert.ok(rows.some(r=>r.path==="public/art/ember-rail/departure-switchback-trail.webp"&&r.prompt.includes("abandoned engine")));
});
