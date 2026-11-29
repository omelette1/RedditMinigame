import {createHash} from "node:crypto";
import {ProgressError} from "../../public/progress.js";
import {accountKey} from "./progress-service.js";
export async function rateLimit(redis,id,group,limit,now=Date.now()){
  accountKey(id);
  const bucket=Math.floor(now/15000),hash=createHash("sha256").update(id).digest("hex");
  const key="unreliable-map:rate:"+group+":"+bucket+":"+hash;
  await redis.set(key,"0",{nx:true,expiration:new Date((bucket+2)*15000)});
  if(await redis.incrBy(key,1)>limit)throw new ProgressError("Too many requests. Try again shortly.",429);
}
export async function requireModerator(reddit,context){
  accountKey(context.userId);
  const [username,subreddit]=await Promise.all([reddit.getCurrentUsername(),reddit.getCurrentSubreddit()]);
  if(!username||!subreddit?.name)throw new ProgressError("Moderator permission required.",403);
  const mods=await reddit.getModerators({subredditName:subreddit.name,username}).all();
  if(!mods.some(m=>m.username?.toLowerCase()===username.toLowerCase()))throw new ProgressError("Moderator permission required.",403);
}
export async function readAction(request){
  if(request.headers["content-type"]?.split(";")[0].trim().toLowerCase()!=="application/json")throw new ProgressError("Actions must use JSON",415);
  const chunks=[];let size=0;
  for await(const chunk of request){const b=Buffer.isBuffer(chunk)?chunk:Buffer.from(chunk);size+=b.length;if(size>4096)throw new ProgressError("Action is too large",413);chunks.push(b);}
  try{const body=JSON.parse(Buffer.concat(chunks).toString("utf8"));if(!body||Array.isArray(body)||typeof body!=="object")throw Error();return body;}
  catch{throw new ProgressError("Invalid JSON action");}
}
