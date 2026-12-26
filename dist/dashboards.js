import {BufferGeometry,Float32BufferAttribute,Group} from './three.module.js'
import {Kit,scale} from './fittings.js'

// What the driver has in front of him in each of the cars, measured from
// photographs of Swedish cars of the same year. Sources and what is estimated:
// docs/volvo-interior.md. Metres from the middle of the car; x to the right, y up
// from the road and z backwards. The faces look back at the driver.
const {sin,cos,PI,abs,min,max}=Math,mix=(a,b,t)=>a+(b-a)*t
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const BLACK=0x15161a,DEEP=0x090a0b,SOOT=0x0e0f11,TRIM=0x1d1f22,CHROME=0xd2d6d8
const serif='Georgia,"Times New Roman",serif',square='"Eurostile","Microgramma","Bahnschrift",'+'"Helvetica Neue",Arial,sans-serif'

// ── Things that several of the cars have ──
export function vent(k,x,y,z,w,h,{rows=5,cols=4,tab=true,wheel=0,dark=SOOT,lip=.0045,lean=.5}={}){
 k.box('hard',0x050607,x,y,z-.0125,w,h,.004)
 for(const s of [-1,1]){k.box('hard',dark,x+s*(w/2+lip/2),y,z-.006,lip,h+2*lip,.02,.0014);k.box('hard',dark,x,y+s*(h/2+lip/2),z-.006,w+2*lip,lip,.02,.0014)}
 for(let i=0;i<cols;i++)k.box('hard',dark,x+w*((i+1)/(cols+1)-.5),y,z-.011,.0016,h,.009)
 for(let i=0;i<rows;i++)k.box('hard',TRIM,x,y+h*((i+.5)/rows-.5),z-.004,w,.0021,.0125,0,lean)
 if(tab)k.box('hard',TRIM,x,y,z+.003,.013,.0055,.006,.0015)
 if(wheel)thumb(k,x+wheel*(w/2+.011),y,z-.002,h*.62)
}
// A ribbed thumbwheel in its slot.
function thumb(k,x,y,z,h){
 k.box('hard',0x050607,x,y,z-.003,.0085,h*1.15,.006);k.cyl('hard',TRIM,x,y,z-h*.32,h*.45,.0062,'x')
 for(let i=-4;i<=4;i++)k.box('hard',0x34373b,x,y+sin(i*.3)*h*.45,z-h*.32+cos(i*.3)*h*.45,.0058,.0012,.0012)
}
// A rocker with its picture and the small window that lights up.
function rocker(k,sheet,x,y,z,w,h,name,{colour='#141518',tint=null,sign='#e4e6e0'}={}){
 k.box('hard',0x050607,x,y,z-.002,w+.003,h+.003,.004,.0008)
 k.at(x,y,z+.0035,-.09,0,0,()=>{
  k.box('hard',colour==='#141518'?0x16181b:colour,0,0,-.003,w,h,.009,.0016)
  if(name)sheet.plate(k,w*900,h*900,8,(p,W,H)=>{p.fall(tint??'#1b1d20',tint?tint:'#101114',0,0,W,H,.6);p.sign(name,W/2,H*.68,min(1,W/9),sign)},0,0,.0018)
 })
}
const blank=(k,x,y,z,w,h)=>{k.box('hard',0x050607,x,y,z-.002,w+.0016,h+.0016,.003);k.box('hard',0x17191c,x,y,z-.0006,w,h,.005,.001)}
// A round knob with a wing across it and a white line.
function wing(k,sheet,x,y,z,r,turn=0,{collar=true}={}){
 k.at(x,y,z,0,0,turn,()=>{
  if(collar)k.cyl('hard',SOOT,0,0,.002,r*1.12,.005)
  k.cyl('hard',0x141619,0,0,.008,r,.012,'z',r*.94);k.box('hard',0x1c1f22,0,0,.017,r*.46,r*1.86,.013,.003)
  k.box('hard',0xe9ebe6,0,r*.55,.0238,.0013,r*.72,.0006)
 })
}
// The receivers are drawn in mm from the top left of each faceplate.
// Caps, thumb sliders and tape doors sit in front of the printed fascia.
function radio(k,sheet,x,y,z,w,h,kind,brand){
 const W=w*1000-4,H=h*1000-3
 const tone=kind==='old'?'#f0d7a4':'#c4e7cd'
 const X=u=>x+(u-W/2)*.001,Y=v=>y+(H/2-v)*.001
 k.box('hard',0x090a0b,x,y,z-.02,w+.006,h+.006,.046,.003)
 k.box('hard',0x1c1e21,x,y,z+.001,w,h,.008,.002)
 function dial(u,v,r,metal=false){
  k.at(X(u),Y(v),z+.006,0,0,0,()=>{
   k.cyl('hard',0x070809,0,0,.001,r+.002,.003)
   k.cyl(metal?'gloss':'hard',0x1b1d21,0,0,.008,r,.013,'z',r-.001)
   k.cyl(metal?'dull':'hard',metal?0xb7b9b8:0x282b30,0,0,.0145,r-.0016,.001)
   if(!metal)k.box('hard',0xc5c7bd,-r*.54,r*.52,.0151,.00085,r*.26,.00045,0,0,0,.78)
  })
 }
 function key(u,v,a,b,label,sz=2.7,ivory=false){
  k.box('hard',ivory?0xb2a687:0x151619,X(u),Y(v),z+.007,a*.001,b*.001,.005,.0007)
  sheet.plate(k,a-.5,b-.5,5,(p,m,n)=>{
   p.fall(ivory?'#fff5db':'#36393e',ivory?'#d1c8b3':'#17191b',0,0,m,n,.7)
   p.edge(ivory?'#9c9484':'#0b0c0d',.25,.25,m-.5,n-.5,.6,.35)
   p.text(label,m/2,n*.47,sz,ivory?'#202124':tone,{dark:ivory})
  },X(u),Y(v),z+.0097)
 }
 function sliders(u,v,step){
  for(const [j,label] of ['BASS','TREB','FAD'].entries()){
   const a=u+step*j
   k.box('hard',0x090b0d,X(a),Y(v),z+.006,.004,.014,.001)
   k.box('hard',0x34383b,X(a),Y(v+j-1),z+.009,.0075,.004,.006,.0007)
   k.box('hard',0xb7bcab,X(a),Y(v+j-1),z+.012,.006,.0006,.0004)
   sheet.plate(k,9,3,5,p=>p.text(label,4.5,1.5,2,tone),X(a),Y(v-9),z+.0058)
  }
 }
 const cassette=(p,u,v,a,b)=>{
  p.fill('#070809',u,v,a,b,1.2).edge('#4e5153',u,v,a,b,1,.4)
  p.fall('#121315','#26282c',u+1.6,v+1.8,a-3.2,b-3.7,.7)
  p.line('#414347',[u+2,v+b-1.6,u+a-2,v+b-1.6],.55)
  p.text(brand??'VOLVO',u+a/2,v+b/2,4.3,'#c7c8c0',{font:serif,wide:1.16,dark:true})
 }
 const lcd=(p,u,v,a,b)=>{
  p.fill('#080908',u,v,a,b,1.7)
  p.fall('#50635b','#9bac90',u+1.3,v+1.3,a-2.6,b-2.6,.7)
  if(p.lit){p.c.fillStyle='#809e79';p.c.fillRect(u+1.3,v+1.3,a-2.6,b-2.6)}
  p.text('FM 1',u+a*.17,v+b*.35,b*.21,'#14231f')
  p.text('ST',u+a*.17,v+b*.68,b*.21,'#14231f')
  p.text('97.3',u+a*.63,v+b*.52,b*.68,'#14231f',{wide:1.12,font:'monospace'})
 }
 function face(draw){
  sheet.plate(k,W,H,H>70?4.7:5.7,p=>{
   p.fall('#232529','#121315',0,0,W,H,1.3).edge('#42454a',.6,.6,W-1.2,H-1.2,1.1,.35)
   draw(p)
  },x,y,z+.0056)
 }
 if(kind==='old'){
  face(p=>{
   p.fill('#07080a',26,5,W-52,15,.8)
   for(let i=0;i<33;i++){
    const u=33+i*(W-66)/32
    p.ink(tone,[u,7,u,i%4?9:12],i%4?.26:.5)
    if(i%8===0)p.text(String([55,65,80,110,160][i/8]),u,16,3.8,tone)
   }
   p.ink('#ff592c',[62,6,62,19],.8)
  })
  for(const u of [16,W-16])dial(u,20,.0095,true)
  for(const [i,t] of ['L','M','UKV'].entries())key(W/2+(i-1)*25,29.3,23.5,10,t,3.3,true)
 }else if(kind==='cr'){
  // CR-308, with the three band scales below the cassette.
  face(p=>{
   cassette(p,37,3,74,14)
   p.fill('#080a09',36,19,107,17,.4)
   for(const [row,band] of ['FM','MW','LW'].entries()){
    const v=22+row*5
    p.text(band,41,v,2.4,tone)
    for(let i=0;i<11;i++){
     const a=48+i*8.6
     if(!row||!(i%2))p.text(String([88+i*2,53+i*11,15+i*1.5][row]),a,v,2.4,'#ecdcb8')
     p.ink(tone,[a+4,v-1,a+4,v+.6],.35)
    }
   }
   p.ink('#ff5f31',[88,19,88,36],.65)
   for(const [u,t] of [[18,'POWER   VOL'],[W-18,'TUNING']])p.text(t,u,4,2.55,tone)
   if(!brand)p.text('CR-308',18,44,2.7,tone)
   p.text(brand??'VOLVO',W-18,44,3.3,tone,{font:serif})
  })
  dial(18,18,.0103);dial(W-18,18,.0103)
  for(const [i,t] of ['◀◀','■','▶▶'].entries())key(118+i*10,10,9,11,t,2.4)
  for(const [i,t] of ['LW','MW','FM 1','FM 2','FM 3'].entries())key(51+i*19,42,18,8,t)
  for(const [i,t] of ['LD','REV','MTL','DNR'].entries())key(i<2?11+i*14:W-25+(i-2)*14,35,12,7,t,2.3)
 }else if(kind==='cr700'||kind==='sc'){
  const seven=kind==='cr700'
  face(p=>{
   lcd(p,36,5,45,19)
   cassette(p,seven?31:50,29,seven?88:69,17)
   p.text('VOL',16,4,2.6,tone);p.text('TUNING',W-17,4,2.6,tone)
   if(seven){
    p.text('STEREO',17,48,2.4,tone)
    p.text('MEM',135,4,2.6,tone)
    p.fill('#d74729',129,7,12,3,.6)
    for(let i=0;i<4;i++)p.fill(i===1?'#e4552c':'#414341',136+i*10,30,4,1.8,.3)
   }else{
    if(!brand)p.text('CR-814',65,48,2.4,tone)
    p.text('anti-theft',54,3,2.3,tone)
    for(let i=0;i<3;i++)p.disc(i===0?'#d35432':'#535859',125,8+i*7,1.1)
   }
  })
  dial(16,16,.0097);dial(W-17,16,.0097)
  for(let i=0;i<6;i++)key(91+i%3*13,10+Math.floor(i/3)*11,seven?7:9,9,String(i+1),3.7)
  if(seven){
   for(const [i,t] of ['FM','AM'].entries())key(135,15+i*7,10,5,t,2.15)
   key(10,36,9,13,'BAS',2.3);key(22,36,9,13,'TRE',2.3)
  }else{
   for(const [i,t] of ['CD','A','SCAN'].entries())key(135,8+i*7,10,5,t,2.15)
   sliders(8,38,9);key(41,33,12,7,'◀ ▶');key(41,42,12,7,'▲')
  }
  for(const [i,t] of ['◀◀','▶▶','ST','DNR','RPT','EJ'].entries())
   key(i<2?126:138+(i-2)*10,i<2?33+i*9:39,i<2||!seven?9:7,i<2||!seven?8:13,t,2.3)
 }else{
  // SC-710 double-height front. Pushbuttons under the cassette and LCD.
  face(p=>{
   cassette(p,45,6,89,22)
   lcd(p,45,35,89,21)
   p.text('VOLVO',76,63,4,'#d9dad2',{font:serif,wide:1.2})
   p.text('SC-710',103,63,3.4,tone)
   p.text('VOL / BAL',19,21,3.2,tone)
   p.disc('#862a18',29,10,1.3)
   p.text('PROG',155,26,2.7,tone)
  })
  dial(18,36,.0125);sliders(10,81,13)
  key(15,10,18,10,'PWR',3.3)
  key(36,16,12,16,'▲',4);key(36,33,12,8,'RND')
  key(36,48,12,15,'CD',3.6)
  key(145,15,12,15,'◀◀');key(160,15,12,15,'▶▶')
  key(155,35,32,8,'<  TUNE  >',3.4)
  key(146,49,14,15,'AUTO');key(164,49,14,15,'SEEK')
  for(const [i,t] of ['FM 1','FM 2','AM'].entries())key(122+i*20,64,18,8,t)
  for(let i=0;i<6;i++)key(57+i*21,82,18,19,String(i+1),4.3)
 }
}
// The gate and the lever of an automatic box on the floor.
function selector(k,sheet,{x=0,y,z,labels=['P','R','N','D','2','1'],knob='t',tilt=.2,w=.1,l=.2}){
 k.box('hard',SOOT,x,y-.02,z,w,.05,l,.006)
 k.at(x,y+.0055,z,-PI/2,0,0,()=>{
  sheet.plate(k,w*940,l*960,3,(p,W,H)=>{p.fall('#1a1c1f','#141518',0,0,W,H,3);p.fill('#050607',W*.47,H*.1,7,H*.8,3);labels.forEach((t,i)=>p.text(t,W*.26,H*(.17+i*.13),9,'#e8eae4'))},0,0,0)
 })
 k.box('hard',0x050607,x+.002,y+.005,z,.012,.004,l*.75,.002)
 // Keep the gate fixed and move the index and release button with the lever.
 const handle=new Group(),lever=new Kit({coarse:k.coarse,dress:k.dress})
 lever.at(0,0,0,tilt,0,0,()=>{
  lever.cyl('metal',CHROME,0,.055,0,.0062,.11,'y');
  if(knob==='t'){lever.box('soft',0x1a1c1f,0,.122,0,.078,.034,.046,.014);lever.box('hard',0x2a2d31,-.0395,.122,-.004,.004,.013,.016,.0015)}
  else{lever.box('soft',0x1a1c1f,0,.122,0,.05,.05,.058,.02);lever.box('hard',0x2c2f33,-.0245,.125,-.012,.005,.017,.016,.002)}
  if(knob==='r'){
   lever.cyl('hard',0x1c1e21,0,.075,0,.012,.054,'y',.016)
   lever.box('hard',0x34383a,0,.118,.028,.023,.012,.005,.002)
  }
  if(knob==='square'){
   lever.box('hard',0x0a0b0d,0,.146,0,.032,.005,.024,.002)
   lever.box('hard',0x434649,0,.148,0,.027,.005,.019,.002)
  }
 })
 lever.box('hard',0xffac47,-w*.13,.009,0,.008,.003,.005,.001)
 lever.build(handle)
 const setReverse=reverse=>{
  const i=labels.indexOf(reverse?'R':'D')
  handle.position.set(x+.002,y,z+l*.96*(.17+i*.13-.5))
 }
 setReverse(false)
 k.selector={handle,frame:k.frame.clone(),setReverse}
}
// A gaiter with folds below a manual lever.
function gaiter(k,x,y,z,w,l,h,tone=0x121315){
 const n=6;for(let i=0;i<n;i++){const t=i/n;k.box('soft',tone,x,y+h*t+.004,z,w*(1-.72*t),h/n*.72,l*(1-.72*t),.005)}
}
function pedals(k,{y=.44,z,manual=false,metal=false,x=-.37}){
 const one=(u,w,h,dy=0)=>k.at(u,y+dy,z,.5,0,0,()=>{
  k.box('hard',0x101113,0,0,0,w,h,.012,.004);for(let i=0;i<6;i++)k.box('hard',0x24262a,0,h*(i/6-.41),.0075,w*.86,h*.07,.003)
  if(metal)k.ring('dull',0x9ca1a4,0,0,.004,.001,.0006)
  k.cyl('hard',0x141518,0,h*.5+.05,-.03,.007,.12,'y')
 })
 if(manual){one(x-.115,.058,.062);one(x-.005,.062,.062)}else one(x-.045,.12,.062)
 one(x+.1,.046,.135,-.01)
}

