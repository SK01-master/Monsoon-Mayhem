import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
export async function coastAssets(r,scene,low,names=['block','block-far','block-east','block-far-east']){
const gltf=new GLTFLoader(),ktx=new KTX2Loader().setTranscoderPath('./basis/').detectSupport(r)
const mats={}
async function material(name){
 const [map,normalMap,roughnessMap]=await Promise.all(['diff','nor_gl','rough'].map(async type=>{
  const t=await ktx.loadAsync('./coast/'+name+'_'+type+'_1k.ktx2')
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=low?1:6
  return t
 }))
 mats[name]={map,normalMap,roughnessMap}
}

 const [sky,pixel,block,far,car,east,eastFar]=await Promise.all([new T.TextureLoader().loadAsync('./coast/sky.jpg'),
 ...['pixel',...names.slice(0,2),'car',...names.slice(2)].map(async n=>(await gltf.loadAsync('./coast/'+n+'.glb')).scene),
 ...['concrete_wall_007','dirty_concrete','asphalt_02'].map(material)])
 sky.mapping=T.EquirectangularReflectionMapping;sky.colorSpace=T.SRGBColorSpace
 scene.environment=sky;scene.environmentIntensity=.63
 const dome=new T.Mesh(new T.SphereGeometry(345,48,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{sky:{value:sky},clock:{value:0},exposure:{value:1}},
 vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
 fragmentShader:`uniform float clock,exposure;uniform sampler2D sky;varying vec3 v;void main(){
 vec3 d=normalize(v);
 float u=atan(d.z,d.x)/6.283185+.5;
 vec2 uv=vec2(u+.44,.53+asin(d.y)*.5);
 vec3 c=texture2D(sky,vec2(fract(uv.x+.00069*clock),uv.y)).rgb;
 vec3 veil=texture2D(sky,vec2(fract(uv.x*2.-.0015*clock),uv.y+.043)).rgb;
 c*=.82+.42*veil;
 c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.49);c=pow(c,vec3(1.84))*vec3(.92,.99,1.09);
 gl_FragColor=vec4(exposure*mix(vec3(.17,.19,.23),c,smoothstep(-.01,.17,d.y)),1.);
 #include <colorspace_fragment>
 }`}))
 dome.frustumCulled=false;scene.add(dome)
 scene.fog=new T.FogExp2(0x778398,.0069)
 scene.add(new T.HemisphereLight(0xd4e1ff,0xbab3af,.56))
 const sun=new T.DirectionalLight(0xfff1df,1.08);sun.position.set(-20,40,25);scene.add(sun)
 ktx.dispose()
 const rotors=[]
 for(const obj of [block,far,pixel,car,east,eastFar])obj.traverse(o=>{
   if(o.name.startsWith('Rotor'))rotors.push(o)
   if(!o.isMesh)return
   let m=o.material
   if(m.name==='light')o.material=new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(1.43,1.18,1.02)})
   if(m.name==='wall'||m.name==='stone')Object.assign(m,mats[m.name==='wall'?'dirty_concrete':'concrete_wall_007'])
   if(m.name==='glass')m.envMapIntensity=.29
   if(m.name==='paint'){m.roughness=.28;m.metalness=.22}
 })
 return {dome,sun,pixel,block,far,car,east,eastFar,rotors,mats}
}
