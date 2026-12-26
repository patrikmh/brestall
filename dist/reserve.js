import {cityGross,hours,pharmacy,sportia,recycling,postbox} from './retail.js'
import {sibylla,meal,trolleySign,pennants,freight} from './delivery.js'
import {masters,trend,travshop,dealer} from './neighbours.js'
import {preem,bear,prices,priceSignYaw} from './fuelstation.js'
import {skogen} from './bana.js'
import {coats,stops} from './ulrika.js'
import {trials,poles as courses} from './trials.js'
import {halls,masts,streetLamps,shelters,flagpoles,trucks,planters,hedges,heaps,station,limit,lines,bales,timber,tower,rocks,fences,walls,jetty,goat,angler} from './site.js'

// Plain scenery for devices without WebGL 2. The processor draws every
// triangle there, so each thing is only a few boxes in the right place.
export function reserveScenery({scene,group,mesh,box,cyl,label,canvas,std,flat,T,artwork,trees,plan}){
 const {PI}=Math,snow=0xe7f0ff,steel=std(0x858993,.4,.4),dark=0x232a33,white=flat(0xfff3cf)
 const wallMap=artwork('mantorp'),orange=artwork('foyer')
 // The software rasterizer skips triangles that cross the near plane.
 // Split wide signs so the visible end survives a close pass along the wall.
 const board=(g,x,y,z,w,h,tex)=>mesh(g,new T.PlaneGeometry(w,h,Math.ceil(w/4)),new T.MeshBasicMaterial({map:tex}),x,y,z)
 // One bitmap per motif. The processor can reuse it on every trailer,
 // shelter or window without allocating another copy for each face.
 const artworkMaps=new Map()
 function mark(group,x,y,z,w,h,draw,ry=0){
  if(!artworkMaps.has(draw)){
   const width=w>6?768:w<1.6?192:384,height=Math.round(width*h/w)
   artworkMaps.set(draw,canvas(width,height,draw))
  }
  board(group,x,y,z,w,h,artworkMaps.get(draw)).rotation.y=ry
 }
 // Bake the framing into the fallback glass to keep large windows cheap.
 function glass(c,w,h){
  const reflection=c.createLinearGradient(0,0,0,h)
  for(const [t,col] of [[0,'#1c2633'],[.47,'#446078'],[.5,'#63798a'],[1,'#243444']])reflection.addColorStop(t,col)
  c.fillStyle=reflection;c.fillRect(0,0,w,h)
  for(let i=0;i<6;i++){
   c.fillStyle='#ffedb9';c.fillRect((i+.24)*w/6,h*.09,w*.09,h*.028)
   c.fillStyle='#18202a';c.fillRect(i*w/6,0,w*.008,h)
   c.fillRect(i*w/6,h*.76,w*.118,h*.24)
  }
  c.fillRect(0,0,w,h*.04);c.fillRect(0,h*.93,w,h*.07)
 }
 if(skogen)hamlets();else{
 // ── Depot ──
 const [cx,cz,w,d,h]=halls.depot,shop=group(scene,cx,0,cz+d)
 box(shop,0,h/2,-d,w*2,h,d*2,0x5c6874);box(shop,0,h+.1,-d,w*2+.4,.2,d*2+.4,snow);board(shop,0,h/2,.1,w*2,h,wallMap)
 for(let i=-15;i<=15;i++)box(shop,i*3,h/2,.16,.055,h,.09,dark)
 for(const [i,x] of [-1,60].entries()){
  const g=group(shop,x-cx);box(g,0,5.4,-.8,10.6,10.8,5,0xd35821);board(g,0,5.4,1.74,10.6,10.8,orange);box(g,0,2.3,1.8,6.2,4.6,.14,flat(0x87572e));for(const u of [-2,0,2])box(g,u,2.3,1.9,.11,4.6,.1,steel)
  box(g,0,4.8,2.3,7,.2,2.2,dark);label(g,0,6.6,1.82,4,1,i?'UTGÅNG':'ENTRÉ','#fff7cc')
 }
 mark(shop,12.2-cx,5.86,.45,13.2,2.92,cityGross)
 mark(shop,25.9-cx,5.86,.45,13.6,2.92,hours)
 mark(shop,-12-cx,5.83,.45,8.34,1.93,pharmacy)
 mark(shop,-w-.04,5.7,-7,8.34,1.93,pharmacy,-PI/2)
 box(shop,49.1-cx,5.98,.31,9.64,3.86,.18,0xba0b1c)
 mark(shop,49.1-cx,5.98,.45,6.32,3.16,sportia)
 mark(shop,-12.2-cx,2.49,.45,7.28,.81,recycling)
 mark(shop,70.5-cx,1.23,.45,4.82,1.76,postbox)
 label(shop,20.4-cx,11.4,.45,16.6,5.4,'depot','#fef5d6')
 label(shop,37.4-cx,11.1,.45,15.6,4.2,'Mantorp','#fff2dc')
 box(shop,0,9.2,-.2,34,.1,.1,dark)
 for(const [key,[x,z,a,b,c]] of Object.entries(halls))if(key!=='depot'){
  box(scene,x,c/2,z,a*2,c,b*2,{furniture:0xd8cfba,furnitureSouth:0xd8cfba,kiosk:0xa53a26,stable:0x7c2a20,travel:0x7c2a20,cottage:0x7c1f1a,barn:0x7c1f1a,service:0xe4e9e9,cars:0x292f36}[key]??0x8f999e)
  box(scene,x,c+.15,z,a*2+.6,.3,b*2+.6,snow)
 }
 for(const [name,draw,W,H] of [['furniture',masters,12.6,2.1],['furnitureSouth',trend,10.8,1.8]]){
  const [x,z,a,b]=halls[name],side=name==='furniture'? -1:1
  mark(scene,x+a+.05,5.25,z,W,H,draw,PI/2)
  mark(scene,x+a-9,5.36,z+side*(b+.05),9.6,1.6,draw,side<0?PI:0)
  mark(scene,x+a+.05,1.75,z,17.6,2.7,glass,PI/2)
  box(scene,x+a+.7,3.34,z,1.4,.15,1.7*b,dark)
 }
 {
  const [x,z,a,b]=halls.travel
  mark(scene,x+a+.06,4.21,z-6,11.1,1.72,travshop,PI/2)
  mark(scene,x,3.12,z-b-.06,9.25,1.43,travshop,PI)
  box(scene,x+a+.06,1.21,z-24,.12,2.42,1.48,dark)
  box(scene,x+a+.14,1.55,z-24,.04,1.05,.96,white)
 }
 {
  const [x,z,a,b]=halls.cars
  mark(scene,x-a-.05,5.57,z,17.6,2.2,dealer,-PI/2)
  mark(scene,x-13.6,5.57,z-b-.05,17.6,2.2,dealer,PI)
  for(const s of [-1,1]){
   mark(scene,x-a-.05,2.1,z+s*9.8,19.6,3.7,glass,-PI/2)
   mark(scene,x-13.6+s*9.8,2.1,z-b-.05,19.6,3.7,glass,PI)
  }
 }
 {
  const [x,z,a,b]=halls.kiosk
  for(const s of [-1,1]){
   box(scene,x+s*1.1,3.92,z+b-.06,.09,.65,.1,steel)
   box(scene,x-a+.06,3.92,z+1.6+s*1.1,.1,.65,.09,steel)
  }
  mark(scene,x,4.72,z+b,4.52,2,sibylla)
  mark(scene,x-a,4.72,z+1.6,4.52,2,sibylla,-PI/2)
  mark(scene,x-1.58,1.97,z-b-.04,1.92,.85,sibylla,PI)
  mark(scene,x,1.7,z-b-.05,.92,1.32,meal,PI)
  mark(scene,x-a-.06,1.7,z-2.62,.92,1.32,meal,-PI/2)
  mark(scene,x,1.72,z+b+.06,5.4,1.7,glass)
  mark(scene,x-a-.06,1.72,z+1.6,6.8,1.7,glass,-PI/2)
  box(scene,x+1.97,1.09,z-b-.06,1.15,2.17,.12,dark)
  box(scene,x,2.78,z+b+.54,5.9,.15,1.1,snow)
  box(scene,x-a-.55,2.78,z+1.6,1.1,.15,7,snow)
 }
 }
 // The houses along the way round by Ulrika.
 function hamlets(){
  const colour={falu:0x7c1f1a,vit:0xdedcd0,gul:0xc99a3e}
  for(const [name,[x,z,a,b,c]] of Object.entries(halls)){box(scene,x,c/2,z,a*2,c,b*2,colour[coats[name]]??0xe2dfd4);const roof=mesh(scene,new T.CylinderGeometry(.01,1,1,4),std(snow,.9,0),x,c+.9,z);roof.rotation.y=PI/4;roof.scale.set(a*1.5,name==='tower'?7:2,b*1.5)}
  for(const [x,z,u,v,w] of stops){const g=group(scene,x-u,0,z-v);g.rotation.y=Math.atan2(u,v);box(g,0,1,0,w,.3,.06,0xc32a20)}
 }
 // ── Car park ──
 if(!skogen)for(const [x,z] of masts){
  cyl(scene,x,8,z,.11,15.4,steel,6);cyl(scene,x,.4,z,.42,.8,0x9a9287,8)
  for(let i=0;i<4;i++){const a=group(scene,x,15.9,z);a.rotation.y=i*PI/2;box(a,0,0,1,.8,.2,.6,dark);box(a,0,-.13,1,.76,.06,.56,white)}
 }
 for(const [x,z,u,v] of streetLamps){cyl(scene,x,4,z,.07,8,steel,5);const a=group(scene,x,8,z);a.rotation.y=Math.atan2(u,v);box(a,0,0,1.3,.3,.14,.7,dark);box(a,0,-.1,1.3,.26,.05,.6,white)}
 if(!skogen)for(const [x,z] of shelters){
  const g=group(scene,x,0,z);for(const s of [-1,1])for(const k of [-1,1])box(g,s*2.6,1.2,k*1.4,.08,2.4,.08,steel)
  box(g,0,2.5,0,5.6,.16,3,0x48576c);box(g,0,2.66,0,5.6,.16,3.1,snow);box(g,0,2.5,1.55,4,.46,.06,0x153979);mark(g,0,2.5,1.6,4,.45,trolleySign)
  for(let j=-3;j<=3;j++){box(g,j*.73,.7,-.1,.48,.33,1.3,0xb8c1c6);box(g,j*.73,.98,.56,.56,.05,.06,0xab2513)}
 }
 if(!skogen)for(const [i,[x,z]] of flagpoles.entries()){cyl(scene,x,5.4,z,.05,10.8,steel,5);mark(scene,x+.8,8.5,z,1.4,3.6,pennants[i%2],-.4)}
 for(const [i,[x,z,l]] of trucks.entries()){
  const {draw,aspect,cab,box:colour}=freight[i],span=Math.min(1.48*(l-1.3),1.8*aspect)
  const g=group(scene,x,0,z);box(g,0,2.2,-l+1.2,2.4,2.9,2.2,cab);box(g,0,2.9,-l+.08,2,.9,.05,0x10151c);box(g,0,2.5,1.4,2.5,2.7,l*2-2.9,colour);box(g,0,3.95,1.4,2.55,.24,l*2-2.9,snow)
  for(const s of [-1,1])mark(g,s*1.28,2.5,1.4,span,span/aspect,draw,s*PI/2)
  for(const k of [-l+1,l-2.4,l-1.2])for(const s of [-1,1]){const t=cyl(g,s*1.05,.5,k,.5,.3,0x14161a,8);t.rotation.z=PI/2}
 }
 for(const [x,z,a,b] of planters)box(scene,x,.3,z,a*2,.6,b*2,snow)
 if(!skogen)for(const [x,a,b] of hedges){box(scene,x,.55,(a+b)/2,1.2,1.1,b-a,0x26331f);box(scene,x,1.2,(a+b)/2,1.3,.24,b-a,snow)}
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
 if(!skogen){
  const g=group(scene,station.x,0,station.z);box(g,0,5,0,11,.86,21.8,0xff9f14);box(g,0,5.5,0,11.1,.2,21.9,snow);box(g,0,4.58,0,11.1,.08,21.9,flat(0x00623e))
  for(const s of [-1,1]){
   mark(g,5.53*s,5,0,3.08,.82,preem,s*PI/2)
   mark(g,0,5,10.93*s,3.08,.82,preem,s<0?PI:0)
  }
  const [sx,sz,sw,sd]=halls.service
  mark(scene,sx-sw-.05,3,sz,3.08,.82,preem,-PI/2)
  mark(scene,sx,3,sz-sd-.05,3.08,.82,preem,PI)
  for(const k of [-6.6,6.6]){box(g,0,2.3,k,.6,4.6,.6,0xff9f14);box(g,0,.1,k,1.3,.2,4.6,0xf39a2a);for(const s of [-1,1])box(g,0,1,k+s*1.05,.7,1.9,.9,0x9aa4aa)}
  for(const s of [-1,1])for(const u of [-8,-3.45,0,3.45,8])box(g,s*3.35,4.5,u,.5,.05,1.5,white)
  const [tx,tz]=station.truck;box(scene,tx,5.2,tz,5.4,.6,15,0xff9f14);box(scene,tx,5.6,tz,5.5,.2,15.1,snow);for(const k of [-3.4,3.4])box(scene,tx,2.5,tz+k,.5,5,.5,0xff9f14)
  const [px,pz]=station.totem,t=group(scene,px,0,pz);t.rotation.y=priceSignYaw
  box(t,0,3,0,2.1,6,.5,0xff9f14)
  for(const s of [-1,1]){
   const turn=s<0?PI:0
   mark(t,0,5,s*.27,1.92,1.92,bear,turn)
   for(const [i,draw] of prices.entries())mark(t,0,3.55-i*.77,s*.27,1.86,.465,draw,turn)
  }
 }
 // ── Snowbank at the end of the track, and some of the trees ──
 if(skogen)for(const {line,verge,kind} of lines)for(let i=1;i<line.length;i++){
  const [ax,az,w]=line[i-1],[bx,bz]=line[i],l=Math.hypot(bx-ax,bz-az);if(kind==='trail')continue
  for(const s of [-1,1]){const o=s*(w/2+verge+1.6),x=(ax+bx)/2-(bz-az)/l*o,z=(az+bz)/2+(bx-ax)/l*o,open=plan.inside(x,z);if(open>.4)continue;const m=box(scene,x,.35,z,2.4,.9,l,0xc3d2e6);m.rotation.y=Math.atan2(bx-ax,bz-az)}
 }
 if(!skogen)for(let i=0;i<limit.length;i++){
  const [ax,az]=limit[i],[bx,bz]=limit[(i+1)%limit.length],l=Math.hypot(bx-ax,bz-az),m=box(scene,(ax+bx)/2,.35,(az+bz)/2,2.6,.9,l,0xc3d2e6);m.rotation.y=Math.atan2(bx-ax,bz-az)
 }
 const crown=new T.ConeGeometry(1,1,5),spruce=std(0x2c4034,.9,0)
 trees.forEach(([x,z,a,kind,solid],i)=>{if(kind===2||kind===4||i%(solid?2:9))return;const high=kind===3,m=mesh(scene,crown,spruce,x,a*(high?.78:.55),z);m.scale.set(a*(high?.15:.2),a*(high?.42:.95),a*(high?.15:.2))})
}
