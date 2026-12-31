import * as T from 'three'
import {box,cyl,mesh,batch} from './parts'

// The heritage waterfront sits beyond the flight boundary.
export function harborLandmarks(scene,mats){
 const g=new T.Group(),stone=0xaa9178,edge=0x786755,red=0x703c35,glass=0x242023
 function cupola(x,y,z,r){
   cyl(g,stone,x,y+r*.37,z,r*.97,r*.74,24)
   for(let i=0;i<12;i++){
     const a=i*Math.PI/6
     box(g,i%3===0?'#ffbd68':glass,x+r*.98*Math.sin(a),y+r*.34,z+r*.98*Math.cos(a),r*.24,r*.39,.16).rotation.y=a
   }
   cyl(g,edge,x,y+r*.74,z,r*1.06,r*.1,32)
   const dome=mesh(g,new T.SphereGeometry(r,32,16,0,Math.PI*2,0,Math.PI/2),red,x,y+r*.77,z)
   dome.scale.y=1.23
   for(let j=0;j<12;j++){
     const rib=mesh(g,new T.TorusGeometry(r,.054,4,24,Math.PI),edge,x,y+r*.77,z)
     rib.rotation.y=j*Math.PI/12;rib.scale.y=1.23
   }
   cyl(g,edge,x,y+2*r,z,.24*r,.13*r)
   cyl(g,edge,x,y+2.31*r,z,.047*r,.56*r)
   cyl(g,stone,x,y+2.2*r,z,.11*r,.24*r)
 }
 box(g,stone,0,14,-7,51,28,15)
 box(g,red,0,28,-7,50,1.38,14.5)
 for(let i=-8;i<=8;i++){
   let x=i*2.91
   box(g,edge,x+1.37,14,.61,.26,28,.65)
   for(let j=0;j<7;j++){
     const y=2.3+j*3.83
     box(g,(i*i+j)%4===1?'#ffc67b':glass,x,y,.61,1.56,2.28,.25)
     box(g,edge,x,y,.78,.085,2.33,.13)
     box(g,edge,x,y-1.25,.88,2.93,.25,1.44)
     box(g,stone,x,y+1.26,.85,1.96,.18,.55)
   }
 }
 for(let i of [-1,0,1]){
   const x=i*22
   const top=i?29:34
   box(g,stone,x,top/2,-3.4,i?7:10,top,10.6)
   for(let j=0;j<8;j++)for(let s of [-1,1]){
     box(g,(j+i+s)%3===0?'#ffba65':glass,x+1.41*s,2.25+3.83*j,1.96,1.57,2.2,.18)
     box(g,edge,x+1.41*s,1+3.83*j,2,3.34,.28,.63)
   }
   cupola(x,top,-3.4,i?3.66:6.6)
 }
 const arch=new T.Shape()
 arch.moveTo(-14,0);arch.lineTo(-14,21);arch.lineTo(14,21);arch.lineTo(14,0)
 arch.lineTo(5,0);arch.lineTo(5,9);arch.absarc(0,9,5,0,Math.PI,false);arch.lineTo(-5,0)
 mesh(g,new T.ExtrudeGeometry(arch,{depth:7,bevelThickness:.24,bevelSize:.22,bevelSegments:2}),0xab9079,49,0,-12)
 for(let s of [-1,1]){
   const x=49+s*10
   box(g,edge,x,11,-8.5,4,22,9)
   for(let a of [-1,1])cyl(g,stone,x+a*1.9,11,-4,.48,22)
   cupola(x,22,-8,1.91)
 }
 for(let y of [16,20,21.3])box(g,edge,49,y,-8.5,29,.52,8.4)
 batch(g)
 for(let obj of g.children){
   if(!obj.material.isMeshStandardMaterial)continue
   const m=obj.material.clone()
   if(m.color.getHex()===0xab9079||m.color.getHex()===stone||m.color.getHex()===edge)Object.assign(m,mats.dirty_concrete)
   m.fog=false
   m.color.lerp(new T.Color(0x8793a4),.18)
   m.emissive.setHex(0x282e36)
   obj.material=m
 }
 g.position.set(-10,.52,-133);scene.add(g)
}
