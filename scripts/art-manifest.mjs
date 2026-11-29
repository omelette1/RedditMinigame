// Offline artwork manifest. Reads the actual game content rather than inventing quest names.
import { QUESTS } from "../public/story.js";
import { artworkBeats } from "../public/narration.js";
import { artSlug } from "../public/scene-art.js";

export const CHAPTER_STAGES = [3,6,7,8,9,10,11];
const STYLE = "One standalone portrait-oriented fantasy environment painting, original hand-painted storybook concept art, textured painterly brushwork, warm amber highlights against deep teal and slate shadows, cinematic natural light, coherent late-19th-century fantastical craftsmanship, foreground depth and clear subject readable on a phone. Keep the important subject near the center to survive a landscape crop. No writing, lettering, numbers, logos, captions, border, collage, grid, UI, screenshot, statistics or infographic. Do not include visual clues that reveal which route is correct, or outcomes that have not occurred. No graphic injuries. Show the described moment only.";

function entry(q,key,kind,scene,extra=""){
  const id=artSlug(q.id), safeKey=artSlug(key);
  return {id:id+"/"+safeKey,quest:id,questTitle:q.title,kind,key:safeKey,path:"public/art/"+id+"/"+safeKey+".webp",scene,
    prompt:[STYLE,"Setting: "+q.place+".","Quest premise: "+q.introduction,"Scene to depict: "+scene,extra].filter(Boolean).join("\n")};
}

export function makeArtManifest(quests=QUESTS){
  const result=[];
  for(const q of quests){
    if(q.routes.length!==3||q.encounterChoices.length<2||q.finaleChoices.length<2)throw Error("Unexpected quest shape: "+q.id);
    const [stake,approach,consequence,road,crisis,finalPressure]=artworkBeats(q.id);
    result.push(entry(q,"cover","cover",q.introduction,"Establish the location, before the traveler sets out. The objective is "+q.promise));
    for(const route of q.routes)result.push(entry(q,"departure-"+artSlug(route.name),"route",route.scene+" "+route.evidence+".","Depict the named route, "+route.name+", at the beginning of the crossing; avoid suggesting the crossing has succeeded."));
    const stages={
      3:"At the Cartographers' Office, a quartermaster slides a folded dispatch across a wooden desk. Field rations, a repair kit and local survey lie beside it. A small window or unlettered map hints at "+q.place+".",
      6:approach+" "+q.encounter,
      7:consequence+" A quiet pause after the first encounter, with the traveler examining the surroundings. Do not imply either victory or defeat.",
      8:road+" An uneasy stretch of road just before the next unexpected event. Do not depict a particular ambush, creature, storm or other randomly selected hazard.",
      9:"A junction within "+q.place+". One narrow hidden passage and one longer path lead onward toward "+stake+". A folded dispatch, or a traveler's gloved hand checking their satchel, may be visible; do not imply whether it was lost or recovered.",
      10:crisis+" A final obstacle remains before the task; show the unresolved scene without assuming that allies or equipment are available.",
      11:q.finale+" "+finalPressure+" Show the moment before the decision, without revealing its result."
    };
    for(const stage of CHAPTER_STAGES)result.push(entry(q,"chapter-"+stage,"chapter",stages[stage],"Keep the location and recurring objects consistent with the quest. Do not visually assert an unchosen action."));
    result.push(entry(q,"ending-success","ending",q.finale+" The objective has been fulfilled: "+q.promise+" The scene shows a hopeful aftermath, relief and resolution.","The possible successful resolutions are: "+q.finaleChoices.map(c=>c.result).join(" OR ")+". Choose visual details common to these resolutions; do not assert one specific method occurred."));
    result.push(entry(q,"ending-failure","ending",q.finale+" The task remains unfinished. Show a somber, unresolved aftermath in the same setting.","Do not depict the traveler dead, injured or safely returned as a certainty. Do not add a specific catastrophe absent from the authored story."));
  }
  const paths=new Set(result.map(x=>x.path));
  if(paths.size!==result.length)throw Error("Duplicate artwork paths");
  return result;
}
