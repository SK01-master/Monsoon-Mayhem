import * as T from 'three'
import {box,cyl,mesh,batch} from './parts'
import {impact} from '../flightStats'
export function laundry(group,greta,solid){
 const g=new T.Group()
 group.add(g,greta)
 greta.position.set(-5.7,29.54,-19);greta.rotation.y=1.12
 box(g,0x544338,-8.5,29.31,-19,8,.44,4)
 box(g,0x655045,-8.5,14.54,-19,7.6,29.08,3.75)
 for(let floor=0;floor<9;floor++){
   const y=1.58+3.18*floor
   box(g,0x3a3533,-8.5,y+1.35,-19,7.89,.18,3.97)
   for(let i=0;i<4;i++){
     const x=-11.2+i*1.81
     box(g,(i+floor*3)%5<2?'#ffb978':0x21232a,x,y,-17.11,1.37,1.95,.1)
     box(g,0x31302f,x,y,-17.04,.09,1.95,.08)
   }
   box(g,0x222830,-4.69,y,-19,.12,1.96,2.54)
 }
 solid(-8.5,-19,8,4,29.54)
 for(let z of [-20.7,-17.3]){
   for(let i=0;i<9;i++)cyl(g,0x354143,-12+i*.9,30.05,z,.044,1.15)
   box(g,0x403732,-8.5,30.59,z,8,.078,.08)
   box(g,0x343836,-8.5,28,z,.14,.21,8.2).rotation.y=Math.PI/2
 }
 const rod=new T.Group()
 group.add(rod);rod.position.set(-5.34,30.83,-19)
 cyl(rod,0xb78d48,0,2.85,0,.048,5.7)
 for(let i=0;i<12;i++){
   const a=new T.SphereGeometry(1.51,5,9,i*Math.PI/6,Math.PI/6,0,1.36)
   const panel=mesh(rod,a,i%2?0xff9b19:0xd03332,0,1.24,0)
   panel.scale.y=.54;panel.material.side=T.DoubleSide
 }
 mesh(rod,new T.TorusGeometry(.54,.094,9,28,Math.PI),0xff9d28,-.54,5.7,0)
 cyl(rod,'#ff762d',-1.08,5.51,0,.09,.41)
 const tip=new T.Vector3()
 const fabrics=[],colors=[0xff6257,0xffcf44,0x24b6bc,0xf3e9dd,0x4379bc]
 for(let row=0;row<3;row++){
   const z=-25-row*12
   for(let s of [-1,1]){
     cyl(g,0x3e4244,s*9,16.5,z,.079,33.2)
     cyl(g,'#ff9544',s*9,33.19,z,.095,.18)
   }
   box(g,0x352f2a,0,33,z,18,.047,.047)
   for(let i=0;i<9;i++){
     const hanging=i<3||i>5
     const cloth=new T.Mesh(new T.PlaneGeometry(1.56,2.1,8,10),new T.MeshStandardMaterial({color:colors[(i+row)%5],side:T.DoubleSide,roughness:.84}))
     cloth.position.set((i-4)*1.98,31.93,z)
     group.add(cloth)
     fabrics.push({cloth,row,i,z,hanging})
   }
 }
 batch(g)
 return (level,s,p,v)=>{
   const t=level.age
   rod.rotation.set(.19*Math.sin(t*2.3),0,-1.35+.29*Math.sin(t*1.94))
   tip.set(-.54,5.78,0).applyQuaternion(rod.quaternion).add(rod.position)
   if(!level.done&&s.immune<=0&&p.distanceTo(tip)<1.88){
     impact(s,6);level.caught();v.set(4,1,4);s.snag=.62
   }
   for(const {cloth,row,i,z,hanging} of fabrics){
     const phase=t*1.26+i*2.094+row*1.44
     const pos=cloth.geometry.attributes.position
     for(let j=0;j<pos.count;j++)pos.setZ(j,(1.1-pos.getY(j))*.19*Math.sin(pos.getX(j)*4+pos.getY(j)*2+t*6+i))
     pos.needsUpdate=true;cloth.geometry.computeVertexNormals()
     cloth.rotation.x=.32+.32*Math.sin(phase)
     if(!hanging){
       cloth.position.set(Math.sin(phase)*5.2,30.9+1.46*Math.cos(phase*2),z+2.2*Math.cos(phase))
       cloth.rotation.z=phase*1.6
     }
     if(!level.done&&p.distanceTo(cloth.position)<1.57&&s.immune<=0){impact(s,4);v.multiplyScalar(.31)}
   }
 }
}
