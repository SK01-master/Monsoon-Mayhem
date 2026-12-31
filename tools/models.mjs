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
round(iron,0,0,0,.95,.48,1.38,.19)
round(0x181a1d,0,-.18,.04,.8,.31,1.17,.13)
round(orange,0,.156,0,1.01,.39,1.4,.18,'paint')
round(0xf17a1b,0,.32,-.06,.76,.116,.95,.057,'paint')
round(0x241e1a,0,.38,.03,.37,.022,.5,.01)
for(let i=-3;i<=3;i++)box(0x55575a,0,.395,.03+i*.061,.345,.012,.024)
round(rubber,0,-.033,.66,.81,.24,.135,.061)
round(0x00bcff,0,-.044,.732,.67,.077,.03,.014,'light')
box(0xc7f9ff,0,-.043,.749,.61,.02,.004,'light')
for(let i=-4;i<=4;i++)box(0x0b1012,i*.049,.185,.701,.024,.119,.009)
for(let s of sides){
 round(iron,s*.339,-.39,0,.078,.48,.39,.035)
 round(chrome,s*.283,-.622,0,.17,.046,.43,.021)
 for(let i=0;i<5;i++)cyl(chrome,s*.45,.277,i*.19-.4,.017,.014)
 box(0xffdfba,s*.33,.344,.46,.06,.014,.156,'paint')
 for(let t of sides){
 let x=s*1.31,z=t*.89,rot=[0,0,-s*pi/2]
 for(let [f,r,l,c] of [[.65,.079,1.13,rubber],[.43,.115,.27,iron],[.52,.099,.044,orange],[.826,.087,.064,chrome],[.91,.106,.26,iron]]){
   cyl(c,x*f,.016,z*f,r,l,'metal',[0,-s*t*.597,-s*pi/2])
 }
 for(let [y,r,h,c] of [[-.105,.094,.08,rubber],[-.04,.14,.085,iron],[.018,.148,.025,orange],[.074,.149,.078,iron],[.133,.143,.031,chrome],[.17,.135,.05,rubber],[.207,.108,.033,iron],[.244,.046,.065,chrome]])
 cyl(c,x,y,z,r,h,'metal',undefined,r,28)
 cyl(t>0?0xff2614:0x88ffde,x,-.15,z,.073,.018,'light')
 for(let i=0;i<12;i++){
 let a=i*pi/6;box(rubber,x+.146*Math.sin(a),.08,z+.146*Math.cos(a),.024,.062,.018,'metal',[0,a,0])
 }
 }}
