import * as T from 'three'
import {stations} from '../data/levels'
import {box,mesh,cyl,batch} from './parts'
export function chargers(scene){
 const g=new T.Group(),blue='#68dbff'
 for(const {x,y,z,r} of stations){
   cyl(g,0x151f2a,x,y+.092,z,r,.178,32)
   cyl(g,0x344853,x,y+.19,z,.87*r,.042,32)
   for(const a of [.74,.94])mesh(g,new T.RingGeometry(r*(a-.034),r*a,64),blue,x,y+.218,z).rotation.x=-Math.PI/2
   for(let i=0;i<16;i++){
     const a=i*Math.PI/8
     box(g,i%4?0x707983:blue,x+r*.85*Math.sin(a),y+.223,z+r*.85*Math.cos(a),.14,.023,.074).rotation.y=a
   }
   const symbol=new T.Shape([[-.03,.57],[-.3,-.06],[-.04,-.06],[-.14,-.57],[.32,.08],[.06,.08],[.23,.57]].map(([a,b])=>new T.Vector2(a*r,b*r)))
   const bolt=mesh(g,new T.ShapeGeometry(symbol),'#cbfbff',x,y+.23,z);bolt.rotation.x=-Math.PI/2
 }
 batch(g);scene.add(g)
}
