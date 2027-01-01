import {cityGross,hours,pharmacy,sportia,recycling,postbox} from './retail.js'
import {sibylla,meal,trolleySign,pennants,freight} from './delivery.js'
import {masters,trend,travshop,dealer} from './neighbours.js'
import {preem,bear,prices,priceSignYaw} from './fuelstation.js'
import {folkrace,skogen} from './bana.js'
import {flag} from './arena.js'
import {barriers,coats,stops} from './forestplan.js'
import {trailShelter,trailMap,bendMarkers} from './surroundings.js'
import {trials,poles as courses} from './trials.js'
import {halls,masts,streetLamps,shelters,flagpoles,trucks,planters,hedges,heaps,station,limit,lines,bales,timber,tower,rocks,fences,walls,jetty,goat,angler} from './site.js'

// Plain scenery for devices without WebGL 2. The processor draws every
// triangle there, so each thing is only a few boxes in the right place.
export function reserveScenery({scene,group,mesh,box,cyl,label,canvas,std,flat,T,artwork,trees,plan}){
 const {PI}=Math,snow=0xe7f0ff,steel=std(0x858993,.4,.4),dark=0x232a33,white=flat(0xfff3cf)
 // The software rasterizer skips triangles that cross the near plane.
 // Split wide signs so the visible end survives a close pass along the wall.
 const board=(g,x,y,z,w,h,tex)=>mesh(g,new T.PlaneGeometry(w,h,Math.ceil(w/4)),new T.MeshBasicMaterial({map:tex}),x,y,z)
 // One bitmap per motif. The processor can reuse it on every trailer,
 // shelter or window without allocating another copy for each face.
 const artworkMaps=new Map()
 function mark(group,x,y,z,w,h,draw,ry=0){
  if(!artworkMaps.has(draw)){
   // The broad plank doors do not contain lettering. Reserve those
   // texels for the finer evergreen needles and bark along the road.
   const width=w>6?768:skogen&&w>3?240:w<1.6?192:384,height=Math.round(width*h/w)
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
 if(folkrace){
  for(const [x,a,b] of barriers)for(let i=a;i<b;i+=4)box(scene,x,.39,i+2,.34,.78,Math.min(4,b-i),i%8<4?0xbd3219:0xe4e1ce)
  for(const s of [-1,1]){
   box(scene,-90+9*s,2.7,56,.24,5.4,.28,0x809099)
   mark(scene,-90,5,56+s*.2,18.4,1.22,flag,s>0?0:Math.PI)
  }
  for(let i=0;i<6;i++)box(scene,-77+i,.275+i*.215,57,1,.55+i*.43,22,i%3?0xbd3219:0xe4e1ce)
  for(const z of [46.2,51.6,57,62.4,67.8])box(scene,-71.55,2.6,z,.16,5.2,.16,0x809099)
  box(scene,-74.4,5.15,57,7,.2,22.6,0xbd3219)
  for(const z of [22,34,46,58,70]){
   box(scene,-124,3,z,6.4,.4,6.4,0xf2eee6)
   for(const x of [-127,-121])for(const s of [-3,3])box(scene,x,1.5,z+s,.12,3,.12,0x707070)
  }
 }
 if(skogen)hamlets();else{
 // ── Depot ──
 const wallMap=artwork('mantorp'),orange=artwork('foyer')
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
 // The same locations and information board as the detailed forest.
 // Only the shelter, eaves and supports need depth. Bake the joinery into
 // reusable pictures so a row of lit windows costs two triangles per window.
 function hamlets(){
  const colour={falu:0x7c1f1a,vit:0xdedcd0,gul:0xc99a3e},pine=0x24493a
  function litWindow(c,w,h){
   c.fillStyle='#f8edd3';c.fillRect(0,0,w,h)
   c.fillStyle='#472f27';c.fillRect(.06*w,.06*h,.88*w,.88*h)
   for(let i=0;i<2;i++)for(let j=0;j<3;j++){
    c.fillStyle=j===2?'#e89b48':'#ffda8f'
    c.fillRect((.1+.43*i)*w,(.1+.28*j)*h,.37*w,.24*h)
   }
  }
  function barnDoor(c,w,h){
   c.fillStyle='#521b15';c.fillRect(0,0,w,h)
   c.fillStyle='#932e21'
   for(let i=0;i<16;i++)c.fillRect(i*w/16,0,w*.052,h)
   c.strokeStyle='#eee1ce';c.lineWidth=w*.038
   for(const a of [.02,.98]){
    c.beginPath();c.moveTo(.5*w,.98*h);c.lineTo(a*w,.98*h);c.lineTo(a*w,.02*h)
    c.lineTo(.5*w,.02*h);c.lineTo(.5*w,.98*h);c.lineTo(a*w,.02*h);c.stroke()
   }
  }
  function shutter(c,w,h){
   c.fillStyle='#e7e4cf';c.fillRect(0,0,w,h)
   c.fillStyle='#324248';c.fillRect(.04*w,0,w*.92,h)
   c.fillStyle='#506969'
   for(let i=0;i<14;i++)c.fillRect(.04*w,i*h/14,w*.92,h*.061)
   c.fillStyle='#ffcc70'
   for(const x of [.13,.55])c.fillRect(x*w,.26*h,.32*w,.08*h)
   for(const x of [0,.94])for(let i=0;i<7;i++){
    c.fillStyle=i%2?'#151d24':'#ffbf25';c.fillRect(x*w,h*(.65+i*.05),.06*w,.052*h)
   }
  }
  // An open, pitched roof. The walls reach the ridge on both ends.
  const roof=new T.BufferGeometry(),ends=new T.BufferGeometry()
  const ridge=[-1,0,-1,1,0,-1,-1,1,0,1,1,0,-1,0,1,1,0,1]
  roof.setAttribute('position',new T.Float32BufferAttribute(ridge,3));roof.setIndex([0,2,1,2,3,1,2,4,3,4,5,3]);roof.computeVertexNormals()
  ends.setAttribute('position',roof.attributes.position);ends.setIndex([0,4,2,1,3,5]);ends.computeVertexNormals()
  for(const [name,[x,z,w,d,h]] of Object.entries(halls)){
   const g=group(scene,x,0,z),paint=colour[coats[name]]??0xe2dfd4
   box(g,0,h/2,0,w*2,h,d*2,paint)
   if(name==='tower'){
    const top=mesh(g,new T.ConeGeometry(4.4,8,4),dark,0,h+4,0);top.rotation.y=PI/4
    for(const a of [0,PI/2,PI,-PI/2]){
     const side=group(g);side.rotation.y=a
     for(const u of [-.7,.7])box(side,u,9.6,d,.93,2.4,.09,dark)
    }
    continue
   }
   const barn=/^(hay|barn|mill)$/.test(name),church=name==='church',rise=church?4.8:barn?3.3:2.1
   mesh(g,ends,paint,0,h,0).scale.set(w,rise,d)
   mesh(g,roof,snow,0,h-.3,0).scale.set(w+.36,rise+.3,d*(1+.3/rise))
   for(const side of [-1,1]){
    const face=group(g,0,0,side*(d+.035));if(side<0)face.rotation.y=PI
    if(barn)mark(face,0,1.8,0,3.58,3.54,barnDoor)
    else for(const q of [-1,1])mark(face,q*w*.65,h*.5,0,1.18,church?3.3:1.26,litWindow)
    if(name==='school'&&side<0)label(face,0,2.74,.01,3.6,.46,'ULRIKA SKOLA','#fff5dc','#183b52')
    if(name==='mill'&&side<0){
     const bay=group(g,-w,0,0);bay.rotation.y=-PI/2
     mark(bay,0,2.02,.08,4.87,4.04,shutter)
     box(bay,0,4.25,.42,5.56,.21,.94,snow)
     label(bay,0,5.14,.28,6.38,.92,'INGVASTEBO SÅG','#ffedc5','#17433d')
    }else if(!barn)mark(g,side*(w+.035),h*.5,0,1.18,1.26,litWindow,side*PI/2)
   }
  }
  const [x,y,z,angle]=trailShelter,g=group(scene,x,y,z);g.rotation.y=angle
  box(g,0,.105,0,2.52,.69,1.24,0xaab4c2)
  box(g,-.25,.04,.77,1.42,.45,.32,0xc0c7ce)
  box(g,-.25,.27,.77,1.4,.045,.32,snow)
  box(g,0,1.45,-.57,2.56,2.05,.11,colour.falu)
  for(const s of [-1,1]){
   box(g,s*1.22,1.02,-.18,.1,1.23,.86,colour.falu)
   box(g,s*1.22,1.45,.47,.14,2.06,.14,snow)
   box(g,s*.84,.65,-.16,.11,.44,.43,0x916742)
  }
  box(g,0,.9,-.16,2.25,.08,.54,0xbf8951)
  box(g,0,2.48,0,3.04,.16,1.8,pine).rotation.x=-.12
  box(g,0,2.64,0,3.06,.18,1.82,snow).rotation.x=-.12
  box(g,0,2.37,.48,2.62,.35,.15,pine)
  label(g,0,2.37,.56,2.38,.29,'TROLLSKOGEN','#fff4d8','#204637')
  box(g,0,1.65,-.44,1.81,1.03,.095,0x8e633e)
  mark(g,0,1.65,-.385,1.72,.94,trailMap)

  // The software rasterizer draws both sides of a card. From behind,
  // the same pair of chevrons naturally points back round the bend.
  function chevrons(c,w,h){
   c.fillStyle='#134c92';c.fillRect(0,0,w,h)
   c.lineWidth=.165*w;c.strokeStyle='#ffcd25'
   for(const x of [.13,.55]){
    c.beginPath();c.moveTo(x*w,.14*h);c.lineTo((x+.27)*w,.5*h);c.lineTo(x*w,.86*h);c.stroke()
   }
  }
  function grass(c,w,h){
   for(let i=0;i<24;i++){
    const u=w*(.12+i*.032),v=h*(.12+.55*Math.sin(i*3.86)**2),lean=w*.085*Math.cos(i)
    c.strokeStyle=i%3?'#a78a59':'#c3a778';c.lineWidth=.011*w
    c.beginPath();c.moveTo(u,h);c.lineTo(u+lean,v);c.stroke()
    c.strokeStyle='#dcc69b';c.lineWidth=.021*w;c.beginPath();c.moveTo(u+lean,v);c.lineTo(u+lean*1.12,v-.12*h);c.stroke()
   }
  }
  for(const [a,b,yaw,turn] of bendMarkers(plan)){
   const post=group(scene,a,0,b);post.rotation.y=yaw
   box(post,0,.61,0,.07,1.22,.07,steel)
   mark(post,0,1.53,0,.94,.7,chevrons,turn<0?PI:0)
   mark(post,0,.3,0,1.04,.6,grass,.13)
  }
  const way=lines[0].line
  for(let i=1;i<way.length;i+=13){
   const [a,b]=way[i-1],[u,v,w]=way[i],o=(w/2+1.4)/Math.hypot(u-a,v-b)*(i%2?1:-1)
   const x=u+(v-b)*o,z=v-(u-a)*o
   if(plan.paved(x,z)>1)mark(scene,x,.31,z,1.26,.62,grass,Math.atan2(a-u,b-v))
  }
  for(const [x,z,u,v,w] of stops){const g=group(scene,x-u,0,z-v);g.rotation.y=Math.atan2(u,v);box(g,0,1,0,w,.3,.06,0xc32a20)}
 }
 // ── Car park ──
 for(const [x,z] of masts)if(x>-4000){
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
 const {ice,stone,banks}=bankShapes(T),drift=std(0xcfdcec,.9,0),granite=std(0x747c86,.92,0)
 for(const [x,z,a,b,c] of heaps){const m=mesh(scene,ice,drift,x,0,z);m.scale.set(a,c,b)}
 // ── Along the edges: whatever a car can run into ──
 for(const [x,z,layer] of bales)box(scene,x,.58+1.12*layer,z,1.24,1.16,1.24,0xdfe7e6)
 for(const [x,z,l,a] of timber){const g=group(scene,x,0,z);g.rotation.y=a;box(g,0,1,0,l-1.2,2,3.8,0x9a744c);box(g,0,2.1,0,l-2.4,.24,3.9,snow)}
 for(const [x,z,r] of rocks){const m=mesh(scene,stone,granite,x,0,z);m.scale.set(r*.95,r*.85,r*.9);m.rotation.y=x*3.17}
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
 if(skogen)ploughedEdges({scene,mesh,canvas,T,plan})
 if(!skogen)for(let i=0;i<limit.length;i++){
  const [ax,az]=limit[i],[bx,bz]=limit[(i+1)%limit.length],l=Math.hypot(bx-ax,bz-az),m=mesh(scene,banks[i%3],drift,(ax+bx)/2,0,(az+bz)/2);m.scale.set(1.38,.84,l*.55);m.rotation.y=Math.atan2(bx-ax,bz-az)
 }
 reserveTrees({trees,T,mesh,scene,canvas},false)
}

// A continuous windrow follows each verge. Neighbours now share their
// entire cross section, including the worn toe and the leeward slope.
// Bake the light and grit into one narrow picture shared by both sides.
function ploughedEdges({scene,mesh,canvas,T,plan}){
 const {sin,cos,hypot,min,max,abs}=Math
 const material=new T.MeshBasicMaterial({map:canvas(288,80,(c,w,h)=>{
  const ramp=c.createLinearGradient(0,0,0,h)
  for(const [t,col] of [[0,'#8599b0'],[.12,'#bacad8'],[.29,'#e1eaf2'],[.38,'#d7e3ed'],[.55,'#95abc4'],[.67,'#8198b2'],[.83,'#a6b0bd'],[.94,'#73849a'],[1,'#93a5b9']])ramp.addColorStop(t,col)
  c.fillStyle=ramp;c.fillRect(0,0,w,h)
  let seed=3411
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  // Old cuts show through below the fresh powder. Short dragged lines
  // and loose chunks catch a bright upper edge above a blue shadow.
  for(let i=0;i<148;i++){
   const x=w*rand(),y=h*(.38+.53*rand()),l=7+rand()*62
   c.strokeStyle=i%2?'#f5fbff30':'#34465b26';c.lineWidth=.5+rand()
   c.beginPath();c.moveTo(x,y);c.lineTo(x+l*.37,y-1.6*rand());c.lineTo(x+l,y+3*rand()-1);c.stroke()
  }
  for(let i=0;i<1280;i++){
   const x=w*rand(),y=h*rand(),r=.4+rand()**3*3
   c.fillStyle=y>h*.79?'#4c443c65':'#5168824c';c.fillRect(x,y,r*1.6,r)
   c.fillStyle='#f6fdff60';c.fillRect(x,y-r*.6,r*1.2,r*.66)
  }
 })})
 for(const {line,verge,kind} of lines)if(kind!=='trail')for(const s of [-1,1]){
  const sections=[]
  let points=[],uv=[],faces=[]
  function flush(){
   if(!faces.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(faces);g.computeVertexNormals();mesh(scene,g,material)
   points=[];uv=[];faces=[]
  }
  function add(row){
   for(const [d,h,t] of row.profile){
    points.push(row.x+d*row.u,h*row.h,row.z+d*row.v);uv.push(row.ink,t)
   }
  }
  function section(i,t){
   const a=line[i],b=line[min(i+1,line.length-1)]
   const [x,z,r]=a.map((q,j)=>q+t*(b[j]-q))
   const [ax,az]=line[max(0,i-1)],dx=b[0]-ax,dz=b[1]-az,len=hypot(dx,dz)
   if(!len)return
   const u=-s*dz/len,v=s*dx/len,edge=r*.5+verge
   const open=plan.inside(x+u*(edge+.68),z+v*(edge+.68))
   const exposed=min(1,max(0,-open/.65))
   const lump=sin(.96*x+1.35*z+s*4),cut=cos(x*2.39-z*1.9+s*2)
   const h=exposed*(.64+.16*sin(.26*x-.20*z+s)+.12*lump+.075*cut)
   const profile=[
    [edge-.67+cut*.13,0,.01],[edge-.17+lump*.1,.18+.08*cut,.17],
    [edge+.25+cut*.10,.74+.08*lump,.49],[edge+.68+lump*.22,1,.7],
    [edge+1.38+cut*.19,.73-.11*lump,.86],[edge+2.42+lump*.31,0,1]
   ]
   // The outer flank can reach a joining road even when the crown
   // is well clear. Run down to zero one section before that crossing.
   const clear=profile.every(([d])=>plan.paved(x+d*u,z+d*v)>.32)
   sections.push({x,z,u,v,h,clear,ink:abs((i+t)/3%2-1),profile})
  }
  for(let i=0;i<line.length;i++){
   section(i,0)
   if(i%5===1&&i+1<line.length)section(i,.44)
  }
  let last=null
  for(const [i,row] of sections.entries()){
   if(!row.clear||!last?.clear||!sections[i+1]?.clear)row.h=0
   if(last&&(row.h||last.h)){
    if(!points.length)add(last)
    const n=points.length/3
    add(row)
    for(let k=n;k<n+5;k++)faces.push(k-6,k,k-5,k-5,k,k+1)
    // Break the strip into cullable lengths of roughly 20 metres.
    if(faces.length>=210)flush()
   }else flush()
   last=row
  }
  flush()
 }
}

// CPU scenery sits on a plane without a depth texture. Use only the half
// of the object above that plane. Otherwise the buried side of a boulder
// shows through a bend in the road when viewed from the next hill.
export function bankShapes(T){
 function surface(points){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.computeVertexNormals()
  return g
 }
 function mound(n,phase){
  const p=[]
  const rim=(i,upper)=>{
   const a=(i%n)*2*Math.PI/n,t=.5+.5*Math.sin(3*a+phase)
   const r=upper?.49+t*.24:1
   return [Math.sin(a)*r,upper?.46+.31*t:0,Math.cos(a)*r]
  }
  for(let i=0;i<n;i++){
   const a=rim(i,false),b=rim(i+1,false),c=rim(i,true),d=rim(i+1,true)
   p.push(...a,...b,...c,...b,...d,...c,...c,...d,.07,1,-.14)
  }
  return surface(p)
 }
 // Chamfer the plough face, taper both ends, vary the crest and overlap
 // neighbours. Keep the same triangle budget as the old line of boxes.
 function ridge(seed){
  const points=[],side=s=>[[-1,0,s],[-.38,.8+.15*s*seed,.9*s],[.09,1,.91*s],[1,0,s]]
  const a=side(-1),b=side(1)
  for(let i=0;i<3;i++)points.push(...a[i],...b[i],...a[i+1],...b[i],...b[i+1],...a[i+1])
  for(const [s,k] of [[a,1],[b,-1]]){
   const f=[0,0,-1.18*k]
   for(let j=0;j<3;j++){const i=k===1?j:3-j;points.push(...s[i],...s[i+k],...f)}
  }
  return surface(points)
 }
 return {ice:mound(12,1),stone:mound(6,3),banks:[ridge(-1),ridge(.5),ridge(.9)]}
}

// Small canvases are drawn once, then reused by every tree of the same
// kind. A spruce has hanging sprays, a pine has a bare lower trunk, and
// the leafless birches along the shore let the sky through their crowns.
function winterTree(c,k){
 let seed=127+k*431
 const {sin,cos,max,min,sqrt}=Math,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const pine=k===2,birch=k===3,dead=k===4
 const line=(x,y,u,v,r,ink)=>{
  c.strokeStyle=ink;c.lineWidth=r;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
 }
 // One uneven clump of needles, snow, or beard lichen.
 const clump=(x,y,w,h,ink)=>{
  c.fillStyle=ink;c.beginPath();c.moveTo(x-w,y)
  c.lineTo(x-w*.55,y-h*.81);c.lineTo(x+w*.16,y-h);c.lineTo(x+w*.79,y-h*.61)
  c.lineTo(x+w,y+h*.32);c.lineTo(x+w*.33,y+h*.67);c.lineTo(x-w*.63,y+h*.51);c.fill()
 }
 c.lineCap='round'
 const trunk=y=>60+(1-y/256)*(dead?9*sin(y*.048):birch?5*sin(y*.038):2*sin(y*.04+k))
 const root=birch?'#464d52':'#312c29'
 const crown=dead?22:5
 for(let i=0;i<16;i++){
  const y=256-i*16,b=max(crown,y-16),x=trunk(y),u=trunk(b),w=(16-i)*.54+.7
  if(y<=b)break
  line(x,y,u,b,w,root)
  line(x-w*.15,y,u-w*.15,b,w*.55,birch?'#d4d7d2':pine&&i>5?'#97573d':'#776051')
  line(x-w*.4,y,u-w*.4,b,max(.8,w*.17),birch?'#eceeed':'#a39787')
  for(let n=0;n<4;n++){
   const j=y-(y-b)*rand(),q=trunk(j)
   line(q-w*.3,j,q+w*(rand()-.1),j+(birch?1:4*rand()),.8+rand(),'#36373a')
  }
 }
 // A flared base, half buried by grey wind-packed snow.
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const x=60+s*(2+3*i)
   line(60+s*2,237+rand()*12,x,256,4,root)
   line(60+s,246+rand()*6,x-1,255,1.8,'#746658')
   clump(x,255+rand()*2,3,2+rand()*3,i%2?'#8597ab':'#b0c1d0')
  }
 }
 if(birch||dead){
  // Forked limbs carry hoar frost on the tops, dark catkins or strands
  // of lichen below. Do not use the silhouette of a leafy summer birch.
  for(let i=0;i<(dead?14:28);i++){
   const t=i/(dead?14:28),y=194-t*156+8*rand(),x=trunk(y),s=i%2?1:-1
   const l=(11+37*sin(t*3.1))*(.57+.43*rand()),u=x+s*l*.54,v=y-(dead?12:32)*rand()
   const b=min(113,max(7,x+s*l)),end=max(8+rand()*14,v-(dead?32*(rand()-.4):10+rand()*34)),w=(dead?4:2.1)*(1-.59*t)
   line(x,y,u,v,w,root);line(u,v,b,end,w*.65,root);line(x,y-1,u,v-1,1,'#c7ced1')
   for(let j=0;j<(dead?4:9);j++){
    const a=rand(),r=u+(b-u)*a,h=v+(end-v)*a,o=r+s*14*(rand()-.39),q=dead?h+7+15*rand():max(4,h-4-16*rand())
    line(r,h,o,q,dead?1.6:.85,dead?'#686f5d':'#616770')
    if(dead){clump(o,q-6,1.3,5,'#868c7b');clump(r,h-1,2.4,1.1,'#b0c1c9')}
    else line(o,q,o-7*s*rand(),max(1,q-7*rand()),.8,'#b1bec8')
   }
  }
  return
 }
 const dark=['#16292e','#1a2c31','#1c3238'][k],green=['#36534e','#304c48','#3b5555'][k]
 if(pine)for(let i=0;i<10;i++){
  const y=134+rand()*63
  line(trunk(y),y,trunk(y)+(i%2?-1:1)*(3+rand()*8),y+17*(rand()-.5),1.7,'#60483e')
 }
 // Layer separate tiered boughs from the back forward. Snow falls in
 // broken pillows, leaving the drooping underside and the tips exposed.
 const levels=pine?16:26
 for(let i=levels;i>=0;i--)for(const s of [-1,1]){
  const t=i/levels,y=7+t*(pine?119:k?182:203)+rand()*7,x=trunk(y)
  const reach=(pine?8+44*sin(t*2.66):4+49*sqrt(t))*(.57+.43*rand())
  const fall=pine?-min((y-9)*.58,rand()*33):.31*reach+rand()*12
  const load=(k===1?.36:.65)+rand()*.32
  line(x,y,x+s*reach,y+fall,2,dark)
  for(let j=0;j<reach;j+=2.4){
   const f=j/reach,u=x+s*j,v=y+fall*f+sin(f*3)*(pine?2:-2)
   const size=(pine?10:4+10*t)*(.68+.6*rand())*(1-.38*f)
   clump(u,v+size*.22,4,size*.61,dark)
   for(let n=0;n<4;n++){
    const q=s*(rand()-.23),h=size*(.35+.85*rand())
    line(u,v,u+q*h*.55,v+h,1.5+rand(),n%2?green:dark)
   }
   if(rand()<load){
    const r=2+size*.3
    clump(u,v-1,r,r*.75,'#6c8291')
    clump(u,v-2,r*.92,r*.62,rand()<.6?'#afc2d0':'#96adbe')
    line(u-r*.5,v-r*.84,u+r*.31,v-r*.9,1.1,'#d8e2eb')
   }
  }
  // Boughs that come forward break up the centre seam.
  const u=x+s*(rand()-.34)*reach*.52,v=y+fall*.48
  for(let j=0;j<7;j++){
   const r=u+(rand()-.5)*(pine?18:reach*.42),h=v+rand()*7
   line(r,h,r+rand()*4-2,h+4+rand()*9,2.4,j%2?dark:green)
   if(rand()<load)clump(r,h,2+rand()*3,1+rand()*2,'#91a7b5')
  }
 }
}

// The low triangles have their own, narrow footprint. A broad panel
// grazing the camera's near plane must not take the trunk away with it.
export function reserveTrees({trees,T,mesh,scene,canvas},lake){
 if(!trees.length)return
 const shape=new T.BufferGeometry(),pts=[],uv=[],index=[]
 for(let i=0;i<2;i++){
  const w=i?.216:0,d=i?0:.216,k=i*7
  pts.push(-w,.13,-d,w,.13,d,w,1,d,-w,1,-d,-w*.28,0,-d*.28,w*.28,0,d*.28,0,.4,0)
  uv.push(0,.13,1,.13,1,1,0,1,.36,0,.64,0,.5,.4);index.push(k,k+1,k+2,k,k+2,k+3,k+4,k+5,k+6)
 }
 shape.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 shape.setIndex(index);shape.computeVertexNormals()
 const clothes=new Map()
 trees.forEach(([x,z,a,kind,solid],i)=>{
  if(!solid&&(kind===2||kind===4||i%(lake?16:14)))return
  const k=kind===1?3:kind===3?2:kind===5?4:i%2
  if(!clothes.has(k))clothes.set(k,new T.MeshBasicMaterial({map:canvas(120,256,c=>winterTree(c,k))}))
  const m=mesh(scene,shape,clothes.get(k),x,0,z)
  const w=a*(.98+.15*Math.sin(x*5.7+z*2.1))
  m.scale.set(w,a,w);m.rotation.y=i*2.4
 })
 if(lake){
  // The actual reed patches are part of the track plan. Share a single
  // image and thin out the stand, keeping the open ice entirely clear.
  const reed=new T.PlaneGeometry(1.7,1).translate(0,.5,0)
  const straw=new T.MeshBasicMaterial({map:canvas(96,64,c=>{
   for(let i=0;i<47;i++){
    const u=9+(i*29%78),v=6+29*Math.sin(i*3.34)**2,lean=(u-48)*.14+4*Math.sin(i)
    c.lineWidth=1.3;c.strokeStyle=i%3?'#92816a':'#baa481'
    c.beginPath();c.moveTo(u,64);c.lineTo(u+lean,v);c.stroke()
    c.lineWidth=2.2;c.strokeStyle='#cbb99d';c.beginPath();c.moveTo(u+lean,v);c.lineTo(u+lean*1.1,v-5);c.stroke()
   }
  })})
  const rushes=trees.filter(t=>t[3]===4)
  for(let i=0;i<rushes.length;i+=Math.ceil(rushes.length/98)){
   const [x,z,h]=rushes[i],m=mesh(scene,reed,straw,x,0,z)
   m.scale.setScalar(h);m.rotation.y=i*2.4
  }
 }
}
