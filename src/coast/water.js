import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
export function sea(scene,low,normal,offset=0){
 const plane=new T.PlaneGeometry(580,580,low?88:216,low?88:216)
 const sea=new Reflector(plane,{textureWidth:low?384:896,textureHeight:low?192:448,multisample:0})
 sea.rotation.x=-Math.PI/2
 const mat=sea.material
 mat.uniforms.clock={value:0};mat.uniforms.day={value:1}
 mat.uniforms.noiseTex={value:normal}
 mat.vertexShader='varying vec3 wp;uniform float clock;\n'+mat.vertexShader.replace('gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );',`
 vec3 v=position;
 v.z+=.089*sin(v.y*1.6+clock*1.7+sin(v.x*1.1))+.06*cos(v.x*1.35+clock*1.9);
 wp=(modelMatrix*vec4(v,1.)).xyz;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
 `)
 mat.fragmentShader=`varying vec3 wp;uniform float clock;uniform float day;uniform sampler2D noiseTex;
 `+mat.fragmentShader.replace(/vec4 base = texture2DProj[^]*?1\.0 \);/,`
 vec2 p=wp.xz;
 vec3 dir=normalize(cameraPosition-wp);
 vec2 n=(texture2D(noiseTex,p*.045+clock*.012).rg+texture2D(noiseTex,p.yx*.103-clock*.018).rg-1.);
 n+=.055*vec2(sin(p.y*4.1+sin(p.x*3.)+clock),cos(p.y*7.+p.x+clock));
 vec2 uv=vUv.xy/vUv.w;
 vec3 ref=texture2D(tDiffuse,clamp(uv+n*vec2(.13,.37),.002,.998)).rgb;
 float f=pow(1.-max(0.,dir.y),3.);
 vec3 col=mix(vec3(.018,.026,.036),ref,.24+.48*f)+vec3(.25,.26,.27)*n.y;
 for(int i=-6;i<=6;i++){
  float x=float(i)*11.;
  vec3 l=vec3(x,6.6,5.-x*x*.0024+float(${offset}));
  vec3 w=normalize(l-wp);
  float streak=pow(max(0.,dot(normalize(dir.xz),-normalize(w.xz))),320.);
  col+=vec3(1.,.43,.09)*streak*max(0.,n.y*6.+.16)*min(1.,50./dot(l-wp,l-wp));
 }
 gl_FragColor=vec4(day*mix(max(col,vec3(.006)),vec3(.26,.293,.34),smoothstep(45.,202.,distance(cameraPosition,wp))),1.);
 `)
 // Low quality reuses the reflection between alternate frames.
 if(low){
   const reflect=sea.onBeforeRender
   let last=-2
   sea.onBeforeRender=function(...args){
     if(mat.uniforms.clock.value-last<.032)return
     last=mat.uniforms.clock.value
     reflect.apply(this,args)
   }
 }
 scene.add(sea)
 return Object.assign(t=>mat.uniforms.clock.value=t,{uniforms:mat.uniforms})
}
