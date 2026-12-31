import * as T from 'three'
export function street(scene,mats,car,low,water,offset=0){
 let seed=32
 const rand=()=> (seed=seed*48271%2147483647)/2147483647
 const cube=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(1,0),pole=new T.CylinderGeometry(1,1,1,10)
 const simple=new T.MeshStandardMaterial({roughness:.7}),light=new T.MeshBasicMaterial()
 const batches=new Map(),temp=new T.Object3D()
 function add(x,y,z,w,h,d,c,g=cube,m=simple,a=0,b=0){
   temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(b,a,0);temp.updateMatrix()
   if(!batches.has(m))batches.set(m,new Map())
   let batch=batches.get(m)
   if(!batch.has(g))batch.set(g,[])
   batch.get(g).push([temp.matrix.clone(),new T.Color(c)])
 }
 const curve=x=>-.0024*x*x
 const concrete=new T.MeshStandardMaterial({...mats.dirty_concrete,color:0x7b7b76})
 function strip(y,z,width,m){
   const geom=new T.PlaneGeometry(152,width,120,1).rotateX(-Math.PI/2)
   const {position:p,uv}=geom.attributes
   for(let i=0;i<p.count;i++){
     p.setZ(i,p.getZ(i)+curve(p.getX(i))+z)
     uv.setXY(i,p.getX(i)/5,p.getZ(i)/5)
   }
   geom.computeVertexNormals()
   const mesh=new T.Mesh(geom,m);mesh.position.y=y;scene.add(mesh)
   if(m===road)mesh.layers.set(1)
 }
 let road=new T.MeshStandardMaterial({...mats.asphalt_02,normalScale:new T.Vector2(.27,.27),roughness:.29,color:0x48494d,envMapIntensity:.61})
 road.onBeforeCompile=shader=>{
   shader.uniforms.mirror=water.uniforms.tDiffuse
   shader.uniforms.reflectUV=water.uniforms.textureMatrix
   shader.vertexShader='varying vec3 world;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nworld=(modelMatrix*vec4(position,1.)).xyz;')
   shader.fragmentShader='uniform sampler2D mirror; uniform mat4 reflectUV; varying vec3 world;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 eye=normalize(cameraPosition-world);
   vec4 tc=reflectUV*vec4(world.x,-world.z,0.,1.);
   vec2 bump=texture2D(normalMap,vNormalMapUv).xy-.5;
   vec2 st=tc.xy/tc.w+bump*vec2(.084,.24);
   float puddle=smoothstep(.4,.58,texture2D(roughnessMap,vRoughnessMapUv*.36).r);
   vec3 reflection=texture2D(mirror,st).rgb;
   outgoingLight=mix(outgoingLight,reflection,.085+.23*puddle);
   for(int i=-6;i<=6;i++){
    float x=float(i)*11.;
    vec3 l=vec3(x,6.6,5.-x*x*.0024+float(${offset}))-world;
    float a=pow(max(0.,dot(normalize(l),reflect(-eye,inverseTransformDirection(normal,viewMatrix)))),182.);
    outgoingLight+=vec3(1.,.46,.106)*a*81.*(.23+puddle+abs(bump.y)*6.)/dot(l,l);
   }
   #include <opaque_fragment>`)
 }
 strip(.49,-6,28,concrete);strip(.51,0,10.8,road)
 strip(.526,5,.081,new T.MeshBasicMaterial({color:0xbca266}))
 strip(.526,-5,.081,new T.MeshBasicMaterial({color:0xbca266}))
 const foliage=document.createElement('canvas');foliage.width=foliage.height=128
 const ctx=foliage.getContext('2d')
 for(let j=0;j<520;j++){
   let angle=rand()*Math.PI*2,radius=rand()*57
   ctx.fillStyle=['#455f35','#355425','#192314','#758440'][j%4]
   ctx.beginPath();ctx.ellipse(64+radius*Math.cos(angle),64+radius*Math.sin(angle),2+rand()*4,2,rand()*Math.PI,0,Math.PI*2);ctx.fill()
 }
 const leaf=new T.CanvasTexture(foliage);leaf.colorSpace=T.SRGBColorSpace
 const branches=new T.MeshStandardMaterial({map:leaf,alphaTest:.36,side:T.DoubleSide})
 const leaves=new T.PlaneGeometry(1,1)
 const bloom=document.createElement('canvas');bloom.width=bloom.height=128
 let brush=bloom.getContext('2d'),grad=brush.createRadialGradient(64,64,0,64,64,64)
 for(let [n,a] of [[0,1],[.05,.92],[.13,.43],[.33,.13],[1,0]])grad.addColorStop(n,'rgba(255,141,25,'+a+')')
 brush.fillStyle=grad;brush.fillRect(0,0,128,128)
 const halo=new T.SpriteMaterial({map:new T.CanvasTexture(bloom),transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 function glow(parent,x,y,z,r){
   let sprite=new T.Sprite(halo);sprite.position.set(x,y,z);sprite.scale.set(r,r,1);parent.add(sprite)
 }
 for(let x=-75;x<76;x+=2.5){
   const a=Math.atan(.0048*x),z=curve(x)
   add(x,.13,z+7.84,2.64,1.35,.49,0x4e4942,cube,simple,a)
   add(x,.96,z+7.84,.055,.57,.055,0x222122)
   add(x,1.24,z+7.84,2.68,.072,.065,0x353029,cube,simple,a)
   add(x,.53,z,1.28,.014,.09,0xb8b5a8,cube,simple,a)
   for(let i=0;i<12;i++)add(x+rand()*2.5,.08,z+8.3+rand()*2.14,.29+rand()*.63,.25+rand()*.51,.55,rand()<.5?0x343537:0x20232a,rock,simple,rand()*3,rand()*3)
 }
 for(let i=-6;i<=6;i++){
   let x=i*11,z=curve(x)
   add(x,3.6,z+6.25,.057,6.35,.057,0x2f3336,pole)
   add(x,1.17,z+6.25,.114,1.32,.114,0x262628,pole)
   add(x,6.69,z+5.65,.073,.084,1.31,0x2b3032)
   add(x,6.65,z+5,.38,.18,.75,0x242428)
   add(x,6.54,z+5,.34,.076,.68,0xffbf59,cube,light)
   glow(scene,x,6.51,z+5,4.5)
   if(i!==0){
     const tx=x+2.2,tz=curve(tx)-6.5
     add(tx,2.7,tz,.18,4.6,.18,0x35281d,pole)
     for(let j=0;j<(low?52:128);j++){
       let a=rand()*6.28,r=rand()*2.37,h=rand()*2.1
       add(tx+Math.sin(a)*r,4.47+h-r*.26,tz+Math.cos(a)*r,1.4+rand(),1.6+rand(),1,0xa2a795,leaves,branches,rand()*6,rand()*2-1)
     }
   }
 }
 for(let i=0;i<57;i++){
   const x=(rand()-.5)*300,z=-36-rand()*82,h=12+rand()*rand()*76,w=8+rand()*9
   add(x,h/2,z,w,h,11,rand()<.5?0x3b4146:0x5d5c57)
   add(x,h+.85,z,w*.69,1.7,8,0x32343b)
   add(x,h+2,z,.12,5,.12,0x27282b)
   for(let j=2;j<h;j+=3.2){
     add(x,j,z+5.56,w-.4,1.85,.15,0x18212a)
     if(rand()<.58)add(x+(rand()-.5)*w*.8,j,z+5.65,1.24,1.41,.11,0xc1894f,cube,light)
   }
   for(let j=-.5;j<.51;j+=.1)add(x+j*w,h/2,z+5.78,.24,h,.28,0x62605f)
 }
 for(let j=0;j<16;j++){
    let x=(offset?123:85)+rand()*44,z=-21+rand()*44,h=12+rand()*34
    add(x,h/2,z,9,h,7,0x3c4044)
    for(let i=2;i<h;i+=2.9){
     add(x-4.56,i,z,.13,1.7,6.8,0x131d24)
     if(rand()<.55)add(x-4.69,i,z+rand()*4-2,.15,1.26,1.19,0xffb458,cube,light)
    }
    add(x,h+1.3,z,7,2.6,6,0x373635)
    add(x,h+3.5,z,.14,7,.14,0x2e3238)
    for(let j=-3;j<=3;j++)add(x-4.76,h/2,z+j,.24,h,.18,0x625c54)
 }
 for(const [material,types] of batches)for(const [geo,list] of types){
   const mesh=new T.InstancedMesh(geo,material,list.length)
   list.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
   scene.add(mesh)
 }
 const shadow=document.createElement('canvas');shadow.width=shadow.height=64
 const pen=shadow.getContext('2d'),shade=pen.createRadialGradient(32,32,0,32,32,32)
 shade.addColorStop(0,'#000e');shade.addColorStop(.52,'#000b');shade.addColorStop(1,'#0000')
 pen.fillStyle=shade;pen.fillRect(0,0,64,64)
 const ao=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false})
 const cars=[]
 for(let i=0;i<8;i++){
   const obj=car.clone()
   obj.traverse(o=>{if(o.material?.name==='paint'){o.material=o.material.clone();o.material.color.set([0xffc542,0x5e6971,0xf4eee7,0x8e3123][i%4])}})
   for(let s of [-1,1])glow(obj,2.27,.862,s*.63,1.35)
   const contact=new T.Mesh(new T.PlaneGeometry(6.7,3.4),ao)
   contact.rotation.x=-Math.PI/2;contact.position.y=.011;obj.add(contact)
   obj.scale.set(1-rand()*.17,.91+rand()*.16,1);scene.add(obj);cars.push(obj)
 }
 return t=>cars.forEach((o,i)=>{
   const sign=i%2?1:-1
   let x=sign*((t*(4.1+i%2)+i*16+12)%128-64)
   o.position.set(x,.534,curve(x)+sign*2.38)
   o.rotation.y=Math.atan(.0048*x)+(sign===1?0:Math.PI)
 })
}
