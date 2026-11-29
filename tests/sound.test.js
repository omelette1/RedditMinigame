import test from "node:test";
import assert from "node:assert/strict";
import {actionCue,resultCue,createSound} from "../public/sound.js";
test("action sounds match gameplay interactions",()=>{
 assert.equal(actionCue({type:"roll"}),"dice");assert.equal(actionCue({type:"survey"}),"lantern");assert.equal(actionCue({type:"passage"}),"crossing");assert.equal(actionCue({type:"expedition-start"}),"seal");
});
test("result cues follow authoritative result and distinct endings",()=>{
 const before={step:7,stats:{health:3}};
 assert.equal(resultCue(before,{step:8,hazardIndex:0},{type:"expedition-choice"}),"danger");
 assert.equal(resultCue(before,{step:8,hazardIndex:5},{type:"expedition-choice"}),"refuge");
 assert.equal(resultCue(before,{lastRoll:{die:20,success:true}},{type:"roll"}),"critical");
 assert.equal(resultCue(before,{lastRoll:{die:1,success:false}},{type:"roll"}),"setback");
 for(const [ending,cue] of [[{keptPromise:true,arrived:true},"victory"],[{arrived:true},"return"],[{arrived:false},"lost"]])assert.equal(resultCue(before,{finished:true,ending},{type:"roll"}),cue);
 assert.equal(resultCue(before,{step:7,stats:{health:3}},{type:"survey"}),null);
});
test("sound is opt-in and survives unavailable browser audio or storage",()=>{
 const sound=createSound({localStorage:{getItem(){throw Error();},setItem(){throw Error();}}});
 assert.equal(sound.enabled,false);assert.doesNotThrow(()=>sound.play("dice"));assert.equal(sound.setEnabled(true),true);assert.equal(sound.setEnabled(false),false);
});
test("muting never changes stored game data",()=>{
 const data=new Map([["game","unchanged"]]);const env={localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}};
 const sound=createSound(env);sound.setEnabled(true);assert.equal(createSound(env).enabled,true);sound.setEnabled(false);assert.equal(createSound(env).enabled,false);assert.equal(data.get("game"),"unchanged");
});