// ── Steering wheels ──
// Keep the section and the circumference welded for continuous highlights.
// Thicken only the inside of the grip near the spokes. The outside diameter
// and the view through the top of the wheel stay the same as it turns.
function wheelRim(k,r,grip,{thumb=0,pv=false}={}){
 const n=pv&&!k.coarse?288:k.coarse?64:112,m=k.coarse?8:12,p=[],faces=[]
 for(let i=0;i<n;i++){
  const a=i*2*PI/n,x=cos(a),y=sin(a)
  const rest=thumb?max(0,1-((y-thumb)/.22)**2)**2:0
  // Finger grips on the back of the lower half of the PV's hard rim.
  const finger=pv&&!k.coarse?.0015*(1+cos(72*a))*min(1,max(0,(-y-.2)*10)):0
  for(let j=0;j<m;j++){
   const b=j*2*PI/m,u=cos(b),v=sin(b)
   const radius=r+grip*u-.005*rest*(1-u)
   p.push(x*radius,y*radius,grip*(1.09+.18*rest)*v-finger*max(0,-v)**3)
   const h=i*m,l=(i+1)%n*m,t=(j+1)%m
   faces.push(h+j,l+j,l+t,h+j,l+t,h+t)
  }
 }
 const g=new BufferGeometry()
 g.setAttribute('position',new Float32BufferAttribute(p,3));g.setIndex(faces);g.computeVertexNormals()
 k.add(thumb?'soft':'gloss',thumb?0x18191b:0x0a0a0b,g)
 // The boss stays with the wheel, enclosing the end of the column.
 if(thumb)k.cyl('hard',0x101214,0,0,-.013,.042,.04,'z',.05)
}

// A spoke flares into the rim. Each section gives its centre, a vector
// across it in the wheel plane and its half-depth towards the driver.
function spoke(k,side,sections,{hard=false,joint}={}){
 const n=k.coarse?8:12
 const rows=sections.map(([x,y,z,dx,dy,d])=>range(n+1,i=>{
  const a=i/n*2*PI
  return [side*(x+dx*cos(a)),y+dy*cos(a),z+d*sin(a)]
 }))
 k.skin(hard?'gloss':'soft',hard?0x0a0a0b:0x191b1d,rows)
 if(joint!==undefined)k.tube('hard',0x090b0c,rows[joint].slice(0,n/2+1),.001,false,6)
}

// Four spokes, with separate horn switches on the 240, 740 and 940.
function padWheel(k,sheet,{r=.187,grip=.0158,badge='VOLVO',airbag=false,verticalKeys=false}){
 wheelRim(k,r,grip,{thumb:.23})
 const w=airbag?.089:verticalKeys?.077:.082,top=airbag?.062:.056,low=airbag?-.066:-.062
 const outline=[[-w,top-.009],[-w+.009,top],[w-.009,top],[w,top-.009],[w+.012,low+.01],[w+.005,low],[-w-.005,low],[-w-.012,low+.01]]
 k.slab('soft',0x202124,outline,.006,.026,.007)
 if(airbag){
  k.box('hard',0x060708,0,-.012,.0392,2*w+.009,.0016,.0016)
  k.box('hard',0x101213,0,.0225,.039,.059,.04,.003,.0014)
  k.box('soft',0x26282a,0,.0225,.04,.056,.037,.003,.0014)
  sheet.plate(k,40,9,8,p=>p.text('VOLVO',20,4.7,6.6,'#515558',{font:serif,weight:700,wide:1.25,dark:true}),0,.0225,.0419)
  sheet.plate(k,26,6,8,p=>p.text('S R S',13,3.2,4.4,'#43464a',{dark:true}),0,-.034,.0398)
 }else{
  // TP 2730, drawing 57663. The 240 has full-height horn push
  // strips. On the 740 the push buttons run along the upper spokes.
  for(const s of [-1,1]){
   if(verticalKeys){
    k.at(s*.087,-.004,.012,0,0,s*.105,()=>{
     k.box('hard',0x090b0d,0,0,.013,.031,.123,.029,.005)
     k.box('soft',0x24262a,0,0,.021,.025,.117,.024,.004)
     k.box('hard',0x33363a,s*.0108,0,.033,.0008,.098,.0008)
    })
   }else{
    k.tube('hard',0x090a0d,[[s*.067,.056,.037],[s*.071,.05,.0395],[s*.076,-.01,.0395],[s*.081,-.059,.038]],.0016)
   }
  }
  // The enamel badge sits in a shallow pocket on the lower right.
  k.box('hard',0x08090a,.034,-.027,.039,.037,.016,.003,.0014)
  if(badge==='turbo')sheet.plate(k,30,12,9,p=>{p.fill('#0a0b0c',0,0,30,12,1);p.edge('#4a4d50',.6,.6,28.8,10.8,.8,.4);p.text('Turbo',15,6.2,8,'#f1f2ee',{weight:700})},.034,-.027,.0409)
  else sheet.plate(k,30,9,9,p=>{p.fill('#0a0b0c',0,0,30,9,.8);p.edge('#5a5d60',.5,.5,29,8,.7,.4);p.text('VOLVO',15,4.7,6.4,'#f1f2ee',{font:serif,weight:700,wide:1.2})},.034,-.027,.0409)
 }
 for(const s of [-1,1]){
  spoke(k,s,[
   [.076,.04,.021,0,.02,.014],[.099,.04,.016,0,.017,.011],
   [.145,.04,.006,0,.016,.01],[.158,.04,.004,-.001,.018,.012],
   [r-.008,.04,.001,-.006,.028,.014]
  ])
  if(!verticalKeys){
   // The bezel, key and relief all follow the slope of the spoke.
   k.at(s*.124,.04,.011,0,.214*s,0,()=>{
    k.box('hard',0x090a0c,0,0,.004,.05,.031,.019,.004)
    k.box('hard',0x292c30,0,0,.011,.044,.025,.011,.003)
    sheet.plate(k,15,10,8,p=>{if(!p.lit)p.sign('horn',7.5,5,1.35,airbag?'#a1a5a9':'#54575a')},0,0,.0168)
   })
  }
  const x=airbag?.092:verticalKeys?.084:.079
  spoke(k,s,[
   [x-.005,-.05,.017,.024,0,.013],[x,-.085,.014,.019,0,.012],
   [x+.004,-.125,.006,.018,.002,.011],[x+.006,-.144,.003,.021,.007,.012],
   [x+.007,airbag?-.157:-.163,0,.029,.016,.013]
  ])
 }
}

