import * as T from 'three'
import layout from '../data/firstDropsLayout.json'


// Keep the original collider order, including tanks, huts and tower crowns.
export function district(scene,assets,low,level){
 const {mats,block,far,east,eastFar}=assets
 const specs=layout.filter(([x,z])=>!level.goals.some(q=>Math.abs(q.x-x)<6&&Math.abs(q.z-z)<6))
 for(const q of level.goals)specs.push([q.x,q.z,13,13,q.surface])
 const solids=specs.map(([x,z,w,d,h])=>new T.Box3(new T.Vector3(x-w/2,-1,z-d/2),new T.Vector3(x+w/2,h,z+d/2)))
 const cement=new T.MeshStandardMaterial({...mats.dirty_concrete})
 const trim=new T.MeshStandardMaterial({...mats.concrete_wall_007})
 const roof=new T.MeshStandardMaterial({...mats.asphalt_02,roughness:.49,normalScale:new T.Vector2(.32,.32)})
 const iron=new T.MeshStandardMaterial({metalness:.45,roughness:.44})
 const glass=new T.MeshBasicMaterial()
 const lit=new T.MeshBasicMaterial()
 const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,16)
 const groups=new Map(),temp=new T.Object3D()
 function add(m,c,x,y,z,w,h,d,g=cube){
   if(!groups.has(m))groups.set(m,new Map())
   const group=groups.get(m)
   if(!group.has(g))group.set(g,[])
   temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.updateMatrix()
   group.get(g).push([temp.matrix.clone(),new T.Color(c)])
 }
 roof.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    float patches=smoothstep(.39,.55,texture2D(roughnessMap,vRoughnessMapUv*1.6).r);
    roughnessFactor=mix(.095,.81,patches);
    diffuseColor.rgb*=.5+.55*patches;`)
 }
 const buildings=[]
 let seed=251
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const walls=[0xbaaf9f,0x9e9c98,0xccaf8e,0x818f99,0xae9881,0xb8b5ad]
 let base
 for(const [x,z,w,d,h] of specs){
   if(w>=10&&!(base?.x===x&&base.z===z)){
     const tower=h>34
     add(cement,walls[Math.floor(rand()*walls.length)],x,h/2-.18,z,w,h-.36,w)
     add(trim,0x776f63,x,h-.22,z,w+.32,.38,w+.32)
     add(roof,0x797779,x,h-.032,z,w+.27,.06,w+.27)
     if(x===0&&(z===0||z===-40)){
       for(let side of [-1,1]){
         add(iron,0x292d31,x+side*(w/2-.18),h+.012,z,.27,.045,w)
         add(iron,0x292d31,x,h+.012,z+side*(w/2-.18),w,.045,.27)
         for(let k=-5;k<=5;k++){
           add(iron,0x85817a,x+side*(w/2-.18),h+.051,z+k,.108,.041,.106)
           add(iron,0x85817a,x+k,h+.051,z+side*(w/2-.18),.108,.041,.106)
         }
         for(let a of [-1,1]){
           add(iron,0x2a2e2d,x+side*5.23,h+.026,z+5.23*a,1.06,.053,.74)
           for(let j=-4;j<=4;j++)add(iron,0x626563,x+side*5.23+j*.105,h+.059,z+5.23*a,.045,.02,.71)
         }
       }
     }
     base={x,z,w,h}
     if(!tower){buildings.push(base);continue}
     for(let y=1.9;y<h-.7;y+=3.13){
       add(iron,0xb5b0a7,x,y+1.18,z,w+.31,.21,w+.31)
       add(glass,Math.round(y)%3===0?0x202d3b:0x162330,x,y,z,w+.29,2.11,w+.29)
       add(iron,0x313134,x,y+.57,z,w+.33,.081,w+.33)
       for(let side of [-1,1]){
         for(let i=0;i<2;i++)if(rand()<.65){
           const offset=(Math.floor(rand()*6)-2.5)*w/6
           add(lit,rand()<.5?0xe19a55:0xffcb84,x+(i?offset:side*(w/2+.168)),y,z+(i?side*(w/2+.168):offset),i?1.02:.04,1.69,i?.04:1.02)
         }
       }
     }
     for(let i=-3;i<=3;i++){
       add(iron,0xc5c9c8,x+i*w/6,h/2,z,.19,h,w+.39)
       add(iron,0xc5c9c8,x,h/2,z+i*w/6,w+.39,h,.19)
     }
   }else if(w===.35){
     add(iron,0x292f35,x,h-.52,z,.14,1,.14,tube)
     add(lit,0xff9339,x,h-.135,z,.146,.2,.146,tube)
     add(iron,0x262931,x,h-.021,z,.155,.052,.155,tube)
   }else if(w<1){
     add(iron,0x292d30,x,h-3,z,.077,6,.077,tube)
     add(lit,0xff4a32,x,h,z,.122,.24,.122,tube)
   }else if(w>3){
     add(iron,0x434749,x,h-2.35,z,w,3.24,w)
     add(trim,0x847f78,x,h-.77,z,w*.7,1.54,w*.7)
     for(let j=0;j<6;j++)add(iron,0x202125,x,h-3.21+j*.27,z,w+.05,.12,w+.05)
   }else if(x<base.x){
     add(iron,0x202427,x,h-1.6,z,1.44,2.71,1.44,tube)
     for(let i=0;i<7;i++)add(iron,0x383b3d,x,h-.31-i*.43,z,1.49,.072,1.49,tube)
     add(iron,0x1c1d20,x,h-.123,z,.81,.246,.81,tube)
     for(let a of [-1,1])for(let b of [-1,1])add(iron,0x323235,x+a*.8,h-3.42,z+b*.8,.18,1.16,.18)
   }else{
     add(trim,0xb1aaa0,x,h-1.39,z,w,2.74,w)
     add(iron,0x252729,x,h-1.48,z+1.51,1.03,2.27,.06)
     add(iron,rand()<.49?0x20558e:0x504d49,x,h-.08,z,w+.19,.154,w+.16)
   }
 }
 for(const [m,shapes] of groups)for(const [geo,list] of shapes){
   const inst=new T.InstancedMesh(geo,m,list.length)
   list.forEach(([matrix,color],i)=>{inst.setMatrixAt(i,matrix);inst.setColorAt(i,color)})
   scene.add(inst)
 }
 const sets=[block,far,east,eastFar].map(asset=>{
   const meshes=[]
   asset.traverse(o=>{
     if(!o.isMesh)return
     const inst=new T.InstancedMesh(o.geometry,o.material,buildings.length*4)
     inst.frustumCulled=false;inst.count=0;scene.add(inst);meshes.push(inst)
   })
   return meshes
 })
 const last=new T.Vector3(Infinity,Infinity,Infinity)
 function detail(p){
   if(last.distanceToSquared(p)<4)return
   last.copy(p)
   for(const set of sets)for(const m of set)m.count=0
   buildings.forEach(({x,z,w,h},i)=>{
     const dist=Math.hypot(p.x-x,p.z-z)
     for(let j=0;j<4;j++){
       const angle=j*Math.PI/2,a=Math.round(Math.sin(angle)),b=Math.round(Math.cos(angle))
       if((p.x-x)*a+(p.z-z)*b<w/2-12)continue
       const set=sets[(i+j)%2*2+Number(dist>(low?25:44))]
       temp.position.set(x+a*w/2,0,z+b*w/2);temp.rotation.y=angle
       temp.scale.set(w/14,(h-.4)/21,.63);temp.updateMatrix()
       for(const inst of set)inst.setMatrixAt(inst.count++,temp.matrix)
     }
   })
   for(const set of sets)for(const m of set)m.instanceMatrix.needsUpdate=true
 }
 return {solids,detail}
}
