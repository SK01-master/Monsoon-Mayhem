import * as T from 'three'
import {box,cyl,batch} from './parts'
import {course} from '../data/levels'
import {rivalPoint} from '../race'
import {impact} from '../flightStats'
export function rally(group,bruno,rival,crow,solid){
 const g=new T.Group(),rotors=[]
 group.add(bruno,rival)
 bruno.position.set(-4.8,33.06,-87);bruno.rotation.y=2.49
 box(g,0x263143,-5.03,32.8,-87,3.3,.48,3.6)
 box(g,'#ffcc52',-5.03,32.85,-88.82,3.3,.112,.063)
 cyl(g,0x3a414e,-5,16.49,-87,.43,33)
 solid(-5,-87,3.3,3.6,33.05)
 rival.traverse(o=>{
   if(o.name.startsWith('Rotor'))rotors.push(o)
   if(!o.isMesh)return
   const m=o.material
   if(m.name==='light')o.material=new T.MeshBasicMaterial({color:0xffed85})
   else if(m.name==='paint')o.material=new T.MeshStandardMaterial({color:0xffce30,metalness:.71,roughness:.24,emissive:0x452700})
 })
 const gates=course.map((q,i)=>{
   const gate=new T.Group();gate.position.set(q.x,q.y,q.z)
   const tube=new T.Mesh(new T.TorusGeometry(q.radius,.125,9,64),new T.MeshBasicMaterial({color:0x74cbec}))
   gate.add(tube)
   const marks=new T.Group()
   for(let k=1;k<24;k++){
     const a=k*Math.PI/12
     box(marks,k%3===0?'#fffac3':0x182c42,Math.sin(a)*q.radius,Math.cos(a)*q.radius,0,.31,k%3===0?.6:.37,.33).rotation.z=-a
   }
   batch(marks);gate.add(marks)
   const c=document.createElement('canvas');c.width=c.height=128
   const ctx=c.getContext('2d')
   ctx.fillStyle='#0a1b2b';ctx.beginPath();ctx.arc(64,64,59,0,7);ctx.fill()
   ctx.strokeStyle='#ffe27c';ctx.lineWidth=6;ctx.stroke()
   ctx.font='bold 76px Arial';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(String(i+1),64,90)
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
   const tag=new T.Sprite(new T.SpriteMaterial({map}));tag.position.set(0,q.radius,-.46);tag.scale.setScalar(1.6);gate.add(tag)
   group.add(gate);return {gate,tube,tag}
 })
 const flock=Array.from({length:7},(_,i)=>{
   const bird=crow.clone()
   if(i===0){
     bird.scale.setScalar(1.96)
     cyl(bird,0xd49115,0,.391,.344,.18,.066,16)
     for(let j=0;j<12;j++)cyl(bird,0xffcc38,.159*Math.cos(j*Math.PI/6),.439,.344+.159*Math.sin(j*Math.PI/6),.027,.089,6)
   }
   group.add(bird)
   return {bird,left:bird.getObjectByName('LeftWing'),right:bird.getObjectByName('RightWing')}
 })
 batch(g);group.add(g)
 return (level,s,p,v)=>{
   const t=level.age,pos=rivalPoint(s.rival)
   rival.position.set(pos.x+1.19*Math.max(0,1-s.rival),pos.y+.17*Math.sin(4*t),pos.z)
   rival.rotation.set(.14,s.rival<.68?0:Math.PI,.19*Math.sin(t*2))
   rotors.forEach((r,i)=>r.rotation.y=t*43*(i%2?1:-1))
   rival.visible=!level.done
   gates.forEach(({gate,tube,tag},i)=>{
     gate.visible=i>=s.rings&&i<s.rings+4
     tube.material.color.setHex(i===s.rings?0x54ffcb:i===s.rings+1?0xffb343:0x5483ac)
     tag.visible=i<=s.rings+1
   })
   flock.forEach(({bird,left,right},i)=>{
     const index=[1,1,3,4,6,7,8][i],target=course[index]
     const pass=(index+1)*2.65+Math.floor(i/2)*.37
     const a=i%2?(s.raceTime-pass)*1.79:s.raceTime*1.79+i*1.88
     const dive=1-Math.cos(a)
     bird.position.set(target.x+(i%2?2:0)+Math.sin(a)*6.7,target.y+dive*3.3+.25,target.z+dive*3)
     if(!s.running)bird.position.set(-5+i*1.55,35.7+Math.sin(a+t),-81+Math.cos(a+t)*2)
     bird.rotation.y=Math.atan2(Math.cos(a),Math.sin(a));bird.rotation.z=.33*Math.sin(a)
     if(!s.running&&!i){bird.position.set(1.5,35.55+.3*Math.sin(t),-84);bird.rotation.y=Math.PI}
     left.rotation.z=.72*Math.sin(t*12+i);right.rotation.z=-left.rotation.z
     bird.visible=!level.done
     if(!s.running||level.done)return
     if(i%2===1&&bird.position.distanceTo(rival.position)<1.35&&s.rivalDelay===0)s.rivalDelay=.37
     if(i%2===0&&bird.position.distanceTo(p)<1.28&&s.immune===0){impact(s,5);v.multiplyScalar(.48)}
   })
 }
}
