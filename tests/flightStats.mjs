import assert from 'node:assert/strict'
import {newFlight,impact,updateFlight,score,award,load} from '../src/flightStats.js'
import {stations} from '../src/data/levels.js'
const point={x:0,y:31,z:-40},still={length:()=>0,y:0}
function drain(boost,mass){
 const s=newFlight()
 updateFlight(s,1,point,{length:()=>10,y:0},boost,mass)
 return 100-s.energy
}
assert(drain(true,1)>drain(false,1))
assert(drain(false,2)>drain(false,1))
assert(drain(false,1)>drain(false,0))
for(const q of stations){
 const s={...newFlight(),energy:50}
 updateFlight(s,1,{...q,y:q.y+2},still,false,1)
 assert.equal(s.energy,70);assert.equal(s.elapsed,1)
 updateFlight(s,1,{...q,y:q.y+7},still,false,1)
 assert(s.energy<70)
}
const s=newFlight()
impact(s,1);assert.equal(s.hits,0)
impact(s,5);impact(s,6);assert.equal(s.hits,1)
for(let i=0;i<2;i++){updateFlight(s,1.2,point,still,false,0);impact(s,7)}
assert.equal(s.reason,'Three impacts')
const empty=newFlight()
updateFlight(empty,100,point,still,false,0)
assert.equal(empty.reason,'Battery depleted')
const flight=newFlight()
assert.equal(score(flight,point).points,185)
updateFlight(flight,1,point,{length:()=>5,y:-5},false,1)
assert.equal(score(flight,point).gentle,0)
for(const [elapsed,stars] of [[0,3],[1,2],[35,2],[36,1],[65,1]]){
 flight.elapsed=elapsed;assert.equal(score(flight,point).stars,stars)
}
let raw
globalThis.localStorage={getItem:()=>raw,setItem:(k,v)=>{raw=v}}
award({points:175,stars:3});award({points:105,stars:1})
assert.deepEqual(load(),{points:175,stars:3,unlocked:2})
console.log('Energy, charging, impacts, star thresholds, gentle landing and best score passed')