// ── 240 and 245, 1987 ──
function two(c){
 const {k,sheet,ap,charged:boost,diesel,cloth}=c,Z=-.45,y0=.988
 // The passenger's side. The top falls away behind the tall instrument pod.
 c.pad({top:.925,face:Z,drop:.055,colour:BLACK,pod:[-.602,.15]})
 k.box('soft',BLACK,.41,.80,Z-.05,.63,.2,.1,.012)
 k.box('soft',0x18191d,.425,.868,Z+.004,.535,.064,.02,.006);k.box('hard',DEEP,.425,.834,Z+.0125,.54,.0022,.004)
 for(const y of [.832,.752])k.box('hard',0x25272b,.41,y,Z+.008,.62,.004,.012,.0015)
 k.cyl('dull',0xb9bdbf,.375,.869,Z+.0135,.0128,.006);k.cyl('metal',CHROME,.375,.869,Z+.018,.0095,.004);k.box('hard',0x101113,.375,.869,Z+.0204,.0016,.009,.0006)
 // The hood spans the cluster and both central vents.
 const L=-.602,Rr=.15,mid=(L+Rr)/2,W=Rr-L
 k.box('soft',BLACK,mid,y0-.012,Z-.028,W,.026,.19,.012,-.05);k.box('soft',BLACK,mid,.822,Z+.012,W,.018,.1,.006)
 for(const x of [L+.011,Rr-.011])k.box('soft',BLACK,x,.9,Z-.02,.022,.165,.165,.009)
 k.box('hard',DEEP,mid,.9,Z-.075,W-.02,.16,.02)
 // The curved brow turns down the two outer cheeks of the pod.
 const brow=[[-.602,.949],[-.601,.967],[-.598,.976],[-.592,.981],[-.573,.984],[-.44,.986],[-.23,.987],[.119,.984],[.137,.982],[.145,.977],[.149,.969],[.15,.949]]
 k.skin('soft',BLACK,brow.map(([x,v])=>[x,v+.006]).map(([x,y])=>[[x,y-.014,Z-.114],[x,y-.003,Z-.06],[x,y,Z+.035],[x,y-.001,Z+.06],[x,y-.006,Z+.068],[x,y-.015,Z+.068],[x,y-.022,Z+.061],[x,y-.025,Z+.043]]))
 // The key cylinder sits just beyond the right-hand horn push.
 k.cyl('hard',0x08090b,-.221,.787,Z+.033,.022,.021)
 k.cyl('dull',0x929496,-.221,.787,Z+.044,.017,.004)
 k.cyl('hard',0x24272b,-.221,.787,Z+.047,.013,.003)
 k.box('hard',0x060708,-.221,.787,Z+.049,.0028,.015,.001,0,0,-.45)
 // The switches to the left of the cluster. The fog switch is between
 // the rheostat and the light switch in the Swedish car.

 k.box('hard',0x121316,-.556,.897,Z-.014,.052,.137,.02,.002)
 sheet.plate(k,48,132,4.5,p=>{
  p.fall('#1a1c1f','#121316',0,0,48,132,1)
  p.arc('#d9dcd6',24,20,12,-60,60,.7)
  p.sign('sun',24,20,1)
  p.text('0',10,87,5.5)
  p.sign('park',24,86,1.1)
  p.sign('beam',39,87,1.1)
 },-.556,.897,Z-.0035)
 k.cyl('hard',0x17191c,-.556,.943,Z+.004,.0085,.016)
 k.cyl('dull',0x9b9d99,-.556,.943,Z+.012,.0055,.002)
 k.box('hard',0x0a0b0d,-.556,.906,Z-.001,.039,.025,.006,.002)
 k.box('hard',0xbaa892,-.567,.906,Z+.004,.006,.017,.006,.001)
 rocker(k,sheet,-.551,.906,Z+.001,.021,.02,'fog')
 wing(k,sheet,-.556,.850,Z-.002,.0155,.7)
 c.gauges240(k,Z-.015)
 // A dark liner masks the gaps between the printed plate and the lip.
 for(const s of [-1,1]){
  k.box('hard',0x212428,-.365+s*.163,.895,Z-.016,.004,.135,.032)
  k.box('hard',0x292b2f,-.365,.895+s*.068,Z-.016,.326,.004,.033)
 }
 k.box('hard',0x0c0d0f,-.202,.897,Z-.02,.006,.14,.05,.002)
 // The round gauge in the middle: a clock, or the turbo's own gauge.
 k.box('hard',0x141518,-.158,.897,Z-.018,.082,.14,.016,.002);k.box('hard',0x090a0b,-.158,.8715,Z-.0085,.08,.0012,.002)
 k.cyl('hard',0x08090b,-.158,.927,Z-.009,.031,.006)
 k.ring('hard',0x212326,-.158,.927,Z-.003,.028,.0033)
 k.at(-.158,.927,Z-.0045,0,0,0,()=>boost?c.boost(k,.026):c.clock(k,.026,{plain:true}))
 k.cyl('hard',0x232628,-.146,.910,Z+.002,.002,.013)
 // The blanking plate above the vents is flush with the clock panel.
 k.box('hard',0x08090b,.015,.93,Z-.018,.238,.062,.014,.003)
 k.box('hard',0x1e2022,.015,.93,Z-.014,.234,.058,.012,.003)
 k.box('hard',0x2e3133,.015,.899,Z-.008,.236,.002,.004)
 // Six horizontal blades, three uprights and a raised ribbed grip in
 // each register. Both thumbwheels are to the left of their outlet.
 for(const x of [-.0395,.0705]){
  vent(k,x,.864,Z-.006,.096,.053,{rows:6,cols:3,lean:.18,tab:false})
  thumb(k,x-.056,.872,Z-.004,.026)
  k.box('hard',0x303235,x,.864,Z-.002,.014,.007,.007,.001)
  for(const u of [-1,0,1])k.box('hard',0x868986,x+u*.0028,.864,Z+.002,.001,.005,.001)
 }
 // The shelf that hands always find, and the panel below it.
 k.box('soft',BLACK,-.012,.79,Z+.022,.292,.03,.09,.012);k.box('hard',0x070809,-.012,.806,Z+.02,.262,.004,.055,.002)
 k.at(-.015,.7,Z+.022,-.16,0,0,()=>{
  k.box('hard',0x131417,0,0,-.03,.258,.142,.05,.008)
  // TP 2730 pp.4–5. Lighter, heated window, hazard, optional A/C
  // blank and seat belt warning are separate pieces of the switch row.
  k.box('hard',0x070809,0,.038,-.005,.25,.053,.009,.003)
  const lighter=-.098
  k.ring('dull',0x9fa4a6,lighter,.038,.001,.012,.0012)
  k.cyl('hard',0x101113,lighter,.038,.006,.011,.014)
  sheet.plate(k,17,17,6,p=>{p.disc('#17191c',8.5,8.5,8.5);p.sign('lighter',8.5,8.5,1.8)},lighter,.038,.0134)
  for(const x of [-.062,-.007,.049,.079])blank(k,x,.038,0,.026,.047)
  for(const [x,sign,window] of [[-.035,'rear',0x653d22],[.021,'hazard',0x932720]]){
   rocker(k,sheet,x,.038,0,.022,.042,sign,{tint:'#15171a'})
   k.box('hard',0x070809,x,.049,.008,.016,.009,.006,.001)
   k.box('gloss',window,x,.049,.011,.013,.006,.002,.0008)
  }
  k.box('hard',0x100c0c,.107,.038,.001,.022,.042,.005,.002)
  sheet.plate(k,18,34,5,p=>{p.fall('#371819','#1f1012',0,0,18,34,1);p.sign('belt',9,17,1.9,p.lit?'#000':'#804345')},.107,.038,.004)
  // Two pairs of slides for the heater and the knob of the fan.
  sheet.plate(k,250,64,6,(p,w,h)=>{
   p.fall('#17191c','#101114',0,0,w,h,2)
   const slide=(x,upper,lower,positions)=>{
    for(const y of [10,54])p.fall('#323538','#202124',x-8,y-4,68,8,.8)
    for(const [i,word] of upper.entries())p.text(word,x+26*i,10,4.8)
    for(const [i,word] of lower.entries())p.text(word,x+26*i,54,4.8)
    for(const [i,y] of [23,41].entries()){
     p.fill('#040506',x-8,y-4,68,8,1.4)
     // The control arms meet at the tab and fan out at the slot ends.
     const u=positions[i]
     if(!p.lit){
      p.solid('#3c4041',[x-7,y-3,u,y-1,x+59,y-3,x+59,y+3,u,y+1,x-7,y+3])
      p.line('#808284',[x-7,y-3,u,y-1,x+59,y-3],.65)
     }
    }
   }
   slide(22,['COOL','TEMP','WARM'],['COOL','AIR MIX','WARM'],[62,48])
   slide(121,['MIN','DEF','MAX'],['MIN','FLOOR','MAX'],[147,134])
   p.fall('#323538','#202124',190,6,55,8,1)
   p.text('FAN',197,10,4.8)
   for(let i=0;i<4;i++)p.text(String(i),208+i*11,10,4.8)
  },0,-.034,-.0042)
  // Tapered blades sit over the slots, with a white index on the grip.
  for(const [x,y] of [[-.063,-.025],[-.077,-.043],[.022,-.025],[.009,-.043]]){
   k.box('hard',0x292c2f,x,y,.001,.006,.014,.015,.001)
   k.box('hard',0xe7e9e2,x,y,.0088,.0012,.009,.0006)
  }
  k.cyl('hard',0x08090b,.098,-.039,.003,.014,.016)
  k.cyl('hard',0x2a2c2f,.098,-.039,.012,.011,.005)
  for(let i=0;i<16;i++){
   const a=i*PI/8
   k.box('hard',i===2?0xf0f0e2:0x34363a,.098-.013*sin(a),-.039+.013*cos(a),.008,.0016,.002,.009,0,0,a)
  }
 })
 // The radio sits low in front of the tunnel.
 k.box('soft',0x141517,-.01,.56,Z+.0,.25,.15,.14,.016);k.at(-.01,.572,Z+.073,-.1,0,0,()=>radio(k,sheet,0,0,0,.182,.052,'cr'))
 c.tunnel({y:.43,w:.21,from:Z+.02,colour:0x101214,carpet:0x15171c})
 if(diesel){gaiter(k,0,.44,-.2,.13,.16,.09);k.at(0,.51,-.2,.22,0,0,()=>{k.cyl('dull',0x4b4f53,0,.045,0,.0075,.12,'y');k.ball('hard',0x111214,0,.122,0,.0265,1,1.05,1);k.box('hard',0x1a1c1f,-.026,.12,0,.006,.02,.012,.002);sheet.plate(new_top(k,0,.1505,0),26,26,9,p=>{p.disc('#0d0e10',13,13,13);shift(p,13,13,.9,4)},0,0,0)})}
 else selector(k,sheet,{y:.452,z:-.19,labels:['P','R','N','D','2','1'],tilt:.12})
 k.at(.005,.45,.02,.13,0,0,()=>{k.box('soft',0x141518,.052,0,0,.026,.03,.2,.01)})
 // The vent out by the door, higher than it is wide.
 k.box('soft',BLACK,-.655,.848,Z-.02,.104,.176,.1,.014);vent(k,-.6535,.868,Z+.031,.062,.079,{rows:7,cols:3})
 k.box('soft',BLACK,-.655,.755,Z-.01,.12,.07,.12,.014);c.under({y:.735,face:Z+.02,colour:0x111215})
 k.box('soft',BLACK,.68,.847,Z-.01,.092,.151,.09,.01)
 vent(k,.68,.868,Z+.036,.062,.079,{rows:7,cols:3})
 for(const x of [-.6535,.68]){
  k.box('hard',DEEP,x,.8165,Z+.037,.048,.009,.005,.001)
  k.box('hard',0xadb1ad,x-.004,.8165,Z+.04,.021,.0024,.002)
 }
 k.at(-.37,.788,Z+.04,-.45,0,0,()=>{k.box('hard',0x131417,0,-.012,.03,.098,.085,.13,.02)})
 pedals(k,{z:Z-.13,manual:diesel})
 c.column({x:-.3615,y:.849,z:-.263,tilt:-.24,r:.187,stalk:0x17191c})
 c.wheel=(q,s)=>padWheel(q,s,{verticalKeys:true,badge:boost?'turbo':'VOLVO'})
 c.doors({colour:0x15161a,inlay:cloth,style:240,belt:ap.belt})
}
const new_top=(k,x,y,z)=>{const f=k.frame.clone();return {frame:f.multiply(k.frame.clone().identity().makeRotationX(-PI/2).setPosition(x,y,z))}}
function shift(p,x,y,s,gears){
 const w=5*s,h=5.4*s,cols=gears===5?[-1.2,-.4,.4,1.2]:[-1,0,1]
 p.ink('#eceee6',[x+cols[0]*w,y,x+cols.at(-1)*w,y],.7);cols.forEach((u,i)=>p.ink('#eceee6',[x+u*w,y-(i||gears>0?h*.62:0),x+u*w,y+(i===cols.length-1&&gears===5?0:i?h*.62:0)],.7))
 const names=gears===5?['R','1','3','5','','2','4']:['R','1','3','','2','4'],n=cols.length;names.forEach((t,i)=>t&&p.text(t,x+cols[i%n]*w,y+(i<n?-1:1)*h*1.12,4*s))
}

