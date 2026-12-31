import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

export async function bookParcel(){
 const parcel=(await new GLTFLoader().loadAsync('./coast/books.glb')).scene
 const paper=document.createElement('canvas')
 paper.width=512;paper.height=300
 const pen=paper.getContext('2d')
 pen.fillStyle='#ebdfc7';pen.fillRect(0,0,512,300)
 pen.fillStyle='#212329';pen.fillRect(13,14,486,68)
 pen.fillStyle='#fff';pen.font='bold 46px Arial';pen.fillText('BOOKS',27,64)
 pen.font='bold 32px Arial';pen.fillText('MM • 001',323,61)
 pen.fillStyle='#222';pen.font='bold 28px monospace';pen.fillText('FIRST DROPS     ↑↑',23,123)
 for(let i=0;i<76;i++)pen.fillRect(24+i*6,146,1+(i*7%5),98)
 pen.font='24px monospace';pen.fillText('IN   •   400 001    /    01',25,277)
 const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const label=new T.Mesh(new T.PlaneGeometry(.657,.384),new T.MeshStandardMaterial({map}))
 label.position.set(0,-.042,.438);parcel.add(label)
 const top=label.clone();top.position.set(0,.379,0);top.rotation.x=-Math.PI/2;top.scale.setScalar(.75);parcel.add(top)
 return parcel
}
