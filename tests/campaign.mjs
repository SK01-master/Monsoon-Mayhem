import assert from 'node:assert/strict'
import {newFlight,updateFlight,seconds,award,load,score} from '../src/flightStats.js'
import {stations,levels} from '../src/data/levels.js'
const q=stations[0],s=newFlight(4)
assert.equal(seconds(s),180)
const p={...q,y:q.y+2},v={length:()=>0,y:0}
for(let i=0;i<179;i++)updateFlight(s,1,p,v,false,0)
assert.equal(s.reason,'')
assert.equal(seconds(s),1)
updateFlight(s,1,p,v,false,0)
assert.equal(s.reason,'Time expired')
assert.equal(s.energy,100)
let raw
globalThis.localStorage={getItem:()=>raw,setItem:(_,value)=>raw=value}
for(const item of levels.slice(0,6)){
 const result=score({...newFlight(item.id),deliveries:item.count,softDrops:item.count},p)
 assert.equal(result.delivery,100*item.count)
 assert.equal(result.gentle,25*item.count)
 assert.equal(result.stars,3)
 award(result)
 assert.equal(load().unlocked,Math.min(7,item.id+1))
}
award(score({...newFlight(7),rings:10,raceTime:15},p))
award({id:2,stars:1,points:300})
assert.equal(load().level2.stars,3);assert.equal(load().unlocked,7)
console.log('Clinic deadline, per-parcel scores and progress passed')
