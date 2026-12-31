import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import fs from 'node:fs'
globalThis.FileReader=class{async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend()}}
let seed=72
const rand=()=> (seed=seed*16807%2147483647)/2147483647
let groups={},scene=new T.Scene()
const pi=Math.PI, sides=[-1,1], iron=0x25292c,chrome=0x879098,rubber=0x121618,orange=0xf36a09
function part(g,c,x,y,z,mat='metal',rot=[0,0,0]){
 if(g.index)g=g.toNonIndexed()
 g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot))).translate(x,y,z)
 const {position:p,normal:n,uv}=g.attributes,col=new T.Color(c),colors=[]
 for(let i=0;i<p.count;i++){
   colors.push(col.r,col.g,col.b)
   if(mat==='stone'||mat==='wall')uv.setXY(i,(Math.abs(n.getX(i))>.7?p.getZ(i):p.getX(i))/5,(Math.abs(n.getY(i))>.7?p.getZ(i):p.getY(i))/5)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 ;(groups[mat]??=[]).push(g)
}
const box=(c,x,y,z,w,h,d,m,r)=>part(new T.BoxGeometry(w,h,d),c,x,y,z,m,r)
const round=(c,x,y,z,w,h,d,a,m,r)=>part(new RoundedBoxGeometry(w,h,d,2,a),c,x,y,z,m,r)
const cyl=(c,x,y,z,a,h,m,r,b=a,n=16)=>part(new T.CylinderGeometry(a,b,h,n),c,x,y,z,m,r)
function combine(name='',x=0,y=0,z=0){
 const group=new T.Group();group.name=name;group.position.set(x,y,z)
 for(let [type,geo] of Object.entries(groups)){
   let m=new T.MeshStandardMaterial({vertexColors:true,roughness:type==='glass'?.16:type==='metal'?.36:.77,metalness:type==='metal'?.52:type==='glass'?.35:0})
   m.name=type
   group.add(new T.Mesh(mergeGeometries(geo),m))
 }
 groups={};scene.add(group)
}
async function save(name){
 combine(name)
 const buffer=await new GLTFExporter().parseAsync(scene,{binary:true})
 fs.writeFileSync('public/coast/'+name+'.glb',Buffer.from(buffer));scene=new T.Scene()
}
const gold=0xfcb937,steel=0xcbd4d5,blue=0x25e4ff
const ball=(c,x,y,z,a,b,d,m='cloth')=>part(new T.SphereGeometry(1,14,10).scale(a,b,d),c,x,y,z,m)
function limb(c,from,to,a,b=a,m='cloth'){
 const start=new T.Vector3(...from),end=new T.Vector3(...to),dir=end.clone().sub(start)
 const g=new T.CylinderGeometry(b,a,dir.length(),12)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
 part(g,c,...start.lerp(end,.5).toArray(),m)
}
for(let i=-1;i<=1;i++){
 cyl(steel,0,i*.235,0,.435,.225)
 cyl(iron,0,i*.235+.097,0,.45,.032)
 cyl(i===0?0x0d9c86:0xc28539,0,i*.235,0,.44,.078,'paint')
}
for(let s of sides)round(iron,s*.435,0,0,.044,.757,.126,.015)
cyl(steel,0,.355,0,.45,.046)
round(iron,0,.39,0,.32,.058,.112,.024)
await save('tiffin')
round(iron,0,0,0,1.17,.63,.93,.111)
for(let s of sides){
 round(0xeb9026,s*.425,0,0,.33,.69,.97,.08,'paint')
 for(let [z,r,d,c] of [[.5,.26,.19,chrome],[.6,.23,.06,rubber],[.639,.185,.024,blue],[.66,.14,.05,0x094798]])
 cyl(c,s*.35,0,z,r,d,c===blue?'light':'metal',[pi/2,0,0])
}
for(let i=-2;i<=2;i++)box(blue,0,i*.075,.481,.144,.032,.054,'light')
await save('turbo')
for(let name of ['greta','klaus','felix','bruno']){
 const granny=name==='greta',prof=name==='klaus',dj=name==='felix',baron=name==='bruno'
 const skin=granny?0xb87a54:prof?0xd49d7b:dj?0x915538:0xb77648
 const cloth=granny?0x126553:prof?0xe8dfc9:dj?0x893c28:gold
 const hair=granny?0xa6a3a0:prof?0xe3dbcf:0x261b18
 const fabric=baron?'metal':'cloth'
 for(let s of sides){
  limb(0x21202a,[s*.108,.075,0],[s*.094,.925,0],.068,.112)
  ball(iron,s*.108,.065,.044,.085,.065,.156)
  const hand=[s*(granny?.28:.185),dj&&s>0?1.91:granny?1.31:1.09,.37]
  const elbow=[s*.312,dj&&s>0?1.58:1.098,.09]
  limb(cloth,[s*.193,1.38,0],elbow,.093,.069,fabric)
  limb(cloth,elbow,hand,.071,.051,fabric)
  ball(skin,...hand,.052,.078,.059)
 }
 part(new T.CylinderGeometry(1,granny?1.83:1,granny?1.35:prof?.77:.524,24).scale(.214,1,.149),cloth,0,granny?.739:prof?1.02:1.14,0,fabric)
 ball(cloth,0,1.365,0,.253,.085,.151,fabric)
 if(granny){
   for(let y of [.12,.15,.21,.95,1.02])cyl(gold,0,y,0,y<.3?.373:.277,.014)
   box(gold,0,1.124,.186,.052,.67,.023,'metal',[0,0,-.61])
   ball(hair,0,1.63,-.122,.128,.12,.112)
 }else{
   box(iron,0,1.169,.15,.19,.514,.029)
   for(let s of sides)box(cloth,s*.099,1.261,.164,.079,.35,.034,fabric,[0,0,-s*.29])
   for(let i=0;i<4;i++)ball(gold,0,1.22-.085*i,.014,.014,.014)
 }
 cyl(skin,0,1.452,0,.075,.15)
 ball(skin,0,1.634,0,.141,.191,.148)
 ball(hair,0,1.715,-.048,.155,.139,.15)
 ball(skin,0,1.603,.141,.026,.046,.032)
 ball(0x773933,0,1.548,.128,.052,.009,.011)
 for(let s of sides){
   ball(skin,s*.14,1.62,0,.025,.049,.037)
   ball(0x291f17,s*.059,1.652,.138,.014,.01,.007)
   if(!dj){
     part(new T.TorusGeometry(.054,prof?.013:.007,7,20),prof||baron?gold:iron,s*.063,1.65,.146)
     if(baron||prof)ball(rubber,s*.063,1.65,.148,.051,.048,.011)
   }else{
     ball(rubber,s*.154,1.64,0,.043,.086,.083)
     ball(gold,s*.188,1.64,0,.013,.057,.053)
     for(let i=0;i<5;i++)box(gold,s*.163,.96+i*.074,.107,.02,.02,.03)
   }
 }
 if(dj)part(new T.TorusGeometry(.164,.024,7,24,pi),iron,0,1.645,0)
 if(prof||dj)for(let i=0;i<28;i++)ball(hair,(rand()-.5)*(prof?.44:.24),1.793+rand()*(prof?.142:.06),rand()*.185-.12,.066,.082,.059)
 if(prof){
   for(let s of sides)ball(hair,s*.035,1.563,.139,.047,.022,.026)
   round(iron,0,1.088,.347,.31,.152,.216,.027)
   cyl(blue,0,1.218,.347,.069,.132,'light')
 }
 if(baron){
   cyl(gold,0,1.836,0,.177,.111)
   for(let i=0;i<10;i++)cyl(gold,.143*Math.cos(i*pi/5),1.945,.143*Math.sin(i*pi/5),.008,.137,'metal',undefined,.048)
   round(iron,0,1.086,.369,.41,.15,.25,.035)
   for(let s of sides)cyl(chrome,s*.099,1.192,.359,.024,.084)
   box(blue,0,1.086,.503,.193,.04,.01,'light')
 }
 await save(name)
}
