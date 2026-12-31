import * as T from 'three'
import {mesh,cyl,box} from './parts'
export function pad(g,h){
 cyl(g,0x222f3d,0,h+.08,0,4.55,.16,32)
 for(let [r,w,c] of [[4.31,.12,'#ff882b'],[3.8,.08,'#fff2ca'],[2.64,.18,'#fff2ca']])
 mesh(g,new T.RingGeometry(r-w,r,72),c,0,h+.17,0).rotation.x=-Math.PI/2
 for(let i=0;i<32;i++){
 let a=i*Math.PI/16
 box(g,i%4?'#ff962d':'#fff5cd',3.99*Math.sin(a),h+.18,3.99*Math.cos(a),.13,.024,i%4?.26:.6).rotation.y=a
 }
 for(let x of [-.91,.91])box(g,'#fff4d7',x,h+.18,0,.55,.02,3)
 box(g,'#fff4d7',0,h+.18,0,1.8,.02,.51)
}
