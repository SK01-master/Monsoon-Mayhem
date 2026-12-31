export const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1
document.body.classList.toggle('mobile',mobile)
export const $=id=>document.getElementById(id)
export function controls(pause,reset,action){
 let keys=new Set(),sticks=[],boost=null
 for(let id of ['left','right']){
 let el=$(id),s={x:0,y:0,id:null};sticks.push(s)
 function move(e){
 if(s.id!==e.pointerId)return
 let b=el.getBoundingClientRect(),r=b.width*.33,x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
 let d=Math.max(r,Math.hypot(x,y))
 s.x=x/d;s.y=y/d;el.firstChild.style.transform='translate('+s.x*r+'px,'+s.y*r+'px)'
 }
 s.clear=()=>{s.x=s.y=0;s.id=null;el.firstChild.style.transform=''}
 el.onpointerdown=e=>{if(s.id===null){el.setPointerCapture(e.pointerId);s.id=e.pointerId;move(e)}}
 el.onpointermove=move;el.onlostpointercapture=e=>{if(e.pointerId===s.id)s.clear()}
 }
 $('boost').onpointerdown=e=>{boost=e.pointerId;e.target.setPointerCapture(boost)}
 $('boost').onlostpointercapture=()=>boost=null
 $('pause').onclick=()=>pause()
 $('reset').onclick=reset
 $('pick').onclick=action
 window.onkeydown=e=>{
 if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
 if(e.repeat)return
 if(e.code==='Space')action()
 keys.add(e.code)
 if(e.code==='KeyP')pause()
 if(e.code==='KeyR')reset()
 }
 window.onkeyup=e=>keys.delete(e.code)
 window.onblur=()=>pause(true)
 document.onvisibilitychange=()=>{if(document.hidden)pause(true)}
 window.oncontextmenu=e=>e.preventDefault()
 for(let name of ['gesturestart','touchmove','wheel'])window.addEventListener(name,e=>e.preventDefault(),{passive:false})
 let key=k=>Number(keys.has(k)),[l,r]=sticks,dead=v=>Math.abs(v)<.12?0:v
 return {clear(){keys.clear();sticks.forEach(s=>s.clear());boost=null},
 read(){return [key('ArrowRight')-key('ArrowLeft')+dead(r.x),key('ArrowDown')-key('ArrowUp')+dead(r.y),key('KeyW')-key('KeyS')-dead(l.y),key('KeyA')-key('KeyD')-dead(l.x),boost!==null||key('ShiftLeft')||key('ShiftRight')]}}
}
