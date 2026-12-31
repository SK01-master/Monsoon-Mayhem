import assert from 'node:assert/strict'
import {course} from '../src/data/levels.js'
import {raceTick,start,rivalPoint} from '../src/race.js'
import {newFlight,score} from '../src/flightStats.js'
const flight=newFlight(7)
raceTick(flight,start,4,false)
assert.equal(flight.running,false)
assert.equal(flight.raceTime,0)
raceTick(flight,course[1],.1,true)
raceTick(flight,{...course[0],x:course[0].x+5},.1,true)
assert.equal(flight.rings,0)
for(const [index,q] of course.entries()){
 raceTick(flight,q,1,true)
 assert.equal(flight.rings,index+1)
}
assert.equal(flight.rings,10)
assert.equal(score(flight).stars,3)
assert.equal(rivalPoint(10).z,course[9].z)
const slow=newFlight(7)
for(let i=0;i<270;i++)raceTick(slow,start,.1,i===0)
assert.equal(slow.reason,'Bruno reached the hub first')
console.log('Race start, missed gates, order, finish and rival victory passed')
