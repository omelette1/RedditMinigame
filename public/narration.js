// Narrative-only adapter: authored location beats connect the rules engine's
// decisions, without changing costs, requirements, dice targets, or indices.
// A beat describes the next place/stake, never asserts a check succeeded.
const chapters={
 "bell-marsh":["the moth's box","A copper note carries across the reeds. The moth moves against the lid of its box.","The north tower is still out of sight, and the bells are counting down to dusk.","A narrow strip of dry ground offers the last rest before the tower.","The tower's silhouette appears through the reeds, its door hidden behind the bell ropes.","The last bell is close; the moth must reach the tower."],
 "glass-orchard":["Iona's family memory","The rows converge on a tree bearing fruit that gleams like glass.","The right fruit must be found before Iona's father forgets her; a convincing voice is not proof.","Snow gathers along the orchard wall as the path bends between the trees.","Through the bare branches you can see the gate where Iona waits.","The child is waiting, and the orchard is running out of time."],
 "ember-rail":["the passengers' safe passage","A carriage lamp appears beyond the tracks. Inside, the passengers wait for someone to take charge.","The children watch the locomotive. The question of who is driving it still matters as the tunnel draws near.","The tracks narrow beside the mountain. The train will have to pass this stretch before it can reach the tunnel.","The last set of points lies just ahead; beyond it, the tunnel divides into two lines.","The mountain tunnel is the only thing left between the passengers and daylight."],
 "drowned-library":["the missing author's page","The shelves crowd around a reading desk where an open book rustles without wind.","Water rises around the legs of the desk. The missing page and its author cannot wait.","A corridor leads deeper into the archive, and the water follows you.","The return stair is visible through the doorway, but the tide is already entering the lower room.","The page must leave the library before the sea closes its doors."],
 "hollow-festival":["the musician's stolen name","A melody draws you toward the edge of the masked parade.","The song may lead to the musician, but borrowed names still circulate through the crowd.","The procession funnels toward the stage; voices drift from behind the masks.","The musicians' entrance is almost in reach. The final performance is about to begin.","Before the festival ends, the missing name must find its owner."],
 "ghost-ridge":["the seventh lantern","A cold light flickers near the shoulder of the ridge, too low to be a star.","The storm is closing on the pass. One of those seven lights still needs an explanation.","The snow erases the route behind you as the ridge steepens.","The pass comes into view, but the last stretch disappears into cloud.","The seventh lantern is somewhere beyond the whiteout."],
 "salt-basilica":["the warning carried by the bell","A bell sounds from the cathedral, and the stone beneath you trembles.","The name spoken by the bell is more urgent than the question of who once bore it.","Saltwater creeps back across the flats as the cathedral entrance approaches.","The last dry stones lead toward the cathedral door.","Someone is coming to the cathedral as the tide returns."],
 "threadwood":["the lost tailor and the oldest knot","Branches interlace into a seam across the trail. Something moves on the other side.","The tailor needs a way out that leaves the oldest knot intact.","Loose threads hang over the path as the forest grows denser behind you.","Light shows through the trees at the boundary, but the strands pull tight.","The exit is close enough to touch; the forest's oldest knot must survive."],
 "clock-ferry":["the medicine chest","The landing comes into view beneath a clock that seems unable to settle on the hour.","The medicine must reach the doctor tonight, however strange the timetable becomes.","The crossing lies ahead, and the town clock continues to move.","The opposite shore is visible through the haze; the bell tower rises over it.","The chest must reach the doctor before the thirteenth stroke ends."],
 "starfall":["the missing star","The observatory dome rises ahead, its windows reflecting an incomplete sky.","A painted light will not repair the sky; the real star is still the object of the expedition.","The last approach to the observatory grows darker as the horizon fades.","The dome is nearly open. Its mechanism must let the star escape without losing it.","The remaining light must be returned to the sky."],
 "ash-market":["peace and rain for both villages","Ash blows between the market stalls. Two village banners hang above the auctioneer.","Both villages need rain, and neither can afford a quarrel over ownership.","The crowds drift toward the meeting place, where both sides are still waiting.","The glass jar is almost within reach; the two delegations watch your approach.","The cloud must reach both valleys without starting a war."],
 "crown-road":["the crown's rightful keeper","A threshold marks the way toward the hall. Hooves sound on the stone behind it.","The crown must reach its keeper without turning the expedition into a coronation.","The old road bends toward the hall where the crown's fate will be decided.","Gold catches the light inside the hall, but the plain doorway remains open.","The last choice must settle the crown's fate without appointing a ruler."],
 "salt-library":["the town ledger","The flooded library's entrance gives way to a stair above the waterline.","The town's deeds matter more than a single collector's bargain. The water is still rising.","The way toward the floodgate narrows between shelves and flooded landings.","A dry landing leads toward the clerk's desk; the floodgate will not stay open forever.","The ledger must be preserved before the library fills."],
 "winter-post":["the stranded letters","A broken trail in the snow leads toward the missing mail coach.","The valley families are still waiting for their letters, and the pass is closing.","Snow gathers over the last mileposts as the valley station draws closer.","Smoke from the station chimney appears below the slope.","The sacks must reach the clerk before the snow seals the entrance."],
 "clock-garden":["the gardeners' stolen time","The greenhouse glass catches a light that never seems to change.","Stopping the clock is not enough if the seedlings perish with it.","The paths wind around beds of roses toward the main clockwork.","The clock housing comes into sight; the greenhouse depends on the mechanism beside it.","The gardeners need their hours back without losing the garden."],
 "harbor-lights":["the returning fleet","The harbor lights appear through the fog, but their flashes do not agree.","The fleet needs a public signal, not a private favor.","The shoreline bends toward the lighthouse as silhouettes gather offshore.","The keeper's tower stands above the reef. Its shutter must work before the boats arrive.","The next reliable signal could guide the fleet clear of the reef."],
 "paper-city":["the folded district's entrances","A row of paper facades leads toward the printer's workshop.","The residents need their own doors, not a single privileged household restored first.","The folded streets converge toward the central press.","The address book lies near the press; the remaining doors depend on its order.","Every household needs its entrance restored before nightfall."],
 "copper-reservoir":["the village water supply","Copper pipes emerge from the hillside and disappear toward the waterworks.","The village needs water without flooding the fields below.","The route follows the pipes toward the junction as the cistern continues to empty.","The pressure gauge and the main branch are now in reach.","The next valve movement must send water to the village safely."],
 "silent-theatre":["the performers' voices","The theatre doors open onto a stage where footsteps sound louder than voices.","The performers need their voices back, not a recording in their place.","Passages beneath the stage lead toward the chamber where the sound is held.","The orchestra pit is close; the curtain mechanism begins to move.","The captured voices must be released before the chamber closes."],
 "seed-vault":["the village seed collection","The repository doors open onto corridors of labeled seed crates.","Common crops matter alongside rare ones; the whole collection needs protection.","Warm air drifts along the loading corridors toward the cold chamber.","The storage room is nearly in reach, and the temperature continues to rise.","The collection must reach safety before the seeds overheat."],
 "moon-ferry":["the island ferry's safe arrival","The landing slopes toward a channel with no moonlight on its surface.","The passengers need a reliable crossing rather than a hurried departure.","Tide markers show the channel narrowing toward the island.","The island pier appears across the water, but the shallows still stand between you and it.","The ferry must reach the island without grounding."],
 "mountain-press":["the emergency notices","The press rattles in a workshop above the courier road.","The rescue crews cannot afford wrong directions in tomorrow's notices.","The workshop passages lead toward the type cases and the final press.","The couriers gather near the printing room, waiting for the last edition.","The next proof must be correct before the notices leave the workshop."],
 "reed-hospital":["the infirmary's supply connection","Reeds part to reveal the drifting infirmary beyond the landing.","The patients need the full medical manifest, not merely its most valuable crates.","The riverbank leads toward the mooring posts as the current changes.","The platform swings near its landing; there is still time to secure it.","The medicine must reach the patients when the platform comes alongside."],
 "brass-aviary":["the villages' messenger routes","Brass wings flicker above the path toward the keeper's station.","The messages must reach the right villages without sacrificing their privacy.","The hill path leads to the aviary as the birds gather for departure.","The route register and compass lie near the release gate.","The next flock must carry the correct messages to every village."]
};
const join=(...parts)=>parts.filter(Boolean).join("\n\n");
const authored=(text,suffix)=>suffix&&text.endsWith(" "+suffix)?text.slice(0,-suffix.length-1):text;
const lastAt=(r,step)=>r.history.findLast?.(h=>h.step===step)||r.history.find(h=>h.step===step);
const pressure=(r)=>r.stats.health<=1?"You are close to exhaustion; another injury could end the expedition.":r.danger>=4?"You can feel the cost of the road behind you. Another setback would be difficult to absorb.":"";
const routeName=(d,r)=>d.routes.find(x=>x.id===r.routeId)?.name;
function customize(c,patch){return {...c,...patch};}
export function narrateScene(d,r,scene){
 const b=chapters[d.id];
 if(!b||r.version<6)return scene;
 const [stake,approach,consequence,road,crisis,finalPressure]=b;
 const path=routeName(d,r);
 const prior=lastAt(r,6);
 const sceneText=authored(d.encounter,d.twist?.encounter);
 const finalText=authored(d.finale,d.twist?.finale);
 let text=scene.text, choices=scene.choices,title=scene.title;
 switch(r.step){
 case 3:
  text=join("The quartermaster slides a folded dispatch across the desk. You read the instruction twice: "+d.promise,"The paper holds your route notes and instructions. Keep it safe. There is room in your pack for one more useful thing before you leave.");
  choices=choices.map((c,i)=>customize(c,{success:["You eat a portion of the rations and set out rested.","You pack spare tools and provisions for the road.","You study a local survey, marking useful details in your notebook."][i]}));
  break;
 case 5:
  text=join("You leave the survey table and set out along "+path+". "+d.routes.find(x=>x.id===r.routeId).scene,r.scoutedId===r.routeId?"The sign you marked during scouting is here: "+d.routes.find(x=>x.id===r.routeId).evidence+". You recognize the danger before choosing how to proceed.":"The passage is unfamiliar; you have to decide how to cross.",pressure(r));
  choices=choices.map((c,i)=>customize(c,{success:i===0?"You press through "+path+". "+(c.effects.health<0?"The crossing takes its toll, but you continue.":"You reach the far side without injury."):"You use your equipment to negotiate "+path+" without crossing injury."}));
  break;
 case 6:
  title=scene.title||"Where the promise is tested";
  text=join(approach,sceneText,pressure(r));
  choices=choices.map((c,i)=>i<2?customize(c,{failure:"Your attempt does not settle the encounter. You are hurt in the effort, and must find another way to secure "+stake+"."}):i===2?customize(c,{detail:c.detail+" Your aim is still "+stake+".",failure:"Your specialist approach falls short. You take an injury before you can regroup."}):c);
  break;
 case 7:
  text=join(r.flags.liar?"The borrowed supplies are still in your pack, but word of your false promise has traveled ahead of you.":prior?.success===false||r.lastRoll?.success===false?"You step back and tend to the injury. There is still another way to finish the task.":"For a moment, the road is quiet. You have time to decide what to carry forward from the encounter.",consequence,pressure(r));
  break;
 case 8:
  text=join(road,r.scoutedId===r.routeId?"The warning from your survey is on your mind as you approach the next stretch.":null,scene.text,pressure(r));
  break;
 case 9:
  if(r.flags.lostDispatch){text=join("You reach cover and check your belongings. The dispatch containing the Office’s instructions and route notes is missing. Recover it before attempting the final task.",scene.text.split(" Without the dispatch")[0],pressure(r));}
  else{text=join("You check the folded dispatch. It is still there. Ahead, the road divides once more.",r.flags.shortcut?"Your earlier discovery may give you a way around the obstruction.":"Choose an approach that will bring you closer to "+stake+".",pressure(r));}
  break;
 case 10:
  if(r.flags.lostDispatch)text=join("You can see a way to continue, but the missing dispatch still prevents you from proceeding.", "This is your last opportunity to retrieve it. You may also choose to save your remaining strength.",pressure(r));
  else text=join(crisis,r.flags.allies?"The locals you rallied offer to help with the last obstacle.":r.flags.shortcut?"The alternate passage brings you closer, but one obstacle remains.":r.flags.delay?"The long detour has cost valuable time. One obstacle remains before you can fulfill the dispatch.":"One obstacle remains before you can attempt the final task.",pressure(r));
  break;
 case 11:
  if(r.flags.lostDispatch){text=join("The last chance to recover the dispatch has passed.",finalPressure,"Without the missing papers, you cannot complete the task. You can still return with an account of what happened.");break;}
  text=join(r.flags.recoveredDispatch?"You unfold the recovered dispatch one last time.":r.flags.detour?"You have come by a different road than the one on your map.":null,finalText,finalPressure,pressure(r));
  // Legacy detour options used to end in a generic "return to the quest" while
  // awarding success. Preserve their requirements/effects and make them solve
  // the actual finale instead. Indices and pending-roll validity are unchanged.
  if(r.flags.detour)choices=choices.map((c,i)=>i<2?customize(c,{label:d.finaleChoices[i].label,detail:(i===0?"Take the difficult alternate approach. ":"Use the evidence gathered on the detour. ")+d.finaleChoices[i].detail,success:d.finaleChoices[i].result,failure:"Your alternate approach fails. You cannot secure "+stake+"."}):c);
  choices=choices.map(c=>c.flags.objective?customize(c,{failure:c.failure.includes(stake)?c.failure:"Your final attempt falls short. You cannot secure "+stake+".",success:c.label==="Coordinate a final effort"?"Those who trust you work beside you. Together, you fulfill the dispatch: "+d.promise:c.success}):c);
  break;
 }
 return {...scene,title,text,choices};
}

// Read-only authored scene beats for the offline art manifest.
export function artworkBeats(questId){const beats=chapters[questId];if(!beats)throw Error("Missing authored artwork beats for "+questId);return [...beats];}
