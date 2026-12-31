import {firstDrops,levels} from './data/levels'
import {scripts} from './data/dialogue'
import {$,mobile} from './controls'

export function mission(scene,drone,v,cargo){
 const p=drone.position,{hub}=firstDrops
 const distance=q=>Math.hypot(q.x-p.x,q.z-p.z)
 const atHub=()=>distance(hub)<=hub.radius&&p.y<=hub.surface+3.5
 let config,parcel,script,age,held,braking,notice,until,loaded,completed,deliveredAt
 let raceIndex,lastLine,visited,shown,falls,queue
 const remaining=()=>config.goals.filter((q,i)=>!visited.has(i))
 const nearest=()=>remaining().sort((a,b)=>distance(a)-distance(b))[0]||config.goals[0]
 const inZone=q=>distance(q)<=q.radius&&p.y>=q.surface+1.45&&p.y<=q.surface+7
 const done=()=>completed===config.count
 function say(key,duration=4){
   if(!script[key]||shown.has(key))return
   shown.add(key);queue.push([key,duration])
 }
 function radio(){
   if(age<until)return
   if(!queue.length){$('radio').hidden=true;return}
   const [key,duration]=queue.shift(),[speaker,line]=script[key]
   until=age+duration;lastLine=age
   $('speaker').textContent=speaker;$('line').textContent=line
   $('radio').dataset.voice=speaker;$('radio').hidden=false
 }
 function home(){
   loaded=false;held=0;braking=false
   scene.add(parcel);parcel.position.set(hub.x,hub.surface+.4,hub.z)
   parcel.rotation.set(0,0,0)
 }
 function reset(id=1){
   parcel?.removeFromParent()
   for(const f of falls||[])f.obj.removeFromParent()
   config=levels[id-1];script=scripts[id-1];parcel=cargo[id-1]
   parcel.visible=true;parcel.children.forEach(o=>o.visible=true)
   visited=new Set();shown=new Set();queue=[];falls=[]
   raceIndex=0;age=until=notice=completed=deliveredAt=0;home()
   document.querySelector('.mode').textContent='0'+id+' · '+config.name.toUpperCase()
   say('opening',id===1?3.3:id===4?3.55:4.4)
   if(id===4){say('storm',3.1);say('route',3.1)}
   if(id===5)say('warning',3.4)
   if(id===6){say('smoke',2.55);say('answer',2.45);say('bass',3.45)}
   if(id===7){parcel.removeFromParent();say('backwards',3.1);say('caw',3.5)}
   radio()
 }
 function action(){
   if(done()||config.id===7)return
   notice=0
   if(!loaded){
     if(!atHub()){notice=age+1.6;return}
     drone.add(parcel);parcel.position.set(0,-.97,0);loaded=true
   }else if(atHub())home()
   else if(inZone(nearest())){braking=true;v.set(0,0,0)}
   else notice=age+1.6
 }
 function deliver(q,yaw,stats){
   const obj=config.id===2?parcel.getObjectByName('Flask'+completed):parcel
   const copy=obj.clone()
   obj.getWorldPosition(copy.position);copy.rotation.set(0,yaw,0)
   scene.add(copy);falls.push({obj:copy,q,speed:0})
   if(config.id===2)obj.visible=false
   if(config.id===3&&completed&&falls[0].obj.position.distanceTo(copy.position)<4){
     falls[0].obj.position.x=q.x-.82
     copy.position.x=q.x+.82
   }
   if(!stats.hardApproach&&!stats.hits&&p.y<=q.surface+4.5)stats.softDrops++
   stats.hardApproach=false
   completed++;stats.deliveries=completed
   if(config.id===2||done())visited.add(config.goals.indexOf(q))
   held=0;braking=false;v.set(0,0,0)
   if(done()){
     deliveredAt=age;loaded=false;parcel.removeFromParent()
     if(config.id===1){until=0;say('delivered',Infinity)}
     if(config.id===4){say('delivered',2.9);say('return',Infinity)}
   }else if(config.id===3)home()
 }
 function tick(dt,yaw,stats){
   age+=dt
   if(config.id===7){
     raceIndex=stats.rings
     if(raceIndex===10&&!done()){
       completed=10;deliveredAt=age;v.set(0,0,0);say('lost',Infinity)
     }
     radio()
     const q=config.course[Math.min(9,raceIndex)]
     const angle=Math.atan2(q.x-p.x,p.z-q.z)+yaw
     const dz=Math.abs(p.z-q.z),dy=q.y-p.y
     $('guide').textContent=done()?'✓':'➤'
     $('guide').style.transform=done()?'':'rotate('+(angle-Math.PI/2)+'rad)'
     const hint=Math.abs(dy)>3.5?(dy>0?'Rise':'Descend'):p.z>q.z+1?'Go back':Math.ceil(dz)+' m'
     $('objective').textContent=done()?'Home safe':!stats.running?'Move to race · 10 rings':'Ring '+(raceIndex+1)+'/10 · '+hint
     $('progress').style.width=10*raceIndex+'%'
     $('pick').textContent=raceIndex+'/10'
     return
   }
   if(loaded||p.y>29.4)say('takeoff',4.7)
   if(stats.energy<=20)say('low',4.3)
   if(config.id===3&&(age>=5.4||p.z< -9))say('mill',5)
   const q=nearest()
   if(loaded){
     if(!inZone(q))braking=false
     held=inZone(q)&&v.length()<firstDrops.hoverSpeed?held+dt:0
     if(held>=firstDrops.hoverSeconds)deliver(q,yaw,stats)
   }
   for(const f of falls){
     f.speed+=dt*10
     f.obj.position.y=Math.max(f.q.surface+.39,f.obj.position.y-f.speed*dt)
   }
   radio()
   const target=loaded?nearest():hub,d=distance(target)
   const rise=mobile?'Left stick ↑':'W',down=mobile?'Left stick ↓':'S'
   let icon='↑',message
   const angle=Math.atan2(target.x-p.x,p.z-target.z)+yaw
   if(done()){icon='✓';message=config.id===4?'Clinic supplied':'Delivery complete'}
   else if(!loaded&&atHub()){
     icon='◇';message=(mobile?'Pick Up':'Space')+' · '+(config.id===2?(3-completed)+' chai flasks':config.id===3?'Ration box '+(completed+1)+'/2':config.cargo)
   }else if(loaded&&inZone(target)){
     icon='◎';message=held?'Hover · '+(2-held).toFixed(1)+' s':'Release controls to hover'
   }else if(notice>age){
     icon='!';message=loaded?'Drop in the glowing zone':'Pick up at the hub'
   }else if(p.y<target.surface+1.45){
     message=rise+' · Rise to '+Math.round(target.surface+2.5)+' m'
   }else if(d<target.radius&&p.y>target.surface+(loaded?7:3.5)){
     icon='↓';message=down+' · Descend to '+Math.round(target.surface+2.5)+' m'
   }else{
     icon='➤';message=(!loaded?'Return to hub':config.id===2?'Chai '+completed+'/3 · Any roof':config.id===3?'Rations '+completed+'/2':config.id===4?'Clinic':config.id===5?'Tiffin':config.id===6?'Turbo unit':'Deliver books')+' · '+Math.ceil(d)+' m'
   }
   $('guide').textContent=icon;$('guide').style.transform=icon==='➤'?'rotate('+(angle-Math.PI/2)+'rad)':''
   $('objective').textContent=message
   $('progress').style.width=done()?'100%':50*held+'%'
   $('pick').textContent=done()?'✓ DONE':loaded?'DROP':'PICK UP'
 }
 return {reset,action,tick,caught(){if(shown.has('caught'))return; say('caught',4);queue.unshift(queue.pop());until=0;radio()},crows:()=>say('crows',4.8),served:i=>visited.has(i),
  get age(){return age},get id(){return config.id},get mass(){return loaded?config.mass:0},
  get braking(){return braking},get done(){return done()},
  get finished(){
    const voiced=[4,5,6,7].includes(config.id)
    return done()&&age-deliveredAt>2.3&&(!voiced||(queue.length===0&&age-lastLine>=(config.id===7?4:3.4)))
  },
  get target(){return config.course?.[Math.min(9,raceIndex)]||(loaded?nearest():hub)},get targets(){return config.course?config.course.slice(raceIndex,raceIndex+3):loaded?remaining():[hub]},
  get clearance(){return loaded||(!done()&&distance(hub)<2.4)?1.55:.72}}
}
