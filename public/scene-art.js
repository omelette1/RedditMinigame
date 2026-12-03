// Original vector scenery. No remote assets, random game inputs, or user data.
// Each quest has its own composition and palette; shared motifs are intentional.
export const SETTINGS = {
  "bell-marsh":["marsh","bell","#b8a77a","#43615d","Reeds · the distant bell"],
  "glass-orchard":["forest","fruit","#d2c3e0","#536577","Glass branches · winter light"],
  "ember-rail":["rail","engine","#e0a26c","#593c40","Embers · the last train"],
  "drowned-library":["hall","books","#8ec5bb","#354c67","Flooded shelves · lost words"],
  "hollow-festival":["town","lantern","#f2b778","#60485d","Masks · festival lights"],
  "ghost-ridge":["mountain","lantern","#d9e0df","#536579","Whiteout · seven lanterns"],
  "salt-basilica":["hall","bell","#e9d5ac","#527277","Tidal cathedral · warning bell"],
  "threadwood":["forest","knot","#c3ca99","#44634c","Living threads · old growth"],
  "clock-ferry":["marsh","clock","#e7c789","#426b70","The crossing · thirteenth hour"],
  "starfall":["mountain","star","#f2d8a1","#343b66","The observatory · missing star"],
  "ash-market":["town","jar","#d6aa85","#624b48","Ash stalls · rain in glass"],
  "crown-road":["mountain","crown","#d9bc82","#566054","The old road · the golden crown"],
  "salt-library":["hall","books","#a8cec1","#45636c","Waterlogged archive · the ledger"],
  "winter-post":["mountain","letter","#d9e1e5","#5d7184","Snowbound pass · stranded letters"],
  "clock-garden":["forest","clock","#f2d7a2","#526a4e","Glasshouse · borrowed time"],
  "harbor-lights":["marsh","lantern","#eac17c","#3d6575","Harbor · lamps in the mist"],
  "paper-city":["town","letter","#d7b994","#65576a","Folded streets · missing doors"],
  "copper-reservoir":["works","valve","#dfab7b","#4a6469","Copper pipes · the waterworks"],
  "silent-theatre":["hall","mask","#e8bc99","#59445e","Empty stage · stolen voices"],
  "seed-vault":["works","seed","#cbd5a0","#576554","The vault · a living collection"],
  "moon-ferry":["marsh","moon","#b4c8ed","#34496d","Moonless channel · island ferry"],
  "mountain-press":["works","letter","#dec5a3","#65594e","Mountain workshop · the last edition"],
  "reed-hospital":["marsh","jar","#c6d7b4","#456a61","Drifting infirmary · medicine"],
  "brass-aviary":["forest","bird","#e5be79","#52615b","Brass wings · messenger routes"]
};
const NS="http://www.w3.org/2000/svg";
let sequence=0;
const create=(tag,attrs={},parent)=>{const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));parent?.append(n);return n;};
export function settingFor(id){return SETTINGS[id]||["mountain","star","#e0be83","#42605c","The distant road"];}
export function illustrate(id, stage=3){
  const [terrain,motif,light,mid,caption]=settingFor(id);
  const svg=create("svg",{viewBox:"0 0 360 300",class:"quest-landscape","aria-hidden":"true",preserveAspectRatio:"xMidYMid slice"});
  const uid="landscape-"+(++sequence),defs=create("defs",{},svg),grad=create("linearGradient",{id:uid,x1:"0",y1:"0",x2:"0",y2:"1"},defs);
  create("stop",{offset:"0%","stop-color":"#14212d"},grad);create("stop",{offset:"64%","stop-color":mid},grad);create("stop",{offset:"100%","stop-color":"#142c2e"},grad);
  const rect=(x,y,width,height,fill,p=svg,more={})=>create("rect",{x,y,width,height,fill,...more},p);
  const path=(d,fill,p=svg,more={})=>create("path",{d,fill,...more},p);
  const circle=(cx,cy,r,fill,p=svg,more={})=>create("circle",{cx,cy,r,fill,...more},p);
  const line=(x1,y1,x2,y2,stroke,p=svg,more={})=>create("line",{x1,y1,x2,y2,stroke,...more},p);
  rect(0,0,360,300,"url(#"+uid+")");circle(258,74,41,light,svg,{opacity:.64,class:"landscape-glow"});circle(258,74,50,"none",svg,{stroke:light,opacity:.27});
  const sky=create("g",{opacity:.55},svg);
  for(let i=0;i<22;i++){const x=(i*97+21)%360,y=(i*31+11)%125;circle(x,y,i%4===0?1.4:.65,light,sky);}
  const far=create("g",{opacity:.72},svg);
  path("M0 188 52 122 90 154 148 92 200 151 240 113 300 166 360 116V300H0Z","#52665f",far);
  path("M0 210 71 160 120 191 184 142 242 190 302 153 360 196V300H0Z","#29433f",far);
  const g=create("g",{stroke:light,"stroke-width":1.2,"stroke-linecap":"round","stroke-linejoin":"round"},svg);
  const dark="#172e31",ink="#243e3e";
  function tree(x,y,h){path("M"+x+" "+y+" l"+(-h*.23)+" "+(-h*.43)+" h"+(h*.13)+" l"+(-h*.12)+" "+(-h*.21)+" h"+(h*.13)+" l"+(h*.09)+" "+(-h*.36)+" l"+(h*.09)+" "+(h*.36)+" h"+(h*.13)+" l"+(-h*.12)+" "+(h*.21)+" h"+(h*.13)+" Z",dark,g);line(x,y-4,x,y+10,light,g,{opacity:.65});}
  function tower(x,y,w,h){rect(x,y,w,h,ink,g);path("M"+(x-8)+" "+y+" L"+(x+w/2)+" "+(y-32)+" L"+(x+w+8)+" "+y+"Z",dark,g);rect(x+w*.36,y+13,w*.28,15,light,g,{opacity:.8});}
  if(terrain==="forest"){for(let i=0;i<9;i++)tree(8+i*44,206+(i%3)*9,65+(i%4)*20);path("M125 300Q245 235 192 178Q175 162 177 149Q215 183 230 198Q260 246 238 300Z","#b9ad88",svg,{opacity:.34});}
  if(terrain==="mountain"){path("M0 218 93 81 145 165 190 123 254 195 305 95 360 172V300H0Z",ink,g);path("M57 134 93 81 124 132 101 123 90 141 78 124Z",light,g,{opacity:.6});path("M121 300Q200 231 190 194Q186 181 176 174Q226 192 225 229Q222 266 262 300Z","#baad8d",svg,{opacity:.32});}
  if(terrain==="marsh"){rect(0,195,360,105,"#294e53");for(let i=0;i<13;i++){let x=(i*59)%320;line(x,202+i*7,x+28+(i%3)*17,202+i*7,light,svg,{opacity:.22});}tower(220,132,38,70);path("M45 235 90 235 82 248 54 248Z",dark,g);for(let i=0;i<10;i++){let x=(i*41)%360;line(x,300,x+7,263-(i%3)*8,light,g,{opacity:.62});}}
  if(terrain==="town"){for(let i=0;i<7;i++){let x=i*57-12,y=149+(i%3)*14;tower(x,y,50,94);rect(x+9,y+47,12,21,light,g,{opacity:.7});}path("M121 300 174 221 204 221 278 300Z","#b9ad88",svg,{opacity:.35});}
  if(terrain==="rail"){path("M15 300 164 178 193 178 340 300Z","#af9474",svg,{opacity:.38});for(let i=0;i<7;i++){let y=188+i*16,x=164-i*18;line(x,y,360-x,y,light,g,{opacity:.55});}rect(130,145,109,46,dark,g);rect(195,119,34,43,ink,g);rect(143,124,15,27,ink,g);for(let i=0;i<3;i++)circle(151+i*32,193,12,dark,g);circle(212,141,9,light,g);}
  if(terrain==="hall"){rect(22,99,316,144,ink,g);for(let i=0;i<4;i++){let x=39+i*79;path("M"+x+" 245V153Q"+(x+29)+" 104 "+(x+58)+" 153V245Z",dark,g);line(x+29,142,x+29,244,light,g,{opacity:.3});}path("M0 245H360V300H0Z","#1b3b40");for(let i=0;i<5;i++)line(10,252+i*10,350,252+i*10,light,g,{opacity:.22});}
  if(terrain==="works"){rect(32,131,296,116,ink,g);for(let i=0;i<4;i++){rect(48+i*74,108+(i%2)*16,32,118,dark,g);rect(55+i*74,144,18,32,light,g,{opacity:.48});}path("M0 223H87V185H267V224H360","none",g,{stroke:light,"stroke-width":11,opacity:.55});}
  const mist=create("g",{class:"landscape-mist",opacity:.2},svg);path("M-40 233Q65 209 162 232T410 228","none",mist,{stroke:"#d8e4cf","stroke-width":15});path("M-40 260Q70 237 180 257T410 250","none",mist,{stroke:"#d8e4cf","stroke-width":8});
  const mark=create("g",{transform:"translate(180 87)",stroke:light,"stroke-width":2,"stroke-linejoin":"round","stroke-linecap":"round",fill:"none",class:"landscape-emblem"},svg);
  circle(0,0,34,"#172b32",mark,{opacity:.9});circle(0,0,29,"none",mark,{opacity:.45,"stroke-dasharray":"2 4"});
  const shapes={bell:"M-13 9H13L9 3V-7Q0-22-9-7V3ZM-4 13Q0 18 4 13",fruit:"M0-10Q-19-19-16 0Q-12 18 0 13Q12 18 16 0Q19-19 0-10ZM0-10L4-19 12-18",engine:"M-17 8V-8H4V-16H14V8ZM-10 12A3 3 0 1 0 -4 12M8 12A3 3 0 1 0 14 12",books:"M0-12Q-10-17-18-12V13Q-9 8 0 14Q9 8 18 13V-12Q10-17 0-12V14",lantern:"M-8-10H8L13 12H-13ZM-6-10V-16H6V-10M0-3V7",knot:"M-15 0Q-15-18 0 0T15 0Q15-18 0 0T-15 0",clock:"M0-17A17 17 0 1 0 .01-17ZM0-12V0L10 5",star:"M0-20 4-5 20 0 4 5 0 20-4 5-20 0-4-5Z",jar:"M-10-15H10V-8Q20 8 10 17H-10Q-20 8-10-8ZM-8 5Q0-2 8 5",crown:"M-17 10 -20-10 -7 0 0-16 7 0 20-10 17 10ZM-17 15H17",letter:"M-18-11H18V13H-18ZM-18-11 0 3 18-11",valve:"M0-16A16 16 0 1 0 .01-16ZM-16 0H16M0-16V16",mask:"M-19-11Q0-2 19-11V0Q9 17 0 8Q-9 17-19 0ZM-13-2H-5M5-2H13",seed:"M0 17Q-23-10 0-17Q23-10 0 17ZM0 17V-5",moon:"M10-16A18 18 0 1 0 10 16A15 15 0 0 1 10-16Z",bird:"M-20 5Q-10-17 0-4Q10-17 20 5L8 2 0 15-8 2Z"};
  path(shapes[motif]||shapes.star,"none",mark);
  const foreground=create("g",{},svg);path("M0 278Q48 256 98 285Q186 267 248 288Q306 265 360 278V300H0Z","#101f24",foreground);
  svg.dataset.caption=caption;svg.dataset.stage=String(stage);
  return svg;
}

// Prefer a specific painted scene, then the quest's establishing painting.
// Missing optional files never leave a broken image or block the game.
export const artSlug=value=>String(value).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const artDirectory=new URL("./art/",import.meta.url);
const absentPaintings=new Set();
export function mountPainting(parent,vector,id,keys,before=null){
  const candidates=[...new Set([...keys,"cover"])].map(key=>new URL(artSlug(id)+"/"+artSlug(key)+".webp",artDirectory).href);
  const img=document.createElement("img");
  img.className="scene-painting";
  img.alt="";
  img.decoding="async";
  img.hidden=true;
  let index=0;
  function next(){
    while(index<candidates.length&&absentPaintings.has(candidates[index]))index++;
    if(index===candidates.length){img.remove();return;}
    img.src=candidates[index++];
  }
  img.addEventListener("load",()=>{img.hidden=false;vector.setAttribute("hidden","");},{once:true});
  img.addEventListener("error",()=>{absentPaintings.add(candidates[index-1]);next();});
  parent.insertBefore(img,before);
  next();
  return img;
}