for(let a of sides){
 for(let i=0;i<3;i++)box(0x333334,a*.286,.378,-.146+i*.098,.124,.013,.026)
 cyl(0xe6eaed,a*.368,.311,.494,.018,.016)
 for(let j of sides){
  box(0x24262a,a*.463,.097,j*.293,.107,.07,.41)
  cyl(orange,a*1.033,.011,j*.704,.091,.07,'paint',[0,-a*j*.597,-a*pi/2])
 }
}
combine('Pixel')
for(let s of sides)for(let t of sides){
 for(let d of sides){
 round(rubber,d*.349,0,0,.691,.019,.096,.009,'metal',[.14,0,0])
 box(orange,d*.635,0,0,.046,.022,.099)
 }
 cyl(iron,0,.011,0,.069,.04)
 combine('Rotor'+(s+1)+(t+1),s*1.31,.293,t*.89)
}
await save('pixel')
for(let variant of ["","-east"])for(let low of [false,true]){
 box(0xd6c8b6,0,10.5,-6,26,21,12,'wall')
 for(let k=0;k<7;k++){
 let y=k*3
 box(0x938e83,0,y+.08,-5.62,26.4,.24,13.3,'stone')
 box(0x625847,0,y+2.79,.04,26,.32,.14,'wall')
 for(let j=-4;j<=4;j++){
 let x=j*2.84
 let c=rand()<.19?(rand()<.6?0xff9c43:0xfbc983):0x161b20
 box(iron,x,y+1.42,.11,2.26,2.4,.25,'stone')
 box(c,x,y+1.41,.252,2.05,2.15,.04,c===0x161b20?'glass':'light')
 box(iron,x,y+1.41,.3,.069,2.19,.065)
 box(iron,x,y+2,.3,2.19,.06,.07)
 box(0xaca69a,x,y+1,1,.0+2.86,.054,.055)
 if(variant&&j%3===0)box(0xbdb6a9,x,y+.52,.96,2.8,.86,.19,'stone')
 if(low)continue
 for(let a=-6;a<=6;a++)box(iron,x+a*.214,y+.56,1,.022,.92,.022)
 for(let a of [.22,.83,1.12])box(iron,x,y+a,1,2.84,.037,.04)
 for(let a of [-.82,-.52,.52,.82])box(rubber,x+a,y+1.35,.32,.018,2.06,.018)
 box(0xb6a995,x+1.38,y+1.49,.36,.2,2.87,1.2,'wall')
 if(rand()<.34){
   box(0xaaa99c,x+.76,y+2.32,.55,.88,.56,.52)
   cyl(iron,x+.75,y+2.32,.825,.21,.055,'metal',[pi/2,0,0])
   for(let n=-2;n<=2;n++)box(chrome,x+.75,y+2.32+n*.067,.86,.42,.02,.02)
 }
 if(rand()<.19){
   box(0x155284,x,y+2.29,.88,2.6,.047,1.55,'paint',[.28,0,0])
   box(0x143d68,x,y+2.002,1.604,2.6,.22,.034,'paint')
 }
 }
 for(let s of sides)for(let a=0;a<4;a++){
   box(iron,s*13.05,y+1.5,-1.6-a*2.8,.13,1.76,1.66,'glass')
   box(0x99968e,s*13.16,y+2.44,-1.6-a*2.8,.53,.11,2,'stone')
 }
 }
 box(0xbcb6ad,0,21.21,-6,26.6,.52,12.75,'stone')
 box(0xab9d88,-6,22.89,-5,6,3,5,'wall')
 box(0x586677,-6,24.45,-5,6.5,.19,5.4,'stone')
 for(let s of sides){
 cyl(0x252629,s*9,22.8,-4,1.17,2.68)
 for(let i=0;i<6;i++)cyl(0x3b3c3e,s*9,21.52+i*.511,-4,1.205,.087)
 cyl(iron,s*9,24.18,-4,.76,.16)
 cyl(iron,s*11,23.79,-3,.051,4.7)
 for(let i=0;i<4;i++)box(iron,s*11,25.7-i*.26,-3,1.55-i*.24,.03,.035)
 cyl(0x66605a,s*12.67,10.7,1.08,.074,21.35)
 }
 await save((low?'block-far':'block')+variant)
}
round(0xa5a7a7,0,.69,0,4.4,.81,1.86,.29,'paint')
round(0x1a252c,-.09,1.06,0,2.96,.84,1.69,.36,'glass')
round(0x787c83,-.1,1.463,0,2.18,.117,1.49,.056,'paint')
for(let s of sides){
 box(0x24272b,-.25,1.23,s*.834,.11,.49,.04)
 round(iron,1.05,1.08,s*.973,.27,.15,.21,.064)
 box(iron,0,.38,s*.914,2.49,.128,.05)
 box(iron,s*2.195,.62,0,.055,.32,1.09)
 box(0xe1e0c7,s*2.23,.637,0,.03,.14,.49)
 for(let t of sides){
   round(s>0?0xffebbc:0xff1000,s*2.14,.857,t*.619,.13,.172,.456,.063,'light')
   cyl(rubber,s*1.4,.346,t*.839,.366,.265,'metal',[pi/2,0,0])
   cyl(chrome,s*1.4,.346,t*.98,.242,.04,'metal',[pi/2,0,0])
   cyl(iron,s*1.4,.346,t*1.007,.18,.026,'metal',[pi/2,0,0])
   for(let i=0;i<5;i++)box(chrome,s*1.4,.346,t*1.025,.394,.028,.019,'metal',[0,0,i*pi/5])
 }
}
await save('car')

