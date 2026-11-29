// Original, synthesized sound effects. No recordings, network, or game-state writes.
const PREF = "unreliable-map:sound:v1";
export function actionCue(action) {
  if(action.type==="roll")return "dice";
  if(action.type==="survey")return "lantern";
  if(action.type==="passage")return "crossing";
  if(action.type==="expedition-start")return "seal";
  if(action.type==="restart")return "page";
  return "choice";
}
export function resultCue(previous,next,action) {
  if(!next)return null;
  if(next.finished&&!previous?.finished)
    return next.ending?.keptPromise?"victory":next.ending?.arrived?"return":"lost";
  if(action.type==="roll"&&next.lastRoll)
    return next.lastRoll.die===20?"critical":next.lastRoll.success?"success":"setback";
  if(next.step===8&&previous?.step!==8)return next.hazardIndex===5?"refuge":"danger";
  if((next.stats?.health??5)<=(1)&&(previous?.stats?.health??5)>1)return "danger";
  return null;
}

export function createSound(env=globalThis){
  let enabled=false, ctx=null, master=null, noiseBuffer=null, activation=null, generation=0;
  const active=new Set();
  try{enabled=env.localStorage?.getItem(PREF)==="on";}catch{}
  const visible=()=>!env.document?.hidden;
  const stop=()=>{
    generation++;
    for(const source of active){try{source.stop();}catch{}}
    active.clear();
  };
  function unlock(){
    if(!enabled||!visible())return;
    try{
      if(!ctx){
        const Audio=env.AudioContext||env.webkitAudioContext;
        if(!Audio)return;
        ctx=new Audio();
        master=ctx.createGain();
        master.gain.value=.23;
        master.connect(ctx.destination);
      }
      if(ctx.state!=="running"&&!activation){
        activation=Promise.resolve(ctx.resume()).catch(()=>{}).finally(()=>{activation=null;});
      }
    }catch{}
  }
  function setEnabled(value){
    enabled=!!value;
    try{env.localStorage?.setItem(PREF,enabled?"on":"off");}catch{}
    if(enabled){unlock();play("lantern");}
    else stop();
    return enabled;
  }
  function track(source){
    active.add(source);
    source.onended=()=>{active.delete(source);try{source.disconnect();}catch{}};
  }
  function tone(t,freq,duration,volume=.15,type="sine",endFreq=freq){
    const source=ctx.createOscillator(), gain=ctx.createGain();
    source.type=type;source.frequency.setValueAtTime(freq,t);
    source.frequency.exponentialRampToValueAtTime(endFreq,t+duration);
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+Math.min(.025,duration/3));
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    source.connect(gain);gain.connect(master);track(source);
    source.onended=()=>{active.delete(source);source.disconnect();gain.disconnect();};
    source.start(t);source.stop(t+duration+.01);
  }
  function noise(t,duration,volume=.22,frequency=1400,type="bandpass"){
    if(!noiseBuffer){
      noiseBuffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
      const samples=noiseBuffer.getChannelData(0);
      // Cosmetic audio randomness, never used by gameplay.
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    }
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    source.buffer=noiseBuffer;filter.type=type;filter.frequency.value=frequency;filter.Q.value=.7;
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+Math.min(.04,duration/3));gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    source.connect(filter);filter.connect(gain);gain.connect(master);track(source);
    source.onended=()=>{active.delete(source);source.disconnect();filter.disconnect();gain.disconnect();};
    source.start(t,Math.random()*.6,duration);source.stop(t+duration+.01);
  }
  function render(cue){
    const t=ctx.currentTime+.012;
    const notes=(frequencies,spacing=.13,duration=.5,volume=.13)=>frequencies.forEach((f,i)=>{
      tone(t+i*spacing,f,duration,volume,"triangle");
      tone(t+i*spacing,f*2,duration*.6,volume*.19,"sine");
    });
    switch(cue){
      case "page": noise(t,.18,.28,1800);noise(t+.06,.22,.15,1000);break;
      case "choice": noise(t,.055,.13,1400);tone(t,240,.12,.09,"triangle",170);break;
      case "seal": noise(t,.12,.18,600,"lowpass");tone(t,140,.19,.18,"triangle",75);notes([293.66,440],.09,.37,.09);break;
      case "lantern": noise(t,.12,.12,3000);notes([523.25,783.99],.1,.5,.10);break;
      case "crossing": noise(t,.65,.22,490,"lowpass");[0,.15,.34].forEach((delay,i)=>noise(t+delay,.12,.17,680-i*110));break;
      case "dice": [0,.055,.13,.23,.36].forEach((delay,i)=>{noise(t+delay,.065,.23-i*.025,2000-i*240);tone(t+delay,410-i*44,.068,.10,"triangle",160);});break;
      case "success": notes([392,523.25,659.25],.115,.45,.13);break;
      case "critical": notes([392,523.25,659.25,783.99],.10,.65,.14);break;
      case "setback": tone(t,196,.36,.16,"triangle",130);noise(t,.28,.20,420,"lowpass");break;
      case "danger": noise(t,.9,.22,240,"lowpass");tone(t,74,.55,.19,"sine",49);tone(t+.28,81,.56,.13,"triangle",50);break;
      case "refuge": noise(t,.6,.12,700,"lowpass");notes([261.63,392,523.25],.14,.65,.08);break;
      case "victory": notes([261.63,392,523.25,659.25,783.99],.15,.85,.13);tone(t+.55,130.81,.92,.11,"sine");break;
      case "return": notes([392,329.63,261.63],.2,.85,.11);break;
      case "lost": noise(t,.85,.19,260,"lowpass");notes([220,164.81,130.81],.2,.85,.11);break;
    }
  }
  function play(cue){
    if(!cue||!enabled||!visible()||!ctx)return;
    const epoch=generation;
    const run=()=>{if(enabled&&visible()&&epoch===generation&&ctx?.state==="running"){try{render(cue);}catch{}}};
    if(ctx.state==="running")run();else if(activation)activation.then(run);
  }
  return {get enabled(){return enabled;},setEnabled,unlock,play,stop};
}
