import {mobile,$} from './controls'
import {load,save,seconds} from './flightStats'
import {chapters} from './data/levels'
import {failure,firstDropsDialogue} from './data/dialogue'

const stars=n=>'<span class="gold">'+'★'.repeat(n)+'</span>'+'☆'.repeat(3-n)
const button=(id,text,primary=false)=>'<button id="'+id+'" class="'+(primary?'primary':'')+'">'+text+'</button>'
const logo='<h1>MONSOON<br><em>MAYHEM</em></h1>'
const back=button('home','‹　Main menu')
const title=t=>'<h2>'+t+'</h2>'
const label=t=>'<div class="kicker">'+t+'</div>'
export function screens(low,act){
 const root=$('screen'),mute=$('mute'),nav=mute.parentNode
 root.onclick=e=>{
   const b=e.target.closest('button')
   if(!b||b.disabled)return
   if(b.id==='quality'){
     const quality=low?'high':'low'
     save({quality})
     const url=new URL(location.href);url.searchParams.set('quality',quality);location.href=url.href
   }else act(b.id)
 }
 return function draw(mode,data={},id=1){
   const best=load()
   if(mode==='play')nav.prepend(mute)
   const record=n=>n===1?best:best['level'+n]||{}
   const heading='0'+id+'　 /　 '+chapters[id-1]
   root.hidden=mode==='play'
   $('flight').hidden=!root.hidden
   if(root.hidden)return
   root.className=mode
   let html=''
   if(mode==='home'){
     html=logo+label('Mumbai　 /　 Drone delivery')+button(best.unlocked?'level'+Math.min(7,best.unlocked):'start',best.unlocked?'Play Level '+Math.min(7,best.unlocked)+'　 ▸':'Play First Drops　 ▸',true)+
      '<div class="pair">'+button('select','Levels')+button('help','How to play')+'</div>'+
      button('quality','Graphics　<b>'+(low?'Low':'High')+'</b> ⇄')
   }else if(mode==='help'){
     html=title('How to play')+
      '<div class="instructions">'+(mobile?
      '<p><b>Left stick</b>　Rise, descend and turn<br><b>Right stick</b>　Move　 ·　 <b>Boost</b>　Speed up</p>':
      '<p><b>Arrows</b>　Move　 ·　 <b>W / S</b>　Rise / descend<br><b>A / D</b>　Turn　 ·　 <b>Shift</b>　Boost　 ·　 <b>P</b>　Pause</p>')+
      '<p>Use <b>'+(mobile?'Pick Up':'Space')+'</b> at the hub. Fly to the green ring at 31 m. Release the controls and hover for 2 seconds.</p>'+
      '<p>Hover low over a <b>blue lightning pad</b> to recharge. Boost and cargo drain power faster. Three hits or an empty battery end the flight.</p>'+
      '<p>Earn 100 per delivery, 25 per gentle, damage-free drop and up to 60 for speed. Chai goes to any green ring. Return for each ration box. Reach the clinic in 3 minutes. Dodge laundry, steer through the turbo bursts, then race through green rings in order.</p></div>'+back
   }else if(mode==='select'){
     html=title('Levels')+'<div class="levels">'+chapters.map((name,i)=>
      '<button '+(i<Math.min(7,best.unlocked||1)?'id="level'+(i+1)+'"':'disabled')+'><small>0'+(i+1)+'</small>'+name+'<span>'+
      (i<Math.min(7,best.unlocked||1)?stars(record(i+1).stars||0):i<(best.unlocked||1)?'Unlocked · Coming soon':'Locked')+'</span></button>').join('')+'</div>'+back
   }else if(mode==='pause'){
     html=label(heading)+title('Flight paused')+button('resume','Resume　 ▸',true)+button('retry','Restart')+back
   }else if(id===7&&mode==='win'){
     const campaign=chapters.map((_,i)=>record(i+1))
     const total=campaign.reduce((sum,x)=>sum+(x.points||0),0)
     const earned=campaign.reduce((sum,x)=>sum+(x.stars||0),0)
     html=label('07　 /　 The Final Mayhem')+title('Welcome home, Pixel')+
       '<div class="stars">'+stars(data.stars)+'</div><div class="epilogue">The storm has passed. The city lights are back on, and Pixel has beaten Bruno home.</div>'+
       '<div class="results">10 rings · '+data.time+' time bonus · '+data.gentle+' flight bonus<span>'+data.points+' pts</span><strong>Campaign bests</strong><strong>'+total+' pts</strong></div>'+
       '<div class="best">'+earned+' / 21 stars　 ·　 All seven levels complete</div>'+
       '<div class="pair">'+button('retry','Race again',true)+button('home','Main menu')+'</div>'
   }else{
     const win=mode==='win'
     const result=win?'<div class="stars">'+stars(data.stars)+'</div><div class="results">Delivery <span>+'+data.delivery+'</span>Time bonus <span>+'+data.time+'</span>Gentle landing <span>+'+data.gentle+'</span><strong>Total</strong><strong>'+data.points+' pts</strong></div>'+
       '<div class="best">'+(data.saved?'Best '+record(id).points+'　 ·　 Level '+(id+1)+' unlocked':'Browser saving unavailable')+'</div>':
       '<div class="reason">'+data.reason+'</div>'
     html=label(heading)+title(win?'Delivery complete':'Flight failed')+result+
      (!win||id===1?'<div class="quote"><b>Clara</b> '+(win?firstDropsDialogue.delivered:failure)+'</div>':'')+
      (win&&id<7?button('next','Next · '+chapters[id]+'　 ▸',true):'')+
      '<div class="pair">'+button('retry',win?'Fly again':'Retry',!win||id===7)+button('home','Main menu')+'</div>'
   }
   root.innerHTML='<div class="panel">'+html+'</div>'
   if(mode==='home'||mode==='pause')root.append(mute)
 }
}
export function instruments(s){
 const energy=Math.ceil(s.energy)
 $('percent').textContent=energy+'%'
 $('bar').style.width=energy+'%'
 $('bar').style.background=s.charging?'#68dbff':energy<=20?'#ff7158':'#59ebc5'
 if($('hull').dataset.hits!==String(s.hits)){
 $('hull').dataset.hits=s.hits
 $('hull').innerHTML='<span>'+'♥'.repeat(3-s.hits)+'</span>'+'♡'.repeat(s.hits)
 }
 $('clock').textContent='◷ '+Math.floor(seconds(s)/60)+':'+String(seconds(s)%60).padStart(2,'0')
 $('flash').style.opacity=s.impactFlash
 const message=s.impactFlash?'Impact!':s.id===7?'Bruno '+Math.floor(s.rival)+'/10':s.turbo>0?'Turbo!':s.charging?energy===100?'Full charge':'Charging':energy<=20?'Low battery':''
 $('warning').hidden=!message;$('warning').textContent=message
}
