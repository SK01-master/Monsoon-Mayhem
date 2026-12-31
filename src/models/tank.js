import {box,cyl} from './parts'
export function tank(g,x,h,z){
 for(let i of [-1,1])for(let j of [-1,1])box(g,0x202836,x+i*.82,h+.65,z+j*.82,.17,1.3,.17)
 cyl(g,0x26303c,x,h+2.46,z,1.45,2.8)
 for(let y of [1.1,1.45,2.44,3.5,3.84])cyl(g,0x465766,x,h+y,z,1.49,.09)
 cyl(g,0x202836,x,h+3.97,z,.7,.21)
}
