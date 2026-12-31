import {load,save} from './flightStats'
import {weather} from './data/weather'

// All sources are synthesized locally. Create the graph only on a user gesture.
export function sound(button){
 let ctx,bus,noise,rotor,rain,wind,active=false,paused=false,muted=!!load().muted
 let prev={},beat=0,next=0,thunder=0
 function ramp(param,value,t=.05){param.setTargetAtTime(value,ctx.currentTime,t)}
 function voice(source,gain){
   const node=ctx.createGain();node.gain.value=gain
   source.connect(node);node.connect(bus);return node.gain
 }
 function air(freq,type){
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
   src.buffer=noise;src.loop=true;filter.type=type;filter.frequency.value=freq
   src.connect(filter);src.start();return voice(filter,0)
 }
 function boot(){
   if(muted||!window.AudioContext)return
   if(ctx){if(ctx.state!=='running')ctx.resume().catch(()=>{});return}
   ctx=new AudioContext()
   bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination)
   noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
   const samples=noise.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
   rain=air(3900,'bandpass');wind=air(490,'lowpass')
   rotor=[1,1.032,2.01,3.03].map(h=>{
     const osc=ctx.createOscillator();osc.type=h===1?'triangle':'sine'
     const gain=voice(osc,0);osc.start();return {osc,gain,h}
   })
   mix()
 }
 function mix(){
   button.setAttribute('aria-pressed',String(muted))
   button.title=muted?'Unmute sound':'Mute sound'
   button.setAttribute('aria-label',button.title)
   if(ctx)ramp(bus.gain,muted||paused||document.hidden?0:active?.72:.46,.016)
 }
 function note(freq,duration,vol=.08,delay=0,end=freq){
   if(!ctx||muted)return
   const osc=ctx.createOscillator(),g=voice(osc,0),t=ctx.currentTime+delay
   osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration)
   g.setValueAtTime(0,t);g.linearRampToValueAtTime(vol,t+Math.min(.022,duration*.2))
   g.exponentialRampToValueAtTime(.0001,t+duration);osc.start(t);osc.stop(t+duration+.01)
 }
 function rumble(freq,duration){
   const src=ctx.createBufferSource(),lp=ctx.createBiquadFilter(),t=ctx.currentTime
   src.buffer=noise;lp.frequency.value=freq;src.connect(lp)
   const g=voice(lp,0);g.linearRampToValueAtTime(.84,t+.04);g.exponentialRampToValueAtTime(.001,t+duration)
   src.start();src.stop(t+duration)
 }
 function mode(state){
   active=state==='play';paused=state==='pause';mix()
   if(!ctx)return
   if(active){next=ctx.currentTime+.3;return}
   for(const r of rotor)ramp(r.gain,0)
   ramp(rain,0);ramp(wind,0)
   if(state==='fail')note(246,.63,.13,0,78)
   if(state==='win')[392,494,587,784].forEach((f,i)=>note(f,.65,.08,i*.115))
 }
 function tick(level,s,speed,boost,flash){
   if(!ctx||muted)return
   const t=ctx.currentTime,id=level.id,done=level.done
   if(prev.s!==s){prev={s,hits:0,rings:0,drops:0};beat=0;thunder=0}
   const [amount,cross]=weather[done&&id===7?0:id]
   const rpm=94+speed*2.8+(boost?27:0)+(level.mass?7:0)
   for(const {osc,gain,h} of rotor){
     ramp(osc.frequency,rpm*h+.9*Math.sin(t*16+h))
     ramp(gain,done?.009:.039/h)
   }
   ramp(rain,.035+amount*.019,.42);ramp(wind,.03+cross*.015+speed*.005,.25)
   if(flash&&!prev.flash)thunder=t+.52
   if(thunder&&t>=thunder){rumble(216,2.7);thunder=0}
   if(s.hits>prev.hits){rumble(1100,.27);note(168,.21,.1,0,42)}
   if(level.mass&&!prev.mass)note(350,.18,.09,0,740)
   if(s.deliveries>prev.drops)[523,659,784].forEach((f,i)=>note(f,.46,.1,i*.09))
   if(s.rings>prev.rings)note(435+s.rings*48,.29,.1)
   if(s.charging&&!prev.charging)note(310,.48,.09,0,930)
   if(s.energy<=20&&!prev.low){note(740,.16);note(740,.16,.08,.24)}
   if(s.turbo>0&&!prev.jet)note(94,.55,.1,0,560)
   // Quiet original bell pattern, one note at a time.
   if(t>=next){
     const f=[294,440,659,494,330,392,587,440,247,370,554,440,262,392,494,330][beat++%16]
     note(f,1.9,.022);if(beat%4===1)note(f/2,3,.024)
     if(id===6)note(102,.24,.085,0,48)
     next=t+.78
   }
   prev={s,hits:s.hits,drops:s.deliveries,rings:s.rings,mass:level.mass,charging:s.charging,low:s.energy<=20,jet:s.turbo>0,flash}
 }
 button.onclick=()=>{muted=!muted;save({muted});boot();mix();if(!muted)note(660,.2)}
 for(const event of ['pointerdown','keydown','click'])window.addEventListener(event,boot,{capture:true})
 document.addEventListener('visibilitychange',mix);mix()
 return {mode,tick}
}
