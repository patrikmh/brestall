import {trials,poles as courses} from './trials.js'
import {halls,masts,streetLamps,shelters,flagpoles,trucks,planters,hedges,heaps,station,limit,bales,timber,tower,rocks,fences,walls,jetty,goat,angler} from './site.js'

// Plain scenery for devices without WebGL 2. The processor draws every
// triangle there, so each thing is only a few boxes in the right place.
export function reserveScenery({scene,group,mesh,box,cyl,label,canvas,std,flat,T,artwork,trees}){
 const {PI}=Math,snow=0xe7f0ff,steel=std(0x858993,.4,.4),dark=0x232a33,white=flat(0xfff3cf)
 const wallMap=artwork('mantorp'),orange=artwork('foyer')
 const board=(g,x,y,z,w,h,tex)=>mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z)
 // ── Depot ──
 const [cx,cz,w,d,h]=halls.depot,shop=group(scene,cx,0,cz+d)
 box(shop,0,h/2,-d,w*2,h,d*2,0x5c6874);box(shop,0,h+.1,-d,w*2+.4,.2,d*2+.4,snow);board(shop,0,h/2,.1,w*2,h,wallMap)
 for(let i=-15;i<=15;i++)box(shop,i*3,h/2,.16,.055,h,.09,dark)
 for(const [i,x] of [-1,60].entries()){
  const g=group(shop,x-cx);box(g,0,5.4,-.8,10.6,10.8,5,0xd35821);board(g,0,5.4,1.74,10.6,10.8,orange);box(g,0,2.3,1.8,6.2,4.6,.14,flat(0x87572e));for(const u of [-2,0,2])box(g,u,2.3,1.9,.11,4.6,.1,steel)
  box(g,0,4.8,2.3,7,.2,2.2,dark);label(g,0,6.6,1.82,4,1,i?'UTGÅNG':'ENTRÉ','#fff7cc')
 }
 const sign=(x,y,W,H,word,bg,ink)=>{
  const tex=canvas(1024,224,(c,a,b)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,a,b)}c.font='900 189px Arial';c.fillStyle=ink;c.textAlign='center';c.translate(a/2,0);c.scale((a-36)/c.measureText(word).width,1);c.fillText(word,0,179)})
  mesh(shop,new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x-cx,y,.45)
 }
 sign(12.2,5.86,13.2,2.9,'CITY GROSS','#ffcf22','#154d92');sign(25.9,5.86,13.6,2.9,'7–22  ALLA DAGAR','#145293','#ffda34');sign(20.4,11.4,16.6,5.4,'depot',null,'#fef5d6');sign(37.4,11.1,15.6,4.2,'Mantorp',null,'#fff2dc')
 box(shop,0,9.2,-.2,34,.1,.1,dark)
 for(const [key,[x,z,a,b,c]] of Object.entries(halls))if(key!=='depot'){
  box(scene,x,c/2,z,a*2,c,b*2,{furniture:0xd8cfba,furnitureSouth:0xd8cfba,kiosk:0xa53a26,stable:0x7c2a20,travel:0x7c2a20,cottage:0x7c1f1a,barn:0x7c1f1a,service:0x0b2f42}[key]??0x8f999e)
  box(scene,x,c+.15,z,a*2+.6,.3,b*2+.6,snow)
 }
 // ── Car park ──
 for(const [x,z] of masts){
  cyl(scene,x,8,z,.11,15.4,steel,6);cyl(scene,x,.4,z,.42,.8,0x9a9287,8)
  for(let i=0;i<4;i++){const a=group(scene,x,15.9,z);a.rotation.y=i*PI/2;box(a,0,0,1,.8,.2,.6,dark);box(a,0,-.13,1,.76,.06,.56,white)}
 }
 for(const [x,z,u,v] of streetLamps){cyl(scene,x,4,z,.07,8,steel,5);const a=group(scene,x,8,z);a.rotation.y=Math.atan2(u,v);box(a,0,0,1.3,.3,.14,.7,dark);box(a,0,-.1,1.3,.26,.05,.6,white)}
 for(const [x,z] of shelters){
  const g=group(scene,x,0,z);for(const s of [-1,1])for(const k of [-1,1])box(g,s*2.6,1.2,k*1.4,.08,2.4,.08,steel)
  box(g,0,2.5,0,5.6,.16,3,0x48576c);box(g,0,2.66,0,5.6,.16,3.1,snow);box(g,0,2.5,1.55,4,.46,.06,0x153979);label(g,0,2.5,1.6,3.4,.34,'KUNDVAGNAR','#ffd040')
  for(let j=-3;j<=3;j++){box(g,j*.73,.7,-.1,.48,.33,1.3,0xb8c1c6);box(g,j*.73,.98,.56,.56,.05,.06,0xab2513)}
 }
 for(const [i,[x,z]] of flagpoles.entries()){cyl(scene,x,5.4,z,.05,10.8,steel,5);const a=mesh(scene,new T.PlaneGeometry(1.4,3.6),std(i%2?0xf9bd29:0x1d5490,.7,0,{side:T.DoubleSide}),x+.8,8.5,z);a.rotation.y=-.4}
 for(const [i,[x,z,l]] of trucks.entries()){
  const g=group(scene,x,0,z);box(g,0,2.2,-l+1.2,2.4,2.9,2.2,[0xd8dadb,0x2458a0,0x9c2a20][i%3]);box(g,0,2.9,-l+.08,2,.9,.05,0x10151c);box(g,0,2.5,1.4,2.5,2.7,l*2-2.9,[0xe2e2dd,0x1d6e5a,0x2458a0][i%3]);box(g,0,3.95,1.4,2.55,.24,l*2-2.9,snow)
  for(const k of [-l+1,l-2.4,l-1.2])for(const s of [-1,1]){const t=cyl(g,s*1.05,.5,k,.5,.3,0x14161a,8);t.rotation.z=PI/2}
 }
 for(const [x,z,a,b] of planters)box(scene,x,.3,z,a*2,.6,b*2,snow)
 for(const [x,a,b] of hedges){box(scene,x,.55,(a+b)/2,1.2,1.1,b-a,0x26331f);box(scene,x,1.2,(a+b)/2,1.3,.24,b-a,snow)}
 for(const [x,z,a,b,c] of heaps){const m=mesh(scene,new T.IcosahedronGeometry(1,1),std(0xcfdcec,.9,0),x,0,z);m.scale.set(a,c,b)}
 // ── Along the edges: whatever a car can run into ──
 for(const [x,z,layer] of bales)box(scene,x,.58+1.12*layer,z,1.24,1.16,1.24,0xdfe7e6)
 for(const [x,z,l,a] of timber){const g=group(scene,x,0,z);g.rotation.y=a;box(g,0,1,0,l-1.2,2,3.8,0x9a744c);box(g,0,2.1,0,l-2.4,.24,3.9,snow)}
 for(const [x,z,r] of rocks){const m=mesh(scene,new T.IcosahedronGeometry(1,0),std(0x8a8f98,.9,0),x,.1,z);m.scale.set(r*.9,r*.9,r*.85)}
 for(const [a,b,c,d] of fences)for(const y of [.45,.9])box(scene,(a+c)/2,y,(b+d)/2,Math.abs(c-a)||.08,.12,Math.abs(d-b)||.08,0x5a5148)
 for(const [a,b,c,d] of walls)box(scene,(a+c)/2,.3,(b+d)/2,Math.abs(c-a)||.7,.7,Math.abs(d-b)||.7,0x8a8f98)
 {
  const [x,z]=tower;box(scene,x,3.7,z,2,1.1,2,0x6b5d4c);box(scene,x,5.5,z,2.5,.2,2.5,snow);for(const s of [-1,1])for(const q of [-1,1])box(scene,x+s*.95,2.6,z+q*.95,.13,5.2,.13,0x4a382b)
  box(scene,jetty[0],.42,jetty[1]-jetty[2]/2,1.3,.14,jetty[2],0x6b5d4c);const m=group(scene,angler[0],0,angler[1]);m.rotation.y=angler[2];box(m,0,.22,0,.47,.44,.34,0x8c6a48);box(m,0,.8,0,.46,.72,.4,0x24467a);box(m,0,1.3,0,.22,.28,.24,0x7a624c)
  const g=group(scene,goat[0],0,goat[1]);g.rotation.y=goat[2];box(g,0,1.95,0,.9,1,2.3,0xc89f50);for(const s of [-1,1])for(const q of [-1,1])box(g,s*.35,.8,q*.9,.36,1.7,.36,0xc89f50);box(g,0,2.8,1.35,.5,1.2,.5,0xc89f50);box(g,0,3.05,1.8,.4,.4,.8,0xc89f50);for(const s of [-1,1])box(g,s*.3,3.8,.95,.12,1,.9,0xd6b061);for(const q of [-.7,.7])box(g,0,1.95,q,.94,1.04,.1,0xa92318)
 }
 // ── The four challenges ──
 for(const p of courses){const m=cyl(scene,p.x,.9,p.z,.045,1.8,flat({rutan:0xf0681a,vallen:0xffb21e}[p.trial]??(p.gate%2?0x2f62d8:0xe03024)),5);m.position.y=.9}
 for(const t of trials)for(const [x,z,turn] of t.signs){const g=group(scene,x,0,z);g.rotation.y=turn;cyl(g,0,1.3,-.05,.04,2.6,steel,5);box(g,0,2.4,0,1.5,.7,.05,0x15181c);label(g,0,2.4,.04,1.4,.6,t.name.toUpperCase(),'#ffc23c')}
 // ── Filling station ──
 {
  const g=group(scene,station.x,0,station.z);box(g,0,5,0,11,.86,21.8,0x0b2f42);box(g,0,5.5,0,11.1,.2,21.9,snow);box(g,0,4.58,0,11.1,.08,21.9,flat(0x2fd0bd))
  for(const k of [-6.6,6.6]){box(g,0,2.3,k,.6,4.6,.6,0x0b2f42);box(g,0,.1,k,1.3,.2,4.6,0xf39a2a);for(const s of [-1,1])box(g,0,1,k+s*1.05,.7,1.9,.9,0x9aa4aa)}
  for(const s of [-1,1])for(const u of [-8,-3.45,0,3.45,8])box(g,s*3.35,4.5,u,.5,.05,1.5,white)
  const [tx,tz]=station.truck;box(scene,tx,5.2,tz,5.4,.6,15,0x0b2f42);box(scene,tx,5.6,tz,5.5,.2,15.1,snow);for(const k of [-3.4,3.4])box(scene,tx,2.5,tz+k,.5,5,.5,0x0b2f42)
  const [px,pz]=station.totem,t=group(scene,px,0,pz);t.rotation.y=-.62;box(t,0,3,0,2.1,6,.5,0x0b2f42);label(t,0,5.3,.27,1.8,.6,'NORD 24','#ffffff');for(const [i,v] of ['17,49','18,29','14,79'].entries())label(t,0,4.4-i*.8,.27,1.6,.56,v,'#ffb642','#0a161d')
 }
 // ── Snowbank at the end of the track, and some of the trees ──
 for(let i=0;i<limit.length;i++){
  const [ax,az]=limit[i],[bx,bz]=limit[(i+1)%limit.length],l=Math.hypot(bx-ax,bz-az),m=box(scene,(ax+bx)/2,.35,(az+bz)/2,2.6,.9,l,0xc3d2e6);m.rotation.y=Math.atan2(bx-ax,bz-az)
 }
 const crown=new T.ConeGeometry(1,1,5),spruce=std(0x2c4034,.9,0)
 trees.forEach(([x,z,a,kind,solid],i)=>{if(kind===2||kind===4||i%(solid?2:9))return;const high=kind===3,m=mesh(scene,crown,spruce,x,a*(high?.78:.55),z);m.scale.set(a*(high?.15:.2),a*(high?.42:.95),a*(high?.15:.2))})
}