// ── 740 and 745, 1987 ──
function seven(c){
 const {k,sheet,ap,charged:boost,lower,cloth}=c,Z=-.455,dark=0x17191c
 c.pad({top:.918,face:Z-.014,drop:.02,colour:dark,pod:[-.588,-.112]})
 // A black band with the vents, then a wide coloured one with the glovebox.
 k.box('soft',dark,.289,.868,Z-.045,.8,.09,.09,.01);k.box('hard',0x0d0e10,.275,.823,Z+.004,.78,.007,.02,.002)
 k.box('hard',0x080a0b,.0295,.872,Z+.006,.292,.061,.01,.004)
 for(const s of [-1,1]){
  const x=.0295+s*.067
  vent(k,x,.872,Z+.018,.124,.047,{rows:6,cols:3,wheel:s,lean:.21,tab:false})
  k.box('hard',0x313438,x,.872,Z+.022,.013,.008,.007,.001)
  for(let j=-2;j<=2;j++)k.box('hard',0x858683,x+j*.002,.872,Z+.026,.0008,.006,.001)
  k.box('hard',0xb8beba,x+s*.073,.872,Z+.025,.002,.015,.002)
 }
 k.box('soft',0x1c1f24,.337,.872,Z+.004,.325,.057,.012,.005);vent(k,.573,.872,Z+.013,.114,.047,{rows:6,cols:6,wheel:-1})
 // The pod is square and stands above the rest.
 const L=-.588,Rr=-.112,mid=(L+Rr)/2,W=Rr-L
 k.box('soft',dark,mid,.9685,Z-.025,W,.024,.15,.01,-.04);k.box('soft',dark,mid,.823,Z+.03,W,.014,.09,.005)
 for(const x of [L+.013,Rr-.013])k.box('soft',dark,x,.894,Z-.018,.026,.156,.134,.009)
 k.box('hard',0x08090a,mid,.894,Z-.05,W-.03,.15,.02);cluster(k,-.362,.888,Z-.015,.876,()=>c.gauges700(k,Z-.015));k.box('hard',0x3b3f44,mid,.955,Z+.035,W-.05,.0022,.002)
 // Stiffened hood over the cluster, rolled at the top and angled at
 // the sides. The inset rim catches a highlight above the switch panel.
 for(const s of [-1,1]){
  const x=mid+s*(W/2-.013)
  k.skin('soft',dark,[[.82,.001],[.905,.001],[.945,.005],[.956,.009],[.965,.017],[.973,.03],[.976,.049]].map(([y,u])=>
   [[x+s*(.014-u),y,Z-.094],[x+s*(.014-u),y,Z+.041],[x+s*(.01-u),y,Z+.049],[x-s*(.009+u),y,Z+.049],[x-s*(.016+u),y,Z+.043],[x-s*(.021+u),y,Z-.035]]))
  k.box('hard',0x34383d,mid,.893+s*.067,Z-.01,W-.057,.004,.052)
 }
 k.box('hard',0x0b0d0e,mid,.82,Z+.07,W,.005,.008)
 k.box('dull',0x737779,mid,.815,Z+.068,W,.0016,.006)
 k.box('soft',dark,-.655,.868,Z-.035,.13,.095,.12,.014);vent(k,-.6525,.872,Z+.0275,.082,.047,{rows:6,cols:4,wheel:1,lean:.21})
 const band=(x,w,y,h,d=.03)=>k.box('soft',lower,x,y,Z-.02+d/2,w,h,.05+d,.012)
 band(.4,.47,.757,.115,.035);band(.4,.47,.687,.03,.012);k.box('hard',0x050607,.166,.75,Z+.01,.003,.13,.05);band(.65,.05,.757,.12,.03)
 k.cyl('soft',lower,.38,.768,Z+.034,.0225,.006);k.cyl('metal',CHROME,.38,.768,Z+.039,.0125,.007);k.cyl('dull',0x54585c,.38,.768,Z+.0432,.0072,.002);k.box('hard',0x101113,.38,.768,Z+.0445,.0014,.008,.0006)
 band(-.27,.87,.806,.022,.03);band(-.27,.87,.7,.022,.025);band(-.685,.05,.75,.1,.02);band(.135,.06,.75,.13,.02)
 // Lights to the left, then a black panel that goes on behind the wheel.
 k.box('hard',0x101215,-.28,.753,Z+.0,.76,.084,.05,.004)
 sheet.plate(k,54,76,7,p=>{p.fall('#1b1d20','#131417',0,0,54,76,1.5);p.edge('#2c2f33',2,2,50,72,1.5);p.text('0',13,14,6.5);p.sign('park',27,13,1.05);p.sign('beam',43,14,1.05);p.sign('sun',45,66,.8)},-.622,.753,Z+.0258)
 wing(k,sheet,-.622,.748,Z+.026,.0155,-.6)
 k.box('hard',0x090a0d,-.586,.75,Z+.029,.01,.057,.008,.001)
 thumb(k,-.586,.75,Z+.032,.037)
 // The ignition barrel is to the right of the steering column.
 k.cyl('hard',0x060708,-.245,.752,Z+.028,.022,.01)
 k.cyl('dull',0xa5a7a8,-.245,.752,Z+.034,.0175,.006)
 k.cyl('hard',0x373939,-.245,.752,Z+.038,.012,.003)
 k.box('hard',0x080909,-.245,.752,Z+.04,.0026,.016,.0012,0,0,0,.42)
 for(let i=0;i<4;i++)i===1?rocker(k,sheet,-.57+i*.031,.753,Z+.027,.023,.046,'fog'):blank(k,-.57+i*.031,.753,Z+.027,.027,.056)
 blank(k,-.186,.753,Z+.027,.024,.048)
 rocker(k,sheet,-.156,.753,Z+.027,.024,.048,'rear',{sign:'#bcdbc7'})
 k.box('gloss',0x581914,-.156,.767,Z+.036,.013,.005,.004,.001)
 // Controls and radio turn toward the driver as one assembly.
 const panel=Z+.017
 k.at(-.095,0,panel,0,-.093,0,()=>k.at(.095,0,-panel,0,0,0,()=>{
 k.box('hard',0x111317,.005,.752,Z+.009,.182,.087,.029,.004)
 k.box('hard',0x08090a,-.053,.753,Z+.0255,.044,.062,.004,.001);sheet.plate(k,42,60,7,p=>{p.fall('#191b1e','#121316',0,0,42,60,1);p.sign('fan',8,10,1.1);for(let i=0;i<5;i++)p.text(String(i),...p.spot(21,34,17,-90+i*45),5.4)},-.053,.753,Z+.0278);wing(k,sheet,-.053,.749,Z+.028,.0142,-.8)
 // 1987 brochure p. 17. The face-to-foot and foot-to-screen
 // triangles taper in opposite directions. The heat scale is red.
 sheet.plate(k,112,62,7,(p,w,h)=>{
  p.fall('#191b1e','#101113',0,0,w,h,1)
  p.edge('#464a49',.5,.5,w-1,h-1,1,.6)
  p.sign('face',10,8,1.25);p.sign('feet',55,8,1.25);p.sign('screen',101,8,1.25)
  for(const u of [16,61]){
   p.ink('#dadad3',[u,5,u+34,5,u+34,11,u,11],.6,true)
   p.ink('#dadad3',u===16?[u,5,u+34,11]:[u,11,u+34,5],.75)
  }
  for(const y of [21,49]){
   p.fill('#050607',6,y-4,100,8,1.5)
   p.line('#414346',[6,y+4,106,y+4],.75)
  }
  for(let j=0;j<28;j++){
   const x=8+j*3.48
   p.ink(p.lit?'#f25938':'#bf382c',[x,31,x,38],.55+j*.097)
  }
 },.037,.753,Z+.0258)
 for(const [x,y] of [[.039,.763],[.041,.735]]){
  k.box('hard',0x050607,x,y,Z+.034,.0125,.015,.017,.002)
  k.box('hard',0x292c2e,x,y,Z+.042,.01,.014,.004,.001)
  k.box('hard',0xe2e6dc,x,y,Z+.0442,.0013,.009,.0007)
 }
 // The console: radio, pocket and ashtray between two coloured sides.
 for(const s of [-1,1])k.box('soft',lower,.004+s*.1155,.6,Z+.005,.03,.24,.11,.012)
 k.box('hard',0x101215,.004,.6,Z-.0,.202,.23,.07,.004);radio(k,sheet,.004,.668,Z+.037,.182,.054,'cr700')
 // Storage above the five-band equaliser. The left-hand lighter
 // shares the same face as the sliders, below the receiver.
 k.box('hard',0x060708,.004,.621,Z+.037,.18,.029,.004)
 k.box('hard',0x181a1d,.004,.606,Z+.05,.185,.004,.03,.001)
 k.box('hard',0x111315,.016,.579,Z+.047,.148,.051,.038,.002)
 sheet.plate(k,143,45,5,p=>{
  p.fall('#222528','#141619',0,0,143,45,1)
  for(let j=0;j<5;j++)p.text(['60Hz','250Hz','1kHz','3.5kHz','10kHz'][j],13+j*21,5,3.8)
  for(let j=-2;j<=2;j++)p.line('#4b5155',[5,22+5*j,106,22+5*j],.55)
  for(let j=0;j<5;j++)p.fill('#060809',11+j*21,9,4,26)
  p.text('VOLVO',125,6,5,'#c7c9c3',{font:serif})
  p.text('EQ-2111',17,39,3.5)
 },.016,.579,Z+.0665)
 for(let j=0;j<5;j++){
  const x=-.0425+.021*j,y=.58+[.004,0,-.003,0,.003][j]
  k.box('hard',0x25272a,x,y,Z+.072,.014,.009,.013,.001)
  k.box('dull',0xa2a5a1,x,y,Z+.079,.011,.001,.001)
 }
 k.cyl('hard',0x202327,.07,.577,Z+.074,.009,.016)
 k.box('hard',0x15171a,-.076,.579,Z+.05,.03,.05,.038,.002)
 k.ring('dull',0x868888,-.076,.579,Z+.07,.012,.0014)
 k.cyl('hard',0x0c0e10,-.076,.579,Z+.076,.0105,.017)
 sheet.plate(k,16,16,6,p=>{p.disc('#141618',8,8,8);p.sign('lighter',8,8,1.5)},-.076,.579,Z+.085)
 k.box('hard',0x17191c,.004,.524,Z+.036,.182,.066,.012,.006);k.box('hard',0x0a0b0d,.004,.5485,Z+.0425,.074,.02,.004,.006)
 }))
 c.tunnel({y:.45,w:.2,from:Z+.03,colour:lower,carpet:c.carpet})
 // The ZF gate on the saloon has a separate 3 position.
 const zf=c.model===744&&!boost
 selector(k,sheet,{y:.47,z:-.19,labels:zf?['P','R','N','D','3','2','1']:['P','R','N','D','2','1'],knob:'square',tilt:.15,w:.13,l:.24})

 k.box('soft',lower,.0,.545,.17,.15,.09,.32,.03)
 c.under({y:.69,face:Z+.0,colour:lower});pedals(k,{z:Z-.13})
 k.at(-.365,.79,Z+.05,-.4,0,0,()=>k.box('hard',0x121417,0,-.014,.03,.105,.08,.13,.02))
 c.column({x:-.365,y:.862,z:-.22,tilt:-.24,r:.188,stalk:0x1b1e22,flat:true})
 c.wheel=(q,s)=>padWheel(q,s,{r:.188,badge:boost?'turbo':'VOLVO'})
 c.doors({colour:lower,inlay:cloth,style:740,belt:ap.belt,upper:lower})
}

