import {halls,masts,streetLamps,flagpoles,trucks,heaps,rocks,bales,jetties,tip,tents,signs,barriers,goat,angler,gate,track,detours} from './ammern.js'
import {trials} from './laps.js'
import {lakePennants} from './lakeside.js'

// Plain scenery on the lake for devices without WebGL 2. The processor draws
// every triangle there, so each thing is only a few boxes in the right place,
// and the land lies as flat as the ice.
export function reserveLake({scene,group,mesh,box,cyl,label,canvas,std,flat,T,trees}){
 const {PI,atan2,hypot}=Math,snow=0xe7f0ff,steel=std(0x858993,.4,.4),dark=0x232a33,white=flat(0xfff3cf),lit=flat(0xffc873),wood=0x6b5d4c
 // ── Houses, with a window that is lit on every side ──
 for(const [name,[x,z,w,d,h]] of Object.entries(halls)){
  if(name==='depot')continue
  const church=/church|tower/.test(name),wall=church?0xe6e2d6:name==='kiosk'?0xa92318:0x7c1f18,along=w>=d,rise=church?5:1.7
  box(scene,x,h/2,z,w*2,h,d*2,wall)
  if(name==='tower'){const m=mesh(scene,new T.ConeGeometry(w*1.5,11,4),std(0x30343a,.8,0),x,h+5.5,z);m.rotation.y=PI/4;continue}
  if(name==='kiosk'){box(scene,x,h+.15,z,w*2+.6,.3,d*2+.6,snow);box(scene,x,1.7,z+d+.05,w*1.6,1.5,.06,white);box(scene,x-w-.05,1.7,z,.06,1.5,d*1.4,white);continue}
  // Two leaning slabs make a roof.
  for(const s of [-1,1]){const r=group(scene,along?x:x+s*w*.5,h+rise*.5,along?z+s*d*.5:z),deep=along?d:w;const m=box(r,0,0,0,along?w*2+.8:hypot(deep,rise)+.4,.24,along?hypot(deep,rise)+.4:d*2+.8,snow);if(along)m.rotation.x=s*atan2(rise,deep);else m.rotation.z=-s*atan2(rise,deep)}
  if(name.startsWith('boat'))continue
  for(const s of [-1,1]){box(scene,x+s*w*.45,h*.52,z+s*(d+.04),church?1.4:1.1,church?4:1.1,.06,lit);box(scene,x+s*(w+.04),h*.52,z-s*d*.3,.06,1.1,1.1,lit)}
 }
 // ── What the course has beside it ──
 for(const [x,z] of masts){cyl(scene,x,8,z,.11,15.4,steel,6);for(let i=0;i<4;i++){const a=group(scene,x,15.9,z);a.rotation.y=i*PI/2;box(a,0,0,1,.8,.2,.6,dark);box(a,0,-.13,1,.76,.06,.56,white)}}
 for(const [x,z,u,v] of streetLamps){cyl(scene,x,4,z,.07,8,steel,5);const a=group(scene,x,8,z);a.rotation.y=atan2(u,v);box(a,0,0,1.3,.3,.14,.7,dark);box(a,0,-.1,1.3,.26,.05,.6,white)}
 const cloth=lakePennants.map(draw=>new T.MeshBasicMaterial({map:canvas(192,512,draw)}))
 for(const [i,[x,z]] of flagpoles.entries()){cyl(scene,x,5.4,z,.05,10.8,steel,5);mesh(scene,new T.PlaneGeometry(1.4,3.6),cloth[i%2],x+.8,8.5,z).rotation.y=-.4}
 const stick=std(0xe0521a,.6,0)
 for(const [line,every] of [[track,6],...Object.values(detours).map(d=>[d.line,7])])for(let i=every;i<line.length-1;i+=every){
  const [ax,az,w]=line[i],[bx,bz]=line[i+1],l=hypot(bx-ax,bz-az)
  for(const s of [-1,1]){const r=s*(w/2+1.05);cyl(scene,ax-(bz-az)/l*r,.75,az+(bx-ax)/l*r,.035,1.6,stick,4)}
 }
 {
  const g=group(scene,gate.x,0,gate.z),w=gate.wide/2+2.4;g.rotation.y=atan2(-gate.u,-gate.v)
  for(const s of [-1,1]){box(g,s*w,2.8,0,.5,5.6,.5,0xb9c0c6);box(g,s*w,.5,0,1.2,1,1.2,s<0?0xa92318:0x174a94)}
  box(g,0,4.2,0,w*2,1.5,.12,0x123f7d);for(const q of [-1,1]){const p=group(g,0,4.2,q*.1);p.rotation.y=q<0?PI:0;label(p,0,0,.02,w*1.4,1.2,'ÄMMERN RUNT','#ffffff')}
 }
 for(const [i,t] of trials.entries())for(const g of t.gates)for(const s of [-1,1]){const r=s*(g.half-3.1);box(scene,g.x-g.v*r,1.8,g.z+g.u*r,.5,2.8,.08,i?0xc4501a:0x1c4f9e)}
 for(const [x,z,turn,word] of signs){const g=group(scene,x,0,z);g.rotation.y=turn;const w=.62+word.length*.235;for(const s of [-1,1])cyl(g,s*(w/2-.24),1,0,.04,2.1,steel,5);box(g,0,1.86,0,w,.62,.05,0x15181c);label(g,0,1.86,.04,w-.1,.5,word,'#ffc23c')}
 for(const [x,z,w,turn] of barriers){const g=group(scene,x,0,z);g.rotation.y=turn;box(g,0,1,0,w,.3,.06,0xc32a20)}
 // ── The shore, and those who are out ──
 for(const [x,z,a,b,c] of heaps){const m=mesh(scene,new T.IcosahedronGeometry(1,1),std(0xcfdcec,.9,0),x,0,z);m.scale.set(a,c,b)}
 for(const [x,z,r] of rocks)if(r>.8){const m=mesh(scene,new T.IcosahedronGeometry(1,0),std(0x8a8f98,.9,0),x,.1,z);m.scale.set(r*.9,r*.9,r*.85)}
 for(const [x,z] of bales)box(scene,x,.58,z,1.24,1.16,1.24,0xdfe7e6)
 for(const j of jetties){const [a,b,l,turn]=j,[c,d]=tip(j),m=box(scene,(a+c)/2,.42,(b+d)/2,1.3,.14,l,wood);m.rotation.y=turn}
 for(const [x,z,l] of trucks){const g=group(scene,x,0,z);box(g,0,2.2,-l+1.2,2.4,2.9,2.2,0x1f5fa8);box(g,0,2.5,1.4,2.5,2.7,l*2-2.9,0x2a6fb8);box(g,0,3.95,1.4,2.55,.24,l*2-2.9,snow)}
 for(const [x,z,turn,i] of tents){const m=mesh(scene,new T.ConeGeometry(1.25,1.7,7),std([0xd8641c,0x2a5c9c,0xb3261e][i],.8,0),x,.85,z);m.rotation.y=turn}
 {
  const g=group(scene,goat[0],0,goat[1]),straw=0xc89f50;g.rotation.y=goat[2];box(g,0,1.95,0,.9,1,2.3,straw);for(const s of [-1,1])for(const q of [-1,1])box(g,s*.35,.8,q*.9,.36,1.7,.36,straw);box(g,0,2.8,1.35,.5,1.2,.5,straw);box(g,0,3.05,1.8,.4,.4,.8,straw)
  const m=group(scene,angler[0],0,angler[1]);m.rotation.y=angler[2];box(m,0,.22,0,.47,.44,.34,0x8c6a48);box(m,0,.8,0,.46,.72,.4,0x24467a);box(m,0,1.3,0,.22,.28,.24,0x7a624c)
 }
 // The first rows of the wood, and one in seven of the rest.
 const crown=new T.ConeGeometry(1,1,5),spruce=std(0x2c4034,.9,0)
 trees.forEach(([x,z,a,kind,solid],i)=>{if(kind===2||kind===4||i%(solid?3:7))return;const high=kind===3,m=mesh(scene,crown,spruce,x,a*(high?.78:.55),z);m.scale.set(a*(high?.15:.2),a*(high?.42:.95),a*(high?.15:.2))})
}
