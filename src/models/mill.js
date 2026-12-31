import * as T from 'three'
import {cyl,box,mesh,batch} from './parts'
export function mill(group,site,mats){
 const {x,z,h,r}=site,g=new T.Group()
 mesh(g,new T.CylinderGeometry(1.29,r,h,32),0xb06247,x,h/2,z)
 for(let j=0;j<17;j++)cyl(g,0x302c2d,x,2+j*2.5,z,r+.037-j*.049,.14,32)
 for(let y of [h-2,h-5])cyl(g,0xd5c8ac,x,y,z,1.43,.83,32)
 for(let s of [-1,1]){
   cyl(g,0x393232,x+.36*s,h/2,z+1.97,.054,h)
   cyl(g,'#ff4926',x+1.45*s,h+.16,z,.13,.34)
 }
 for(let y=0;y<h;y+=.42)box(g,0x353332,x,y,z+1.97,.76,.056,.061)
 cyl(g,0x28272a,x,h,z,1.69,.49,32)
 cyl(g,0x090807,x,h+.26,z,1.25,.07,32)
 batch(g)
 for(const o of g.children)if(o.material.color.getHex()===0xb06247)o.material=new T.MeshStandardMaterial({...mats.dirty_concrete,color:0xd88364})
 group.add(g)
}
export function gust(p,t){
 const shelter=Math.abs(p.z+29)<7&&p.x>-6&&p.x<7&&p.y<36
 const calm=Math.min(1,Math.max(0,Math.min(Math.hypot(p.x,p.z),Math.hypot(p.x,p.z+65))-5)/6)
 return (shelter?.09:1)*calm*(3.6*Math.sin(t*1.7)+1.4*Math.sin(t*.8))
}
export function streaks(group,low){
 const a=[]
 for(let i=0;i<(low?50:105);i++){
   const x=Math.random()*34-17,y=Math.random()*16-8,z=Math.random()*30-15
   a.push(x,y,z,x+1.6,y+.06,z)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(a,3))
 const lines=new T.LineSegments(geo,new T.LineBasicMaterial({transparent:true,depthWrite:false,color:0xe5f6ff}))
 group.add(lines)
 return (p,t)=>{
   const power=gust(p,t)
   lines.material.opacity=Math.abs(power)*.13
   lines.position.copy(p)
   lines.position.x+=-6.35*Math.cos(t*1.7)-5.25*Math.cos(t*.8)
 }
}