// Keep the lens, printing, lamps and live needles in the same frame.
function cluster(k,x,y,z,ratio,draw){
 k.at(x,y,z,0,0,0,()=>{
  k.frame.scale({x:ratio,y:ratio,z:ratio})
  k.at(-x,-y,-z,0,0,0,draw)
 })
}

// ── 940 and 945, 1994 ──
function nine(c){
 const {k,sheet,ap,charged:boost,lower,upper,cloth}=c,Z=-.455
 c.pad({top:.93,face:Z-.014,drop:.012,colour:upper,pod:[-.592,-.134]})
 // The recessed speaker grilles stop short of the demister slots.
 for(const s of [-1,1]){
  k.box('soft',upper,s*.618,.9305,Z-.12,.143,.011,.103,.005)
  k.box('hard',0x16191c,s*.618,.936,Z-.12,.131,.002,.092,.001)
  for(let j=-10;j<=10;j++)k.box('hard',0x2a2e33,s*.618,.937,Z-.12+j*.004,.121,.0018,.0021)
 }
 k.box('soft',upper,.278,.871,Z-.045,.822,.096,.09,.014);k.box('soft',upper,-.652,.871,Z-.045,.12,.096,.1,.016)
 // Two independently adjustable vents, separated by a slim bright edge.
 k.box('hard',0x111316,.0285,.872,Z,.288,.068,.019,.004)
 for(const s of [-1,1]){
  const x=.0285+s*.065
  vent(k,x,.872,Z+.013,.123,.048,{rows:6,cols:7,lip:.003,tab:false})
  k.box('hard',0x3c4045,x,.872,Z+.018,.024,.005,.009,.002)
  thumb(k,.0285+s*.136,.872,Z+.016,.037)
 }
 k.box('dull',0x676c72,.0285,.872,Z+.017,.002,.052,.001)
 vent(k,.557,.872,Z+.013,.118,.046,{rows:7,cols:6,tab:false});vent(k,-.633,.872,Z+.008,.068,.05,{rows:7,cols:3,wheel:1})
 // One wide arch over the instruments, with sloping corners.
 const arch=(w,h,y)=>{
  const edge=[[w,0],[w-.001,.31],[w-.007,.41],[w-.024,.61],[w-.046,.81],[w-.068,.944],[w-.082,.986],[w-.098,1]]
  return [...edge.map(([x,t])=>[-x,y+t*h]),...edge.reverse().map(([x,t])=>[x,y+t*h])]
 },mid=-.363
 k.at(mid,0,0,0,0,0,()=>{
  const outer=arch(.232,.176,.818),inner=arch(.2065,.15,.824)
  k.skin('soft',upper,[[-.11,0],[.045,0],[.056,-.004]].map(([z,d])=>outer.map(([x,y],i)=>[x*(1+d),y+d,Z+z])));k.skin('soft',upper,[[.056,0],[.05,1]].map(([z,t])=>outer.map(([x,y],i)=>[mix(x,inner[i][0],t),mix(y-.004,inner[i][1],t),Z+z])))
  k.skin('hard',0x0f1114,inner.map(([x,y])=>[[x,y,Z-.054],[x,.82,Z-.054]]))
  k.skin('hard',0x121417,[.05,-.055].map(z=>inner.map(([x,y])=>[x*(z<0?.985:1),y,Z+z])));k.box('hard',0x15171a,0,.8255,Z-.0,.412,.007,.115,.002);k.box('hard',0x08090a,0,.895,Z-.06,.345,.134,.01)
 })
 // Pull the dials forward of the deep hood so its rolled edge leaves
 // the top of the 120 km/h mark visible from the standard seat.
 cluster(k,mid,.893,Z-.018,.825,()=>c.gauges900(k,Z-.018,mid))
 const band=(x,w,y,h,d=.02)=>k.box('soft',lower,x,y,Z-.02+d/2,w,h,.05+d,.013)
 band(.405,.475,.752,.128,.034);k.box('hard',0x0a0b0d,.166,.752,Z+.012,.0028,.13,.05);band(.66,.055,.752,.13,.03);k.box('soft',lower,.41,.682,Z-.0,.5,.022,.06,.008)
 k.cyl('soft',lower,.383,.776,Z+.032,.025,.007);k.cyl('hard',0x1a1c1f,.383,.776,Z+.0355,.0165,.006);k.cyl('dull',0x7e8387,.383,.776,Z+.0395,.0092,.004)
 k.box('hard',0x090a0b,.383,.776,Z+.0417,.0021,.011,.0008,.0003)
 band(-.28,.86,.806,.02,.03);band(-.28,.86,.698,.026,.022);band(-.69,.05,.75,.11,.02);band(.132,.06,.75,.14,.02)
 k.box('hard',0x101215,-.28,.753,Z+.0,.76,.084,.05,.005)
 sheet.plate(k,54,76,7,p=>{p.fall('#1b1d20','#131417',0,0,54,76,1.5);p.edge('#2c2f33',2,2,50,72,1.5);p.text('0',12,15,6.5);p.sign('park',26,13,1.05);p.sign('beam',42,14,1.05);p.sign('sun',45,66,.8)},-.622,.753,Z+.0258);wing(k,sheet,-.622,.746,Z+.026,.0165,.75)
 rocker(k,sheet,-.562,.753,Z+.027,.024,.046,'fog');blank(k,-.532,.753,Z+.027,.026,.056);k.box('hard',0x15171a,-.503,.753,Z+.026,.026,.056,.005,.001);sheet.plate(k,24,54,7,p=>{p.fall('#191b1e','#121316',0,0,24,54);p.sign('sun',12,9,1);p.fill('#050607',10,18,4,30,1);p.ink('#e6e8e2',[12,20,12,46],.8)},-.503,.753,Z+.0288);k.box('hard',0x24272b,-.503,.757,Z+.032,.016,.006,.009,.002)
 rocker(k,sheet,-.124,.753,Z+.027,.022,.046,'rear')
 // A gauge beside the heater: boost on the turbo, otherwise the air outside.
 k.box('hard',0x0a0b0d,-.193,.753,Z+.026,.054,.062,.004,.001);k.at(-.193,.753,Z+.0286,0,0,0,()=>boost?c.boost(k,.0225):c.outside(k,.0225))
 sheet.plate(k,184,64,6.5,(p,w,h)=>{
  p.fall('#1a1c1f','#121316',0,0,w,h,1.5);p.edge('#2c2f33',1.5,1.5,w-3,h-3,1.5)
  for(const x of [34,92,150])p.rim('#787d80',x,35,17.6,.55)
  for(let j=0;j<6;j++)p.text(String(j),...p.spot(34,35,22.5,-90+j*36),5.5)
  p.sign('fan',34,57,.95)
  for(const [a,icon] of [[-90,'face'],[0,'screen'],[90,'feet'],[180,'feet']])p.sign(icon,...p.spot(92,35,23,a),1)
  p.arc('#4b86ff',150,35,21,-90,-2,2.5);p.arc('#ff4632',150,35,21,2,90,2.5)
  p.ink('#eceee6',[150,12,150,16],.8)
 },.004,.753,Z+.0258)
 for(const [x,a] of [[-.054,PI/10],[.004,0],[.062,-.86]])wing(k,sheet,x,.75,Z+.026,.0148,a)
 // Manual A/C has two separate recessed buttons below the three dials.
 for(const x of [-.025,.033]){
  k.box('hard',0x08090a,x,.734,Z+.027,.016,.016,.004,.0015)
  k.box('hard',0x25282b,x,.734,Z+.031,.013,.013,.006,.0014)
  sheet.plate(k,11,11,7,p=>{
   p.fill('#25282b',0,0,11,11)
   if(x<0){
    p.arc('#e7e9e3',5.5,5.5,3.3,44,338,.75)
    p.solid('#e7e9e3',[3,1.1,6.1,2.1,3.6,4.2])
   }else{p.text('AC',5.5,3.5,3.8);p.text('OFF',5.5,7.7,3.7)}
  },x,.734,Z+.0345)
 }
 for(const s of [-1,1])k.box('soft',lower,.004+s*.117,.6,Z+.01,.034,.25,.12,.014)
 k.box('hard',0x101215,.004,.6,Z-.0,.204,.24,.07,.004);radio(k,sheet,.004,.668,Z+.037,.184,.054,'sc')
 // Open shelf, ashtray pull and lighter below the radio.
 k.box('hard',0x060708,.004,.606,Z+.035,.18,.04,.003,.001)
 for(const sign of [-1,1])k.box('hard',0x24272b,.004+sign*.09,.606,Z+.043,.004,.045,.02,.0015)
 k.box('hard',0x282b30,.004,.585,Z+.044,.184,.006,.021,.002)
 k.box('hard',0x17191c,.004,.543,Z+.034,.182,.066,.012,.004)
 k.box('hard',0x25282c,.019,.555,Z+.044,.119,.012,.013,.003)
 k.cyl('dull',0x64686b,-.062,.55,Z+.043,.013,.006)
 k.cyl('hard',0x111215,-.062,.55,Z+.05,.011,.012)
 sheet.plate(k,13,13,6,p=>{
  p.fill('#111215',0,0,13,13)
  if(!p.lit)p.sign('lighter',6.5,6.5,1.52,'#b3b6b8')
 },-.062,.55,Z+.0564)
 c.tunnel({y:.45,w:.2,from:Z+.03,colour:lower,carpet:c.carpet});selector(k,sheet,{y:.47,z:-.19,knob:'r',tilt:.15,w:.13,l:.24});rocker(new_lie(k),sheet,-.03,-.005,.47,.03,.03,null);rocker(new_lie(k),sheet,.03,-.005,.47,.03,.03,null)
 c.under({y:.69,face:Z+.0,colour:lower});pedals(k,{z:Z-.13})
 k.at(-.365,.79,Z+.05,-.4,0,0,()=>k.box('hard',0x1a1c20,0,-.014,.03,.11,.08,.13,.02))
 c.column({x:-.365,y:.862,z:-.22,tilt:-.24,r:.188,stalk:0x1b1e22,flat:true})
 c.wheel=(q,s)=>{
  padWheel(q,s,{r:.188,airbag:true})
  q.box('hard',0x0d0e10,0,-.067,.033,.178,.002,.003,.0008)
  for(const sign of [-1,1]){
   q.tube('hard',0x111315,[[sign*.084,.054,.035],[sign*.091,.005,.039],[sign*.097,-.048,.037],[sign*.094,-.067,.024]],.00105)
  }
 }
 c.doors({colour:lower,inlay:cloth,style:940,belt:ap.belt,upper:lower})
}
const new_lie=k=>{const f=k.frame.clone().multiply(k.frame.clone().identity().makeRotationX(-PI/2).setPosition(0,0,-.03)),old=k.frame,q=Object.create(k);q.frame=f;return q}

