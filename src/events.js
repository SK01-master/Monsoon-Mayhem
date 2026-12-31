import {weather} from './data/weather'
import {laundry} from './models/laundry'
import {disco} from './models/turbo'
import {rally} from './models/rally'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {district} from './coast/district'
import {dropZone} from './models/dropZone'
import {mill,streaks} from './models/mill'
import {chai} from './models/chai'
import {clinic} from './models/clinic'
import {levels} from './data/levels'
export async function events(scene,assets,low,swell,traffic,book){
 const {sun,dome,pixel,mats}=assets
 const loader=new GLTFLoader()
 const [tea,rations,medicine,crow,tiffin,turbo,greta,klaus,felix,bruno,rival]=await Promise.all(['chai','rations','medicine','crow','tiffin','turbo','greta','klaus','felix','bruno','pixel'].map(async name=>(await loader.loadAsync('./coast/'+name+'.glb')).scene))
 const cargo=[book,tea,rations,medicine,tiffin,turbo,new T.Group()]
 const hemi=scene.children.find(o=>o.isHemisphereLight)
 const cache=new Map()
 const ambient=[]
 scene.traverse(o=>{
   if(o.isInstancedMesh&&o.material.isMeshBasicMaterial||o.isSprite)ambient.push(o)
 })
 const windows=new Map()
 let clearStart=0,active,city,night=()=>0
 function set(id){
   const config=levels[id-1]
   if(city)scene.remove(city.group)
   if(!cache.has(id)){
     const group=new T.Group()
     const {solids,detail}=district(group,assets,low,config)
     const zones=config.goals.map(q=>dropZone(group,()=>{},q))
     function obstacle(x,z,w,d,h){solids.push(new T.Box3(new T.Vector3(x-w/2,-1,z-d/2),new T.Vector3(x+w/2,h,z+d/2)))}
     let birds,wind,sceneAction
     if(id===2){birds=chai(group,crow);obstacle(5.58,-3.55,1.65,3.41,29.08)}
     if(id===3){
       const {x,z,r,h}=config.chimney
       mill(group,config.chimney,mats);wind=streaks(group,low);obstacle(x,z,2*r,2*r,h)
     }
     if(id===4)night=clinic(group,pixel,scene,low)
     if(id===5)sceneAction=laundry(group,greta,obstacle)
     if(id===6)sceneAction=disco(group,klaus,felix,obstacle)
     if(id===7)sceneAction=rally(group,bruno,rival,crow,obstacle)
     group.traverse(o=>{
       if(o.isInstancedMesh&&o.material.isMeshBasicMaterial&&!windows.has(o.material))windows.set(o.material,o.material.color.clone())
     })
     cache.set(id,{group,solids,detail,zones,birds,wind,sceneAction})
   }
   city=cache.get(id);active=id;scene.add(city.group)
   night(id===4,0,pixel.position,false)
   return city.solids
 }
 function render(t,mission,stats,home=false,v){
   const id=active,done=mission.done,age=mission.age
   const flash=night(id===4,age,pixel.position,done)
   const black=id===4&&!done
   for(const o of ambient)o.visible=!black
   for(const [m,c] of windows)m.color.copy(c).multiplyScalar(black?.007:1)
   const cleared=id===7&&done
   const burst=id===6?Math.max(0,1-((age+2.1)%4.8)*2.7):0
   const clear=cleared?Math.min(1,(age-clearStart)*.53):0
   if(!cleared)clearStart=age
   dome.material.uniforms.clock.value=t
   const factor=id===7?.5+.84*clear:id===6?.38+burst*.44:id===5?.77:black?.074+flash*.53:id===3?.62:id===2?.84:1
   dome.material.uniforms.exposure.value=factor
   scene.environmentIntensity=.63*factor
   sun.intensity=1.08*factor;hemi.intensity=.56*factor
   scene.fog.color.setHex(black?0x152440:id===3?0x657086:0x778398)
   sun.color.setHex(cleared?0xffcf93:0xfff1df)
   scene.fog.density=black?weather[4][3]:id===4?.0069:weather[id][3]-.0055*clear
   swell.uniforms.day.value=black?.21+flash*.45:Math.min(1.17,.44+factor*.56)
   city.zones.forEach((fn,i)=>fn(t,home||done,mission.served(i)&&!done))
   city.wind?.(pixel.position,t)
   if(city.birds&&!done&&city.birds(pixel.position,age,stats))mission.crows()
   city.sceneAction?.(mission,stats,pixel.position,v,pixel)
   swell(t);traffic(t);city.detail(pixel.position)
   return flash>0||burst>0
 }
 return {set,render,cargo}
}
