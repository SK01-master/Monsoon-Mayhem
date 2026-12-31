import * as T from 'three'
import {box,cyl,batch} from './parts'
export function disco(group,klaus,felix,solid){
 group.add(klaus,felix)
 klaus.position.set(3.19,26.35,-2);klaus.rotation.y=-.93
 felix.position.set(8.35,30,-27.44);felix.rotation.y=-.35
 const g=new T.Group(),waves=[]
 box(g,0x303043,9,29.71,-30,10,.56,8)
 solid(9,-30,10,8,30)
 box(g,0x49464a,9,14.7,-30,9.84,29.4,7.87)
 for(let floor=0;floor<9;floor++){
   const y=1.62+3.22*floor
   box(g,0x343136,9,y+1.3,-30,10,.22,8)
   for(let i=0;i<6;i++){
     const lit=(i*17+floor*7)%11<3
     box(g,lit?'#ffba72':0x1b242e,5+i*1.6,y,-26.04,1.32,2,.07)
     if(i<5)box(g,lit?'#ffcb82':0x19202a,4.07,y,-33+i*1.5,.07,2,1.26)
   }
 }
 for(const side of [-1,1]){
   const x=8.35+side*2.8,z=-27.7
   box(g,0x171625,x,32.24,z,2.13,4.51,2.08)
   solid(x,z,2.13,2.08,34.51)
   for(let a of [-1,1])box(g,'#fb56da',x+a*.985,32.26,z+1.06,.083,4.48,.08)
   for(let y of [31.13,33.27]){
     for(let [r,d,c] of [[.96,1.05,0x141620],[.851,1.09,'#60eaff'],[.81,1.13,0x29253b],[.47,1.17,0x111018],[.25,1.21,'#e769ea']])
       cyl(g,c,x,y,z+d,r,.065,32).rotation.x=Math.PI/2
   }
   for(let j=0;j<3;j++){
     const wave=new T.Mesh(new T.TorusGeometry(1,.024,6,48),new T.MeshBasicMaterial({color:0xff63ea,transparent:true,depthWrite:false}))
     wave.rotation.y=1.24;wave.position.set(4,32+side,-27);group.add(wave);waves.push({wave,j})
   }
 }
 box(g,0x191927,8.35,30.53,-26.86,2.45,1.06,.72)
 for(let i=0;i<15;i++)box(g,i%2?'#ff55dd':'#57dcff',7.38+i*.14,30.53,-26.48,.08,.19+.53*Math.abs(Math.sin(i*1.23)),.04)
 batch(g);group.add(g)
 const smoke=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:0xadb4bf,transparent:true,opacity:.2,depthWrite:false}),18)
 smoke.frustumCulled=false;group.add(smoke)
 const temp=new T.Object3D()
 const jets=new T.Group()
 for(const a of [-1,1]){
   const jet=new T.Mesh(new T.ConeGeometry(.133,1.7,14),new T.MeshBasicMaterial({color:0x33dfff,transparent:true,opacity:.8}))
   jet.rotation.x=Math.PI/2;jet.position.set(a*.35,-.97,1.45);jets.add(jet)
 }
 group.add(jets)
 return (level,s,p,v,drone)=>{
   const t=level.age
   for(let i=0;i<18;i++){
     const u=(i/18+t*.69)%1
     temp.position.set(2.93-.31*u+.092*Math.cos(19*u),27.72+u*1.32,-1.76+.07*Math.sin(u*21))
     temp.scale.setScalar(.043+u*.12);temp.updateMatrix();smoke.setMatrixAt(i,temp.matrix)
   }
   smoke.instanceMatrix.needsUpdate=true
   for(const {wave,j} of waves){
     const u=(t*1.23+j/3)%1
     wave.position.x=4-12*u;wave.scale.setScalar(1+3*u);wave.material.opacity=.64*(1-u)
   }
   jets.position.copy(p);jets.quaternion.copy(drone.quaternion);jets.visible=s.turbo>0&&!level.done
 }
}
export function surge(s,dt,p,target,loaded){
 s.turbo=Math.max(0,(s.turbo||0)-dt)
 if(!loaded)return
 s.nextBurst=(s.nextBurst??(.9+Math.random()*.85))-dt
 if(s.nextBurst<=0&&Math.abs(p.z+70)>11){
   s.turbo=.68;s.nextBurst=1.6+Math.random()*1.6
 }
 if(s.turbo>0)target.multiplyScalar(1.96)
 const d=Math.hypot(p.z+30,p.y-32)
 if(d<11&&p.x>-9&&p.x<5)target.x-=8*(1-d/11)*(.58+.42*Math.cos(s.elapsed*7.73))
}
