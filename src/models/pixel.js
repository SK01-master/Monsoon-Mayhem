import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {box,cyl,mesh} from './parts'
export function pixel(){
 const p=new T.Group(), rotors=[], black=0x111a28,steel=0x394554,orange=0xff730b
 const shell=(c,y,w,h,d,r)=>mesh(p,new RoundedBoxGeometry(w,h,d,1,r),c,0,y,0)
 shell(black,-.05,1,.44,1.32,.13)
 shell(orange,.16,1.05,.45,1.39,.16)
 shell(steel,-.29,.74,.18,.9,.05)
 box(p,black,0,-.07,.685,.74,.24,.09)
 box(p,'#02bbff',0,-.065,.739,.63,.097,.02)
 box(p,'#d2ffff',0,-.065,.753,.55,.041,.01)
 const glow=new T.PointLight(0x00beff,.65,1.1);glow.position.set(0,-.12,.89);p.add(glow)
 const led=cyl(p,'#86ffda',0,.41,.18,.057,.05)
 for(let i=-2;i<=2;i++)box(p,black,i*.087,.389,-.22,.043,.015,.26)
 for(let a of [-1,1]){
 box(p,black,a*.335,-.46,0,.08,.34,.47)
 box(p,steel,a*.28,-.615,0,.2,.08,.47)
 box(p,0xffebd0,a*.32,.388,.37,.075,.025,.26)
 for(let b of [-1,1]){
 let x=a*1.33,z=b*.89
 box(p,black,x*.59,.015,z*.59,1.33,.165,.19).rotation.y=-a*b*.59
 box(p,steel,x*.56,.028,z*.56,.43,.19,.22).rotation.y=-a*b*.59
 cyl(p,black,x,.08,z,.17,.32)
 cyl(p,orange,x,.11,z,.175,.057)
 cyl(p,steel,x,.255,z,.122,.08)
 cyl(p,b>0?'#ff4731':'#fffed7',x,-.09,z,.106,.028)
 let r=new T.Group();p.add(r);r.position.set(x,.33,z);rotors.push(r)
 box(r,black,0,0,0,1.45,.026,.112)
 for(let s of [-1,1])box(r,orange,s*.661,0,0,.06,.032,.115)
 cyl(r,black,0,.02,0,.077,.09)
 let disc=new T.Mesh(new T.CircleGeometry(.73,36),new T.MeshBasicMaterial({color:black,opacity:.17,transparent:true,side:T.DoubleSide,depthWrite:false}))
 disc.rotation.x=-Math.PI/2;r.add(disc)
 }}
 p.spin=t=>{rotors.forEach((r,i)=>r.rotation.y=(i%2?1:-1)*t*37+i);led.visible=t%1<.73}
 return p
}
