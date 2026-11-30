import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { makeArtManifest } from "./art-manifest.mjs";
import { ILLUSTRATED_LAUNCH } from "../public/story.js";
const root=new URL("../",import.meta.url);
const ids=new Set(Object.values(ILLUSTRATED_LAUNCH));
const expected=makeArtManifest().filter(e=>e.kind==="cover"||(e.kind==="route"&&ids.has(e.quest)));
if(expected.length!==48)throw Error("Expected 24 quest covers and 24 illustrated launch routes");
const seen=new Set();
let passed=0;
for(const e of expected){
 try{
  const bytes=await readFile(new URL(e.path,root));
  if(bytes.length<100||bytes.toString("ascii",0,4)!=="RIFF"||bytes.toString("ascii",8,12)!=="WEBP"||bytes.readUInt32LE(4)+8!==bytes.length)throw Error("Invalid WebP container");
  const digest=createHash("sha256").update(bytes).digest("hex");
  if(seen.has(digest))throw Error("Duplicate artwork");
  seen.add(digest);passed++;
 }catch(error){console.error(e.path+": "+error.message);}
}
console.log("Release paintings verified: "+passed+"/"+expected.length);
if(passed!==expected.length)process.exitCode=1;
