import {sound} from './audio'
import {raceTick,start} from './race'
import {surge} from './models/turbo'
import {gust} from './models/mill'
import {screens,instruments} from './screens'
import {newFlight,impact,updateFlight,score,award,load} from './flightStats'
import {chargers} from './models/charger'
import {stations} from './data/levels'
import {flight as f} from './data/settings'
import {drizzle} from './drizzle'
import {mission} from './mission'
import * as T from 'three'
import {mobile,$,controls} from './controls'
import {city} from './city'
const choice=new URLSearchParams(location.search).get('quality')||load().quality
const low=choice?choice==='low':mobile
async function play(){

const renderer=new T.WebGLRenderer({antialias:!low,powerPreference:'high-performance'}),scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.05,400)
renderer.domElement.id='world';document.body.prepend(renderer.domElement)
camera.layers.enable(1)
const {world,drone}=await city(scene,renderer,low)
let boxes,walls
function setCity(id){
 boxes=world.set(id)
 walls=boxes.map(b=>b.clone().expandByScalar(.23))
}
scene.add(drone);chargers(scene)
const rain=drizzle(scene,low)
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,low?1:Math.min(1.35,Math.sqrt(3300000/(innerWidth*innerHeight)))));renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
window.onresize=resize;resize()
const V=T.Vector3,p=drone.position,v=new V(),up=new V(0,1,0),ray=new T.Ray(),hit=new V()
let nextHud=0
let pitch=0,yaw,time=0,distance,boosting=false
const level=mission(scene,drone,v,world.cargo)
let state='home',stats=newFlight(),result,ending=0
const input=controls(pause,()=>{if(['play','pause','win','fail'].includes(state))reset()},()=>{
 if(state==='play'&&!level.done)level.action()
})
const audio=sound($('mute'))
const display=screens(low,action)
function show(mode,data){
 state=mode;audio.mode(mode);input.clear();display(mode,data,level.id)
}
function action(id){
 if(id==='start')reset(1)
 else if(id==='retry')reset()
 else if(id==='next')reset(level.id+1)
 else if(id.startsWith('level'))reset(Number(id.slice(5)))
 else if(id==='resume')pause(false)
 else if(id==='home'){setCity(1);level.reset(1);show('home')}
 else show(id)
}
function pause(on=state==='play'){
 if(on&&state==='play')show('pause')
 else if(!on&&state==='pause')show('play')
}
function reset(id=level.id){
 setCity(id)
 p.set(0,28.1,0);v.set(0,0,0);pitch=0;yaw=0;distance=7;boosting=false
 drone.rotation.set(0,0,0);stats=newFlight(id);ending=0;result=null
 if(id===7){p.set(start.x,start.y,start.z);yaw=Math.PI;drone.rotation.y=yaw}
 level.reset(id);show('play');level.tick(0,yaw,stats);hud()
}
function showcase(dt){
 time+=dt
 p.set(1,33+.11*Math.sin(time*1.6),-7)
 drone.rotation.set(.13,-.34+.07*Math.sin(time*.62),.055,'YXZ');drone.spin(time)
 camera.position.set(1,34,-7+Math.max(4.85,8.6/camera.aspect))
 camera.rotation.set(-.18,Math.atan(camera.aspect*.185),0,'YXZ')
 rain(dt,p,1,boxes);world.render(time,level,stats,true);shadeRoof();renderer.render(scene,camera)
}
function step(dt){
 if(level.done){
   if(level.id===7){p.lerp(new V(0,27.22,0),1-Math.exp(-dt*1.5));drone.rotation.set(0,yaw,0)}
   time+=dt;drone.spin(time);return
 }
 let [x,z,y,a,boost]=input.read()
 if(level.id===7){
   raceTick(stats,p,dt,Boolean(x||y||z))
   if(!stats.running||stats.rings===10){time+=dt;drone.spin(time);return}
 }
 stats.snag=Math.max(0,stats.snag-dt)
 if(level.braking||stats.snag)x=y=z=0
 yaw+=a*f.turn*dt*(level.mass>2?.62:1)
 boosting=boost&&!!(x||y||z)
 let target=new V(x,0,z).clampLength(0,1).multiplyScalar(boost?f.boost:f.speed).applyAxisAngle(up,yaw)
 if(level.id===6)surge(stats,dt,p,target,level.mass)
 if(level.id===3)target.x+=gust(p,level.age)
 target.y=y*f.climb*(boost?1.4:1)
 v.lerp(target,1-Math.exp(-dt*6))
 const clearance=level.clearance
 for(let axis of ['y','x','z']){
 let last=p[axis]
 p[axis]=T.MathUtils.clamp(last+v[axis]*dt,axis==='y'?clearance+.25:-f.bound,axis==='y'?f.ceiling:f.bound)
 if(boxes.some(({min,max})=>p.y<max.y+clearance&&p.x>min.x-f.radius&&p.x<max.x+f.radius&&p.z>min.z-f.radius&&p.z<max.z+f.radius)){
 impact(stats,Math.abs(v[axis]));p[axis]=last;v[axis]=0
 }
 if(p[axis]===last)v[axis]=0
 }
 updateFlight(stats,dt,p,v,boosting,level.mass,level.target)
 let local=v.clone().applyAxisAngle(up,-yaw)
 drone.rotation.set(local.z*.014,yaw,-local.x*.018,'YXZ')
 time+=dt;drone.spin(time)
}
function chase(dt){
 if(level.id===7&&level.done){
   const a=ending*.46
   camera.position.lerp(new V(6.7*Math.sin(a),30.2,-6.7*Math.cos(a)),1-Math.exp(-dt*3))
   camera.lookAt(p.x,p.y+.38,p.z);return
 }
 pitch=T.MathUtils.damp(pitch,level.done?1:0,3,dt)
 ray.origin.copy(p);ray.direction.set(0,.31+.63*pitch,1).normalize().applyAxisAngle(up,yaw)
 let length=level.done?10:boosting?7.8:6.85
 for(let b of walls)if(ray.intersectBox(b,hit))length=Math.min(length,hit.distanceTo(p)-.06)
 distance=Math.min(length,T.MathUtils.damp(distance,length,5,dt))
 ray.at(distance,camera.position)
 camera.rotation.set(-.155-.78*pitch,yaw,0,'YXZ')
}
const compass=$('compass').getContext('2d'),radar=$('radar').getContext('2d')
function hud(){
 instruments(stats)
 $('alt').textContent=p.y.toFixed(1);$('speed').textContent=v.length().toFixed(1)
 let c=compass;c.clearRect(0,0,680,110);c.textAlign='center'
 let heading=-yaw*180/Math.PI
 for(let i=Math.floor(heading/5)-12;i<=heading/5+12;i++){
 let x=340+(i*5-heading)*5.6
 c.globalAlpha=Math.min(1,Math.max(0,(340-Math.abs(x-340))/120))
 c.fillStyle='white';c.fillRect(x,54,3,i%3?10:21)
 if(i%9===0){
 c.font=i%18?'bold 23px Arial':'bold 31px Arial'
 c.fillText(['N','NE','E','SE','S','SW','W','NW'][(i/9%8+8)%8],x,39)
 }}
 c.globalAlpha=1;c.fillStyle='#ff902c';c.beginPath();c.moveTo(340,75);c.lineTo(353,96);c.lineTo(327,96);c.fill()
 if(mobile)return
 c=radar;c.clearRect(0,0,288,288);c.save();c.translate(144,144)
 c.rotate(yaw);c.scale(2.25,2.25)
 for(let {min,max} of boxes)if(max.x-min.x>5){c.fillStyle='#69849988';c.fillRect(min.x-p.x,min.z-p.z,max.x-min.x,max.z-min.z)}
 c.fillStyle='#68dbff'
 for(const q of stations){
   c.beginPath();c.arc(q.x-p.x,q.z-p.z,2.3,0,7);c.fill()
 }
 c.strokeStyle='#5dfcdf';for(const q of level.targets){c.beginPath();c.arc(q.x-p.x,q.z-p.z,5,0,7);c.stroke()}c.restore()
 c.strokeStyle='#ffffff42';c.lineWidth=2
 for(let r of [70,132]){c.beginPath();c.arc(144,144,r,0,7);c.stroke()}
 c.fillStyle='#ff9334';c.beginPath();c.moveTo(144,122);c.lineTo(160,162);c.lineTo(144,154);c.lineTo(128,162);c.fill()
}
const shade=document.createElement('canvas');shade.width=shade.height=128
const brush=shade.getContext('2d'),fade=brush.createRadialGradient(64,64,1,64,64,64)
fade.addColorStop(0,'#030813cc');fade.addColorStop(1,'#03081300')
brush.fillStyle=fade;brush.fillRect(0,0,128,128)
const shadow=new T.Mesh(new T.PlaneGeometry(5,3),new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false}))
scene.add(shadow);shadow.rotation.x=-Math.PI/2
function shadeRoof(){
 let floor=0
 for(let {min,max} of boxes)if(p.x>min.x&&p.x<max.x&&p.z>min.z&&p.z<max.z&&max.y<p.y)floor=Math.max(floor,max.y)
 shadow.visible=!low||p.y-floor<5
 shadow.position.set(p.x,floor+.05,p.z);shadow.material.opacity=Math.max(0,1-(p.y-floor)/10)
}
setCity(1);level.reset();show('home');showcase(0)
$('loading').remove()
let last=performance.now()
function loop(now){
 requestAnimationFrame(loop)
 let dt=Math.min(.08,(now-last)/1000);last=now
 if(mobile&&innerHeight>innerWidth){pause(true);return}
 if(state==='home'){showcase(dt);return}
 if(state!=='play')return
 for(let t=dt;t>0&&!stats.reason;t-=1/90)step(Math.min(t,1/90))
 if(stats.reason){show('fail',stats);return}
 rain(dt,p,level.id===7&&level.done?0:level.id,boxes);level.tick(dt,yaw,stats)
 const flash=world.render(time,level,stats,false,v)
 audio.tick(level,stats,v.length(),boosting,flash)
 if(stats.reason){show('fail',stats);return}
 if(level.done){
   if(!result){result=score(stats,p);result.saved=award(result)}
   ending+=dt
   if(level.finished){show('win',result);return}
 }
 chase(dt);shadeRoof();if(now>=nextHud){hud();nextHud=now+(low?48:32)}renderer.render(scene,camera)
}
requestAnimationFrame(loop)

}
play().catch(e=>{console.error(e);if($('loading'))$('loading').textContent='Unable to load First Drops. Refresh to retry.'})
