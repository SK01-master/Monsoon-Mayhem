import * as T from 'three'
import {mesh,box,cyl,batch} from './parts'
export function neighbour(parent,side,index){
 const body=new T.Group(),coat=[0x305472,0x8c4934,0x9c853e,0x2c5046][index%4],pants=0x1c2635
 const head=mesh(body,new T.SphereGeometry(.128,12,9),0x946149,0,1.57,0)
 head.scale.y=1.21
 mesh(body,new T.SphereGeometry(.137,12,8,0,Math.PI*2,0,1.34),0x191a1c,0,1.608,0)
 mesh(body,new T.CylinderGeometry(.211,.166,.595,12),coat,0,1.123,0).scale.z=.69
 cyl(body,0x936449,0,1.43,0,.075,.12)
 for(const s of [-1,1]){
   cyl(body,pants,s*.094,.427,0,.082,.832)
   box(body,0x17191c,s*.104,.05,.036,.148,.106,.232)
   const up=s===-side
   cyl(body,coat,s*(up?.326:.225),up?1.38:1.195,0,.067,.354).rotation.z=up?s*1.29:s*.22
   cyl(body,0x956040,s*(up?.51:.265),up?1.52: .902,.014,.046,.271).rotation.z=up?-s*.37:0
 }
 batch(body)
 body.position.set(side*6.14,28.5,-60-index*2)
 parent.add(body)
}
