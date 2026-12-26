// Takes the pictures of the cars for the cards in the garage. They come from the
// game itself, on a grey day, one car at a time. Needs Python with OpenCV:
//   python3 -m http.server 8000 --bind 127.0.0.1 --directory dist &
//   node native/cards.mjs http://127.0.0.1:8000/
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {winterOrder} from '../dist/winterModels.js'
import {order as original,W,H} from '../dist/cards.js'
import {open} from './photo.mjs'
// Set WINTER=1 to regenerate the second garage sheet.
const winter=process.env.WINTER==='1',order=winter?winterOrder:original
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'cards-')),{browser,inside,tick}=await open({width:640,height:360,hour:12,mode:1})
await inside('stage.begin()');await tick(14)
const K=2
for(const [n,model] of order.entries()){
 const rows=await inside(`(()=>{
  const W=${W*K},H=${H*K},n=models.indexOf(${model});select(n);tunes[n]=0;tune()
  stage.settle();tick(3)
  const hidden=scene.children.filter(o=>o!==car&&!o.isLight&&o.visible);hidden.forEach(o=>o.visible=false)
  const back=scene.background,fog=scene.fog;scene.background=null;scene.fog=null
  car.position.set(0,0,0);car.rotation.set(0,0,0);body.position.y=0;body.rotation.set(0,0,0);uni.pos.value.set(0,0);uni.dir.value.set(0,-1)
  for(const w of wheels){w.pivot.position.y=w.radius;w.pivot.rotation.y=0}
  // From the right side, a little from the front, through a long lens.
  const eye=new T.PerspectiveCamera(9.7,W/H,.5,60),a=1.2;eye.position.set(sin(a)*13,1.75,-cos(a)*13);eye.lookAt(.05,.60,0);eye.layers.enable(1);eye.updateMatrixWorld()
  car.updateMatrixWorld(true);shade.update(cars[n],[],new V(6,9,-5),lamp.position,0,0,sun.intensity,0)
  sun.position.set(6,9,-5);sun.intensity=2.9;const wasLamp=lamp.intensity,wasFill=fillLamp.intensity,wasHead=headlight.intensity;lamp.intensity=fillLamp.intensity=headlight.intensity=0
  const target=new T.WebGLRenderTarget(W,H,{samples:4,type:T.HalfFloatType}),out=new Float32Array(W*H*4),half=new Uint16Array(W*H*4)
  const paint=cars[n].paint,colour=paint.color.clone()
  const shot=hex=>{paint.color.setHex(hex);R.setRenderTarget(target);R.setClearColor(0,0);R.clear();R.render(scene,eye);R.readRenderTargetPixels(target,0,0,W,H,half);R.setRenderTarget(null)
   return Array.from(half,v=>{const s=v>>15?-1:1,e=v>>10&31,f=v&1023;return s*(e?e===31?65504:2**(e-15)*(1+f/1024):f*2**-24)})}
  // The sprites of the lamps would lie as squares around the car.
  const glows=[];car.traverse(o=>{if(o.isSprite&&o.visible){o.visible=false;glows.push(o)}})
  const black=shot(0x000000),white=shot(0xffffff)
  glows.forEach(o=>o.visible=true);paint.color.copy(colour);hidden.forEach(o=>o.visible=true);scene.background=back;scene.fog=fog
  lamp.intensity=wasLamp;fillLamp.intensity=wasFill;headlight.intensity=wasHead;target.dispose()
  return [black,white]
 })()`)
 rows.forEach((r,i)=>fs.writeFileSync(path.join(folder,n+'-'+i+'.raw'),Buffer.from(new Float32Array(r).buffer)))
 console.log(model)
}
await browser.close()
execFileSync('python3',['-c',`
import numpy as np,cv2,sys
folder,out,W,H,K,N=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:])
def curve(c):
    c=np.maximum(c,0)*1.42;c=c*(.72+.28*np.minimum(c*2.2,1));over=np.maximum(c-.6,0);c=np.minimum(c,.6)+over/(1+over*1.9)
    return np.where(c<=.0031308,c*12.92,1.055*np.power(np.maximum(c,1e-6),1/2.4)-.055)
sheet=np.zeros((N*2*H,W,4),np.uint8)
for n in range(N):
    a,b=(np.fromfile(f'{folder}/{n}-{i}.raw',np.float32).reshape(H*K,W*K,4)[::-1] for i in (0,1))
    alpha=np.clip(a[...,3],0,1);cover=np.maximum(alpha,1e-3)[...,None]
    dark,light=curve(a[...,:3]/cover),curve(b[...,:3]/cover)
    for i,c in enumerate((dark,np.clip(light-dark,0,1))):
        pre=np.dstack([np.clip(c,0,1)*alpha[...,None],alpha]).astype(np.float32);small=cv2.resize(pre,(W,H),interpolation=cv2.INTER_AREA);s=np.maximum(small[...,3:],1e-3)
        sheet[(n*2+i)*H:(n*2+i+1)*H]=np.dstack([(small[...,2::-1]/s*255+.5).clip(0,255),small[...,3]*255+.5]).astype(np.uint8)
cv2.imwrite(out,sheet,[cv2.IMWRITE_WEBP_QUALITY,74])
`,folder,new URL(winter?'../dist/art/winter-garage.webp':'../dist/art/garage.webp',import.meta.url).pathname,W,H,K,order.length].map(String),{stdio:'inherit'})
fs.rmSync(folder,{recursive:true})
