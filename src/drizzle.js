import * as T from 'three'
import {weather} from './data/weather'

export function drizzle(scene,low){
 const base=low?170:470, seeds=[]
 for(let i=0;i<base*5;i++){
   const x=Math.random()*36,y=Math.random()*24,z=Math.random()*36
   seeds.push(x,y,z,x,y,z)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(seeds,3))
 const uniforms={clock:{value:0},wind:{value:new T.Vector2()},origin:{value:new T.Vector3()},strength:{value:1}}
 const lines=new T.LineSegments(geometry,new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms,
   vertexShader:`
    uniform float clock,strength;
    uniform vec2 wind;
    uniform vec3 origin;
    varying float alpha;
    void main(){
      vec3 size=vec3(36.,24.,36.);
      float speed=.74+.52*fract(position.z*4.13);
      vec3 drift=vec3(wind,0.)*speed;
      vec3 root=mod(position.xyz+drift*clock-origin,size)-size*.5;
      vec3 world=root+origin+drift*float(gl_VertexID%2)*.028;
      float d=length(world-cameraPosition);
      alpha=(.18+.045*strength)*smoothstep(1.,4.,d)*(1.-smoothstep(10.,18.,length(root)));
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
   fragmentShader:`varying float alpha; void main(){gl_FragColor=vec4(.81,.88,.98,alpha);}`
 }))
 lines.layers.set(1);lines.frustumCulled=false;scene.add(lines)
 // Thin expanding rings on nearby wet roofs, in a single instanced draw.
 const count=low?36:124
 const rings=new T.InstancedMesh(new T.RingGeometry(.86,1,12),new T.MeshBasicMaterial({
   color:0xabccdf,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide
 }),count)
 rings.layers.set(1);rings.frustumCulled=false;scene.add(rings)
 const tmp=new T.Object3D();tmp.rotation.x=-Math.PI/2
 const drops=Array.from({length:count},()=>({life:0,x:0,y:0,z:0}))
 let previous
 return (dt,p,id=1,boxes)=>{
   const [amount,x,speed]=weather[id]
   geometry.setDrawRange(0,Math.floor(amount*base)*2)
   uniforms.clock.value+=dt;uniforms.wind.value.set(x,-speed)
   uniforms.origin.value.copy(p);uniforms.strength.value=amount
   rings.count=Math.floor(count*Math.min(1,amount*.44))
   for(let i=0;i<rings.count;i++){
     const d=drops[i]
     d.life-=dt
     if(d.life<=0||id!==previous){
       d.life=.48*Math.random();d.x=p.x+Math.random()*18-9;d.z=p.z+Math.random()*18-11;d.y=-2
       for(const {min,max} of boxes)if(d.x>min.x&&d.x<max.x&&d.z>min.z&&d.z<max.z)d.y=Math.max(d.y,max.y)
     }
     tmp.position.set(d.x,d.y+.032,d.z);tmp.scale.setScalar(.024+(.48-d.life)*.39)
     tmp.updateMatrix();rings.setMatrixAt(i,tmp.matrix)
   }
   rings.instanceMatrix.needsUpdate=true;previous=id
 }
}