// ── 850 and 855, 1994 ──
function eight(c){
 const {k,sheet,ap,lower,upper,cloth}=c,Z=-.475
 c.pad({top:.955,face:Z-.02,drop:.02,colour:upper})
 // The broad soft brow runs from the door, over the dials, to the centre vents.
 const brow=[[-.7,.905],[-.66,.93],[-.585,.956],[-.5,.982],[-.4,.99],[-.25,.988],[-.08,.976],[.085,.955],[.117,.944],[.127,.92]]
 k.skin('soft',upper,[[-.2,-.012],[-.05,.0],[.03,.0],[.058,-.006],[.066,-.016]].map(([z,d])=>brow.map(([x,y])=>[x,y+d,Z+z])))
 k.skin('soft',upper,[[.066,0],[.062,1],[-.03,1]].map(([z,t])=>brow.map(([x,y])=>[mix(x,x*.985-.003,t),y-.016-t*.012,Z+z])))
 // Close the vertical return under the brow, behind the vents and cluster.
 k.skin('hard',0x17191d,brow.map(([x,y])=>[[x*.985-.003,y-.028,Z-.03],[x*.985-.003,.907,Z-.023]]))
 for(const x of [-.703,.1235])k.box('soft',upper,x,.83,Z+.018,.02,.19,.09,.008)
 k.box('hard',0x17191d,-.29,.82,Z-.012,.83,.24,.03,.004)
 for(const s of [-1,1]){
  k.box('soft',upper,s*.626,.956,Z-.175,.131,.009,.101,.004)
  k.box('hard',0x1b1e21,s*.626,.9605,Z-.175,.116,.002,.088,.001)
  for(let i=-9;i<=9;i++)k.box('hard',0x363a40,s*.626,.962,Z-.175+i*.0043,.112,.002,.0022)
 }
 cluster(k,-.355,.851,Z+.0055,.875,()=>c.gauges850(k,Z+.0055,-.355))
 // Two vents above one another by the door, with the light switches beside.
 for(const y of [.858,.782]){vent(k,-.647,y,Z+.026,.079,.058,{rows:5,cols:6,wheel:1});k.box('hard',0x202328,-.64,y,Z+.008,.118,.071,.018,.003)}
 k.box('hard',0x15171b,-.558,.82,Z+.008,.05,.146,.014,.003);rocker(k,sheet,-.558,.86,Z+.018,.024,.043,'fog')
 sheet.plate(k,46,60,5.5,p=>{p.fall('#1c1e22','#131418',0,0,46,60,1);p.text('0',7,34,6);p.sign('park',13,13,1);p.sign('beam',34,12,1);p.sign('sun',38,52,.8)},-.558,.778,Z+.0155);wing(k,sheet,-.558,.774,Z+.016,.0152,.5);for(const x of [-.513,-.484])blank(k,x,.761,Z+.016,.026,.056)
 // Hazard lights, air mix and the two centre vents.
 k.box('hard',0x202328,-.022,.86,Z+.008,.29,.094,.02,.003);k.box('hard',0x07080a,-.177,.86,Z+.0,.034,.09,.03,.002)
 k.box('hard',0x1c1f23,-.171,.878,Z+.019,.027,.022,.008,.002);sheet.plate(k,24,19,8,p=>{p.fill('#2a1416',0,0,24,19,1);p.sign('hazard',12,10,1.7,'#ff4a3c')},-.171,.878,Z+.0236);k.box('hard',0xa3161c,-.171,.846,Z+.021,.026,.036,.012,.003)
 k.box('hard',0x1a1d21,-.1405,.86,Z+.0165,.02,.066,.006,.002);sheet.plate(k,18,10,9,p=>{p.fill('#1a1d21',0,0,18,10);p.text('AIRMIX',9,5,4)},-.1405,.8895,Z+.0202);thumb(k,-.1405,.856,Z+.021,.05)
 vent(k,-.0575,.859,Z+.021,.09,.06,{rows:5,cols:6,wheel:-1});vent(k,.0405,.859,Z+.021,.09,.06,{rows:5,cols:6,wheel:1})
 // The lower half stands a little proud and is lighter.
 k.box('hard',0x202328,-.004,.757,Z+.012,.232,.09,.024,.003);rocker(k,sheet,-.139,.77,Z+.02,.027,.046,'rear');k.box('hard',0x15171b,-.205,.765,Z+.006,.1,.06,.02,.003)
 for(let j=0;j<3;j++)blank(k,-.228+j*.029,.767,Z+.018,.027,.05)
 // ECC, European temperature markings. Two independent selectors and
 // a single air distributor above the fan slide, REC and AC keys.
 sheet.plate(k,216,82,6.4,(p,w,h)=>{
  p.fall('#1e2125','#16181b',0,0,w,h,1.5);p.edge('#33373c',1.5,1.5,w-3,h-3,1.5)
  for(const x of [34,176]){
   p.rim('#62676b',x,32,19.5,.4);p.arc('#c5c7c5',x,32,23,10,169,.6)
   for(let i=0;i<=12;i++){
    const a=-162+12*i
    if(i%3===0)p.text(String(16+i),...p.spot(x,32,23,a),5.3)
    else p.ink('#e1e3db',[...p.spot(x,32,23,a-.5),...p.spot(x,32,23,a+.5)],1.15)
   }
   p.arc('#549cf1',x,32,23,175,185,1.6);p.arc('#ff5741',x,32,23,-5,5,1.6)
  }
  p.rim('#3f444a',106,34,25,.5);p.text('AUT',76,34,4.8)
  for(const [a,icon] of [[-45,'face'],[0,'screen'],[45,'screen'],[90,'face'],[135,'feet'],[180,'feet'],[225,'feet']])p.sign(icon,...p.spot(106,34,29,a),.94)
  p.text('AUT',13,63,4.6);p.text('0',23,63,4.8);p.ink('#e0e3e0',[29,63,58,62,58,64,29,63],.45)
  p.sign('fan',63,63,.98);p.fill('#050607',8,70,56,5,1.5)
  for(let i=0;i<8;i++)p.disc('#92989b',...p.spot(106,34,29,i*45+22.5),.75)
  for(const [x,label] of [[150,'REC'],[188,'AC']]){
   p.text(label,x,62,4.6);p.fill('#060709',x-15,67,30,11,1);p.disc(x===150?'#63513a':'#58946a',x-13,62,1.1)
  }
 },-.004,.757,Z+.0244)
 wing(k,sheet,-.078,.766,Z+.0245,.0165,1.57);wing(k,sheet,-.006,.764,Z+.0245,.0215,.785);wing(k,sheet,.064,.766,Z+.0245,.0165,1.57)
 for(const x of [.038,.076]){
  k.box('hard',0x25282d,x,.7255,Z+.029,.027,.009,.012,.002)
  k.box('hard',0x111215,x,.7255,Z+.035,.001,.008,.001)
  if(x===.076)sheet.plate(k,24,7,7,p=>{
   p.fill('#25282d',0,0,24,7);p.text('OFF',5.5,3.6,3.5);p.text('AUT',18.5,3.6,3.5)
  },x,.7255,Z+.0357)
 }
 k.box('hard',0x25282d,-.089,.7255,Z+.029,.015,.011,.012,.002)
 k.box('hard',0xd6d7d2,-.089,.727,Z+.035,.001,.006,.001)
 for(const x of [-.126,.119])k.box('soft',lower,x,.635,Z+.007,.018,.157,.075,.009)
 k.box('hard',0x16181c,-.002,.65,Z-.0,.226,.18,.05,.004);radio(k,sheet,-.002,.651,Z+.0265,.184,.103,'sc850')
 k.box('hard',0x1b1e22,-.002,.577,Z+.032,.2,.022,.03,.005)
 sheet.plate(k,30,7,8,p=>{p.fill('#1b1e22',0,0,30,7);p.text('PUSH',15,3.8,4.2)},-.002,.577,Z+.0474)
 // The passenger's side: a light band with the lid of the glovebox.
 k.box('soft',upper,.42,.872,Z-.04,.6,.12,.07,.02);vent(k,.633,.898,Z-.0,.066,.042,{rows:5,cols:4});k.box('hard',0x0c0d0f,.42,.822,Z-.0,.58,.003,.02)
 k.box('soft',lower,.43,.752,Z-.012,.57,.134,.09,.03);k.box('hard',0x0e1012,.193,.785,Z+.0335,.064,.045,.004,.003);k.box('hard',0x24272c,.184,.787,Z+.0375,.037,.026,.01,.004);k.cyl('dull',0x8b9094,.2125,.787,Z+.0365,.006,.004)
 k.box('hard',0x111315,.2125,.787,Z+.0387,.0015,.008,.0009,.0003)
 k.box('soft',lower,-.42,.712,Z+.02,.57,.04,.1,.018);k.box('soft',lower,-.717,.76,Z+.0,.05,.2,.1,.02)
 c.tunnel({y:.44,w:.24,from:Z+.05,colour:lower,carpet:c.carpet});selector(k,sheet,{x:.0,y:.462,z:-.2,labels:['P','R','N','D','3','L'],knob:'r',tilt:.1,w:.12,l:.22})
 k.at(-.079,.466,-.2,-PI/2,0,0,()=>{
  k.box('hard',0x121416,0,0,-.01,.039,.098,.026,.005)
  for(const [i,t] of ['W','E','S'].entries()){
   const v=.029-i*.029
   k.box('hard',0x202328,0,v,.004,.028,.026,.007,.002)
   sheet.plate(k,24,22,6,p=>{
    p.fill('#181a1e',0,0,24,22);p.text(t,12,9,8)
    p.fill(t==='E'?'#cb9739':'#3a2c14',8,16.5,8,2,.6)
   },0,v,.0077)
  }
 })
 c.under({y:.70,face:Z+.02,colour:lower});pedals(k,{z:Z-.1})
 k.at(-.365,.775,Z+.07,-.36,0,0,()=>k.box('hard',0x1a1c20,0,-.012,.02,.12,.085,.12,.026))
 c.column({x:-.365,y:.838,z:-.22,tilt:-.26,r:.187,stalk:0x15171a})
 c.wheel=(q,s)=>{
  // The SRS pad flares into the four spokes on both sides.
  wheelRim(q,.187,.0165,{thumb:.3})
  // The leather joints follow the flared sections in the moulding.
  for(const sign of [-1,1]){
   spoke(q,sign,[
    [.068,.01,.021,0,.038,.012],[.099,.008,.017,0,.03,.013],
    [.122,.013,.008,0,.018,.012],[.15,.016,.005,0,.015,.013],
    [.164,.017,.003,-.002,.018,.014],[.183,.018,0,-.003,.033,.016]
   ],{joint:2})
   spoke(q,sign,[
    [.064,-.054,.02,.028,.012,.014],[.081,-.089,.013,.022,.01,.013],
    [.095,-.12,.006,.019,.009,.012],[.105,-.142,.002,.023,.014,.014],
    [.112,-.147,0,.03,.021,.015]
   ],{joint:2})
  }
  q.slab('soft',0x222528,[
   [-.095,.032],[-.077,.046],[-.05,.053],[0,.055],[.05,.053],[.077,.046],[.095,.032],
   [.086,-.021],[.088,-.078],[.068,-.095],[.048,-.079],[.023,-.074],
   [-.023,-.074],[-.048,-.079],[-.068,-.095],[-.088,-.078],[-.086,-.021]
  ],.004,.026,.008)
  q.box('hard',0x0c0d0e,0,-.006,.038,.176,.0015,.0014,.0005)
  q.box('hard',0x101112,0,.026,.039,.056,.021,.005,.002)
  s.plate(q,48,15,8,p=>{
   p.fill('#101112',0,0,48,15);p.edge('#8d9193',.7,.7,46.6,13.6,1.7,.74)
   p.text('VOLVO',24,7.8,8.5,'#c4c6c7',{font:serif,weight:700,wide:1.16,dark:true})
  },0,.026,.0419)
  s.plate(q,26,13,7,p=>{
   p.text('S R S',13,4,5.9,'#424549',{dark:true})
   p.text('AIRBAG',13,10,4.7,'#424549',{dark:true})
  },0,-.035,.0386)
 }
 c.doors({colour:lower,inlay:cloth,style:850,belt:ap.belt,upper:upper})
}

