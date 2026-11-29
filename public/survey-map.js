const NS="http://www.w3.org/2000/svg";
export function drawMap(d,r){
 const svg=document.createElementNS(NS,"svg");svg.setAttribute("viewBox","0 0 720 475");svg.setAttribute("role","img");svg.setAttribute("aria-label","Historical survey map with three routes and legend");svg.classList.add("exp-map");
 const add=(tag,attrs={},label)=>{const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(label)e.textContent=label;svg.append(e);return e;};
 const path=(p,stroke="#65583f",width=1,fill="none",dash="")=>add("path",{d:p,stroke,"stroke-width":width,fill,"stroke-dasharray":dash,"stroke-linejoin":"round"});
 const txt=(x,y,t,size=14,style="italic")=>add("text",{x,y,"font-size":size,"font-family":"Georgia, serif","font-style":style,fill:"#51452f"},t);
 add("rect",{width:720,height:475,fill:"#eadcb9"});add("rect",{x:10,y:10,width:700,height:455,fill:"none",stroke:"#8a7450","stroke-width":2});add("rect",{x:16,y:16,width:688,height:443,fill:"none",stroke:"#a38d64"});
 let seed=d.number>>>0;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<1500;i++)add("circle",{cx:20+rand()*680,cy:20+rand()*435,r:.5+rand()*.6,fill:"#9a8057",opacity:.13});
 txt(34,40,"Survey of "+d.title,23);txt(34,61,"Office of Cartography · corrected by field observation",12);
 const riverY=170+rand()*65;path("M20 "+riverY+" Q150 85 290 180 T520 150 T700 105","#809e99",19);path("M20 "+riverY+" Q150 85 290 180 T520 150 T700 105","#b9cec0",13);
 for(let i=0;i<19;i++){const x=105+rand()*440,y=70+rand()*75,h=17+rand()*22;path("M"+(x-20)+" "+y+" L"+x+" "+(y-h)+" L"+(x+20)+" "+y);for(let j=0;j<4;j++)path("M"+(x+j*4)+" "+(y-h+j*6)+" l9 13","#8b7654",.7);}
 for(let i=0;i<27;i++){const x=100+rand()*470,y=265+rand()*65;path("M"+x+" "+(y-12)+" l-7 13 h14 z M"+x+" "+y+" v5","#52674c",1.1);}
 const routes=["M70 344 Q170 230 298 247 T630 97","M70 344 Q120 125 285 185 T630 97","M70 344 Q340 400 465 270 T630 97"];
 const colors=["#985039","#3c6862","#9a793c"];
 routes.forEach((p,i)=>{path(p,colors[i],r.routeId===String(i)?6:3,"none","8 5");txt([250,270,460][i],[251,171,312][i],["I","II","III"][i]+" · "+d.routes[i].name,13);});
 for(const [x,y] of [[70,344],[630,97]]){add("circle",{cx:x,cy:y,r:8,fill:"#eadcb9",stroke:"#51452f","stroke-width":2});add("circle",{cx:x,cy:y,r:3,fill:"#51452f"});}
 txt(30,365,"Departure",13);txt(558,81,"Destination",14);
 const bridgeX=350,bridgeY=185;path("M"+(bridgeX-13)+" "+bridgeY+" h26 m-26 7 h26","#51452f",2);txt(365,207,"Old crossing",12);
 add("circle",{cx:654,cy:265,r:28,fill:"none",stroke:"#8a7450"});path("M654 231 l6 28 28 6 -28 6 -6 28 -6 -28 -28 -6 28 -6 z","#51452f",1,"#c5a879");txt(649,224,"N",12);
 add("rect",{x:28,y:389,width:664,height:62,fill:"#e3d0a7",stroke:"#a38d64"});txt(40,408,"Legend",14);path("M45 426 h24","#985039",3,"none","5 3");txt(77,430,"Surveyed routes",12);path("M220 426 l10 -15 10 15 z");txt(247,430,"High ground",12);path("M370 426 h25","#809e99",6);txt(402,430,"Watercourse",12);path("M525 415 l-7 13 h14 z","#52674c");txt(540,430,"Woodland",12);
 return svg;
}
