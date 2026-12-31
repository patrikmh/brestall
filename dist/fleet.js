import * as T from './three.module.js'
import {letGo} from './release.js'
import {inflate} from './inflate.js'
import {sheet,bodyFinish,glassFinish,LAMPS} from './fleetcoat.js'
import {CAST} from './yardlight.js'
import {folkrace} from './bana.js'

// The parked cars. Their shapes are carved and thinned out in advance by
// native/fleet/build.mjs and lie packed in art/fleet.bin. Here they get
// their colours, plates, dirt and snow, and a place on the yard.
const {abs,min,max,hypot,sqrt,sin,cos,round}=Math
const PLATE=14,SCRIPT=21
// Layer for the light copies that only stand in for a car in the ice and in
// the pictures that polished things mirror.
export const MIRROR=2
const loaded=fetch(new URL('./art/fleet.bin?v=40',import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&read(new Uint8Array(b))).catch(e=>{console.warn('The parked cars could not be loaded',e);return null})

// ---- The file: a list of contents, then columns of differences.
export function read(packed){
 const b=inflate(packed),start=4+(b[0]|b[1]<<8|b[2]<<16|b[3]<<24),models=JSON.parse(new TextDecoder().decode(b.subarray(4,start)))
 const word=([at,n],i)=>b[start+at+i]|b[start+at+n+i]<<8,back=v=>v&1?-(v+1>>1):v>>1
 const column=(c,scale=1)=>{const o=new Float32Array(c[1]);let q=0;for(let i=0;i<o.length;i++){q=q+back(word(c,i))<<16>>16;o[i]=q*scale}return o}
 const plain=([at,n])=>b.subarray(start+at,start+at+n)
 const unpack=g=>{
  const [x,y,z]=g.p.map(c=>column(c,2e-4)),[u,v]=g.o.map(c=>column(c,1/4095)),n=g.n,p=new Float32Array(n*3),q=new Float32Array(n*3),faces=new Uint32Array(g.i[1])
  for(let i=0;i<n;i++){
   p[i*3]=x[i];p[i*3+1]=y[i];p[i*3+2]=z[i]
   let a=u[i],c=v[i],d=1-abs(a)-abs(c);if(d<0)[a,c]=[(1-abs(c))*(a<0?-1:1),(1-abs(a))*(c<0?-1:1)]
   const l=hypot(a,c,d);q[i*3]=a/l;q[i*3+1]=c/l;q[i*3+2]=d/l
  }
  // Points are numbered in the order in which the triangles first use them.
  for(let i=0,top=-1;i<faces.length;i++){const d=word(g.i,i);if(!d)top++;faces[i]=d?top+1-d:top}
  return {n,p,q,kind:plain(g.k),view:plain(g.v),sky:plain(g.a),faces}
 }
 for(const m of models){
  for(const l of m.levels)for(const k in l)l[k]=unpack(l[k])
  for(const k in m.snow)m.snow[k]=m.snow[k].map(unpack)
  const kind=plain(m.lines.kind),at=m.lines.at.map((c,k)=>k<2?column(c,5e-4):Array.from({length:c[1]},(_,i)=>back(word(c,i))*5e-4))
  m.lines=Array.from(kind,(k,i)=>[k,at[0][i],at[1][i],at[0][i]+at[2][i],at[1][i]+at[3][i]])
 }
 return models
}

// ---- Geometry.
// A triangle has one material and one view for the shut lines. Where a panel
// folds in around an opening its corners say different things. There the second
// one, which lies deepest, decides. Points on such a border are doubled, so
// that the shader needs no flat values. Those are slow in Safari.
const ruled=k=>k<4||k>7&&k<11||k===17
export function single(g){
 const kind=Array.from(g.kind),view=Array.from(g.view),from=[],faces=g.faces.slice(),extra=new Map()
 for(let i=0;i<g.n;i++)if(!ruled(kind[i]))view[i]=0
 for(let i=0;i<faces.length;i+=3){
  const a=g.faces[i],b=g.faces[i+1],c=g.faces[i+2],k=g.kind[b],w=ruled(k)?g.view[b]===g.view[c]?g.view[b]:g.view[a]:0
  for(let j=i;j<i+3;j++){
   const v=g.faces[j];if(kind[v]===k&&view[v]===w)continue
   const key=(v*32+k)*4+w;let q=extra.get(key)
   if(q===undefined){q=g.n+from.length;extra.set(key,q);from.push(v);kind.push(k);view.push(w)}
   faces[j]=q
  }
 }
 const more=(list,wide)=>{const o=new list.constructor((g.n+from.length)*wide);o.set(list);from.forEach((v,i)=>{for(let k=0;k<wide;k++)o[(g.n+i)*wide+k]=list[v*wide+k]});return o}
 return {n:g.n+from.length,p:more(g.p,3),q:more(g.q,3),kind,view,sky:more(g.sky,1),faces}
}
// Collects parts, moved and mirrored, into one mesh.
function gather(list){
 let n=0,m=0;for(const {g} of list){n+=g.n;m+=g.faces.length}
 const p=new Float32Array(n*3),q=new Int16Array(n*4),mark=new Uint8Array(n*4),faces=n>65535?new Uint32Array(m):new Uint16Array(m);let at=0,f=0
 for(const {g,mirror=1,move=[0,0,0],wheel=0} of list){
  for(let i=0;i<g.n;i++){
   const j=at+i
   p[j*3]=mirror*(g.p[i*3]+move[0]);p[j*3+1]=g.p[i*3+1]+move[1];p[j*3+2]=g.p[i*3+2]+move[2]
   q[j*4]=round(mirror*g.q[i*3]*32767);q[j*4+1]=round(g.q[i*3+1]*32767);q[j*4+2]=round(g.q[i*3+2]*32767)
   mark[j*4]=g.kind[i];mark[j*4+1]=g.view[i];mark[j*4+2]=g.sky[i];mark[j*4+3]=wheel
  }
  for(let i=0;i<g.faces.length;i+=3){
   faces[f++]=g.faces[i]+at;faces[f++]=g.faces[i+(mirror<0?2:1)]+at;faces[f++]=g.faces[i+(mirror<0?1:2)]+at
  }
  at+=g.n
 }
 const o=new T.BufferGeometry()
 o.setAttribute('position',new T.BufferAttribute(p,3));o.setAttribute('normal',new T.BufferAttribute(q,4,true));o.setAttribute('mark',new T.BufferAttribute(mark,4))
 o.setIndex(new T.BufferAttribute(faces,1));return o
}
// Number plates, as four corners in front of their holders.
function plates(m){
 const p=[],q=[],view=[],faces=[]
 for(const [e,spot] of [[1,m.plate?.front],[-1,m.plate?.rear]])if(spot){
  const s=p.length/3,[y,z]=spot
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(a*.26,y+b*.056,z);q.push(0,0,e);view.push(e>0?1:2)}
  e>0?faces.push(s,s+1,s+2,s,s+2,s+3):faces.push(s,s+2,s+1,s,s+3,s+2)
 }
 const n=p.length/3;return {n,p,q,kind:Array(n).fill(PLATE),view,sky:Array(n).fill(205),faces}
}
function level(m,i){
 const l=m.levels[i],solid=single(l.solid),wheel=single(l.wheel),glass=l.glass&&single(l.glass),list=[{g:solid},{g:solid,mirror:-1},{g:single(l.one)},{g:plates(m)}]
 for(const mirror of [1,-1])for(const e of [1,-1])list.push({g:wheel,mirror,move:[m.track,m.wheel,e*m.axle],wheel:e>0?1:2})
 return {solid:gather(list),glass:glass&&gather([{g:glass},{g:glass,mirror:-1}])}
}