// ── 144 and 145, 1971 ──
function early(c){
 const {k,sheet,ap,cloth,charged:boost}=c,Z=-.5,dark=0x131416
 c.pad({top:.984,face:Z+.02,drop:-.045,colour:dark,round:.03})
 // One long band between a thin bright line above and one below.
 k.box('soft',dark,0,.975,Z-.01,1.36,.028,.075,.013);k.box('soft',dark,0,.812,Z+.006,1.36,.062,.1,.022)
 for(const s of [-1,1])k.box('soft',dark,s*.665,.9,Z-.0,.05,.2,.09,.02)
 k.at(0,.904,Z,-.14,0,0,()=>{
  k.box('hard',0x101114,0,0,-.012,1.29,.125,.02,.003)
  // The bright trim turns the rounded corners by each front door.
  for(const side of [-1,1]){
   const edge=range(16,i=>{
    const a=PI*(i/15-.5),y=.034*(i<8?-1:1)+.018*sin(a)
    return [side*(.618+.018*cos(a)),y,.0014]
   })
   k.skin('metal',0xc6c7bd,edge.map(([x,y,z])=>[[x,y,z],[x*.995,y*.95,z]]))
   for(const t of [-1,1])k.box('metal',0xc6c7bd,side*.31,t*.051,.0014,.62,.0023,.002)
  }
  // TP 756/764, p. 6. The estate has its own rear wiper pull below
  // the windscreen wipers. The choke is a vertical paddle on both.
  const pull=(x,y,name)=>{
   k.cyl('metal',CHROME,x,y,.004,.0145,.01,'z',.0122)
   k.cyl('gloss',0x0c0d0e,x,y,.018,.0105,.027,'z',.0138)
   k.cyl('gloss',0x0a0b0c,x,y,.033,.0147,.005)
   if(name==='CHOKE'){
    k.box('hard',0x101114,x,y,.041,.013,.044,.011,.004)
    sheet.plate(k,11,37,8,p=>[...name].forEach((t,i)=>p.text(t,5.5,5+i*6.7,6)),x,y,.0468)
   }else if(name)sheet.plate(k,25,25,9,p=>{
    p.disc('#0b0c0e',12.5,12.5,12.5)
    if(p.lit)return
    p.rim('#393939',12.5,12.5,12,.5)
    if(name==='WARNING'||name==='REAR DEFR'){
     p.disc(name==='WARNING'?'#75271d':'#a8935b',12.5,12.5,3.3)
     p.c.translate(12.5,12.5)
     ;[...name].forEach((t,i)=>{p.c.save();p.c.rotate((i-(name.length-1)/2)*.43);p.text(t,0,-9.2,4.6);p.c.restore()})
    }else if(name==='wiper'){
     // 1971 washer and wiper pictogram, TP 764, page 7.
     p.ink('#eceae4',[9,6,2,12.5,9,19,9,6],.9)
     p.ink('#eceae4',[13,4,13,21],1.6)
     for(const a of [-1,0,1])for(const w of [16,20])p.ink('#eceae4',[w,12.5+a*(w-12)*.7,w+2,12.5+a*(w-10)*.7],1)
    }else if(name==='beam'){
     for(const v of [7,17]){
      p.solid('#eceae4',[5,v-1,8,v-3,11,v-3,11,v+3,8,v+3,5,v+1])
      for(const f of [-1,0,1])p.ink('#eceae4',[12.5,v+f*2,20,v+f*3],.95)
     }
    }else if(name==='lighter'){
     p.ink('#ebece6',[7,17,18,10],2.2)
     p.ink('#ebece6',[7,14,5,11,6,6,9,11,7,14],.75)
    }else p.sign(name,12.5,12.5,2)
   },x,y,.0358)
  }
  pull(-.611,.001,'wiper')
  if(c.model===145)pull(-.59,-.034,'')
  pull(-.564,0,'CHOKE');pull(-.525,0,'beam')
  c.ribbon140(k,-.357)
  pull(-.543,-.033,'REAR DEFR')
  pull(-.14,.002,'fan');pull(-.14,.035,'WARNING');pull(-.09,.002,'lighter')
  for(const [i,t] of ['TEMP','DEFR','FLOOR'].entries()){
   const x=-.042+i*.03
   k.box('hard',0x050607,x,-.006,0,.017,.073,.006,.003)
   k.cyl('gloss',0x111316,x,-.006,-.024,.036,.012,'x')
   // A red strip grows from the top as each knurled roller is turned.
   sheet.plate(k,15,66,7,p=>{
    p.fall('#121416','#353638',0,0,15,66)
    for(let j=0;j<22;j++)p.line('#626164',[1,j*3+1,14,j*3+1],.76)
    p.fill('#aaa99a',5.8,1,3.4,64);p.fill('#bd3125',5.8,1,3.4,[41,31,13][i])
   },x,-.006,.0125)
   sheet.plate(k,26,9,9,p=>{p.fill('#17191a',0,0,26,9);p.edge('#8b8b83',.4,.4,25,8,1,.65);p.text(t,13,4.7,5.2,'#efece6',{font:square,dark:true})},x,.042,.001)
  }
  k.box('hard',0x090a0b,.072,-.004,-.001,.063,.058,.006,.002);k.box('hard',0x17191c,.072,-.004,.003,.054,.047,.004,.003)
  // Ashtray with a recessed rectangular finger pull. Keep a narrow
  // strip of the dashboard between the ashtray and the radio bezel.
  k.box('hard',0x050608,.072,-.004,.006,.043,.033,.004,.0015)
  k.box('dull',0x858582,.072,-.004,.01,.044,.003,.008,.001)
  k.box('metal',0xabb0ae,.201,-.002,-.001,.168,.053,.008,.003)
  radio(k,sheet,.201,-.002,.004,.158,.043,'old')
  for(const side of [-1,1])k.ring('metal',0x8a8e8f,.201+side*.0625,-.002,.014,.0122,.0012)
  // Handle over the loudspeaker grille.
  sheet.plate(k,171,76,4,(p,w,h)=>{
   p.fill('#101113',0,0,w,h,2)
   for(let i=0;i<31;i++)for(let j=0;j<14;j++)p.disc('#030303',5+i*5.3,4+j*5.2,1.36)
  },.48,0,-.0015)
  for(const x of [.36,.594]){
   k.box('hard',0x26282a,x,0,.001,.031,.034,.009,.004)
   k.box('hard',0x101214,x,0,.006,.024,.027,.005,.002)
  }
  k.tube('soft',dark,[[.36,0,0],[.37,0,.025],[.396,0,.036],[.559,0,.036],[.584,0,.025],[.594,0,0]],.0115)
 })
 if(boost)k.at(-.02,1.018,Z-.03,-.25,0,0,()=>{k.cyl('gloss',0x0c0d0f,0,0,-.012,.0285,.05);k.ring('metal',CHROME,0,0,.013,.0275,.0018);k.at(0,0,.0135,0,0,0,()=>c.boost(k,.0262))})
 // On the tunnel: a clock that looks up, two rockers and a small tray.
 c.tunnel({y:.4,w:.2,from:Z+.06,colour:0x121315,carpet:0x3b241a});k.at(0,.45,-.33,-.75,0,0,()=>{k.box('soft',dark,0,0,-.02,.13,.12,.06,.02);k.cyl('gloss',0x0b0c0e,0,.006,.012,.039,.012);k.ring('metal',CHROME,0,.006,.018,.0385,.0022);k.at(0,.006,.0185,0,0,0,()=>c.clock(k,.0365,{}))})
 k.at(0,.436,-.23,-1.2,0,0,()=>{k.box('hard',0x141518,0,0,-.006,.11,.066,.014,.004);for(const x of [-.03,0])rocker(k,sheet,x,0,.002,.024,.04,x?'rear':'fog');blank(k,.031,0,.002,.028,.046)})
 c.under({y:.79,face:Z+.02,colour:0x0e0f11});pedals(k,{z:Z-.09,y:.4})
 // The bonnet release sits in a small recess, above the outboard
 // fresh air tabs (TP 764, controls 16, 17 and 27).
 k.box('soft',0x121314,-.597,.764,Z+.013,.087,.063,.02,.008)
 k.box('hard',0x070809,-.597,.764,Z+.024,.07,.046,.006,.003)
 k.cyl('dull',0x777977,-.597,.764,Z+.039,.006,.028)
 k.box('hard',0x1e1f21,-.597,.764,Z+.055,.057,.015,.013,.005)
 for(const side of [-1,1]){
  const x=side*.627
  k.box('hard',0x17181a,x,.71,Z-.035,.008,.075,.009)
  k.box('dull',0x5c5b5a,x,.681,Z-.028,.026,.021,.009,.002)
  k.box('hard',0x17181a,x,.681,Z-.023,.022,.017,.004,.001)
  for(let j=-1;j<=1;j++)k.box('dull',0x424340,x+j*.005,.681,Z-.02,.0015,.013,.002)
 }
 // Ribbed glovebox with separate lock and recessed latch. Fuse panel below the radio.
 for(const [x,w] of [[.02,.278],[.438,.39]]){
  k.box('soft',0x101113,x,.71,Z-.003,w,.141,.043,.012)
  for(let j=-3;j<=3;j++)k.box('hard',0x18191b,x+w*j*.129,.711,Z+.019,.0032,.109,.003,.001)
 }
 k.box('hard',0x0a0a0a,.442,.709,Z+.022,.08,.041,.009,.003)
 k.box('dull',0x535457,.442,.697,Z+.028,.068,.013,.011,.002)
 k.cyl('metal',CHROME,.442,.757,Z+.021,.011,.012)
 k.box('hard',0x17181a,.442,.757,Z+.028,.002,.01,.003)
 k.box('hard',0x09090a,.02,.744,Z+.023,.048,.009,.007,.002)
 // Column selector. The PRNDL window is in the instrument itself.
 k.at(-.37,.795,Z+.09,-.5,0,0,()=>{
  k.box('soft',0x17181b,0,-.006,0,.1,.085,.15,.018)
  k.cyl('dull',0x888a88,.045,-.019,.074,.014,.012)
  k.cyl('hard',0x151618,.045,-.019,.085,.009,.014)
  k.ring('metal',CHROME,.045,-.033,.094,.012,.001)
  k.box('gloss',0x111215,.045,-.057,.096,.018,.024,.004,.002)
  k.box('dull',0xb6b8b5,.045,-.079,.096,.006,.025,.002,.001)
 })
 k.tube('metal',0x7b8084,[[-.325,.81,Z+.1],[-.27,.85,Z+.115],[-.18,.925,Z+.135]],.0052);k.at(-.158,.944,Z+.14,0,.1,-.86,()=>k.box('hard',0x25272a,0,0,0,.026,.062,.024,.009))
 c.turnStalk(k,-.42,.8,Z+.1,q=>{
  q.tube('gloss',0x151619,[[-.42,.8,Z+.1],[-.48,.822,Z+.11],[-.532,.845,Z+.112]],.0042)
  q.tube('gloss',0x17181a,[[-.513,.837,Z+.112],[-.536,.847,Z+.112]],.006)
  q.ball('dull',0xa8aaa6,-.536,.847,Z+.112,.0055)
 })
 c.column({x:-.37,y:.838,z:-.295,tilt:-.55,r:.205,none:true})
 c.wheel=(q,s)=>{
  // Padded two-spoke wheel with a broad, fluted centre and a separate horn ring.
  wheelRim(q,.205,.0112)
  const outline=[[-.17,.004],[-.125,.019],[-.055,.03],[0,.033],[.055,.03],[.125,.019],[.17,.004],[.17,-.009],[.12,-.022],[0,-.038],[-.12,-.022],[-.17,-.009]]
  for(const u of [-1,1])spoke(q,u,[
   [.13,0,-.007,0,.014,.012],[.166,-.002,-.004,0,.012,.011],
   [.185,-.003,-.002,0,.011,.01],[.203,.002,0,0,.018,.01]
  ],{hard:true})
  q.slab('soft',0x191a1c,outline,-.016,.031,.003)
  // Fluted edges wrap the narrowing ends. Set them in front of the
  // bevel of the wheel pad, leaving one uninterrupted cushion inside.
  for(let j=-6;j<=6;j++)for(const side of [-1,1]){
   const x=j*.021,y=side*(.026-.011*(j/6)**2)-.002
   q.box('hard',0x07080a,x,y,.0183,.0018,.011,.002,0,0,0,-j*.046)
   q.box('hard',0x353639,x+.0014,y,.0183,.0009,.011,.0017,0,0,0,-j*.046)
  }
  q.slab('gloss',0x090a0b,outline.map(([x,y])=>[x*.871,y*.586]),.018,.002,.001)
  q.slab('soft',0x232528,outline.map(([x,y])=>[x*.856,y*.535]),.020,.003,.0015)
  q.tube('metal',CHROME,range(48,j=>{
   const a=j/48*2*PI,h=sin(a)
   return [.145*cos(a),h>0?.086*h:.151*h,.018-.007*abs(h)]
  }),.0032,true)
 }
 c.doors({colour:0x141517,inlay:0x17181a,style:140,belt:ap.belt})
}

