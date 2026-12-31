import * as T from 'three'
import {box,mesh,batch} from './parts'
export function dropZone(scene,solid,{x,z,surface:h,radius:r}){
 const g=new T.Group()
 g.position.set(x,h,z)
 solid(x,z,13,13,h)
 for(let [radius,width] of [[r,.19],[r-.48,.06],[1.4,.12]]){
   mesh(g,new T.RingGeometry(radius-width,radius,64),'#55ffdc',0,.04,0).rotation.x=-Math.PI/2
 }
 for(let i=0;i<16;i++){
   const a=i*Math.PI/8
   box(g,'#cefff6',Math.cos(a)*r,.19,Math.sin(a)*r,.13,.38,.13)
 }
 batch(g)
 const beam=new T.Mesh(new T.CylinderGeometry(r,r,3.6,48,1,true),new T.MeshBasicMaterial({color:0x16ffcf,transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false}))
 beam.position.y=1.8;g.add(beam)
 const marker=new T.Group()
 for(let i of [-1,1])box(marker,'#50ffce',i*.59,0,0,1.65,.39,.23).rotation.z=i*.64
 g.add(marker);scene.add(g)
 return (t,done,completed=false)=>{
   g.visible=!completed
   marker.position.y=5.7+Math.sin(t*3)*.32
   beam.material.opacity=.16+.05*Math.sin(t*3)
   marker.visible=beam.visible=!done
 }
}