// Modular walls for the fixed footprints of First Drops.
for(let east of [false,true])for(let reduced of [false,true]){
 for(let floor=0;floor<7;floor++){
  const y=floor*3
  box(0x958d82,0,y+.064,.24,14,.12,.56,'stone')
  for(let j=-2;j<=2;j++){
    let x=j*2.8
    const lit=rand()<.245
    box(lit?(rand()<.5?0xff9e45:0xffcc8c):0x171c24,x,y+1.51,.032,1.95,1.97,.058,lit?'light':'glass')
    box(iron,x,y+1.5,.083,.071,2,.075)
    if(reduced)continue
    box(0x71695d,x,y+2.62,.16,2.25,.135,.42,'wall')
    box(iron,x,y+2.14,.094,2,.07,.08)
    box(0xaaa59b,x+1.32,y+1.5,.18,.14,3,.34,'wall')
    if(east&&j===0)box(0xafa9a1,x,y+.52,.51,2.75,.88,.11,'stone')
    for(let n=-4;n<=4;n++)box(iron,x+n*.308,y+.58,.49,.031,.96,.026)
    for(let k of [.36,1.06])box(iron,x,y+k,.49,2.8,.047,.05)
    if(rand()<.27){
      box(0x194e88,x,y+2.48,.35,2.34,.054,.81,'paint',[.31,0,0])
      box(0x143b64,x,y+2.24,.722,2.34,.26,.034,'paint')
    }else if(rand()<.32){
      box(0xb6b4aa,x+.88,y+1.96,.29,.79,.47,.36)
      cyl(iron,x+.9,y+1.95,.48,.18,.035,'metal',[pi/2,0,0],.18,10)
    }
  }
 }
 await save('facade'+(east?'-east':'')+(reduced?'-far':''))
}
round(0xc89052,0,0,0,1.155,.718,.852,.038,'kraft')
round(0xd59b5c,0,.251,0,1.175,.2,.872,.024,'kraft')
for(let s of sides){
 round(0x282522,s*.41,0,0,.067,.75,.889,.013)
 box(0x795337,s*.31,.362,0,.047,.018,.855,'kraft')
 box(0x745133,s*.577,-.055,0,.018,.11,.84,'kraft')
}
box(0x996432,0,.364,0,1.17,.012,.069,'kraft')
await save('books')
// Stage 4 cargo and wildlife
for(let i=-1;i<=1;i++){
 const x=i*.424
 cyl(0xa5adb1,x,-.04,0,.183,.584)
 cyl(0xd77628,x,-.042,0,.186,.345,'paint')
 for(let y of [-.335,.254])cyl(iron,x,y,0,.19,.048)
 cyl(chrome,x,.307,0,.139,.081)
 cyl(0x164440,x,.376,0,.153,.07,'paint')
 for(let y of [-.142,.066])cyl(0xffdd89,x,y,0,.188,.025)
 combine('Flask'+(i+1))
}
await save('chai')
for(let med of [true,false]){
 const body=med?0xe7e9e3:0x927244
 round(body,0,0,0,1.23,.76,.91,.063,'paint')
 round(med?0x216886:0x625335,0,.249,0,1.25,.074,.932,.026)
 for(let s of sides){
   round(iron,s*.449,0,0,.081,.782,.936,.025)
   for(let a of sides)box(chrome,s*.45,a*.21,.486,.111,.083,.032)
 }
 if(med){
  for(let j of [0,1]){
    box(0xd6241c,0,0,.461,j?.14:.45,j?.45:.14,.018,'paint')
    box(0xd6241c,0,.39,0,j?.14:.45,.018,j?.45:.14,'paint')
  }
 }else{
   box(0xd8b680,0,0,.46,.661,.341,.026,'paint')
   for(let j=0;j<4;j++)box(0x302719,-.076,.097-j*.06,.479,.411,.029,.01)
   for(let j=0;j<3;j++)box(0x302719,.151+j*.041,0,.48,.021,.202,.01)
 }
 await save(med?'medicine':'rations')
}
const oval=(c,x,y,z,a,b,d)=>part(new T.SphereGeometry(1,12,8).scale(a,b,d),c,x,y,z,'feathers')
oval(0x151a26,0,0,0,.24,.232,.478)
oval(0x252939,0,.117,.238,.21,.207,.215)
oval(0x111420,0,.19,.366,.185,.189,.195)
cyl(0x191b20,0,.16,.618,.007,.28,'feathers',[pi/2,0,0],.09)
for(const i of sides){
 oval(0xe6ac4c,i*.137,.215,.494,.027,.024,.024)
 oval(0x070a0f,i*.144,.217,.505,.015,.016,.014)
}
for(let i=-2;i<=2;i++)part(new T.SphereGeometry(1,10,6).scale(.072,.04,.381),0x13151e,i*.062,0,-.513,'feathers',[0,-i*.13,0])
combine('Crow')
for(const s of sides){
 oval(0x181d27,s*.323,.064,-.029,.421,.078,.273)
 for(let j=0;j<6;j++)part(new T.SphereGeometry(1,10,6).scale(.424-j*.022,.04,.073),j%2?0x212633:0x121521,s*(.72-j*.036),.055,.128-j*.089,'feathers',[0,s*(.13+j*.088),0])
 combine(s<0?'LeftWing':'RightWing',s*.112,0,0)
}
await save('crow')