// Distances to the shut lines and to the edges of the panes, drawn from the
// line pieces in the file.
function shutSheet(models){
 const {w,h,cell,reach,views}=sheet,data=new Uint8Array(w*h*2*models.length).fill(255)
 models.forEach((m,layer)=>{
  const base=layer*w*h*2
  for(const [k,a,b,c,d] of m.lines){
   const {at,low,size}=views[k&3],e=k>>2,far=reach[e]/cell
   const x0=(a-low[0])/cell-.5,y0=(b-low[1])/cell-.5,x1=(c-low[0])/cell-.5,y1=(d-low[1])/cell-.5,dx=x1-x0,dy=y1-y0,l=dx*dx+dy*dy||1
   const right=min(size[0]-1,Math.floor(max(x0,x1)+far)),bottom=min(size[1]-1,Math.floor(max(y0,y1)+far))
   for(let j=max(0,Math.ceil(min(y0,y1)-far));j<=bottom;j++)for(let i=max(0,Math.ceil(min(x0,x1)-far));i<=right;i++){
    const t=min(1,max(0,((i-x0)*dx+(j-y0)*dy)/l)),u=i-x0-dx*t,v=j-y0-dy*t,r=sqrt(u*u+v*v)/far
    if(r>=1)continue
    const o=base+((at[1]+j)*w+at[0]+i)*2+e,q=round(r*255);if(q<data[o])data[o]=q
   }
  }
 })
 const t=new T.DataArrayTexture(data,w,h,models.length)
 Object.assign(t,{format:T.RGFormat,type:T.UnsignedByteType,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,anisotropy:4,needsUpdate:true})
 return t
}

