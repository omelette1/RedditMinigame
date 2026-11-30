import { makeArtManifest } from "./art-manifest.mjs";
import { readFile, writeFile, mkdir, rename } from "node:fs/promises";
import { createHash } from "node:crypto";
const args=process.argv.slice(2);
const flag=(name)=>args.includes(name);
const option=(name,fallback)=>{const i=args.indexOf(name);if(i<0)return fallback;if(!args[i+1]||args[i+1].startsWith("--"))throw Error("Missing value for "+name);return args[i+1];};
const manifest=makeArtManifest();
const root=new URL("../",import.meta.url);
const local=p=>new URL(p,root);
const hash=b=>createHash("sha256").update(b).digest("hex");
async function inspect(e){
 try{const b=await readFile(local(e.path));if(b.length<100||b.toString("ascii",0,4)!=="RIFF"||b.toString("ascii",8,12)!=="WEBP")return {status:"invalid"};return {status:"present",bytes:b.length,sha:hash(b)};}catch(e){if(e.code==="ENOENT")return {status:"missing"};throw e;}
}
async function report(){
 const entries=await Promise.all(manifest.map(async e=>({...e,...await inspect(e)})));
 const seen=new Map();for(const e of entries){if(e.sha){if(seen.has(e.sha)){e.status="duplicate";e.duplicateOf=seen.get(e.sha);}else seen.set(e.sha,e.path);}}
 const counts={};for(const e of entries){const k=counts[e.kind]??={total:0,present:0};k.total++;if(e.status==="present")k.present++;}
 const pending=entries.filter(e=>e.status!=="present");
 console.table(counts);console.log("Missing/invalid/duplicate:",pending.length,"of",entries.length);
 console.log("Existing asset bytes:",entries.reduce((s,e)=>s+(e.bytes||0),0));
 return {entries,pending,counts};
}
const allowed=new Set(["--generate","--limit","--quest","--kind","--model","--quality","--write-manifest","--strict","--size"]);
for(let i=0;i<args.length;i++){if(!allowed.has(args[i]))throw Error("Unknown option "+args[i]);if(["--limit","--quest","--kind","--model","--quality","--size"].includes(args[i]))i++;}
if(flag("--write-manifest")){await mkdir(local("artwork/"),{recursive:true});await writeFile(local("artwork/manifest.json"),JSON.stringify(manifest,null,2)+"\n");}
const {pending}=await report();
const quest=option("--quest",null),kind=option("--kind",null);
if(quest&&!manifest.some(e=>e.quest===quest))throw Error("Unknown quest "+quest);
if(kind&&!["cover","route","chapter","ending"].includes(kind))throw Error("Unknown kind "+kind);
const limit=Number(option("--limit","1"));
if(!Number.isSafeInteger(limit)||limit<1||limit>312)throw Error("--limit must be an integer 1–312");
const selected=pending.filter(e=>(!quest||e.quest===quest)&&(!kind||e.kind===kind)).slice(0,limit);
if(!flag("--generate")){console.log("Dry run. No API calls. Next candidates:",selected.map(e=>e.id));if(flag("--strict")&&pending.length)process.exitCode=1;}
else {
 const key=process.env.OPENAI_API_KEY;if(!key)throw Error("Set OPENAI_API_KEY locally. No API calls made.");
 const model=option("--model","gpt-image-1-mini"),quality=option("--quality","medium"),size=option("--size","1024x1536");
 if(!["low","medium","high"].includes(quality))throw Error("Unsupported quality");
 if(!["1024x1024","1024x1536","1536x1024"].includes(size))throw Error("Unsupported size");
 console.log("Generating",selected.length,"images using",model,quality,size,". API usage is billable.");
 for(const e of selected){
   // No automatic retries: a timed-out request might already have been billed.
   console.log("Generating "+e.id);
   const res=await fetch("https://api.openai.com/v1/images/generations",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({model,prompt:e.prompt,n:1,size,quality,output_format:"webp",output_compression:75}),signal:AbortSignal.timeout(240000)});
   if(!res.ok){console.error("API request failed:",res.status,(await res.text()).slice(0,600));process.exitCode=1;break;}
   const data=await res.json();const encoded=data.data?.[0]?.b64_json;
   if(typeof encoded!=="string")throw Error("No image returned for "+e.id);
   const bytes=Buffer.from(encoded,"base64");if(bytes.length<100||bytes.toString("ascii",0,4)!=="RIFF"||bytes.toString("ascii",8,12)!=="WEBP")throw Error("Unexpected image format");
   // Write atomically; do not replace existing valid art.
   if((await inspect(e)).status==="present"&&e.status!=="duplicate"){console.log("Skipped existing "+e.path);continue;}
   const target=local(e.path);await mkdir(new URL("./",target),{recursive:true});
   const tmp=local(e.path+".tmp");await writeFile(tmp,bytes);await rename(tmp,target);
   console.log("Saved "+e.path+" ("+bytes.length+" bytes). Review visually before shipping.");
 }
 const final=await report();if(flag("--strict")&&final.pending.length)process.exitCode=1;
}
