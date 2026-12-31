import {course} from './data/levels.js'
export const start={x:0,y:34,z:-92}
export function raceTick(s,p,dt,active){
 if(!s.running&&!active)return
 s.running=true;s.raceTime+=dt
 s.rivalDelay=Math.max(0,s.rivalDelay-dt)
 if(!s.rivalDelay)s.rival=Math.min(10,s.rival+dt/2.65)
 const q=course[s.rings]
 if(q&&Math.abs(q.z-p.z)<1.06&&Math.hypot(p.x-q.x,p.y-q.y)<=q.radius)s.rings++
 if(s.rival>=10&&s.rings<10)s.reason='Bruno reached the hub first'
}
export function rivalPoint(f){
 const i=Math.min(9,Math.floor(f)),a=i?course[i-1]:start,b=course[i],u=Math.min(1,f-i)
 return {x:a.x+(b.x-a.x)*u+2.1,y:a.y+(b.y-a.y)*u+.43,z:a.z+(b.z-a.z)*u}
}
