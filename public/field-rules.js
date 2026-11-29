// Each quest has a distinct outcome, including the cost of an unfinished objective.
const endings={
 "bell-marsh":["The last bell rings","The moth reaches the tower and the marsh bells fall quiet.","A bell without an answer","The moth never reaches the tower; the bells continue to call across the marsh."],
 "glass-orchard":["A remembered lullaby","Iona brings home the memory her family was losing.","The fruit left behind","Iona returns without the memory she sought."],
 "ember-rail":["Beyond the mountain","The orphaned passengers emerge from the tunnel and reach safety together.","The train that never arrived","The passengers' crossing remains unresolved; the station must organize another rescue."],
 "drowned-library":["Words above the water","The recovered record escapes the rising water.","Pages beneath the tide","The record remains beyond reach as the water rises."],
 "hollow-festival":["Behind the final mask","The festival's deception gives way to the truth.","The masks remain","The festival ends without the promised resolution."],
 "ghost-ridge":["A lantern on the far ridge","The expedition's promise is fulfilled beyond the ridge.","Lights in the distance","The ridge keeps its unanswered promise."],
 "salt-basilica":["The salt doors open","The basilica's long-awaited task is completed.","The closed sanctuary","The basilica remains without the promised resolution."],
 "threadwood":["The unbroken thread","The forest's tangled paths yield to the completed promise.","A thread cut short","The forest keeps its unfinished tale."],
 "clock-ferry":["Before the thirteenth bell","The medicine reaches those waiting across the water.","Too late for the crossing","The medicine has not reached its intended destination."],
 "starfall":["A star returned","The missing star shines again above the observatory.","A gap in the heavens","The missing star remains absent from the sky."],
 "ash-market":["Rain for both villages","Both villages receive a peaceful resolution to their dispute.","The cloud between them","The villages remain divided over the rain."],
 "crown-road":["A crown without a king","The crown reaches its rightful keeper without creating a new ruler.","The unclaimed crown","The crown's rightful destination remains uncertain."],
 "salt-library":["The ledger survives","The town's land records are restored before the flood.","A town without its record","The ledger remains unrecovered as the library floods."],
 "winter-post":["Letters in the valley","The stranded letters reach the valley station and their waiting families.","The undelivered winter mail","The letters remain undelivered as the pass closes."],
 "clock-garden":["The hour returned","The gardeners regain their time and the greenhouse survives.","The clock keeps stealing","The gardeners remain trapped by the mechanism."],
 "harbor-lights":["Two flashes at sea","The correct beacon guides the fleet away from the reef.","The dark lighthouse","The fleet still lacks a reliable navigation signal."],
 "paper-city":["Every door opens","The residents regain their homes and their streets.","Addresses without doors","The district remains folded and its residents await rescue."],
 "copper-reservoir":["Water in the cistern","The village supply flows again.","The empty cistern","The village water supply remains interrupted."],
 "silent-theatre":["Voices at curtain rise","The performers regain their voices.","A silent curtain","The theatre's performers remain without their voices."],
 "seed-vault":["A season preserved","The village seed collection reaches safety.","The warming vault","The seed collection remains at risk."],
 "moon-ferry":["Home by the tide","The ferry reaches the island safely.","A ferry still at sea","The ferry's safe arrival remains unresolved."],
 "mountain-press":["The corrected dispatch","Rescue crews receive accurate notices.","Tomorrow's wrong directions","The emergency notices remain uncorrected."],
 "reed-hospital":["Medicine at the landing","The infirmary reconnects to its supplies.","The drifting infirmary","The infirmary remains separated from its supply landing."],
 "brass-aviary":["Wings to every village","The messenger birds restore communication.","Messages without destinations","The villages remain isolated by the broken messenger routes."]
};
export function epilogue(d,r,won,alive){
 const e=endings[d.id]||[d.title+" fulfilled","Your objective is completed.",d.title+" unfinished","Your objective remains incomplete."];
 const title=alive?(won?e[0]:e[2]):"Lost on "+(d.routes.find(x=>x.id===r.routeId)?.name||"the road");
 const description=won?e[1]:alive?e[3]:"Your strength gives out before you can finish. "+e[3];
 const notes=[];
 if(r.flags.lostDispatch)notes.push("The missing dispatch was never recovered.");
 else if(r.flags.recoveredDispatch)notes.push("You recovered the missing dispatch and reclaimed your chance to finish.");
 if(r.flags.liar)notes.push("Your false promise follows you: the locals remember your deception.");
 if(r.flags.allies)notes.push("The people you helped rallied to your aid.");
 if(r.flags.shortcut)notes.push("Your discoveries opened an alternate passage.");
 if(r.flags.escort)notes.push("The travelers you protected remember your assistance.");
 if(r.scoutedId===r.routeId&&r.routeId!==null)notes.push("Your field survey informed the crossing.");
 return {title,description,detail:[r.history.at(-1)?.text,...notes].filter(Boolean).join(" ")};
}
export function routeRisk(route){return Math.min(2,route.danger+(route.reliable?0:1));}
export function routeSurvey(route,hero){
 const risk=routeRisk(route), danger=Math.min(5,1+risk+(route.reliable?0:1));
 const tip=hero==="warden"?"Your training identifies the likely injury cost and the value of a guarded crossing.":hero==="scribe"?"The evidence can reveal "+route.insight+" Knowledge if you press onward.":"Your tools can avoid crossing injury at a cost of 1 Supply.";
 const words=(route.name+" "+route.scene+" "+route.evidence).toLowerCase();
 const threats=/bridge|rail|rock|cliff|slope|mountain|tunnel/.test(words)?[3,0,1]:/forest|reed|mist|wood|animal/.test(words)?[2,0,3]:/market|gate|street|station|road/.test(words)?[0,1,4]:[4,2,3];
 const signs=threats.map(i=>["robbery","checkpoint","wild creatures","unstable terrain","false guides"][i]).join(", ");
 return {risk,danger,tip,threats,signs,forecast:danger<=2?"Quiet passage likely":danger<=3?"Hostile activity possible":"Hostile activity likely",evidence:route.evidence};
}
export function hostileChance(r){return Math.max(10,Math.min(90,15+15*((r.danger||1)-1)+(r.flags?.liar?15:0)+(r.flags?.distrusted?10:0)));}
export function dangerClamp(n){return Math.max(1,Math.min(5,n));}
