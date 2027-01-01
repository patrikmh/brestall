import * as T from './three.module.js'
import {kinds} from './yardkit.js'
import {overlap} from './collide.js'
import {createBodies,shape,turnOf} from './bodies.js'

// What the car can knock loose: signs, trolleys, benches and whole shelters.
// They stand in the big meshes of the kit until somebody drives into them. Then
// each one becomes a body of its own, and its corners follow along.
const {abs,cos,hypot,max,min,PI,sin}=Math
const cell=8,key=(i,j)=>i*4096+j
// What they are made of decides how they sound and what flies off them.
export const madeOf={stick:'plast',sign:'sign',barrier:'sign',bin:'metal',cage:'vagn',pillar:'pole',roof:'shed',gable:'shed',rack:'metal',cart:'vagn',bumper:'metal',bonnet:'metal',trim:'plast',mirror:'plast',lamp:'plast',table:'wood',bench:'wood',pallet:'wood',sandbox:'plast',bottle:'plast',sack:'soft',glass:'glass',bale:'soft',boat:'wood',tent:'soft',slab:'glass',tyre:'soft',drum:'metal',crate:'wood',block:'soft',board:'wood',log:'wood',round:'soft',twig:'wood',panel:'wood',lid:'shed',troll:'wood',canopy:'metal',yacht:'wood',trailer:'metal'}
// What breaks off them, how much of it, and how large a part flies up.
const debris={slab:['ice',14],crate:['wood',9],pallet:['wood',6],panel:['wood',10],lid:['wood',8],log:['wood',5],board:['wood',5],troll:['wood',12],twig:['straw',5],block:['lump',5],round:['straw',9],yacht:['wood',7]}
// How much of the speed of the car it takes to pull something out of the snow,
// as the push in newton seconds.
const roots={sign:620,barrier:90,bin:120,bench:260,table:240,pillar:1500,sandbox:140,shelter:4300,stick:12,bale:700,boat:260,slab:240,tyre:26,drum:70,crate:70,block:90,board:40,log:180,round:520,twig:8,troll:150,hut:900,canopy:60,yacht:210,trailer:900}

// Where a thing has its middle and what the car can reach of it.
export function footing(t){
 const c=cos(t.yaw),s=sin(t.yaw),[mx,my,mz]=t.form.middle
 let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9
 for(const [x,y,z,w,h,l] of t.boxes)if(y-h<1.25){u0=min(u0,x-w);u1=max(u1,x+w);v0=min(v0,z-l);v1=max(v1,z+l)}
 const u=(u0+u1)/2,v=(v0+v1)/2
 t.cx=t.x+mx*c+mz*s;t.cy=t.y+my;t.cz=t.z-mx*s+mz*c
 t.foot=u1<u0?null:{x:t.x+u*c+v*s,z:t.z-u*s+v*c,w:max(.03,(u1-u0)/2),l:max(.03,(v1-v0)/2),yaw:t.yaw}
 return t
}

