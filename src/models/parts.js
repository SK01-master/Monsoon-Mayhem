import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const cube=new T.BoxGeometry(), cache=new Map()
export function mesh(parent,geo,color,x,y,z){
 if(!cache.has(color))cache.set(color, typeof color==='string'?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,flatShading:true}))
 let m=new T.Mesh(geo,cache.get(color));parent.add(m);m.position.set(x,y,z);return m
}
export function box(p,c,x,y,z,w,h,d){let m=mesh(p,cube,c,x,y,z);m.scale.set(w,h,d);return m}
export function cyl(p,c,x,y,z,r,h,n=12){return mesh(p,new T.CylinderGeometry(r,r,h,n),c,x,y,z)}
export function batch(group){
 const sets=new Map()
 for(let m of group.children){
 m.updateMatrix()
 if(!sets.has(m.material))sets.set(m.material,[])
 sets.get(m.material).push(m.geometry.clone().applyMatrix4(m.matrix))
 }
 group.clear()
 for(let [mat,geos] of sets) group.add(new T.Mesh(mergeGeometries(geos),mat))
}
