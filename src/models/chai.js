import * as T from 'three'
import {box,cyl,batch} from './parts'
import {impact} from '../flightStats'
export function chai(group,crow){
 const g=new T.Group()
 for(let s of [-1,1])cyl(g,0x414045,s*1.55,1.37,0,.047,2.74)
 for(let i=-5;i<=5;i++)box(g,i%2?0x9b321a:0xffdfa0,i*.32,2.62,0,.32,.12,1.85).rotation.x=.17
 box(g,0x38645e,0,.51,0,3.26,1,1.17)
 box(g,0x78442b,0,1.05,0,3.44,.12,1.32)
 cyl(g,0xa4a7a8,-.73,1.39,0,.36,.52)
 cyl(g,0x252421,-.73,1.68,0,.39,.08)
 cyl(g,0xaca592,-1.13,1.47,0,.09,.56).rotation.z=.66
 for(let i=0;i<5;i++)cyl(g,0xc79062,.27+i*.214,1.22,.2,.086,.22)
 box(g,'#ffc369',0,2.46,.53,2.62,.079,.1)
 batch(g);g.position.set(5.58,26.35,-3.55);g.rotation.y=-Math.PI*.5;group.add(g)
 const flock=Array.from({length:5},(_,i)=>{
   const bird=crow.clone();group.add(bird)
   return {bird,left:bird.getObjectByName('LeftWing'),right:bird.getObjectByName('RightWing')}
 })
 return (p,t,stats)=>{
   let near=false
   flock.forEach(({bird,left,right},i)=>{
     const a=t*.88+i*1.23
     bird.position.set(-11.3+12.4*Math.cos(a),29.2+.67*Math.sin(2*a+i),-20+4.34*Math.sin(a))
     bird.rotation.y=Math.atan2(-12.4*Math.sin(a),4.34*Math.cos(a))
     left.rotation.z=.62*Math.sin(12*t+i);right.rotation.z=-left.rotation.z
     const d=p.distanceTo(bird.position)
     if(d<15)near=true
     if(d<1.42)impact(stats,6)
   })
   return near
 }
}