// kit: the one that built them, with what can come loose in things. at: the
// height of the snow. walls: what stands still near a place, for things that
// fly into it. burst: throws snow about. chips: throws splinters about.
export function createBreakables({kit,at,walls=()=>[],burst=()=>{},chips=()=>{},cart=null,far=null,scene=null,blots=null,shelters=[],coarse=false}){
 const things=kit?.things??[],forms=new Map,squares=new Map,none=[],groups=new Map
 const world=createBodies({ground:at,walls}),moved=new Set
 let heard=[],changed=false,still=0
 // How much has been knocked down since everything was put back.
 const tally={carts:0,shelters:0}
 const formOf=t=>{const k=JSON.stringify([t.mass,t.boxes,t.middle,t.grip,t.slick,t.bounce,t.drag,t.round]);if(!forms.has(k))forms.set(k,shape(t));return forms.get(k)}
 for(const t of things){
  t.form=formOf(t);footing(t)
  if(t.group){if(!groups.has(t.group))groups.set(t.group,{id:t.group,parts:[],carts:[],down:false,box:null,lights:[]});groups.get(t.group).parts.push(t)}
  else{
   if(t.stand)groups.get(t.stand)?.carts.push(t)
   const {x,z}=t.foot,r=hypot(t.foot.w,t.foot.l)+2.9
   for(let i=Math.floor((x-r)/cell);i<=(x+r)/cell;i++)for(let j=Math.floor((z-r)/cell);j<=(z+r)/cell;j++){const k=key(i,j);squares.has(k)?squares.get(k).push(t):squares.set(k,[t])}
  }
 }
 // A shelter is one thing until it falls. Its lamps go with it.
 shelters.forEach((o,n)=>{const g=groups.get('shelter'+n);if(!g)return;o.loose=true;g.box={x:o[0],z:o[1],w:o[2],l:o[3],yaw:0};g.obstacle=o;g.lights=kit.lights.filter(([x,y,z])=>abs(x-o[0])<2&&abs(z-o[1])<2&&y<3).map(l=>({l,power:l[3]}))})
 // Anything else that is a group stands until its box is hit.
 for(const g of groups.values())if(!g.box){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const {foot:f} of g.parts)if(f&&f.w){x0=min(x0,f.x);x1=max(x1,f.x);z0=min(z0,f.z);z1=max(z1,f.z)}if(x1>x0){const p=g.parts.find(q=>q.foot);g.box={x:(x0+x1)/2,z:(z0+z1)/2,w:hypot(p.foot.x-(x0+x1)/2,p.foot.z-(z0+z1)/2)+.03,yaw:p.yaw};g.box.l=g.box.w}}
 const near=(x,z)=>squares.get(key(Math.floor(x/cell),Math.floor(z/cell)))??none

 // ---- How they are drawn.
 const M=new T.Matrix4,A=new T.Matrix4,q=new T.Quaternion,v=new T.Vector3,one=new T.Vector3(1,1,1),gone=new T.Matrix4().makeScale(0,0,0)
 const spare=coarse?26:40,pool=cart?[kit.repeat(cart,Array.from({length:spare},()=>[0,-50,0]),{cast:true}),kit.repeat(far,Array.from({length:spare},()=>[0,-50,0]),{cast:false})]:[],slots=new Array(spare).fill(null)
 for(const m of pool){m.frustumCulled=false;m.visible=false;for(let i=0;i<spare;i++)m.setMatrixAt(i,gone)}
 pool[0]?.layers.set(1);pool[0]?.layers.enable(3);pool[1]?.layers.set(0)
 const touch=(mesh,i)=>{const a=mesh.instanceMatrix;a.addUpdateRange(i*16,16);a.needsUpdate=true}
 function copyOf(t){t.held=t.copies.map(({mesh,i})=>{const m=new T.Matrix4;mesh.getMatrixAt(i,m);return m})}
 // Take a copy of how it stood, and shake the snow off.
 function lift(t){
  t.rest=[];const snow=[]
  for(const {b,from,to} of t.spans??[]){
   const g=b.mesh.geometry.attributes,pos=g.position.array.slice(from*3,to*3),nor=g.normal.array.slice(from*4,to*4),lamp=g.lamp.array.slice(from*4,to*4),trait=g.trait.array.slice(from*4,to*4),own=pos.slice()
   b.mesh.frustumCulled=false
   for(let i=0;i<to-from;i++){
    const k=trait[i*4+1];if(k!==kinds.snow&&k!==kinds.ice)continue
    if(k===kinds.snow)snow.push(own[i*3],own[i*3+1],own[i*3+2])
    own[i*3]=t.cx;own[i*3+1]=t.cy;own[i*3+2]=t.cz
   }
   t.rest.push({b,from,n:to-from,pos,nor,lamp,trait,own})
  }
  if(t.copies)copyOf(t)
  return snow
 }
 function shake(t,snow,car){
  if(!snow.length)return
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y=0;const n=snow.length/3
  for(let i=0;i<n;i++){x0=min(x0,snow[i*3]);x1=max(x1,snow[i*3]);z0=min(z0,snow[i*3+2]);z1=max(z1,snow[i*3+2]);y+=snow[i*3+1]/n}
  const wide=max(x1-x0,z1-z0),count=min(coarse?4:7,1+Math.round(wide*1.2)),own={...car,vx:car.vx*.35,vz:car.vz*.35,speed:car.speed*.35}
  for(let i=0;i<count;i++){const j=Math.floor((i+.5)/count*n);burst(snow[j*3],snow[j*3+1],snow[j*3+2],min(.42,.1+wide*.09),own)}
 }
 // The box that hides details at a distance has to grow with what moves.
 const reach=(m,x,z)=>{const d=m.userData.detail;if(d){d.x0=min(d.x0,x);d.x1=max(d.x1,x);d.z0=min(d.z0,z);d.z1=max(d.z1,z)}}
 function pose(t){
  if(t.draw)return t.draw(t.body)
  const b=t.body,r=b.r,c=cos(t.yaw),s=sin(t.yaw)
  if(t.kind==='cart'&&pool.length){
   if(t.slot==null)return
   q.set(...b.q);A.compose(v.set(b.x,b.y,b.z),q,one);M.makeTranslation(-t.form.middle[0],-t.form.middle[1],-t.form.middle[2]);A.multiply(M)
   for(const m of pool)m.setMatrixAt(t.slot,A);t.seen=null;return
  }
  const m0=r[0]*c+r[2]*s,m1=r[1],m2=r[2]*c-r[0]*s,m3=r[3]*c+r[5]*s,m4=r[4],m5=r[5]*c-r[3]*s,m6=r[6]*c+r[8]*s,m7=r[7],m8=r[8]*c-r[6]*s
  for(const {b:tile,from,n,own,nor,trait} of t.rest){
   const g=tile.mesh.geometry.attributes,P=g.position.array,N=g.normal.array
   for(let i=0;i<n;i++){
    const x=own[i*3]-t.cx,y=own[i*3+1]-t.cy,z=own[i*3+2]-t.cz,o=(from+i)*3,k=(from+i)*4,a=nor[i*4],d=nor[i*4+1],e=nor[i*4+2]
    P[o]=m0*x+m1*y+m2*z+b.x;P[o+1]=m3*x+m4*y+m5*z+b.y;P[o+2]=m6*x+m7*y+m8*z+b.z
    N[k]=m0*a+m1*d+m2*e;N[k+1]=m3*a+m4*d+m5*e;N[k+2]=m6*a+m7*d+m8*e
   }
   for(const [a,w] of [[g.position,3],[g.normal,4]]){a.addUpdateRange(from*w,n*w);a.needsUpdate=true}
   reach(tile.mesh,b.x,b.z)
   // The tubes under a roof flicker and die.
   if(t.lamps&&b.age<1.4){
    const on=b.age<1.1&&sin(b.age*43)+sin(b.age*71+1)>.35;for(let i=0;i<n;i++)g.trait.array[(from+i)*4+2]=on?trait[i*4+2]:0
    g.trait.addUpdateRange(from*4,n*4);g.trait.needsUpdate=true
   }
  }
  if(t.copies){
   A.set(m0,m1,m2,b.x,m3,m4,m5,b.y,m6,m7,m8,b.z,0,0,0,1).multiply(M.makeTranslation(-t.cx,-t.cy,-t.cz))
   t.copies.forEach(({mesh,i},k)=>{mesh.setMatrixAt(i,M.multiplyMatrices(A,t.held[k]));touch(mesh,i)})
  }
 }
 // Its shadow while it moves is that of a few balls along its largest part.
 // When the shadows of the yard are drawn anew it only stays dark right below.
 function round(form){
  if(form.balls)return form.balls
  const [mx,my,mz]=form.middle,big=form.boxes.map(b=>{const d=[b[3],b[4],b[5]],a=d.indexOf(max(...d)),[p]=d.filter((_,k)=>k!==a).sort((m,n)=>n-m),q=d[0]+d[1]+d[2]-d[a]-p;return {b,a,long:d[a],r:min(.62,max(.05,(p+q)/2)),face:d[a]*p}}).reduce((m,n)=>n.face>m.face?n:m)
  const n=max(1,min(4,Math.round(big.long/big.r/1.7)))
  return form.balls=big.face<.02?[]:Array.from({length:n},(_,i)=>{const c=[big.b[0]-mx,big.b[1]-my,big.b[2]-mz];if(n>1)c[big.a]+=(i/(n-1)*2-1)*(big.long-big.r*.8);return [...c,n>1?big.r:min(.62,(big.r+big.long)/2)]})
 }
 function shade(t){
  if(!t.blots)return
  const b=t.body,r=b.r,k=t.kind==='cart'?.55:.95
  round(t.form).forEach(([x,y,z,w],i)=>{const n=t.blots[i];if(n>=0)blots.set(n,b.x+r[0]*x+r[1]*y+r[2]*z,b.y+r[3]*x+r[4]*y+r[5]*z,b.z+r[6]*x+r[7]*y+r[8]*z,w,k*t.fresh,k*(.45+.55*t.fresh))})
 }
 // What has come to rest is lit by the lamps where it lies.
 const sum=[0,0,0],byte=x=>min(255,Math.sqrt(x/2.5)*255)
 function relamp(t){
  if(t.draw)return
  const b=t.body,close=kit.lights.filter(([x,,z,p])=>p>0&&abs(x-b.x)<48&&abs(z-b.z)<48)
  if(t.kind==='cart'){
   if(t.slot==null)return
   kit.lampAt(b.x,b.y+.5,b.z,0,.72,0,close,sum);for(const m of pool){const a=m.geometry.attributes.instLamp;for(let k=0;k<3;k++)a.array[t.slot*4+k]=byte(sum[k]*1.1);a.needsUpdate=true}
   return
  }
  for(const {b:tile,from,n} of t.rest??[]){
   const g=tile.mesh.geometry.attributes,P=g.position.array,N=g.normal.array,L=g.lamp.array
   for(let i=from;i<from+n;i++){kit.lampAt(P[i*3],P[i*3+1],P[i*3+2],N[i*4]/127,N[i*4+1]/127,N[i*4+2]/127,close,sum);for(let k=0;k<3;k++)L[i*4+k]=byte(sum[k])}
   g.lamp.addUpdateRange(from*4,n*4);g.lamp.needsUpdate=true
  }
 }
 // A trolley gets a place among the loose ones. The one that has lain still
 // the farthest away makes room when they are all taken.
 let eye={x:0,z:0}
 function take(t){
  let k=slots.indexOf(null)
  if(k<0){
   let best=-1
   slots.forEach((o,i)=>{const d=hypot(o.body.x-eye.x,o.body.z-eye.z)+(o.body.asleep?100:0);if(d>best){best=d;k=i}})
   const old=slots[k];old.slot=null;world.remove(old.body);old.lost=true;if(old.blots){blots.release(old.blots);old.blots=null}
  }
  slots[k]=t;t.slot=k
  const lamp=t.copies[0].mesh.geometry.attributes.instLamp.array,i=t.copies[0].i
  for(const m of pool){const a=m.geometry.attributes.instLamp;a.array.set(lamp.subarray(i*4,i*4+4),k*4);a.needsUpdate=true}
 }

 // ---- Coming loose.
 const tell=(kind,force,x,z)=>{if(force>.4)heard.push({kind,force,x,z})}
 function loosen(t,car,start={}){
  if(t.loose)return null
  t.loose=true;changed=true;still=0;moved.add(t);if(t.kind==='cart')tally.carts++
  const snow=lift(t)
  if(t.kind==='cart'){
   for(const {mesh,i} of t.copies){mesh.setMatrixAt(i,gone);touch(mesh,i)}
   if(t.copies.length>2)burst(t.cx,t.cy+.2,t.cz,.16,{...car,vx:car.vx*.4,vz:car.vz*.4,speed:car.speed*.4})
  }
  t.body=world.add(t.form,{x:t.cx,y:t.cy,z:t.cz,q:turnOf(t.yaw),grow:t.kind==='cart'?.34:1,...start,thing:t})
  if(t.kind==='cart'&&pool.length)take(t)
  // Ice cracks off the edges of a slab that is hit, and wood splinters.
  const [stuff,much]=debris[t.kind]??[]
  if(stuff&&car.speed>2.4)for(let i=0;i<(coarse?much*.45:much);i++)chips(stuff,t.cx+Math.random()-.5,t.cy+.3*Math.random(),t.cz+Math.random()-.5,car.vx*.5*Math.random()+Math.random()*3-1.5,1+2.4*Math.random(),car.vz*.5*Math.random()+Math.random()*3-1.5)
  cover(t);shake(t,snow,car)
  return t.body
 }
 const cover=t=>{t.fresh=1;t.blots=blots&&round(t.form).length?blots.claim(round(t.form).length):null}
 function shatter(t,car){
  if(t.loose)return
  t.loose=true;changed=true;moved.add(t);lift(t);t.body=null
  const c=cos(t.yaw),s=sin(t.yaw)
  for(const {b,from,n} of t.rest){const p=b.mesh.geometry.attributes.position;p.array.fill(0,from*3,(from+n)*3);for(let i=from;i<from+n;i++)p.array[i*3+1]=-60;p.addUpdateRange(from*3,n*3);p.needsUpdate=true}
  for(const [x,y,z,w,h,l] of t.boxes)for(let i=0,n=coarse?7:13;i<n;i++){
   const u=x+(Math.random()*2-1)*w,d=z+(Math.random()*2-1)*l
   chips('glass',t.x+u*c+d*s,t.y+y+(Math.random()*2-1)*h,t.z-u*s+d*c,car.vx*.3*Math.random()+Math.random()*2.4-1.2,Math.random()*1.6,car.vz*.3*Math.random()+Math.random()*2.4-1.2)
  }
 }
 // Something that has fallen off the car joins the rest. draw(body) moves it,
 // and drop takes it away again when everything is put back.
 function adopt(spec,start){
  const t={...spec,form:formOf(spec),loose:true,copies:[],yaw:0};changed=true;still=0;moved.add(t)
  t.body=world.add(t.form,{...start,thing:t});cover(t);return t.body
 }
 // The roof lands on what still stands below it.
 function deck(g){return (x,z)=>{
  let y=at(x,z)
  for(const t of g.carts){const b=t.body,X=b?b.x:t.cx,Z=b?b.z:t.cz;if(t.lost||abs(X-x)>.32||abs(Z-z)>.5)continue;y=max(y,(b?b.y:t.cy)+(b&&b.r[4]<.6?.24:.5))}
  return y
 }}
 function fell(g,car){
  if(g.down)return
  const hut=!g.obstacle
  g.down=true;if(!hut)tally.shelters++;if(g.obstacle)g.obstacle.off=true
  for(const {l} of g.lights)l[3]=0
  if(!hut)tell('glass',7,g.box.x,g.box.z);tell('shed',hut?7:11,g.box.x,g.box.z)
  for(const t of g.parts){
   if(t.kind==='glass'){shatter(t,car);continue}
   const side=Math.sign(t.cx-g.box.x),a=()=>Math.random()-.5
   if(t.kind==='roof')loosen(t,car,{vx:car.vx*.12,vz:car.vz*.12,wx:a()*.5+car.vz*.03,wz:a()*.5-car.vx*.03}).ground=deck(g)
   else if(t.kind==='gable')loosen(t,car,{wz:-side*(.3+.5*Math.random())*(a()<-.2?-1:1),wx:a()*.3})
   // The walls of a hut fall outwards, and the roof comes down where it stood.
   else if(t.kind==='panel'){const dx=t.cx-g.box.x,dz=t.cz-g.box.z,l=hypot(dx,dz)||1;loosen(t,car,{vx:dx/l*1.7+car.vx*.45*Math.random(),vz:dz/l*1.7+car.vz*.45*Math.random(),vy:.9,wx:dz/l*2.4+a(),wz:-dx/l*2.4+a()})}
   else loosen(t,car,{vy:t.kind==='lid'?1.6:.4,vx:t.kind==='lid'?car.vx*.35:0,vz:t.kind==='lid'?car.vz*.35:0,wx:a()})
  }
 }
 // me: the car as a box with vx, vz, omega, mass and its centre of mass cx, cz.
 // solid is told about everything that it touches, whether that gives or not.
 function meet(me,solid){
  const speed=(h,o)=>{const x=h.x-me.cx,z=h.z-me.cz;return -((me.vx+me.omega*z)*h.nx+(me.vz-me.omega*x)*h.nz)}
  const car={vx:me.vx,vz:me.vz,speed:hypot(me.vx,me.vz),yaw:me.yaw}
  for(const t of near(me.x,me.z)){
   if(t.loose)continue
   const h=overlap(me,t.foot,me.vx,me.vz);if(!h)continue
   const v=speed(h),gives=v>t.hold
   if(gives)loosen(t,car)
   solid(h,v,{kind:t.kind,mass:t.mass,gives,take:gives?roots[t.kind]??0:0,thing:t})
  }
  for(const g of groups.values()){
   if(g.down||!g.box||abs(me.x-g.box.x)>7||abs(me.z-g.box.z)>7)continue
   const h=overlap(me,g.box,me.vx,me.vz);if(!h)continue
   const v=speed(h),gives=v>(g.obstacle?5:1.6)
   if(gives)fell(g,car)
   solid(h,v,{kind:'shelter',mass:g.obstacle?500:90,gives,take:gives?g.obstacle?roots.shelter:roots.hut:0})
  }
 }
 // Moves everything that is loose. Gives back what hit the car, and where.
 const hits=[]
 function update(dt,me,cam=me){
  hits.length=0;eye=cam
  if(!world.live.length)return hits
  world.step(dt,me);let awake=0
  for(let i=world.live.length-1;i>=0;i--){
   const b=world.live[i],t=b.thing
   if(b.knock>.6&&me){hits.push({at:b.at,way:b.way,force:b.knock,kind:t.kind,mass:t.mass});tell(madeOf[t.kind],b.knock*min(1.2,.35+t.mass/60),b.x,b.z)}
   else if(b.thud>1.1)tell(madeOf[t.kind],b.thud*min(.8,.2+t.mass/90),b.x,b.z)
   if(b.y<-4){b.y=at(b.x,b.z)+.5;b.vy=0}
   if(b.asleep){
    if(!t.settled){t.settled=true;pose(t);relamp(t);shade(t)}
    if(t.told&&t.fresh>0){t.fresh=max(0,t.fresh-dt*2.5);shade(t)}
    continue
   }
   if(t.settled)changed=true // Somebody has pushed it again.
   t.settled=t.told=false;t.fresh=1;awake++;pose(t);shade(t)
   // Whatever flies into something else sets that off as well.
   const v=hypot(b.vx,b.vz);if(v<.8)continue
   for(const o of near(b.x,b.z)){
    if(o.loose||o===t)continue
    const dx=o.cx-b.x,dz=o.cz-b.z,dy=o.cy-b.y,r=o.form.round+b.form.round
    if(dx*dx+dy*dy+dz*dz>r*r||v*min(1,t.mass/o.mass)<o.hold*.8)continue
    if(dx*b.vx+dz*b.vz>0)loosen(o,{vx:b.vx*.5,vz:b.vz*.5,speed:v*.5,yaw:0})
   }
  }
  if(pool.length){
   const far2=(coarse?15:26)**2;let any=false
   slots.forEach((t,i)=>{
    if(!t)return
    any=true;const close=(t.body.x-cam.x)**2+(t.body.z-cam.z)**2<far2
    if(t.seen===close)return
    if(t.seen==null)pose(t);else pose(t)
    t.seen=close;pool[close?1:0].setMatrixAt(i,gone)
   })
   for(const m of pool){m.visible=any;m.instanceMatrix.needsUpdate=true}
  }
  still=awake?0:still+dt
  return hits
 }
 // Put everything back where it was.
 function reset(){
  if(!moved.size)return false
  for(const t of moved){
   if(t.blots){blots.release(t.blots);t.blots=null}
   if(t.drop){t.drop();continue}
   for(const {b,from,pos,nor,lamp,trait} of t.rest??[]){
    const g=b.mesh.geometry.attributes
    for(const [a,data,w] of [[g.position,pos,3],[g.normal,nor,4],[g.lamp,lamp,4],[g.trait,trait,4]]){a.array.set(data,from*w);a.addUpdateRange(from*w,data.length);a.needsUpdate=true}
   }
   t.copies?.forEach(({mesh,i},k)=>{mesh.setMatrixAt(i,t.held[k]);touch(mesh,i)})
   t.loose=t.settled=t.lost=t.told=false;t.body=t.rest=t.held=t.slot=t.seen=t.lain=null
  }
  for(const g of groups.values()){g.down=false;if(g.obstacle)g.obstacle.off=false;for(const {l,power} of g.lights)l[3]=power}
  slots.fill(null);for(const m of pool){m.visible=false;for(let i=0;i<spare;i++)m.setMatrixAt(i,gone);m.instanceMatrix.needsUpdate=true}
  tally.carts=tally.shelters=0;moved.clear();world.clear();still=0;changed=true;return true
 }
 // The ground whose shadows are no longer true: where things stood and where
 // they lie now, with some room for the shadows. Small things have none to
 // speak of.
 function scars(){
  const out=[],add=(x,z,r)=>out.push({x0:x-r,z0:z-r,x1:x+r,z1:z+r})
  for(const t of moved){
   if(t.told||t.mass<12||t.kind==='glass'||t.kind==='sack')continue
   const big=t.kind==='roof';if(!t.lain)add(t.cx??t.body.x,t.cz??t.body.z,big?9:4.5);else add(...t.lain,big?6:3.5)
   if(t.body){const from=t.lain??[t.cx,t.cz];if(!(hypot(t.body.x-from[0],t.body.z-from[1])<=1))add(t.body.x,t.body.z,big?6:3.5)}
   t.told=!t.body||t.body.asleep;if(t.told&&t.body)t.lain=[t.body.x,t.body.z]
  }
  return out
 }
 // How high a roof that has come down reaches at a place, so that the camera
 // can go over it.
 function lid(x,z){
  let y=-9
  for(const g of groups.values())if(g.down)for(const t of g.parts){
   const b=t.kind==='roof'&&t.body;if(!b)continue
   const dx=x-b.x,dz=z-b.z,r=b.r,u=dx*r[0]+dz*r[6],w=dx*r[2]+dz*r[8];if(abs(u)>3.1||abs(w)>1.9)continue
   y=max(y,b.y+.35-(abs(r[4])>.4?(dx*r[1]+dz*r[7])/r[4]:0))
  }
  return y
 }
 const dark=(x,z)=>{for(const g of groups.values())if(g.down&&abs(x-g.box.x)<2.6&&abs(z-g.box.z)<1.5)return true;return false}
 return {things,groups,world,tally,scars,dark,lid,meet,update,reset,loosen,adopt,near,moved,
  // What has been said since last time, for the sound.
  listen(){const h=heard;heard=[];return h},
  // True once, when something has moved and lies still again.
  news(){if(!changed||still<.6&&world.live.some(b=>!b.asleep))return false;changed=false;return true}}
}
