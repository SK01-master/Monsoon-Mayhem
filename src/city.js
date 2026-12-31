import {harborLandmarks} from './models/harbor'
import * as T from 'three'
import {coastAssets} from './coast/assets'
import {events} from './events'
import {street} from './coast/street'
import {sea} from './coast/water'
import {pad} from './models/pad'

import {batch,box,cyl} from './models/parts'

import {bookParcel} from './models/bookParcel'

export async function city(scene,renderer,low){
 const [assets,parcel]=await Promise.all([
   coastAssets(renderer,scene,low,['facade','facade-far','facade-east','facade-east-far']),bookParcel()
 ])
 const {mats,pixel:drone,rotors,car}=assets

 harborLandmarks(scene,mats)
 const harbor=new T.Group()
 harbor.position.z=-124;scene.add(harbor)
 const swell=sea(scene,low,mats.dirty_concrete.normalMap,harbor.position.z)
 const traffic=street(harbor,mats,car,low,swell,harbor.position.z)
 const launch=new T.Group()
 pad(launch,26.166)
 for(let i=0;i<48;i++){
   const a=i*Math.PI/24
   cyl(launch,0x87929d,4.42*Math.sin(a),26.344,4.42*Math.cos(a),.048,.02,8)
 }
 for(let s of [-1,1])for(let i=-5;i<=5;i++){
   box(launch,0x1c2227,5.63*s,26.323,i,.49,.02,.36).rotation.y=.56
   box(launch,0xbd7c37,5.63*s,26.325,i+.43,.49,.02,.32).rotation.y=.56
 }
 batch(launch)
 launch.children.forEach(o=>{
   if(o.material.color.getHex()===0x222f3d){
     o.material=new T.MeshStandardMaterial({...mats.concrete_wall_007,color:0x555966,roughness:.51})
   }
 })
 scene.add(launch)

 const led=new T.Mesh(new T.SphereGeometry(.038,12,8),new T.MeshBasicMaterial({color:0x5affd7}))
 led.position.set(0,.407,.28);drone.add(led)
 const bulb=new T.PointLight(0x00cfff,.36,1.2);bulb.position.set(0,-.015,.91);drone.add(bulb)
 drone.spin=t=>{
   rotors.forEach((o,i)=>o.rotation.y=(i%2?1:-1)*t*51+i)
   led.visible=t%1<.73
 }
 return {drone,world:await events(scene,assets,low,swell,traffic,parcel)}
}
