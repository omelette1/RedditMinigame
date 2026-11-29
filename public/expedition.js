
import { HAZARDS, hazardFor } from "./hazards.js";
import {epilogue,routeSurvey,hostileChance,dangerClamp} from "./field-rules.js";
import {narrateScene} from "./narration.js";
export const STAGES = ["Dispatch","Traveler","Preparation","Field map","Departure","First encounter","Consequences","Unexpected event","Crossroads","Crisis","Final decision","Chronicle"];
export const CLASSES = {
 warden:{name:"Warden",ability:"Guard",description:"Endure dangerous encounters, defend companions and overcome physical obstacles.",stats:{health:5,supplies:2,knowledge:0,trust:1}},
 scribe:{name:"Scribe",ability:"Interpret",description:"Interpret clues, expose deception and discover hidden passages.",stats:{health:4,supplies:2,knowledge:2,trust:0}},
 tinker:{name:"Tinker",ability:"Repair",description:"Repair machinery, overcome mechanical obstacles and construct shortcuts.",stats:{health:4,supplies:4,knowledge:0,trust:0}}
};
const choice=(label,detail,effects={},requires={},roll=false,success="",failure="",flags={})=>({label,detail,effects,requires,roll,success,failure,flags});
const clamp=n=>Math.max(0,Math.min(5,n));
export function beginExpedition(d,heroId){
 if(!Object.hasOwn(CLASSES,heroId)) throw Error("Unknown traveler");
 return {version:6,danger:1,questId:d.id,dayKey:d.dayKey,heroId,phase:"expedition",step:3,stats:{...CLASSES[heroId].stats},routeId:null,scoutedId:null,flags:{},history:[],rolls:[],pendingRoll:null,lastRoll:null,finished:false,ending:null};
}
export function eligible(run,c){
 return (!c.requires.hero||c.requires.hero===run.heroId)&&Object.entries(c.requires).every(([k,v])=>k==="hero"||run.stats[k]>=v)&&Object.entries(c.effects).every(([k,v])=>k!=="supplies"||run.stats[k]+v>=0);
}
export function sceneFor(d,r){return narrateScene(d,r,rawSceneFor(d,r));}
function rawSceneFor(d,r){
 const route=d.routes.find(x=>x.id===r.routeId);
 const h=hazardFor(d,r);
 const survey=route?routeSurvey(route,r.heroId):null;
 const specialty=(label,detail,effects,success,flags={})=>choice(label,detail,effects,{hero:r.heroId},true,success,"Your specialist plan fails; you must retreat and find another way.",flags);
 const special={
 warden:specialty("Escort the vulnerable","Use your training to shield the group.",{trust:2,health:-1},"Your escort reaches shelter safely.",{escort:true}),
 scribe:specialty("Decode the overlooked record","Use your training to interpret the evidence.",{knowledge:2},"The record reveals a concealed passage.",{shortcut:true}),
 tinker:choice("Repair the obstruction","Build a safe passage with your equipment.",{supplies:-1,trust:1},{hero:"tinker",supplies:1},true,"Your repair opens a service passage.","The repair fails and consumes your materials.",{shortcut:true})
 }[r.heroId];
 const fallback=choice("Take the slower way","Avoid further risk and accept the delay.",{trust:-1}, {},false,"You travel cautiously, but lose valuable time.","",{delay:true});
 switch(r.step){
 case 3:return {text:"Before leaving, choose one item to carry. Your equipment changes the options available later.",choices:[choice("Field rations","Recover strength.",{health:1}),choice("Repair kit","Carry more supplies.",{supplies:2}),choice("Local survey","Study the terrain.",{knowledge:2})]};
 case 4:return {text:d.witness+" "+d.omen.description+" "+d.twist.description,choices:[]};
 case 5:return {text:route.scene+" Survey evidence: "+route.evidence+"."+(r.version>=6?" "+(r.scoutedId===r.routeId?survey.tip:"You did not scout this passage; the crossing may surprise you."):""),choices:[choice("Press onward","Risk the crossing.",{health:-(route.reliable?route.danger:Math.min(2,route.danger+1)),knowledge:route.insight,trust:route.oath},{},false,"You commit to the marked passage."),choice("Travel carefully","Spend supplies to avoid injury.",{supplies:-1,knowledge:1},{supplies:1},false,"You use your equipment to make the crossing safer.")]};
 case 6:return {text:d.encounter,choices:[...d.encounterChoices.slice(0,2).map(c=>choice(c.label,c.detail,translate(c.effects),{},true,c.result,"Your attempt fails and forces a detour.",{progress:true})),special,...(r.version>=6?[choice("Make a false promise to gain supplies","Gain 2 Supplies, lose 2 Trust, gain the Liar trait and raise Danger.",{supplies:2,trust:-2,danger:1},{},false,"The witness lends you supplies, then discovers your deception.","",{liar:true})]:[])]};
 case 7:if(r.version>=6&&r.flags.liar)return {title:"A reputation at risk",text:"Word of your false promise has spread. Travelers are reluctant to help you.",choices:[choice("Make amends","Return 1 Supply, gain 2 Trust and lower Danger.",{supplies:-1,trust:2,danger:-1},{supplies:1},false,"You return the borrowed provisions and acknowledge your deception.","",{liar:false}),choice("Keep your ill-gotten supplies","Your reputation continues to attract trouble.",{danger:1},{},false,"You leave without repairing the harm."),choice("Offer honest service","Risk a check to restore your reputation.",{trust:2,danger:-1},{},true,"Your service earns forgiveness.","Your offer is refused.",{liar:false})]};return {text:r.lastRoll?.success?"Your first attempt worked. The people you met are watching what you do next.":"Your first attempt failed. The direct plan is lost, and you must recover before the final task.",choices:r.lastRoll?.success?[choice("Share your findings","Build goodwill.",{trust:1}),choice("Record the evidence","Prepare for later decisions.",{knowledge:1})]:[choice("Rest and regroup","Spend supplies to restore health.",{supplies:-1,health:2},{supplies:1}),choice("Ask for directions","Find a recovery passage.",{knowledge:1,trust:1}),fallback]};
 case 8:if(r.version>=5)return {title:h.title,text:h.text,choices:[choice(h.pay,"Spend 2 Supplies to avoid a dangerous check.",{supplies:-2,...(h.id==="refuge"?{health:1}:{})},{supplies:2},false,h.payText),choice(h.risk,"Risk injury and a forced recovery route.",{knowledge:1},{},true,h.riskText,h.fail,{escaped:true}),choice(h[r.heroId],"Use your unique class skill.",r.heroId==="tinker"?{supplies:-1,trust:1}:r.heroId==="scribe"?{knowledge:1}:{trust:1},{hero:r.heroId,...(r.heroId==="tinker"?{supplies:1}:{})},true,h.riskText,h.fail,{escaped:true,shortcut:r.heroId!=="warden"}),choice("Retreat and take a long detour","Lose 1 Trust and make later checks harder.",{trust:-1},{},false,"You avoid the danger by taking a long road.","",{delay:true})]};return {text:d.twist.description+" "+d.ally.name+" offers help, but you must decide whether to accept it.",choices:[choice("Trade equipment for guidance","Gain local knowledge.",{supplies:-1,knowledge:2},{supplies:1},true,"The traveler gives you a useful survey.","The trade costs supplies without yielding reliable information."),special,fallback]};
 case 9:if(r.version>=5&&r.flags.lostDispatch)return {title:"Recover the missing dispatch",text:h.recovery+" Without the dispatch, you cannot complete the daily objective.",choices:[choice(h.recover,"Risk another setback to recover the dispatch.",{knowledge:1},{},true,"You recover the missing dispatch.","You cannot recover the dispatch.",{lostDispatch:false,recoveredDispatch:true}),choice("Recruit local help","Spend goodwill to retrieve your papers.",{trust:-2},{trust:3},false,"Local travelers recover your dispatch.","",{lostDispatch:false,recoveredDispatch:true}),choice("Leave without the dispatch","Survive, but forfeit the main objective.",{}, {},false,"You abandon the missing papers.","",{delay:true})]};return {text:r.flags.shortcut?"Your earlier specialist action revealed a concealed service passage.":"A junction offers a choice between a hidden passage and the long road.",choices:[choice("Follow the hidden passage","Use your accumulated knowledge.",{trust:1},{knowledge:r.flags.shortcut?1:3},false,"The concealed route saves time.","",{shortcut:true}),choice("Rally the locals","Call on people who trust you.",{supplies:1},{trust:3},false,"The locals share equipment and guide you onward.","",{allies:true}),fallback]};
 case 10:if(r.version>=5&&r.flags.lostDispatch)return {title:"One last rescue attempt",text:"Your dispatch is still missing. Recover it now or return without completing the quest.",choices:[choice(h.recover,"A last difficult attempt.",{knowledge:1},{},true,"You recover the dispatch just in time.","The dispatch remains lost.",{lostDispatch:false,recoveredDispatch:true}),choice("Preserve your remaining strength","Keep traveling without the dispatch.",{}, {},false,"You leave the missing dispatch behind.")]};return {text:"The last obstruction stands between you and your objective: "+d.promise+" "+(r.flags.delay?"Your delays have made the crossing harder.":r.flags.allies?"Your allies are ready to help.":"You must make one last preparation."),choices:[choice("Accept help from the community","Trust unlocks a coordinated crossing.",{trust:1},{trust:3},true,"Your allies clear the obstruction.","The group scatters; you lose time.",{ready:true}),choice("Use the surveyed passage","Knowledge unlocks a safer approach.",{knowledge:1},{knowledge:3},true,"Your evidence leads to a safe approach.","The passage is obstructed.",{ready:true}),special,fallback]};
 case 11:if(r.version>=5&&r.flags.lostDispatch)return {title:"The objective is out of reach",text:"Without the dispatch you cannot complete this quest. You can still return safely.",choices:[choice("Return safely","Record the unfinished expedition.",{}, {},false,"You return without the dispatch.")]};return {text:(r.flags.detour?d.recoveryScene||"After the setback, you approach from a different road. ":"")+d.finale+" Your objective: "+d.promise,choices:[...(r.flags.detour?d.recoveryChoices:d.finaleChoices).slice(0,2).map((c,i)=>choice(c.label,c.detail,translate(c.effects),i===0?{health:2}:{knowledge:3},true,c.result,"Your final attempt fails; the objective remains unfinished.",{objective:true})),choice("Coordinate a final effort","Ask those you helped to support the objective.",{trust:1},{trust:3},true,"The people you helped work together to complete the task.","The coordinated effort fails before the objective is complete.",{objective:true}),choice("Return safely","Leave the objective unfinished rather than risk further harm.",{}, {},false,"You return with a warning for the next expedition.")]};
 default:return {text:"",choices:[]};
 }
}
function translate(e){return Object.fromEntries(Object.entries(e).map(([k,v])=>[{resolve:"health",insight:"knowledge",oath:"trust",supplies:"supplies"}[k],v]));}
function finish(d,r){
 const arrived=r.stats.health>0,keptPromise=arrived&&!!r.flags.objective,discovered=arrived&&r.stats.knowledge>=3;
 r.finished=true;r.step=12;r.phase="report";r.pendingRoll=null;
 r.ending={arrived,keptPromise,discovered,rank:keptPromise?"oathkeeper":arrived?"survivor":"lost",title:keptPromise?"The oath was kept":arrived?"The journey remains unfinished":"The road turned you back",description:keptPromise?"You completed your objective: "+d.promise:arrived?"You returned safely, but the objective remains unfinished: "+d.promise:"Your health reached zero. You could not continue.",detail:r.history.at(-1)?.text||"",routeName:d.routes.find(x=>x.id===r.routeId)?.name||"Not chosen",path:r.history.map(x=>x.title+": "+x.text),score:Math.max(0,r.stats.health+r.stats.knowledge+r.stats.trust*2+r.rolls.filter(x=>x.success).length*2),detour:!!r.flags.detour,rolls:r.rolls};
 if(r.version>=6)Object.assign(r.ending,epilogue(d,r,keptPromise,arrived));
 return r;
}
function apply(d,r,c,success,roll){
 const effects=success?{...c.effects}:{health:-failureHealthCost(r),...(c.effects.supplies<0?{supplies:c.effects.supplies}:{})};
 if(!success&&r.version>=5&&r.step===8&&hardenedHazard(r)){r.flags.lostDispatch=true;if(r.stats.supplies>0&&effects.supplies===undefined)effects.supplies=-1;}
 for(const [k,v] of Object.entries(effects)){if(k==="danger"){r.danger=dangerClamp((r.danger||1)+v);continue;}r.stats[k]=k==="trust"&&r.version>=6?Math.max(-5,Math.min(5,r.stats[k]+v)):clamp(r.stats[k]+v);}
 if(r.version>=6){if(!success)r.danger=dangerClamp(r.danger+1);if(success&&c.flags.delay)r.danger=dangerClamp(r.danger+1);if(success&&(c.flags.shortcut||c.flags.ready))r.danger=dangerClamp(r.danger-1);if(r.step===5&&c.label==="Travel carefully")r.danger=dangerClamp(r.danger-1);if(r.step===8&&success&&c.effects.supplies<0)r.danger=dangerClamp(r.danger-1);if(r.step===7&&c.label==="Rest and regroup")r.danger=dangerClamp(r.danger-1);if(r.stats.trust<=-2)r.flags.distrusted=true;else if(r.stats.trust>=0)r.flags.distrusted=false;}
 if(success)Object.assign(r.flags,c.flags);else r.flags.detour=true;
 const text=success?(c.success||c.detail):c.failure;
 r.history.push({step:r.step,choice:c.label,success,title:STAGES[r.step-1]+(roll?" · "+(success?"SUCCESS":"SETBACK")+" (D20 "+roll.die+" vs "+roll.dc+")":""),text});
 if(roll){r.rolls.push({...roll,scene:text});r.lastRoll=roll;}
 r.pendingRoll=null;
 if(r.stats.health===0||r.step===11)return finish(d,r);
 r.step++;if(r.version>=6&&r.step===8){const hostile=r.threatRoll<=hostileChance(r);const preferred=r.routeThreats||[0,1,2,3,4];r.hazardIndex=hostile?preferred[(r.threatKind||0)%preferred.length]:5;}return r;
}
export function failureHealthCost(r){return (r.version>=5&&r.step===8&&hardenedHazard(r))||(r.version>=6&&r.danger===5)?2:1;}
function hardenedHazard(r){return HAZARDS[r.hazardIndex]?.id!=="refuge";}
export function preview(r,c){const modifier=(c.requires.hero===r.heroId?2:0)+(r.flags.ready?1:0)+(r.version>=6&&r.scoutedId===r.routeId&&r.step===8?1:0);return {modifier,dc:Math.min(18,(r.version>=5?12:10)+Math.floor(r.step/3)+(r.flags.delay?2:0)+(r.version>=5&&r.flags.lostDispatch?1:0)+(r.version>=6?Math.floor(((r.danger||1)-1)/2)+(r.stats.trust<=-2?1:0):0)),label:c.label};}
export function expeditionAction(d,previous,a,die){
 const r=structuredClone(previous);
 if(r.finished)throw Error("Expedition complete");
 if(r.version>=6&&r.questId!==d.id)throw Error("Outdated expedition");
 if(a.type==="roll"){
  if(!r.pendingRoll||!Number.isInteger(die)||die<1||die>20)throw Error("No valid pending roll");
  const p=r.pendingRoll,c=sceneFor(d,r).choices[p.index];
  if(!c||!eligible(r,c))throw Error("Invalid pending action");
  const success=die===20||(die!==1&&die+p.modifier>=p.dc);
  return apply(d,r,c,success,{stage:STAGES[r.step-1],choice:c.label,die,modifier:p.modifier,dc:p.dc,total:die+p.modifier,success});
 }
 if(r.pendingRoll)throw Error("Roll first");
 if(r.step===4){
  if(a.type==="survey"&&r.scoutedId===null&&d.routes.some(x=>x.id===a.routeId)){r.scoutedId=a.routeId;return r;}
  if(a.type==="passage"&&d.routes.some(x=>x.id===a.routeId)){r.routeId=a.routeId;if(r.version>=6){const route=d.routes.find(x=>x.id===a.routeId),survey=routeSurvey(route,r.heroId);r.danger=survey.danger;r.routeThreats=survey.threats;r.threatRoll=Number.isInteger(die)&&die>=1&&die<=20?die*5:((d.number%20+20)%20+1)*5;r.threatKind=((d.number+Number(a.routeId)*7)%3+3)%3;}else if(r.version>=5){r.hazardIndex=Number.isInteger(die)&&die>=1&&die<=20?Math.floor((die-1)*HAZARDS.length/20):((d.number+Number(a.routeId))%HAZARDS.length+HAZARDS.length)%HAZARDS.length;}r.step=5;return r;}
  throw Error("Choose a valid passage");
 }
 if(a.type!=="expedition-choice"||!Number.isInteger(a.index))throw Error("Invalid decision");
 const c=sceneFor(d,r).choices[a.index];if(!c||!eligible(r,c))throw Error("Requirements not met");
 if(c.roll){r.pendingRoll={...preview(r,c),index:a.index};return r;}
 return apply(d,r,c,true,null);
}
