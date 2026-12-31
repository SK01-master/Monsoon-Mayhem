import {neighbour} from './neighbour'
import * as T from 'three'
import {box,cyl,batch} from './parts'
export function clinic(group,drone,scene,low){
 const g=new T.Group(),h=28.5
 box(g,0x163349,0,h-2.4,-58.28,11,4.2,.38)
 for(const width of [1,3.4])box(g,'#ff5653',0,h-2.4,-58.033,width,4.4-width,.13)
 for(let s of [-1,1]){
   box(g,'#6ae5ee',s*3.94,h-2.42,-58.05,2.04,.11,.17)
   for(let j=0;j<3;j++)box(g,'#ff4e52',s*5.16,h+.046,-65, j===1?1.43:.51,.066,j===1?.51:1.44)
 }
 batch(g);group.add(g)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 const pen=canvas.getContext('2d'),gradient=pen.createRadialGradient(64,64,0,64,64,64)
 for(const [f,a] of [[0,1],[.06,.93],[.25,.25],[1,0]])gradient.addColorStop(f,'rgba(255,181,78,'+a+')')
 pen.fillStyle=gradient;pen.fillRect(0,0,128,128)
 const halo=new T.SpriteMaterial({map:new T.CanvasTexture(canvas),blending:T.AdditiveBlending,depthWrite:false})
 const torches=[]
 for(let s of [-1,1]){
   for(let i=0;i<11;i++){
     const lamp=new T.Group()
     const marker=i<5
     const x=s*(marker?4.9:5.7),y=marker?28.7:h,z=marker?-8-i*2:-60-(i-5)*2
     lamp.position.set(x,y,z)
     if(marker)cyl(lamp,0x594530,0,.69,0,.066,1.4)
     else {neighbour(group,s,i-5);cyl(lamp,0x202327,0,1.42,0,.068,.32)}
     cyl(lamp,'#ffd17a',0,1.57,0,.19,.43)
     cyl(lamp,0x41362e,0,1.82,0,.24,.092)
     const glow=new T.Sprite(halo);glow.position.y=1.58;glow.scale.setScalar(4.6);lamp.add(glow)
     group.add(lamp)
     if(marker){
       // Hang the lead lanterns on cables between the hub and the opposite rooftops.
       lamp.rotation.x=Math.PI;lamp.position.y=28.9
     }else torches.push({lamp,i:(i-5)*2+(s>0?1:0)})
   }
 }
 for(let s of [-1,1]){
   box(group,0x302a2c,s*4.9,28.91,-10,.054,.054,14)
   box(group,0x323130,s*4.9,27.6,-4,.075,2.7,.075)
   box(group,0x323130,s*4.9,28.91,-16.5,26,.043,.045)
 }
 const light=new T.SpotLight(0xfff1cd,680,43,.55,.62,1.62)
 drone.add(light,light.target);light.position.set(0,-.32,-.69);light.target.position.set(0,-6,-10)
 const cone=new T.Mesh(new T.CylinderGeometry(.094,5,10,32,1,true),new T.MeshBasicMaterial({color:0xffedc0,transparent:true,opacity:.045,depthWrite:false,blending:T.AdditiveBlending}))
 cone.position.set(0,-2.95,-5.06);cone.rotation.x=1.04;drone.add(cone)
 const lightning=new T.Line(new T.BufferGeometry().setFromPoints([[17,86,-92],[12,71,-83],[16,71,-84],[7,55,-80],[11,55,-80],[3,36,-83]].map(a=>new T.Vector3(...a))),new T.LineBasicMaterial({color:0xdbe7ff,fog:false}))
 group.add(lightning)
 let reveal=0
 return (active,age,p,done)=>{
   light.visible=cone.visible=active&&!done
   if(!active||age===0)reveal=0
   if(!active)return 0
   const d=Math.hypot(p.x,p.z+65)
   reveal=Math.max(reveal,Math.max(0,Math.floor((43-d)/2.75)))
   for(const {lamp,i} of torches)lamp.visible=done||i<reveal
   const phase=(age+4.35)%7.4
   lightning.visible=!done&&phase<.26
   return lightning.visible?Math.sin(phase/.26*Math.PI):0
 }
}
