import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {coastAssets} from './assets'

import {sea} from './water'
import {street} from './street'
import {drizzle} from '../drizzle'
const r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.065,500)
camera.layers.enable(1)
document.body.append(r.domElement)
const nav=document.querySelector('nav'),buttons=nav.querySelectorAll('button'),fps=document.querySelector('output')
const params=new URLSearchParams(location.search)
const low=params.has('quality')?params.get('quality')==='low':matchMedia('(pointer:coarse)').matches
buttons[3].textContent=low?'Low':'High'
buttons[3].onclick=()=>{params.set('quality',low?'high':'low');location.search=params}
function resize(){
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 r.setPixelRatio(Math.min(devicePixelRatio,low?.85:1.35));r.setSize(innerWidth,innerHeight)
}
onresize=resize;resize()
async function start(){
 const {pixel,block,far,car,east,eastFar,rotors,mats}=await coastAssets(r,scene,low)
 for(let i of [-1,1]){
   const lod=new T.LOD()
   lod.addLevel(i===1?east:block,0);lod.addLevel(i===1?eastFar:far,low?34:78)
   lod.position.set(i*14.25,.5,-9.2);lod.rotation.y=-i*.07
   if(i===1){lod.scale.y=1.16;lod.children.forEach(m=>m.traverse(o=>{if(o.material?.name==='wall'){o.material=o.material.clone();o.material.color.set(0xabb5c1)}}))}
   scene.add(lod)
 }
 scene.add(pixel)
 const water=sea(scene,low,mats.dirty_concrete.normalMap)
 const animate=street(scene,mats,car,low,water)
 const rain=drizzle(scene,low)
 const orbit=new OrbitControls(camera,r.domElement)
 orbit.maxPolarAngle=Math.PI*.545;orbit.minDistance=2;orbit.maxDistance=112;orbit.enableDamping=true
 const views=[
 [[9,10,21],[5,10.35,14],[6.34,9.45,16.37]],
 [[-23,3.4,3.6],[3,4,-1],[0,0,0]],
 [[18,4.2,58],[0,9.4,0],[0,0,0]]]
 function view(i){
   const [eye,look,pos]=views[i]
   camera.position.fromArray(eye);orbit.target.fromArray(look);pixel.position.fromArray(pos);pixel.visible=i===0
   buttons.forEach((b,k)=>b.classList.toggle('active',k===i))
   orbit.update()
 }
 views.forEach((_,i)=>buttons[i].onclick=()=>view(i))
 view(0)
 let then=performance.now(),begin=then,frames=0,t=0
 function draw(now){
   const dt=Math.min(.1,(now-then)/1000);t+=dt;then=now
   orbit.update()
   pixel.position.y=9.45+Math.sin(t*2)*.083;pixel.rotation.set(.055,.08*Math.sin(t),.045*Math.cos(1.4*t))
   rotors.forEach((g,i)=>g.rotation.y=(i%2?1:-1)*t*51)
   water(t);animate(t);rain(dt,camera.position)
   r.render(scene,camera)
   frames++
   if(now-begin>1000){fps.textContent=Math.round(frames*1000/(now-begin))+' FPS';frames=0;begin=now}
   requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}
start().catch(e=>{console.error(e);fps.textContent='Load error'})
