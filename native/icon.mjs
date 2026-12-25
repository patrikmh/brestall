// Takes the picture for the home screen: the Ä of the logo as it stands over the
// yard in the title, on a clear evening.
//   python3 -m http.server 8000 --bind 127.0.0.1 --directory dist &
//   node native/icon.mjs http://127.0.0.1:8000/
import fs from 'node:fs'
import {open} from './photo.mjs'
const {browser,page,inside,tick}=await open({width:1024,height:1024,hour:16.5,mode:0})
await page.addStyleTag({content:'body>:not(canvas){display:none!important}'})
await page.evaluate(async()=>{globalThis.marquees=await import('./marquee.js');globalThis.logotype=await import('./logotype.js')})
await inside(`(()=>{
 const which=globalThis.logotype.letters.filter(l=>l.name==='Ä')
 // Only this letter, and no car.
 scene.traverse(o=>{if(o.isMesh&&o.geometry.attributes.kind)o.parent.userData.word=true});scene.traverse(o=>{if(o.userData.word)o.visible=false})
 const sign=globalThis.marquees.createMarquee({scene,uniforms:shared,textures:surfaces,halo,coarse:false,which});sign.show(true);sign.light(1,0)
 clear();mist.clear();car.visible=playing=false;car.position.set(400,0,400)
 const fov=30,west=-74.5*pi/180+.05,eye=[8.9,1.3,17.2]
 stage.camera=()=>{cam.position.set(...eye);cam.lookAt(eye[0]+sin(west)*10,eye[1]+10*Math.tan(9.2*pi/180),eye[2]-cos(west)*10);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
 stage.camera()
 // The letter stands straight in its square, so the lean is taken out of it.
 const high=60*Math.tan(fov*pi/360),k=high*.70/126,lean=Math.tan(15*pi/180);let from=1e9,to=-1e9
 for(const l of which)for(const c of [...l.body,...l.lamps])for(const [,...a] of c)for(let i=0;i<a.length;i+=2){const v=a[i]-a[i+1]*lean;from=Math.min(from,v);to=Math.max(to,v)}
 const straight=new T.Matrix4;straight.elements[4]=-lean
 sign.group.matrix.copy(cam.matrixWorld).multiply(new T.Matrix4().compose(new V(-(from+to)/2*k,-63*k+.025*high,-30),new T.Quaternion,new V(k,k,k))).multiply(straight);sign.group.updateMatrixWorld(true)
})()`)
await tick(3)
const big=(await page.screenshot({timeout:120000})).toString('base64')
// iPhones want a PNG. The big one is for Android, where WebP will do.
for(const [size,type] of [[180,'png'],[512,'webp']]){
 const small=await page.evaluate(async([big,size,type])=>{
  const p=new Image;p.src='data:image/png;base64,'+big;await p.decode()
  // Halved until it is close, so that no edge is lost.
  let from=p,w=p.width;for(;;){const n=Math.max(size,Math.round(w/2)),c=document.createElement('canvas');c.width=c.height=n;const pen=c.getContext('2d');pen.imageSmoothingQuality='high';pen.drawImage(from,0,0,n,n);from=c;w=n;if(n===size)return c.toDataURL('image/'+type,.92).split(',')[1]}
 },[big,size,type])
 fs.writeFileSync(new URL(`../dist/art/icon-${size}.${type}`,import.meta.url),Buffer.from(small,'base64'));console.log(`icon-${size}.${type}`)
}
await browser.close()