// ---- The yard.
// What they weigh, and which of them have an alarm.
const alarms=new Set(['estate','hatch','volt','cross'])
const kilos={saloon:1320,estate:1470,van:1720,hatch:1060,volt:1810,cross:1640,rover:1680}
// rows: place, model, colour, metallic, what it has been through and number.
// A colour and which pattern it is painted in, see rolled() in fleetcoat.js.
function livery(v){if(!v)return new T.Vector4(0,0,0,0);const c=new T.Color(v[0]);return new T.Vector4(c.r,c.g,c.b,v[1])}
export async function parkFleet({scene,R,rows,obstacles,uniforms,textures,kit,at,pack,coarse,canvas,std}){
 const models=await loaded,gpu=!!uniforms
 if(!models)return null
 const byName=Object.fromEntries(models.map((m,i)=>[m.name,Object.assign(m,{layer:i})])),built=new Map(),cars=[]
 const used=rows.filter(r=>byName[r.model])
 for(const r of used){
  const m=byName[r.model],[x,z,turn]=r.at,across=abs(sin(turn))>.5,long=(m.front-m.rear)/2,mid=(m.front+m.rear)/2
  r.x=x;r.z=z;r.turn=turn+(r.askew??0)
  obstacles.push([x+sin(r.turn)*mid,z+cos(r.turn)*mid,across?long:m.half,across?m.half:long])
  if(pack)settle(pack,r,m)
 }
 if(!gpu){simple(scene,used,byName,std);return {update(){}}}
 // Plates to the left on the sheet, names of the models to the right. A van
 // with a painted side has three rows of its own below them.
 const painted=[...new Set(used.map(r=>r.side).filter(Boolean))],lines=used.length+3*painted.length,rowHeight=1/lines
 const shut=shutSheet(models),dark=new Map()
 const plateMap=canvas(1024,112*lines,(c,W,H)=>{
  c.fillStyle='#000';c.fillRect(0,0,W,H)
  used.forEach((r,i)=>{plateArt(c,0,i*112,W/2,112,r.number);if(r.name)nameArt(c,W/2,i*112,W/2,112,r.name)})
  painted.forEach((text,i)=>sideArt(c,0,(used.length+3*i)*112,W,336,text))
 })
 plateMap.anisotropy=4;letGo(plateMap);letGo(shut)
 for(const [i,r] of used.entries()){
  const m=byName[r.model],g=new T.Group();g.position.set(r.x,0,r.z);g.rotation.y=r.turn;g.updateMatrixWorld()
  if(!built.has(r.model))built.set(r.model,[0,1,2].map(k=>level(m,k)))
  const levels=built.get(r.model),spots=nearest(kit.lights,r.x,r.z)
  const own={shutMap:{value:shut},plateMap:{value:plateMap},layer:{value:m.layer},wear:{value:new T.Vector4(r.dirt??.6,r.frost??.2,r.snow??.4,(i*.618)%1*7)},
   frame:{value:new T.Vector4(m.axle,m.belt,m.tall,m.screen[0])},turn:{value:new T.Vector2(cos(r.turn),sin(r.turn))},plateAt:{value:new T.Vector4(m.plate?.front?.[0]??9,m.plate?.rear?.[0]??9,1-(i+1)*rowHeight,rowHeight)},
   nameAt:{value:new T.Vector4(...m.labels??[0,9,1,1])},sideAt:{value:new T.Vector4(...m.side??[0,1,9,1])},sideRow:{value:r.side?1-(used.length+3*painted.indexOf(r.side)+3)*rowHeight:-1},sideTone:{value:new T.Color(r.sideTone??0x1d2a3a)},livery:{value:livery(r.livery)},
   ride:{value:new T.Vector4(0,0,0,0)},hub:{value:new T.Vector3(m.track,m.wheel,m.axle)},braking:{value:0},awake:{value:r.awake??0},spray:{value:textures.spray},flecks:{value:textures.flecks},crustMap:{value:textures.crust}}
  const body=bodyFinish({colour:r.colour,metallic:r.metallic??0,uniforms,own,spots,coarse}),glass=glassFinish({uniforms,own,spots,coarse})
  const put=(geometry,material,layer)=>{const o=new T.Mesh(geometry,material);o.userData.noBatch=true;o.matrixAutoUpdate=false;o.layers.set(layer);g.add(o);return o}
  const near=[put(levels[0].solid,body,1),put(levels[0].glass,glass,1)],middle=[put(levels[1].solid,body,1),put(levels[1].glass,glass,1)],far=[put(levels[2].solid,body,1)]
  // The blurred picture in the ice and the shadows only need the light copy.
  const plain=put(levels[2].solid,body,MIRROR);plain.layers.enable(CAST)
  for(const o of [near[1],middle[1]])o.renderOrder=1
  scene.add(g);g.updateMatrixWorld(true)
  // The light map of the yard is too coarse for the darkness under the car.
  dark.set(r.model,dark.get(r.model)??contact(m,canvas))
  // It is draped over the snow, which is higher beside the car than below it.
  const cloth=new T.PlaneGeometry(2*m.half+1,m.front-m.rear+1,8,18).rotateX(-Math.PI/2).translate(0,0,(m.front+m.rear)/2),pin=cloth.attributes.position
  const drape=(x,z,turn)=>{const cs=cos(turn),sn=sin(turn);for(let k=0;k<pin.count;k++){const u=pin.getX(k),v=pin.getZ(k);pin.setY(k,at(x+u*cs+v*sn,z-u*sn+v*cs)+.014)}pin.needsUpdate=true}
  drape(r.x,r.z,r.turn)
  const under=new T.Mesh(cloth,dark.get(r.model)),floor=at(r.x,r.z)
  under.frustumCulled=false;under.userData.noBatch=true;under.layers.set(1);under.matrixAutoUpdate=false;g.add(under);under.updateMatrixWorld()
  const snow=[[],[]]
  if(r.cover){
   const pick=m.snow[r.cover]??Object.values(m.snow)[0],flip=i%2?-1:1
   for(const k of [0,1]){const o=kit.heap(place(pick[k],r,flip));o.layers.set(k?MIRROR:1);if(k)o.layers.enable(CAST);snow[k].push(o)}
  }
  const lit=r.awake?pools(g,m,floor,canvas):null
  // The nose of a parked car points the other way compared to the one driven.
  g.userData.turned=true
  cars.push({x:r.x,z:r.z,turn:r.turn,tail:m.rear,sets:[near,middle,far],snow,shown:-1,awake:r.awake??0,lit,breath:0,group:g,own,model:m,drape,home:[r.x,r.z,r.turn]})
 }
 // The files are unpacked and built, and all that is left of them can go.
 for(const m of models)m.levels=m.snow=m.lines=null
 // In a race there are many of them close by at the same time.
 const steps=folkrace?coarse?[6,22]:[12,40]:coarse?[9,26]:[16,46]
 function update(cam){
  for(const c of cars)if(c.lit)for(const [o,v] of c.lit)o.material.color.setRGB(...v).multiplyScalar(c.awake*(1-.93*uniforms.day.value))
  const zoom=max(1,.8/Math.tan(cam.fov*Math.PI/360))
  for(const c of cars){
   const d=hypot(cam.position.x-c.x,cam.position.z-c.z)/zoom,k=d<steps[0]?0:d<steps[1]?1:2
   if(k===c.shown)continue
   c.shown=k;c.sets.forEach((s,i)=>s.forEach(o=>{o.visible=i===k}))
   // The coarse snow stays for reflections and shadows, but only shows itself far away.
   for(const o of c.snow[0])o.visible=k<2&&!c.bare
   for(const o of c.snow[1])k<2?o.layers.disable(1):o.layers.enable(1)
  }
 }
 // Cold exhaust from the cars that stand with the engine running.
 function breathe(dt,x,z,random,puff){
  for(const c of cars){
   if(!c.awake||hypot(c.x-x,c.z-z)>48)continue
   const s=sin(c.turn),k=cos(c.turn)
   for(c.breath+=dt*(coarse?8:13);c.breath>=1;c.breath--){
    const side=-.5,back=c.tail-.04,drift=(random()-.5)*.3
    puff(c.x+side*k+back*s,.27,c.z-side*s+back*k,-s*.55+k*drift,.10+random()*.2,-k*.55-s*drift,1.9+random(),.5+.2*random(),1.35+.6*random())
   }
  }
 }
 // Each of them as a box that can be pushed, see crash.js. boxes: the places
 // that parkFleet has added to the obstacles, in the same order.
 const back=new T.Matrix4,turned=new T.Matrix4
 const sleds=boxes=>cars.map((c,i)=>{
  const m=c.model,long=(m.front-m.rear)/2,mid=(m.front+m.rear)/2,box=boxes[i];box.loose=true
  return {size:{w:m.half,nose:m.front,tail:-m.rear},alarmed:alarms.has(m.name),x:box[0],z:box[1],w:m.half-.03,l:long-.03,yaw:c.turn,mass:kilos[m.name]??1450,turn:1.75,box,car:c,
   // A real knock brings the snow down, until everything starts over.
   shed(off,burst){
    if(c.bare===off||off&&!c.snow[0].length)return
    c.bare=off;c.shown=-1;for(const o of c.snow.flat())o.visible=!off
    if(!off)return
    const s=sin(this.yaw),k=cos(this.yaw);for(const [u,v,y] of [[0,-.3,m.tall],[.35,.5,m.tall],[-.35,-1.1,m.tall],[0,1.5,m.belt+.12],[.4,-1.9,m.belt+.12]])burst(c.x+u*k+v*s,y,c.z-u*s+v*k,.34)
   },
   // Put the car where the push has taken it, with the snow on its roof and
   // its shadow over the snow that lies there.
   draw(){
    const [a,b,t]=c.home,s=sin(this.yaw),k=cos(this.yaw),x=this.x-s*mid,z=this.z-k*mid
    c.x=x;c.z=z;c.turn=this.yaw;c.group.position.set(x,0,z);c.group.rotation.y=this.yaw
    // prepareWorld has locked everything that stands still, so ask for the matrix.
    c.group.updateMatrix();c.group.updateMatrixWorld(true)
    const l=this.live;if(l){c.own.ride.value.set(l.roll,l.steer,l.lean,l.nod);c.own.braking.value=l.brake}
    c.own.turn.value.set(k,s);c.drape(x,z,this.yaw)
    turned.makeRotationY(this.yaw-t).setPosition(x,0,z).multiply(back.makeTranslation(-a,0,-b))
    for(const o of c.snow.flat()){o.matrix.copy(turned);o.matrixWorld.copy(turned)}
    box[0]=this.x;box[1]=this.z;box[2]=abs(k)*this.w+abs(s)*this.l;box[3]=abs(s)*this.w+abs(k)*this.l;this.moved=true
   }}
 })
 return {update,breathe,cars,sleds}
}
// The snow that has fallen since a car was parked lies round it and against its
// wheels, but not below it.
const fallen={buried:.20,deep:.105,swept:.045,thawed:.03}
function settle(pack,r,m){
 const s=sin(r.turn),c=cos(r.turn),mid=(m.front+m.rear)/2,long=(m.front-m.rear)/2,add=fallen[r.cover]??0
 pack.lay(r.x,r.z,4.6,(x,z,h,n)=>{
  const u=x-r.x,v=z-r.z,a=abs(u*c-v*s),b=abs(u*s+v*c-mid),q=a-m.half,w=b-long,out=hypot(max(q,0),max(w,0))+min(max(q,w),0)
  if(out>2.2)return h
  const near=max(0,1-out/2.2),lift=add*near*near*(3-2*near)*(.75+.5*n)
  if(out>=0)return h+lift
  // Below the car, and thinned where the wheels stand.
  const t=max(0,1+out/.42);return (h*.55+add)*t*t+min(h,.02)*(1-t*t)
 })
}
// Light on the snow in front of and behind a car with its lamps on.
function pools(g,m,floor,canvas){
 const sheet_=(far,wide)=>canvas(128,128,(c,w,h)=>{
  c.fillStyle='#000';c.fillRect(0,0,w,h);c.globalCompositeOperation='lighter'
  for(const x of [-1,1]){const r=c.createRadialGradient(w/2+x*w*wide,h*far*.7,0,w/2+x*w*wide,h*far,h*.60);for(const [t,v] of [[0,150],[.25,86],[.55,30],[1,0]])r.addColorStop(t,`rgb(${v},${v},${v})`);c.fillStyle=r;c.fillRect(0,0,w,h)}
  // Nothing but a dim edge right below the bumper.
  c.globalCompositeOperation='multiply';const near=c.createLinearGradient(0,0,0,h*.2);for(const [t,v] of [[0,0],[.35,60],[.7,190],[1,255]])near.addColorStop(t,`rgb(${v},${v},${v})`);c.fillStyle=near;c.fillRect(0,0,w,h*.2)
 })
 return [[1,4.4,7,.30,.09,[.55,.53,.49]],[-1,4.4,3.8,.24,.12,[.62,.014,.006]]].map(([e,W,L,far,wide,tone])=>{
  const map=sheet_(far,wide),geo=new T.PlaneGeometry(W,L).rotateX(-Math.PI/2);if(e<0)geo.rotateY(Math.PI)
  const o=new T.Mesh(geo,new T.MeshBasicMaterial({map,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}))
  o.position.set(0,floor+.03,(e>0?m.front:m.rear)+e*(L/2-.45));o.userData.noBatch=true;o.layers.set(1);o.updateMatrix();o.matrixAutoUpdate=false;g.add(o);o.updateMatrixWorld();return [o,tone]
 })
}
// Worked out point by point: Safari has no blur in its canvases.
function contact(m,canvas){
 const W=2*m.half+1,L=m.front-m.rear+1,mid=(m.front+m.rear)/2,k=52,soft=(d,s)=>1/(1+Math.exp(1.7*d/s))
 const map=canvas(round(W*k),round(L*k),(c,w,h)=>{
  const image=c.createImageData(w,h),a=m.half-.1,b=(m.front-m.rear)/2-.12,r=.3
  for(let j=0,o=0;j<h;j++)for(let i=0;i<w;i++,o+=4){
   const x=abs((i+.5)/k-W/2),z=mid+L/2-(j+.5)/k,q=x-a+r,v=abs(z-mid)-b+r
   const under=.62*soft(hypot(max(q,0),max(v,0))+min(0,max(q,v))-r,.17),tyre=.85*soft(abs(x-m.track)-.11,.058)*soft(abs(abs(z)-m.axle)-.2,.058)
   image.data[o]=image.data[o+1]=image.data[o+2]=255;image.data[o+3]=round(255*(1-(1-under)*(1-tyre)))
  }
  c.putImageData(image,0,0)
 })
 return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,color:0x060c16,opacity:.86,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})
}
// The lamps that matter most for a car at this place.
function nearest(lights,x,z){
 return lights.map(l=>{const [a,b,c,power]=l,d=hypot(a-x,b-1,c-z);return [power*min(3,b*b/(d*d))*max(0,(b-1)/d),l]}).filter(([v])=>v>.004).sort((a,b)=>b[0]-a[0]).slice(0,LAMPS).map(([,l])=>l)
}
// Snow is lit corner by corner like the snow on the roofs, in world space.
function place(g,r,flip){
 const c=cos(r.turn),s=sin(r.turn),p=[],n=[],f=[]
 for(let i=0;i<g.n;i++){const x=g.p[i*3]*flip,y=g.p[i*3+1],z=g.p[i*3+2],a=g.q[i*3]*flip,b=g.q[i*3+1],d=g.q[i*3+2];p.push(r.x+x*c+z*s,y,r.z-x*s+z*c);n.push(a*c+d*s,b,-a*s+d*c)}
 for(let i=0;i<g.faces.length;i+=3)f.push(g.faces[i],g.faces[i+(flip<0?2:1)],g.faces[i+(flip<0?1:2)])
 return {p,n,f}
}
// Chrome letters, as a mask.
function nameArt(c,x,y,w,h,text){
 const [a,b='']=text.split('|');c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);c.fillStyle='#fff';c.textBaseline='alphabetic'
 c.font=`italic 900 ${h*.86}px Arial`;c.textAlign='left';const room=b?w*.62:w*.94,long=c.measureText(a).width;c.save();c.translate(w*.02,h*.80);c.scale(min(1.25,room/long),1);c.fillText(a,0,0);c.restore()
 if(b){c.font=`italic 700 ${h*.62}px Arial`;c.textAlign='right';const l=c.measureText(b).width;c.translate(w*.975,h*.80);c.scale(min(1,w*.32/l),1);c.fillText(b,0,0)}
 c.restore()
}
// What a firm has had painted on the side of its van.
function sideArt(c,x,y,w,h,text){
 const [a,b]=text.split('|');c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);c.fillStyle='#fff';c.textAlign='center'
 const line=(t,size,at,weight)=>{c.save();c.font=`${weight} ${h*size}px Arial`;const l=c.measureText(t).width;c.translate(w/2,h*at);c.scale(min(1,w*.95/l),1);c.fillText(t,0,0);c.restore()}
 line(a,.40,.44,900);c.fillRect(w*.025,h*.53,w*.95,h*.035);line(b,.20,.80,700);c.restore()
}
function plateArt(c,x,y,w,h,text){
 c.save();c.translate(x,y)
 c.fillStyle='#e4e8e6';c.fillRect(0,0,w,h);c.fillStyle='#1b3f8f';c.fillRect(0,0,w*.085,h)
 c.fillStyle='#e8d25a';for(let i=0;i<12;i++){const a=i*Math.PI/6;c.beginPath();c.arc(w*.042+w*.024*sin(a),h*.32+w*.024*cos(a),w*.0042,0,7);c.fill()}
 c.fillStyle='#fff';c.textAlign='center';c.font=`bold ${h*.27}px Arial`;c.fillText('S',w*.042,h*.86)
 c.strokeStyle='#20242a';c.lineWidth=h*.035;c.strokeRect(h*.03,h*.03,w-h*.06,h-h*.06)
 c.fillStyle='#14171c';c.font=`900 ${h*.84}px Arial`;const room=w*.80,long=c.measureText(text).width
 c.translate(w*.54,h*.80);c.scale(room/long,1);c.fillText(text,0,0);c.restore()
}
// The software renderer gets the light copy in plain colours.
function simple(scene,rows,byName,std){
 const look={0:null,2:[0x15171a,.3],3:[0x24272b,.7],4:[0x17181a,.9],6:[0xa9b0b6,.3,.6],7:[0x111317,.8],8:[0xa01016,.3],9:[0xd9801c,.3],10:[0xc4d0d6,.2],16:[0x6c7278,.5],17:[0xc9ced0,.3],1:[0x18222b,.15],14:[0xdfe3e0,.5]},shared={}
 for(const r of rows){
  const m=byName[r.model],l=m.levels[2],by=new Map(),g=new T.Group();g.position.set(r.x,0,r.z);g.rotation.y=r.turn
  const list=[{g:l.solid},{g:l.solid,mirror:-1},{g:l.one},{g:plates(m)}];for(const mirror of [1,-1])for(const e of [1,-1])list.push({g:l.wheel,mirror,move:[m.track,m.wheel,e*m.axle]})
  for(const {g:q,mirror=1,move=[0,0,0]} of list)for(let i=0;i<q.faces.length;i+=3){
   const own=q.kind[q.faces[i+1]];if(own===SCRIPT)continue
   const k=look[own]===undefined?7:own,o=by.get(k)??by.set(k,{p:[],n:[]}).get(k)
   for(const j of mirror<0?[0,2,1]:[0,1,2]){const v=q.faces[i+j];o.p.push(mirror*(q.p[v*3]+move[0]),q.p[v*3+1]+move[1],q.p[v*3+2]+move[2]);o.n.push(mirror*q.q[v*3],q.q[v*3+1],q.q[v*3+2])}
  }
  if(r.cover){const s=(m.snow[r.cover]??Object.values(m.snow)[0])[1],o={p:[],n:[]};for(const v of s.faces){o.p.push(...s.p.subarray(v*3,v*3+3));o.n.push(...s.q.subarray(v*3,v*3+3))}by.set('snow',o)}
  for(const [k,o] of by){
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(o.p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(o.n,3))
   const c=look[k],mat=k===0?std(r.colour,.36,.25):k==='snow'?shared.snow??=std(0xd8e6ee,.77,.02):shared[k]??=std(...c)
   g.add(new T.Mesh(geo,mat))
  }
  scene.add(g)
 }
}