// ── PV544, 1964 ──
function pv(c){
 const {k,sheet,ap,paint,cloth,vinyl,charged:boost}=c,Z=-.44,X=-.316
 // A painted steel dash below a soft roll, with two bright strips along it.
 c.pad({top:1.052,face:Z+.0,drop:-.045,colour:0x141518,round:.022,quilt:true})
 k.box('lacquer',paint,0,.968,Z-.022,1.18,.118,.05,.012);k.box('lacquer',paint,0,.885,Z-.012,1.18,.07,.07,.026)
 // Split the fascia trim at the surround, clear of the speed scale.
 for(const [y,z,half] of [[1.021,.006,.117],[.921,.012,.155]])for(const side of [-1,1]){
  const a=X+side*half,b=side*.585
  k.box('metal',CHROME,(a+b)/2,y,Z+z,abs(a-b),.0072,.009,.0028)
 }
 // The trapeze round the speedometer.
 k.at(X,0,Z+.006,0,0,0,()=>{
  const o=[[-.158,.921],[-.118,1.028],[-.108,1.036],[.108,1.036],[.118,1.028],[.158,.921]],i=o.map(([x,y])=>[x*.955,(y-.975)*.93+.976])
  k.slab('metal',CHROME,o,0,.006,.0022,[i]);k.slab('hard',0x72716b,i,-.004,.004,0);c.ribbonPV(k,0,.988)
  // Ribbed chrome, with five separate raised letters and the same
  // chrome visible behind each one through the transparent atlas.
  k.box('dull',0x797b7b,0,.9375,.005,.29,.027,.003)
  for(let j=0;j<8;j++)k.box('metal',0xc3c7c9,0,.9265+j*.00345,.0065,.302-j*.0027,.0021,.003,.0008)
  sheet.plate(k,104,17,8,p=>{
   for(const [j,t] of [...'VOLVO'].entries()){
    const x=12+j*20
    p.text(t,x+.6,9,14,'#413933',{font:square,weight:800,wide:.81,dark:true})
    p.text(t,x,8.35,14,'#dfc99e',{font:square,weight:800,wide:.81,dark:true})
   }
  },0,.938,.0092)
 })
 // The name of the car, the glovebox, and the knobs below the strip.
 // The model number and the long chrome spear sit on the painted
 // radio blanking plate. Keep the paint visible between the strokes.
 k.box('hard',0x353737,.035,.971,Z+.003,.194,.073,.003,.0015)
 k.box('lacquer',paint,.035,.971,Z+.007,.19,.07,.008,.0035)
 k.box('metal',CHROME,.035,.971,Z+.012,.103,.0028,.002)
 sheet.plate(k,96,20,9,p=>{
  for(let i=0;i<3;i++){
   const x=29+i*19
   p.text(i?'4':'5',x+.6,10.6,17,'#4c5456',{weight:800,wide:.91,dark:true})
   p.text(i?'4':'5',x,10,17,'#c9cecd',{weight:800,wide:.91,dark:true})
  }
 },.035,.971,Z+.0134)
 k.box('lacquer',paint,.385,.936,Z+.012,.37,.142,.03,.012);k.box('metal',CHROME,.385,.921,Z+.029,.362,.0062,.006,.0022);k.cyl('metal',CHROME,.385,.984,Z+.03,.0125,.012,'z',.0105);k.cyl('dull',0x33363a,.385,.984,Z+.037,.0055,.003)
 k.box('hard',0x111213,.385,.984,Z+.039,.0018,.008,.001)
 const knob=(x,word,r=.0135)=>{
  k.cyl('metal',CHROME,x,.884,Z+.027,.0165,.009,'z',.0135)
  k.ring('metal',CHROME,x,.884,Z+.031,.0158,.0012)
  if(word)sheet.plate(k,34,34,9,p=>{
   p.disc('#636665',17,17,15.2).disc('#bfc3c4',17,17,11.3)
   p.c.translate(17,17)
   for(const [i,t] of [...word].entries()){
    p.c.save();p.c.rotate((i-(word.length-1)/2)*.34)
    p.text(t,0,-13.1,4.2,'#f1ecda',{dark:true})
    p.c.restore()
   }
  },x,.884,Z+.032)
  k.cyl('gloss',0x19191a,x,.884,Z+.05,r*.77,.036)
  k.cyl('gloss',0x101113,x,.884,Z+.07,r*1.12,.007,'z',r)
  k.ring('gloss',0x272829,x,.884,Z+.073,r*.94,.0007)
 }
 knob(-.432,'LJUS');knob(-.386,'FLÄKT');knob(-.196,'TORK');knob(.105,'')
 // The lock with its keys, the ashtray and the two slides of the heater.
 k.cyl('metal',CHROME,-.24,.884,Z+.031,.0152,.014,'z',.013);k.cyl('dull',0x8f9497,-.24,.884,Z+.039,.008,.006);k.box('metal',CHROME,-.24,.872,Z+.05,.0025,.026,.02,.001);k.ring('metal',CHROME,-.24,.851,Z+.052,.0105,.0011);k.box('soft',0x57201a,-.236,.824,Z+.052,.022,.038,.004,.001,0,0,.15)
 k.box('metal',0x999b97,-.239,.822,Z+.05,.005,.045,.002,.001,0,0,-.13)
 k.cyl('dull',0xb4a991,-.237,.834,Z+.054,.0026,.0015)
 k.box('lacquer',paint,-.045,.881,Z+.026,.105,.034,.012,.004);k.box('metal',CHROME,-.045,.869,Z+.034,.046,.013,.008,.004)
 k.box('metal',CHROME,-.53,.884,Z+.024,.116,.036,.006,.003);for(const [y,x,t] of [[.891,-.574,'VÄRME'],[.876,-.488,'DEFROSTER']]){k.box('hard',0x3b3e41,-.53,y,Z+.0275,.09,.0034,.002);k.box('gloss',0x0b0c0d,x,y,Z+.032,.012,.0165,.014,.003)}
 sheet.plate(k,40,38,8,p=>{p.disc('#d3d7d8',20,19,18.5);p.text('CHOKE',20,6.4,5,'#17181a',{dark:true})},-.555,.972,Z+.005);k.at(-.555,.972,Z+.008,0,0,.12,()=>{k.cyl('gloss',0x0b0c0d,0,0,.006,.012,.01);k.box('gloss',0x0b0c0d,0,-.004,.014,.0125,.05,.014,.005)})
 if(boost)k.at(-.09,1.082,Z-.05,-.25,0,0,()=>{k.cyl('gloss',0x0c0d0f,0,0,-.012,.0285,.05);k.ring('metal',CHROME,0,0,.013,.0275,.0018);k.at(0,0,.0135,0,0,0,()=>c.boost(k,.0262))})
 // Grey ribbed rubber over the tunnel and the long lever with its flat knob.
 c.tunnel({y:.4,w:.22,from:Z+.0,colour:0x7f837f,carpet:0x767a77,ribs:true});k.ball('soft',0x857d6b,-.0,.44,-.33,.042,1,1.05,1.1);k.tube('metal',0xaeb3b6,[[0,.46,-.335],[-.004,.515,-.27],[-.012,.585,-.13]],.0062);k.at(-.013,.603,-.115,-.95,0,0,()=>{k.cyl('hard',0x2b2d2f,0,0,-.004,.0295,.02);k.ball('hard',0x2b2d2f,0,0,-.008,.0285,1,1,.6);k.ring('metal',CHROME,0,0,.007,.0215,.0016);sheet.plate(k,42,42,8,p=>{p.disc('#17090a',21,21,20.5);p.c.save();shift(p,21,21,1.15,4);p.c.restore()},0,0,.0085)})
 c.under({y:.845,face:Z+.01,colour:0x5d625f});pedals(k,{z:Z-.1,manual:true,y:.42,x:-.3})
 k.at(X,.856,Z+.12,-.55,0,0,()=>k.cyl('gloss',0x0e0f11,0,0,-.03,.036,.2,'z',.043))
 c.turnStalk(k,X-.03,.88,-.315,q=>{
  q.tube('metal',0xaab0b3,[[X-.03,.88,-.315],[X-.09,.9,-.31],[X-.15,.916,-.305]],.0035)
  q.tube('hard',0x17181a,[[X-.15,.916,-.305],[X-.178,.922,-.302]],.0058)
  q.ball('gloss',0x0d0e0f,X-.178,.922,-.302,.0059)
 })
 c.column({x:X,y:.905,z:-.25,tilt:-.50,r:.205,none:true})
 c.wheel=(q,s)=>{
  wheelRim(q,.205,.0108,{pv:true})
  // The upper horn bar follows the sloping sides of the binnacle.
  // Only the lower half of the horn ring is circular.
  for(const u of [-1,1]){
   // The polished facing stops short of the black moulded root.
   spoke(q,u,[
    [.031,-.001,-.005,0,.021,.011],[.112,-.028,-.005,0,.014,.011],
    [.172,-.046,-.002,0,.01,.009],[.185,-.049,-.001,0,.012,.01],
    [.196,-.05,0,.006,.023,.01]
   ],{hard:true})
   const arm=[[.028,.018],[.074,.003],[.15,-.025],[.174,-.033],[.174,-.05],[.148,-.044],[.07,-.026],[.028,-.02]]
   q.slab('metal',0xbfc5c8,arm.map(([x,y])=>[u*x,y]),-.009,.015,.002)
   q.tube('metal',CHROME,[[u*.041,.012,.008],[u*.111,-.012,.008],[u*.174,-.033,.008]],.00135)
   q.tube('dull',0x5b6063,[[u*.04,-.003,.007],[u*.111,-.024,.007],[u*.174,-.041,.008]],.0021)
  }
  const arch=[[-.147,-.028,.011],[-.147,.034,.012],[-.14,.056,.012],[-.06,.098,.011],[-.022,.112,.011],[.022,.112,.011],[.06,.098,.011],[.14,.056,.012],[.147,.034,.012],[.147,-.028,.011]]
  q.tube('metal',CHROME,[...arch,...range(15,i=>{
   const a=(i+1)*PI/16
   return [.147*cos(a),-.028-.126*sin(a),.011]
  })],.0036,true)
  q.cyl('gloss',0x0d0e10,0,0,-.004,.046,.05,'z',.05);q.cyl('metal',CHROME,0,0,.021,.041,.014,'z',.044);q.cyl('dull',0xc9cccb,0,0,.0285,.036,.002)
  q.ring('metal',CHROME,0,0,.03,.0345,.0017)
  s.plate(q,64,64,7,p=>{
   p.disc('#ece7d8',32,32,32).rim('#b8ab94',32,32,31,.7)
   p.disc('#5c110f',32,32,19.5).disc('#9a251b',32,31,17.8)
   if(!p.lit){
    p.solid('#eee9d7',[20,21,32,32,44,21,32,46])
    p.arc('rgba(255,230,197,.45)',32,32,15,-74,17,.8)
   }
   p.rim('#bdb8a8',32,32,20,.8)
  },0,0,.0301)
 }
 c.doors({colour:vinyl,inlay:vinyl,style:544,belt:ap.belt,upper:paint})
}
export const boards={244:two,245:two,744:seven,745:seven,940:nine,945:nine,850:eight,855:eight,144:early,145:early,544:pv}
export {square,serif,scale,cluster,rocker,wing,radio,selector,gaiter,pedals,shift}
