import {rules as r} from './data/settings.js'
import {stations,firstDrops,levels} from './data/levels.js'
export function newFlight(id=1){
 return {id,running:false,raceTime:0,rings:0,rival:0,rivalDelay:0,snag:0,softDrops:0,deliveries:0,energy:100,elapsed:0,hits:0,immune:0,charging:false,reason:'',impactFlash:0,hardApproach:false}
}
export function impact(s,speed){
 if(s.immune>0||speed<r.impact||s.reason)return
 s.hits++;s.immune=r.immunity;s.impactFlash=.65
 if(s.hits>=r.maxHits)s.reason='Three impacts'
}
export function updateFlight(s,dt,p,v,boost,mass,goal=firstDrops.destination){
 s.elapsed+=dt
 s.immune=Math.max(0,s.immune-dt)
 s.impactFlash=Math.max(0,s.impactFlash-dt)
 const speed=v.length()
 s.charging=speed<1.2&&stations.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<=q.r&&p.y>q.y&&p.y<=q.y+3.5)
 const drain=r.idleDrain+speed*r.motionDrain+mass*r.loadDrain+(boost?r.boostDrain:0)
 s.energy=Math.max(0,Math.min(100,s.energy+dt*(s.charging?r.recharge:-drain)))
 if(!s.energy)s.reason='Battery depleted'
 if(levels[s.id-1].limit&&s.elapsed>=levels[s.id-1].limit)s.reason='Time expired'
 if(Math.hypot(p.x-goal.x,p.z-goal.z)>goal.radius||!mass)s.hardApproach=false
 else if(p.y<=goal.surface+4.5&&v.y< -3)s.hardApproach=true
}
export const seconds=s=>Math.max(0,Math.ceil((levels[s.id-1].limit||r.bonusSeconds)-s.elapsed))
export function score(s,p){
 if(s.id===7){
   const time=Math.max(0,Math.round((30-s.raceTime)*2)),clean=Math.max(0,25-10*s.hits)
   return {id:7,points:10*s.rings+time+clean,delivery:s.rings*10,time,gentle:clean,stars:s.raceTime<=18&&s.hits===0?3:s.raceTime<=24&&s.hits<2?2:1}
 }
 const time=Math.ceil(seconds(s)*r.bonusSeconds/(levels[s.id-1].limit||r.bonusSeconds))
 const gentle=s.deliveries?s.softDrops*r.gentle:!s.hardApproach&&!s.hits&&p.y<=firstDrops.destination.surface+4.5?r.gentle:0
 const delivery=Math.max(1,s.deliveries)*r.delivery
 const points=delivery+time+gentle
 const rating=r.delivery+time+gentle/Math.max(1,s.deliveries)
 return {id:s.id,points,delivery,time,gentle,stars:rating>=r.threeStars?3:rating>=r.twoStars?2:1}
}
export function load(){
 try{return JSON.parse(localStorage.getItem('monsoon-v1'))||{}}catch{return {}}
}
export function save(record){
 try{localStorage.setItem('monsoon-v1',JSON.stringify({...load(),...record}));return true}catch{return false}
}
export function award(result){
 const best=load(),id=result.id||1
 const old=id===1?best:best['level'+id]||{}
 const record={stars:Math.max(old.stars||0,result.stars),points:Math.max(old.points||0,result.points)}
 return save({...(id===1?record:{['level'+id]:record}),unlocked:Math.min(7,Math.max(best.unlocked||1,id+1))})
}
