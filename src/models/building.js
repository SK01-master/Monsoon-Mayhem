import {box,cyl} from './parts'
import {tank} from './tank'
export function building(g,solid,rnd,x,z,w,h,kind){
 const wall=[0x687686,0x53637a,0x957367,0x40566b,0x788492][kind], trim=0x324052
 solid(x,z,w,w,h+.32)
 box(g,wall,x,h/2,z,w,h,w)
 box(g,trim,x,h,z,w+.4,.32,w+.4)
 if(!x&&!z)return
 const tower=h>34
 if(tower){
 for(let k=1;k<=2;k++)box(g,trim,x,h+k*1.4,z,w*(1-.23*k),2.8,w*(1-.23*k))
 solid(x,z,w*.78,w*.78,h+4.3)
 cyl(g,trim,x,h+7,z,.11,6)
 cyl(g,'#ff5641',x,h+10,z,.19,.33)
 solid(x,z,.3,.3,h+10)
 }else if(rnd()<.75){
 tank(g,x-1.9,h,z);solid(x-1.9,z,3,3,h+4.1)
 box(g,wall,x+2.1,h+1.4,z-1,3,2.8,3);solid(x+2.1,z-1,3,3,h+2.8)
 }
 for(let side of [-1,1]){
 for(let axis of [0,1]){
 function facade(c,u,y,v,width,height,depth){
 box(g,c,x+(axis?v:u),y,z+(axis?u:v),axis?depth:width,height,axis?width:depth)
 }
 let n=Math.floor(w/2.6)
 for(let i=0;i<n;i++){
 let u=(i-(n-1)*.5)*w/n
 if(tower)facade(trim,u,h/2,side*w/2,1.83,h,.14)
 for(let y=h-1.9;y>1;y-=3.35){
 let col=rnd()<.27?(rnd()<.65?'#ffc064':'#ffe0a3'):0x192e42
 facade(col,u,y,side*(w/2+.094),1.44,tower?.88:1.55,.08)
 if(!tower)facade(trim,u,y,side*(w/2+.14),.09,1.59,.07)
 }}
 if(!tower)for(let y=h-2.85;y>1;y-=3.35)facade(trim,0,y,side*w/2,w+.2,.18,.69)
 }}
}
