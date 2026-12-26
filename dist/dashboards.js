import {scale} from './fittings.js'

// What the driver has in front of him in each of the cars, measured from
// photographs of Swedish cars of the same year. Sources and what is estimated:
// docs/forarplats.md. Metres from the middle of the car; x to the right, y up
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
function radio(k,sheet,x,y,z,w,h,kind,brand='VOLVO'){
 k.box('hard',0x07080a,x,y,z-.02,w+.008,h+.008,.046,.003);k.box('hard',0x101215,x,y,z+.001,w,h,.008,.002)
 sheet.plate(k,w*980,h*960,7,(p,W,H)=>{
  p.fall('#1c1e21','#0d0e10',0,0,W,H,1.5)
  if(kind==='cr'){ // Volvo CR-xxx of the eighties: two knobs, a scale and five keys.
   p.fill('#050607',38,5,W-76,17,1);p.text('FM',43,9.4,3.1,'#9fe0b4');p.text('AM',43,17,3.1,'#9fe0b4')
   for(let i=0;i<8;i++){p.text(String(88+i*3),52+i*8.6,9.4,2.7,'#e9ddb0');p.text(String(6+i*1.4|0),52+i*8.6,17,2.7,'#e9ddb0')}
   p.ink('#ff5a2c',[79,6.4,79,20.6],.7);p.fill('#07080a',38,25,W-76,13,1);p.edge('#3a3d42',40,27,W-80,9,.6,.4);p.line('#2b2e33',[44,31.5,W-44,31.5],.5);p.text(brand,W/2,42,3.4,'#cfd2cd',{font:serif,wide:1.2})
   for(let i=0;i<5;i++)p.fall('#34373c','#1a1c1f',41+i*12.4,38.6,11,1.2,.3)
  }else if(kind==='sc'){ // SC-8xx of the nineties: a display and many small keys.
   p.fill('#0a1210',52,18,70,13,1);p.text('FM1  P1  97.3',87,24.8,7,'#8ff0c2',{weight:700,wide:.92});p.fill('#050607',58,4,72,10,1);p.line('#23262a',[61,9,127,9],.6)
   p.text(brand,148,7,4,'#d3d6d2',{font:serif,wide:1.15});p.text('DOLBY B NR',148,13,2.1,'#8d918f')
   for(let i=0;i<6;i++){p.fall('#33363b','#191b1e',52+i*12,34,10.6,6,.8);p.text(String(i+1),57.3+i*12,37.2,3.4,'#eef0ea')}
   for(let i=0;i<4;i++){p.fall('#33363b','#191b1e',134,18+i*5.8,12,4.6,.7);p.text(['SCAN','SEEK','AF','TP'][i],140,20.4+i*5.8,2.2,'#dfe2dc')}
   for(let i=0;i<4;i++){p.fall('#33363b','#191b1e',150,18+i*5.8,14,4.6,.7);p.text(['BASS','TREB','BAL','FAD'][i],157,20.4+i*5.8,2.2,'#dfe2dc')}
   for(let i=0;i<3;i++){p.fall('#33363b','#191b1e',9+i*13,4,11,5.4,.7);p.text(['FM','AM','TAPE'][i],14.5+i*13,6.8,2.4,'#dfe2dc')}
  }else{ // A small set of its time in the 144: a scale and three white keys.
   p.fill('#07080a',26,5,W-52,15,.8);for(let i=0;i<9;i++)p.ink('#d8d4bd',[33+i*(W-66)/8,8,33+i*(W-66)/8,i%2?11:13],.5)
   for(let i=0;i<5;i++)p.text(String([55,65,80,110,160][i]),33+i*(W-66)/4,16.6,3,'#d8d4bd');p.ink('#ff5a2c',[62,6,62,19],.8)
   for(let i=0;i<3;i++){p.fill('#e9e7dc',34+i*(W-68)/3,25,(W-74)/3,9,.7);p.text(['L','M','UKV'][i],34+(i+.5)*(W-68)/3-.6,29.7,3.2,'#1a1b1c',{dark:true})}
  }
 },x,y,z+.0056)
 if(kind!=='sc')for(const s of [-1,1]){const u=x+s*(w/2-.0165);k.cyl('hard',0x0b0c0e,u,y,z+.007,.0125,.004);k.cyl(kind==='cr'?'hard':'gloss',0x1a1c1f,u,y,z+.014,.0102,.014,'z',.0092);k.cyl('dull',0xa9adaf,u,y,z+.0215,.0062,.001)}
 else k.cyl('hard',0x1b1d20,x-w/2+.021,y-.007,z+.012,.0125,.015,'z',.0112)
}
// The gate and the lever of an automatic box on the floor.
function selector(k,sheet,{x=0,y,z,labels=['P','R','N','D','2','1'],knob='t',tilt=.2,w=.1,l=.2}){
 k.box('hard',SOOT,x,y-.02,z,w,.05,l,.006)
 k.at(x,y+.0055,z,-PI/2,0,0,()=>{
  sheet.plate(k,w*940,l*960,3,(p,W,H)=>{p.fall('#1a1c1f','#141518',0,0,W,H,3);p.fill('#050607',W*.47,H*.1,7,H*.8,3);labels.forEach((t,i)=>p.text(t,W*.26,H*(.17+i*.13),9,t==='D'?'#ffd48a':'#e8eae4'))},0,0,0)
 })
 k.box('hard',0x050607,x+.002,y+.005,z,.012,.004,l*.75,.002)
 k.at(x+.002,y,z+.01,tilt,0,0,()=>{
  k.cyl('metal',CHROME,0,.055,0,.0062,.11,'y');
  if(knob==='t'){k.box('soft',0x1a1c1f,0,.122,0,.078,.034,.046,.014);k.box('hard',0x2a2d31,-.0395,.122,-.004,.004,.013,.016,.0015)}
  else{k.box('soft',0x1a1c1f,0,.122,0,.05,.05,.058,.02);k.box('hard',0x2c2f33,-.0245,.125,-.012,.005,.017,.016,.002)}
 })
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
// The four-legged one of the 240 and the 740: a large pad that is wider at the
// top, two horn keys and two legs at the bottom.
function padWheel(k,sheet,{r=.187,grip=.0158,badge='VOLVO',airbag=false}){
 k.ring('soft',0x18191b,0,0,0,r,grip)
 // Below the thumbs the rim has a soft swelling on both sides.
 for(const s of [-1,1])k.box('soft',0x18191b,s*(r-.006),.018,0,.02,.052,.026,.009)
 const w=airbag?.089:.084,top=airbag?.062:.056,low=airbag?-.066:-.062
 k.slab('soft',0x191a1d,[[-w,top-.014],[-w+.014,top],[w-.014,top],[w,top-.014],[w-.006,low+.02],[w-.02,low],[-w+.02,low],[-w+.006,low+.02]],.006,.026,.007)
 if(airbag){k.box('hard',0x060708,0,-.012,.0402,2*w-.012,.0016,.0016);k.slab('soft',0x202225,[[-.026,.041],[.026,.041],[.026,.004],[-.026,.004]],.0392,.0012,.0012)
  sheet.plate(k,40,9,8,p=>{p.fill('#1f2124',0,0,40,9);p.text('VOLVO',20,4.7,6.6,'#3b3e43',{font:serif,weight:700,wide:1.25,dark:true})},0,.0225,.0419)
  sheet.plate(k,26,6,8,p=>{p.fill('#191a1d',0,0,26,6);p.text('S R S',13,3.2,4.4,'#36393d',{dark:true})},0,-.034,.0398)
 }else{
  // The seams on both sides of the pad, and the badge in its lower corner.
  for(const s of [-1,1])k.box('hard',0x08090a,s*.0665,-.003,.0398,.0017,.108,.0016,0,0,0,s*.05)
  if(badge==='turbo')sheet.plate(k,30,12,9,p=>{p.fill('#0a0b0c',0,0,30,12,1);p.edge('#4a4d50',.6,.6,28.8,10.8,.8,.4);p.text('Turbo',15,6.2,8,'#f1f2ee',{weight:700})},.034,-.027,.0402)
  else sheet.plate(k,30,9,9,p=>{p.fill('#0a0b0c',0,0,30,9,.8);p.edge('#5a5d60',.5,.5,29,8,.7,.4);p.text('VOLVO',15,4.7,6.4,'#f1f2ee',{font:serif,weight:700,wide:1.2})},.034,-.027,.0402)
 }
 for(const s of [-1,1]){
  // The horn keys sit in the two upper arms.
  k.skin('soft',0x18191b,[[s*.078,.05,.026],[s*.112,.044,.018],[s*.15,.043,.006],[s*(r-.004),.05,0]].map(([x,y,z],i)=>range(9,j=>{const a=j/8*2*PI,h=[.02,.0165,.0165,.024][i],d=[.012,.0095,.009,.012][i];return [x,y-.004+h*cos(a),z+d*sin(a)]})))
  k.box('hard',airbag?0x25282c:0x0c0d0f,s*.118,.041,.0215,.04,.027,.012,.004)
  if(airbag)sheet.plate(k,15,10,8,p=>{p.fill('#25282c',0,0,15,10);p.sign('horn',7.5,5,1.4)},s*.118,.041,.0282)
  k.skin('soft',0x18191b,[[s*.07,-.045,.02],[s*.072,-.085,.014],[s*.074,-.125,.006],[s*.078,-.168,0]].map(([x,y,z],i)=>range(9,j=>{const a=j/8*2*PI,w=[.024,.019,.021,.03][i];return [x+w*cos(a),y,z+.0105*sin(a)]})))
 }
}

// ── 240 and 245, 1987 ──
function two(c){
 const {k,sheet,ap,charged:boost,diesel,cloth}=c,Z=-.45,y0=.982
 // The passenger's side. The top falls away behind the tall instrument pod.
 c.pad({top:.925,face:Z,drop:.055,colour:BLACK,pod:[-.602,.15]})
 k.box('soft',BLACK,.41,.80,Z-.05,.63,.2,.1,.012)
 k.box('soft',0x18191d,.425,.868,Z+.004,.535,.064,.02,.006);k.box('hard',DEEP,.425,.834,Z+.0125,.54,.0022,.004)
 for(const y of [.832,.752])k.box('hard',0x25272b,.41,y,Z+.008,.62,.004,.012,.0015)
 k.cyl('dull',0xb9bdbf,.375,.869,Z+.0135,.0128,.006);k.cyl('metal',CHROME,.375,.869,Z+.018,.0095,.004);k.box('hard',0x101113,.375,.869,Z+.0204,.0016,.009,.0006)
 // The pod: a hood with the instruments, a gauge, the open tray and two vents.
 const L=-.602,Rr=.15,mid=(L+Rr)/2,W=Rr-L
 k.box('soft',BLACK,mid,y0-.012,Z-.028,W,.026,.19,.012,-.05);k.box('soft',BLACK,mid,.822,Z+.012,W,.018,.1,.006)
 for(const x of [L+.011,Rr-.011])k.box('soft',BLACK,x,.9,Z-.02,.022,.165,.165,.009)
 k.box('hard',DEEP,mid,.9,Z-.075,W-.02,.16,.02)
 // The switches to the left of the cluster.
 k.box('hard',0x121316,-.556,.897,Z-.014,.052,.137,.02,.002)
 sheet.plate(k,48,132,4.5,(p,w)=>{p.fall('#1a1c1f','#121316',0,0,48,132,1);p.disc('#08090a',24,24,8);p.sign('sun',24,46,1.1);p.sign('park',13,92,1.1);p.sign('beam',36,92,1.1);p.text('0',24,87,5)},-.556,.897,Z-.0035)
 k.cyl('hard',0x17191c,-.556,.939,Z+.003,.0085,.014);k.at(-.556,.852,Z-.002,0,0,.7,()=>{k.cyl('hard',0x17191c,0,0,.006,.0155,.012,'z',.0145);k.box('hard',0x22252a,0,0,.0145,.007,.029,.011,.0025);k.box('hard',0xe9ebe6,0,.01,.0205,.0012,.008,.0005)})
 const face=k=>c.gauges240(k,Z-.033);face(k)
 k.box('hard',0x0c0d0f,-.202,.897,Z-.02,.006,.14,.05,.002)
 // The round gauge in the middle: a clock, or the turbo's own gauge.
 k.box('hard',0x141518,-.158,.897,Z-.018,.082,.14,.016,.002);k.box('hard',0x090a0b,-.158,.8715,Z-.0085,.08,.0012,.002)
 k.ring('hard',0x0a0b0c,-.158,.927,Z-.008,.0292,.0034);k.at(-.158,.927,Z-.0088,0,0,0,()=>boost?c.boost(k,.0285):c.clock(k,.0285,{plain:true}))
 k.box('hard',0x050607,.0155,.9295,Z-.062,.226,.056,.004);k.box('hard',0x17191c,.0155,.9015,Z-.034,.23,.0035,.06);k.box('hard',0x17191c,.0155,.958,Z-.034,.23,.003,.06)
 for(const x of [-.1,.131])k.box('hard',0x17191c,x,.93,Z-.034,.003,.058,.06)
 vent(k,-.0395,.864,Z-.006,.096,.053,{rows:5,cols:7});vent(k,.0705,.864,Z-.006,.096,.053,{rows:5,cols:7})
 for(const x of [-.0955,.0155])thumb(k,x,.873,Z-.004,.024)
 // The shelf that hands always find, and the panel below it.
 k.box('soft',BLACK,-.012,.79,Z+.022,.292,.03,.09,.012);k.box('hard',0x070809,-.012,.806,Z+.02,.262,.004,.055,.002)
 k.at(-.015,.7,Z+.022,-.16,0,0,()=>{
  k.box('hard',0x131417,0,0,-.03,.258,.142,.05,.008)
  for(let i=0;i<7;i++){const x=-.111+i*.037;if(i===1)k.box('hard',0x050607,x,.038,-.003,.03,.05,.006),k.ring('dull',0x9fa4a6,x,.04,.001,.0118,.0012),k.cyl('hard',0x101113,x,.04,.005,.0108,.012),sheet.plate(k,17,17,8,p=>{p.disc('#17191c',8.5,8.5,8.5);p.sign('lighter',8.5,8.5,2)},x,.04,.0114)
   else if(i===3)rocker(k,sheet,x,.038,0,.023,.043,'rear',{tint:'#3a2418'});else if(i===6)rocker(k,sheet,x,.038,0,.023,.043,'hazard',{tint:'#8d1717',colour:0x8d1717});else blank(k,x,.038,0,.033,.05)}
  // Two pairs of slides for the heater and the knob of the fan.
  sheet.plate(k,250,64,6,(p,w,h)=>{
   p.fall('#17191c','#101114',0,0,w,h,2)
   const slide=(x,a,b,col,d)=>{a.forEach((t,i)=>p.text(t,x+[0,28,56][i],9,5,'#e6e8e2'));b.forEach((t,i)=>p.text(t,x+[0,28,56][i],55,5,'#e6e8e2'))
    for(const y of [22,40]){p.fill('#050607',x-8,y-3,72,6,1.5);c_grad(p,x-6,y-1.4,68,2.8,col)}}
   slide(30,['COOL','TEMP','WARM'],['COOL','AIR MIX','WARM'],['#3d8dff','#ff5038']);slide(134,['MIN','DEF','MAX'],['MIN','FLOOR','MAX'],['#ff9a4a','#ff7a2a'])
   p.text('FAN',206,13,5);for(let i=0;i<4;i++)p.text(String(i),...p.spot(222,36,19,-60+i*40),5)
  },0,-.034,-.0042)
  for(const [x,y] of [[-.066,-.025],[-.05,-.043],[.037,-.025],[.052,-.043]])k.box('hard',0x1d2023,x,y,.001,.009,.0145,.013,.002)
  wing(k,sheet,.098,-.036,-.0035,.0118,.7)
 })
 // The radio sits low in front of the tunnel.
 k.box('soft',0x141517,-.01,.56,Z+.0,.25,.15,.14,.016);k.at(-.01,.572,Z+.073,-.1,0,0,()=>radio(k,sheet,0,0,0,.182,.052,'cr'))
 c.tunnel({y:.43,w:.21,from:Z+.02,colour:0x101214,carpet:0x15171c})
 if(diesel){gaiter(k,0,.44,-.2,.13,.16,.09);k.at(0,.51,-.2,.22,0,0,()=>{k.cyl('dull',0x4b4f53,0,.045,0,.0075,.12,'y');k.ball('hard',0x111214,0,.122,0,.0265,1,1.05,1);k.box('hard',0x1a1c1f,-.026,.12,0,.006,.02,.012,.002);sheet.plate(new_top(k,0,.1505,0),26,26,9,p=>{p.disc('#0d0e10',13,13,13);shift(p,13,13,.9,4)},0,0,0)})}
 else selector(k,sheet,{y:.452,z:-.19,labels:['P','R','N','D','2','1'],tilt:.12})
 k.at(.005,.45,.02,.13,0,0,()=>{k.box('soft',0x141518,.052,0,0,.026,.03,.2,.01)})
 // The vent out by the door, higher than it is wide.
 k.box('soft',BLACK,-.655,.848,Z-.02,.104,.176,.1,.014);vent(k,-.6535,.868,Z+.031,.062,.079,{rows:7,cols:3});k.box('hard',0x8d9194,-.6535,.8165,Z+.034,.03,.0025,.002)
 k.box('soft',BLACK,-.655,.755,Z-.01,.12,.07,.12,.014);c.under({y:.735,face:Z+.02,colour:0x111215})
 for(const s of [1])vent(k,.655,.905,Z+.0,.05,.05,{rows:5,cols:2})
 k.at(-.37,.788,Z+.04,-.45,0,0,()=>{k.box('hard',0x131417,0,-.012,.03,.098,.085,.13,.02)})
 pedals(k,{z:Z-.13,manual:diesel})
 c.column({x:-.37,y:.835,z:-.3,tilt:-.47,r:.187,stalk:0x17191c,signs:['turn','wiper']})
 c.wheel=(q,s)=>padWheel(q,s,{badge:boost?'turbo':'VOLVO'})
 c.doors({colour:0x15161a,inlay:cloth,style:240,belt:ap.belt})
}
const new_top=(k,x,y,z)=>{const f=k.frame.clone();return {frame:f.multiply(k.frame.clone().identity().makeRotationX(-PI/2).setPosition(x,y,z))}}
function shift(p,x,y,s,gears){
 const w=5*s,h=5.4*s,cols=gears===5?[-1.2,-.4,.4,1.2]:[-1,0,1]
 p.ink('#eceee6',[x+cols[0]*w,y,x+cols.at(-1)*w,y],.7);cols.forEach((u,i)=>p.ink('#eceee6',[x+u*w,y-(i||gears>0?h*.62:0),x+u*w,y+(i===cols.length-1&&gears===5?0:i?h*.62:0)],.7))
 const names=gears===5?['R','1','3','5','','2','4']:['R','1','3','','2','4'],n=cols.length;names.forEach((t,i)=>t&&p.text(t,x+cols[i%n]*w,y+(i<n?-1:1)*h*1.12,4*s))
}
function c_grad(p,x,y,w,h,[a,b]){const g=p.c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,a);g.addColorStop(1,b);p.c.fillStyle=g;p.c.globalAlpha=p.lit?.9:.8;p.c.fillRect(x,y,w,h);p.c.globalAlpha=1}

// ── 740 and 745, 1987 ──
function seven(c){
 const {k,sheet,ap,charged:boost,lower,cloth}=c,Z=-.455,dark=0x17191c
 c.pad({top:.918,face:Z-.014,drop:.02,colour:dark,pod:[-.588,-.112]})
 for(const [x,w] of [[-.02,.1],[.28,.36]])k.box('hard',0x060708,x,.9325,Z-.075,w,.003,.014,.001)
 // A black band with the vents, then a wide coloured one with the glovebox.
 k.box('soft',dark,.289,.868,Z-.045,.8,.09,.09,.01);k.box('hard',0x0d0e10,.275,.823,Z+.004,.78,.007,.02,.002)
 vent(k,-.0375,.872,Z+.013,.124,.047,{rows:6,cols:7,wheel:-1});vent(k,.0965,.872,Z+.013,.124,.047,{rows:6,cols:7,wheel:1})
 k.box('soft',0x1c1f24,.337,.872,Z+.004,.325,.057,.012,.005);vent(k,.573,.872,Z+.013,.114,.047,{rows:6,cols:6,wheel:-1})
 // The pod is square and stands above the rest.
 const L=-.588,Rr=-.112,mid=(L+Rr)/2,W=Rr-L
 k.box('soft',dark,mid,.9685,Z-.0,W,.024,.2,.01,-.04);k.box('soft',dark,mid,.823,Z+.03,W,.014,.09,.005)
 for(const x of [L+.013,Rr-.013])k.box('soft',dark,x,.894,Z+.0,.026,.156,.17,.009)
 k.box('hard',0x08090a,mid,.894,Z-.05,W-.03,.15,.02);c.gauges700(k,Z-.034);k.box('hard',0x3b3f44,mid,.9545,Z+.06,W-.05,.0022,.002)
 k.box('soft',dark,-.655,.868,Z-.035,.13,.095,.12,.014);vent(k,-.6525,.872,Z+.0275,.082,.047,{rows:6,cols:4})
 const band=(x,w,y,h,d=.03)=>k.box('soft',lower,x,y,Z-.02+d/2,w,h,.05+d,.012)
 band(.4,.47,.757,.115,.035);band(.4,.47,.687,.03,.012);k.box('hard',0x050607,.166,.75,Z+.01,.003,.13,.05);band(.65,.05,.757,.12,.03)
 k.cyl('soft',lower,.38,.768,Z+.034,.0225,.006);k.cyl('metal',CHROME,.38,.768,Z+.039,.0125,.007);k.cyl('dull',0x54585c,.38,.768,Z+.0432,.0072,.002);k.box('hard',0x101113,.38,.768,Z+.0445,.0014,.008,.0006)
 band(-.27,.87,.806,.022,.03);band(-.27,.87,.7,.022,.025);band(-.685,.05,.75,.1,.02);band(.135,.06,.75,.13,.02)
 // Lights to the left, then a black panel that goes on behind the wheel.
 k.box('hard',0x101215,-.28,.753,Z+.0,.76,.084,.05,.004)
 sheet.plate(k,54,76,7,p=>{p.fall('#1b1d20','#131417',0,0,54,76,1.5);p.edge('#2c2f33',2,2,50,72,1.5);p.text('0',13,14,6.5);p.sign('park',27,13,1.05);p.sign('beam',43,14,1.05);p.sign('sun',45,66,.8)},-.622,.753,Z+.0258)
 wing(k,sheet,-.622,.748,Z+.026,.0155,-.6)
 for(let i=0;i<4;i++)i===1?rocker(k,sheet,-.57+i*.031,.753,Z+.027,.023,.046,'fog'):blank(k,-.57+i*.031,.753,Z+.027,.027,.056)
 rocker(k,sheet,-.186,.753,Z+.027,.024,.048,'screen',{});rocker(k,sheet,-.156,.753,Z+.027,.024,.048,'rear')
 k.box('hard',0x08090a,-.053,.753,Z+.0255,.044,.062,.004,.001);sheet.plate(k,42,60,7,p=>{p.fall('#191b1e','#121316',0,0,42,60,1);p.sign('fan',8,10,1.1);for(let i=0;i<5;i++)p.text(String(i),...p.spot(21,34,17,-90+i*45),5.4)},-.053,.753,Z+.0278);wing(k,sheet,-.053,.749,Z+.028,.0142,-.8)
 sheet.plate(k,112,62,7,(p,w,h)=>{p.fall('#191b1e','#121316',0,0,w,h,1);p.sign('face',24,9,1);p.sign('screen',84,9,1);for(const y of [21,46]){p.fill('#050607',8,y-4,96,8,1.5)}
  c_grad(p,12,42.8,88,6.4,['#5a7cc8','#ff3b2b']);for(let i=0;i<22;i++)p.line('#0a0b0c',[12+i*4.1,42.8,12+i*4.1,49.4],.7);p.ink('#d8dad4',[12,31,100,31],.4);p.sign('feet',54,9,1)},.037,.753,Z+.0258)
 for(const [x,y] of [[-.004,.762],[.0,.737]])k.box('hard',0x202327,x,y,Z+.034,.0125,.0165,.015,.0025)
 // The console: radio, pocket and ashtray between two coloured sides.
 for(const s of [-1,1])k.box('soft',lower,.004+s*.1155,.6,Z+.005,.03,.24,.11,.012)
 k.box('hard',0x101215,.004,.6,Z-.0,.202,.23,.07,.004);radio(k,sheet,.004,.668,Z+.037,.182,.054,'cr')
 k.box('hard',0x050607,.004,.594,Z+.024,.176,.046,.024);for(const s of [-1,1])k.box('hard',0x1a1d20,.004,.594+s*.0265,Z+.036,.186,.005,.008,.001)
 k.box('hard',0x17191c,.004,.524,Z+.036,.182,.066,.012,.006);k.box('hard',0x0a0b0d,.004,.5485,Z+.0425,.074,.02,.004,.006)
 c.tunnel({y:.45,w:.2,from:Z+.03,colour:lower,carpet:c.carpet});selector(k,sheet,{y:.47,z:-.19,labels:['P','R','N','D','2','1'],knob:'t',tilt:.15,w:.13,l:.24})
 k.box('soft',lower,.0,.545,.17,.15,.09,.32,.03)
 c.under({y:.69,face:Z+.0,colour:lower});pedals(k,{z:Z-.13})
 k.at(-.365,.79,Z+.05,-.4,0,0,()=>k.box('hard',0x121417,0,-.014,.03,.105,.08,.13,.02))
 c.column({x:-.365,y:.825,z:-.3,tilt:-.44,r:.188,stalk:0x1b1e22,signs:['turn','wiper'],flat:true})
 c.wheel=(q,s)=>padWheel(q,s,{r:.188,badge:boost?'turbo':'VOLVO'})
 c.doors({colour:lower,inlay:cloth,style:740,belt:ap.belt,upper:lower})
}

// ── 940 and 945, 1994 ──
function nine(c){
 const {k,sheet,ap,charged:boost,lower,upper,cloth}=c,Z=-.455
 c.pad({top:.93,face:Z-.014,drop:.012,colour:upper,pod:[-.592,-.134]})
 for(const [x,w] of [[-.06,.1],[.3,.32]])k.box('hard',0x08090a,x,.9435,Z-.09,w,.003,.013,.001)
 for(const s of [-1,1])k.box('hard',0x202327,s*.6,.9405,Z-.12,.14,.006,.1,.003)
 k.box('soft',upper,.278,.871,Z-.045,.822,.096,.09,.014);k.box('soft',upper,-.652,.871,Z-.045,.12,.096,.1,.016)
 vent(k,.0285,.872,Z+.013,.258,.046,{rows:7,cols:13,tab:false,wheel:0});for(const x of [-.106,.163])thumb(k,x+(x<0?-.002:.002),.872,Z+.014,.032)
 vent(k,.557,.872,Z+.013,.118,.046,{rows:7,cols:6,tab:false});vent(k,-.633,.872,Z+.008,.068,.05,{rows:7,cols:3,wheel:1})
 // One wide arch over the instruments, with sloping corners.
 const arch=(w,h,y)=>[[-w,y],[-w+.004,y+h*.36],[-w+.075,y+h],[w-.075,y+h],[w-.004,y+h*.36],[w,y]],mid=-.363
 k.at(mid,0,0,0,0,0,()=>{
  const outer=arch(.232,.165,.822),inner=arch(.2065,.138,.827)
  k.skin('soft',upper,[[-.11,0],[.045,0],[.056,-.004]].map(([z,d])=>outer.map(([x,y],i)=>[x*(1+d),y+d,Z+z])));k.skin('soft',upper,[[.056,0],[.05,1]].map(([z,t])=>outer.map(([x,y],i)=>[mix(x,inner[i][0],t),mix(y-.004,inner[i][1],t),Z+z])))
  k.skin('hard',0x121417,[.05,-.055].map(z=>inner.map(([x,y])=>[x*(z<0?.985:1),y,Z+z])));k.box('hard',0x15171a,0,.8255,Z-.0,.42,.007,.115,.002);k.box('hard',0x08090a,0,.895,Z-.06,.41,.15,.01)
 })
 c.gauges900(k,Z-.05,mid)
 const band=(x,w,y,h,d=.02)=>k.box('soft',lower,x,y,Z-.02+d/2,w,h,.05+d,.013)
 band(.405,.475,.752,.128,.034);k.box('hard',0x0a0b0d,.166,.752,Z+.012,.0028,.13,.05);band(.66,.055,.752,.13,.03);k.box('soft',lower,.41,.682,Z-.0,.5,.022,.06,.008)
 k.cyl('soft',lower,.383,.776,Z+.032,.025,.007);k.cyl('hard',0x1a1c1f,.383,.776,Z+.0355,.0165,.006);k.cyl('dull',0x7e8387,.383,.776,Z+.0395,.0092,.004)
 band(-.28,.86,.806,.02,.03);band(-.28,.86,.698,.026,.022);band(-.69,.05,.75,.11,.02);band(.132,.06,.75,.14,.02)
 k.box('hard',0x101215,-.28,.753,Z+.0,.76,.084,.05,.005)
 sheet.plate(k,54,76,7,p=>{p.fall('#1b1d20','#131417',0,0,54,76,1.5);p.edge('#2c2f33',2,2,50,72,1.5);p.text('0',12,15,6.5);p.sign('park',26,13,1.05);p.sign('beam',42,14,1.05);p.sign('sun',45,66,.8)},-.622,.753,Z+.0258);wing(k,sheet,-.622,.746,Z+.026,.0165,.75)
 rocker(k,sheet,-.562,.753,Z+.027,.024,.046,'fog');blank(k,-.532,.753,Z+.027,.026,.056);k.box('hard',0x15171a,-.503,.753,Z+.026,.026,.056,.005,.001);sheet.plate(k,24,54,7,p=>{p.fall('#191b1e','#121316',0,0,24,54);p.sign('sun',12,9,1);p.fill('#050607',10,18,4,30,1);p.ink('#e6e8e2',[12,20,12,46],.8)},-.503,.753,Z+.0288);k.box('hard',0x24272b,-.503,.757,Z+.032,.016,.006,.009,.002)
 rocker(k,sheet,-.193,.753,Z+.027,.022,.046,'rear')
 // A gauge beside the heater: boost on the turbo, otherwise the air outside.
 k.box('hard',0x0a0b0d,-.144,.753,Z+.026,.054,.062,.004,.001);k.at(-.144,.753,Z+.0286,0,0,0,()=>boost?c.boost(k,.0225):c.outside(k,.0225))
 sheet.plate(k,184,64,6.5,(p,w,h)=>{
  p.fall('#1a1c1f','#121316',0,0,w,h,1.5);p.edge('#2c2f33',1.5,1.5,w-3,h-3,1.5)
  for(const [i,x] of [34,92,150].entries()){p.rim('#33363b',x,35,17.5,.5);if(i===0)for(let j=0;j<5;j++)p.text(String(j),...p.spot(x,35,21.5,-110+j*48),5.2);else if(i===1){p.sign('face',...p.spot(x,35,22,-95),.85);p.sign('feet',...p.spot(x,35,22,95),.85);p.sign('screen',...p.spot(x,35,23,0),.85)}else for(let j=0;j<12;j++)p.arc(j<6?'#4b86ff':'#ff4632',x,35,20,-120+j*20,-104+j*20,1.6)}
  p.sign('fan',10,12,1);p.sign('rear',176,56,.6)
 },.004,.753,Z+.0258)
 for(const [x,a] of [[-.054,-.9],[.004,-1.35],[.062,.7]])wing(k,sheet,x,.75,Z+.026,.0148,a)
 for(const s of [-1,1])k.box('soft',lower,.004+s*.117,.6,Z+.01,.034,.25,.12,.014)
 k.box('hard',0x101215,.004,.6,Z-.0,.204,.24,.07,.004);radio(k,sheet,.004,.668,Z+.037,.184,.054,'sc')
 k.box('hard',0x33373c,.004,.606,Z+.032,.18,.04,.012,.002);k.box('hard',0x17191c,.004,.543,Z+.034,.182,.066,.012,.004);for(let i=0;i<7;i++)k.cyl('hard',0x08090a,-.05+i*.017,.548,Z+.0405,.0028,.002)
 c.tunnel({y:.45,w:.2,from:Z+.03,colour:lower,carpet:c.carpet});selector(k,sheet,{y:.47,z:-.19,labels:['P','R','N','D','3','L'],knob:'t',tilt:.15,w:.13,l:.24});rocker(new_lie(k),sheet,-.03,-.005,.47,.03,.03,null);rocker(new_lie(k),sheet,.03,-.005,.47,.03,.03,null)
 c.under({y:.69,face:Z+.0,colour:lower});pedals(k,{z:Z-.13})
 k.at(-.365,.79,Z+.05,-.4,0,0,()=>k.box('hard',0x1a1c20,0,-.014,.03,.11,.08,.13,.02))
 c.column({x:-.365,y:.825,z:-.3,tilt:-.44,r:.188,stalk:0x1b1e22,signs:['beam','wiper'],flat:true})
 c.wheel=(q,s)=>padWheel(q,s,{r:.188,airbag:true})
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
 for(const x of [-.703,.1235])k.box('soft',upper,x,.83,Z+.018,.02,.19,.09,.008)
 k.box('hard',0x17191d,-.29,.82,Z-.012,.83,.24,.03,.004);k.box('soft',upper,-.62,.9455,Z-.13,.13,.008,.1,.004)
 c.gauges850(k,Z+.0055,-.355)
 // Two vents above one another by the door, with the light switches beside.
 for(const y of [.858,.782]){vent(k,-.647,y,Z+.026,.079,.058,{rows:5,cols:6,wheel:1});k.box('hard',0x202328,-.64,y,Z+.008,.118,.071,.018,.003)}
 k.box('hard',0x15171b,-.558,.82,Z+.008,.05,.146,.014,.003);rocker(k,sheet,-.558,.86,Z+.018,.024,.043,'fog')
 sheet.plate(k,46,60,5.5,p=>{p.fall('#1c1e22','#131418',0,0,46,60,1);p.text('0',7,34,6);p.sign('park',13,13,1);p.sign('beam',34,12,1);p.sign('sun',38,52,.8)},-.558,.778,Z+.0155);wing(k,sheet,-.558,.774,Z+.016,.0152,.5);for(const x of [-.513,-.484])blank(k,x,.776,Z+.016,.026,.056)
 // Hazard lights, air mix and the two centre vents.
 k.box('hard',0x202328,-.022,.86,Z+.008,.29,.094,.02,.003);k.box('hard',0x07080a,-.177,.86,Z+.0,.034,.09,.03,.002)
 k.box('hard',0x1c1f23,-.171,.878,Z+.019,.027,.022,.008,.002);sheet.plate(k,24,19,8,p=>{p.fill('#2a1416',0,0,24,19,1);p.sign('hazard',12,10,1.7,'#ff4a3c')},-.171,.878,Z+.0236);k.box('hard',0xa3161c,-.171,.846,Z+.021,.026,.036,.012,.003)
 k.box('hard',0x1a1d21,-.1405,.86,Z+.0165,.02,.066,.006,.002);sheet.plate(k,18,10,9,p=>{p.fill('#1a1d21',0,0,18,10);p.text('AIRMIX',9,5,4)},-.1405,.8895,Z+.0202);thumb(k,-.1405,.856,Z+.021,.05)
 vent(k,-.0575,.859,Z+.021,.09,.06,{rows:5,cols:6,wheel:-1});vent(k,.0405,.859,Z+.021,.09,.06,{rows:5,cols:6,wheel:1})
 // The lower half stands a little proud and is lighter.
 k.box('hard',0x202328,-.004,.757,Z+.012,.232,.09,.024,.003);rocker(k,sheet,-.139,.77,Z+.02,.027,.046,'rear');k.box('hard',0x15171b,-.205,.765,Z+.006,.1,.06,.02,.003)
 sheet.plate(k,216,82,6.4,(p,w,h)=>{
  p.fall('#1e2125','#16181b',0,0,w,h,1.5);p.edge('#33373c',1.5,1.5,w-3,h-3,1.5)
  for(const x of [34,176]){p.rim('#2f3338',x,32,20,.5);p.text('0',x-23,32,5.4);for(let i=0;i<10;i++)p.arc(i<4?'#4b86ff':'#ff4632',x,32,22,-20+i*13,-9+i*13,1.3)}
  p.rim('#2f3338',106,34,26,.5);p.sign('screen',106,4.6,.9);p.sign('face',74,34,.9);p.sign('feet',138,34,.9);for(const a of [-45,45])p.sign(a<0?'face':'screen',...p.spot(106,34,31,a),.7);for(const a of [-125,125,180])p.sign('feet',...p.spot(106,34,31,a),.7)
  p.sign('fan',11,68,1);for(let i=0;i<5;i++)p.text(String(i),22+i*9.5,66,5.2);p.fill('#050607',18,72,50,5,1.5)
 },-.004,.757,Z+.0244)
 wing(k,sheet,-.078,.766,Z+.0245,.0165,1.55);wing(k,sheet,-.006,.764,Z+.0245,.0215,1.55);wing(k,sheet,.064,.766,Z+.0245,.0165,1.55);k.box('hard',0x25282d,-.086,.7215,Z+.029,.008,.011,.012,.002)
 for(const [s,x] of [[-1,-.13],[1,.126]])k.box('soft',lower,x,.68,Z+.025,.024,.25,.1,.01)
 k.box('hard',0x16181c,-.002,.65,Z-.0,.226,.18,.05,.004);radio(k,sheet,-.002,.678,Z+.0265,.184,.053,'sc')
 k.box('hard',0x050607,-.002,.62,Z+.014,.176,.046,.026);for(const s of [-1,1])k.box('hard',0x22252a,-.002,.62+s*.0265,Z+.027,.186,.005,.008,.001);k.box('hard',0x1b1e22,-.002,.577,Z+.032,.2,.022,.03,.005)
 sheet.plate(k,30,7,8,p=>{p.fill('#1b1e22',0,0,30,7);p.text('PUSH',15,3.8,4.2)},-.002,.577,Z+.0474)
 // The passenger's side: a light band with the lid of the glovebox.
 k.box('soft',upper,.42,.872,Z-.04,.6,.12,.07,.02);vent(k,.633,.898,Z-.0,.066,.042,{rows:5,cols:4});k.box('hard',0x0c0d0f,.42,.822,Z-.0,.58,.003,.02)
 k.box('soft',lower,.43,.752,Z-.012,.57,.134,.09,.03);k.box('hard',0x0e1012,.193,.785,Z+.0335,.064,.045,.004,.003);k.box('hard',0x24272c,.184,.787,Z+.0375,.037,.026,.01,.004);k.cyl('dull',0x8b9094,.2125,.787,Z+.0365,.006,.004)
 k.box('soft',lower,-.42,.712,Z+.02,.57,.04,.1,.018);k.box('soft',lower,-.717,.76,Z+.0,.05,.2,.1,.02)
 c.tunnel({y:.44,w:.24,from:Z+.05,colour:lower,carpet:c.carpet});selector(k,sheet,{x:.0,y:.462,z:-.2,labels:['P','R','N','D','3','L'],knob:'r',tilt:.1,w:.12,l:.22})
 k.at(-.0,.4685,-.055,-PI/2,0,0,()=>{for(const [i,t] of ['W','E','S'].entries()){k.box('hard',0x181a1e,-.032+i*.032,0,.0,.026,.024,.006,.002);sheet.plate(k,22,20,7,p=>{p.fill('#181a1e',0,0,22,20);p.text(t,11,9,8);p.fill('#3a2c14',7,15.5,8,2,.6)},-.032+i*.032,0,.0033)}})
 c.under({y:.70,face:Z+.02,colour:lower});pedals(k,{z:Z-.1})
 k.at(-.365,.775,Z+.07,-.36,0,0,()=>k.box('hard',0x1a1c20,0,-.012,.02,.12,.085,.12,.026))
 c.column({x:-.365,y:.825,z:-.295,tilt:-.4,r:.187,stalk:0x15171a,signs:['turn','wiper']})
 c.wheel=(q,s)=>{
  // Four round arms and a pad with an oval badge.
  q.ring('soft',0x18191b,0,0,0,.187,.0165)
  q.slab('soft',0x1a1b1e,[[-.079,.02],[-.066,.043],[-.034,.057],[.034,.057],[.066,.043],[.079,.02],[.068,-.022],[.046,-.052],[.026,-.064],[-.026,-.064],[-.046,-.052],[-.068,-.022]],.004,.028,.011)
  for(const s_ of [-1,1])for(const [a,w] of [[.29,.03],[-.95,.027]]){const u=[cos(a)*s_,sin(a)];q.skin('soft',0x18191b,[.062,.1,.14,.184].map((d,i)=>range(9,j=>{const t=j/8*2*PI,h=[w,w*.7,w*.72,w*1.15][i];return [u[0]*d-u[1]*h*cos(t)*.9,u[1]*d+u[0]*h*cos(t)*.9,[.02,.013,.005,0][i]+[.014,.011,.01,.012][i]*sin(t)]})))}
  q.add('dull',0x33363b,ring2(q),0,.028,.0425);s.plate(q,40,17,9,p=>{p.c.beginPath();p.fill('#1a1b1e',0,0,40,17);if(!p.lit){p.c.fillStyle='#0a0b0d';p.c.beginPath();p.c.ellipse(20,8.5,18.5,7.4,0,0,7);p.c.fill();p.c.strokeStyle='#a9adb0';p.c.lineWidth=.7;p.c.stroke()}p.text('VOLVO',20,8.8,7.6,'#eceeea',{font:serif,weight:700,wide:1.15})},0,.028,.0436)
  s.plate(q,26,6,8,p=>{p.fill('#1a1b1e',0,0,26,6);p.text('SRS',13,3.2,4.6,'#3a3d42',{dark:true})},0,-.012,.0436)
 }
 c.doors({colour:lower,inlay:cloth,style:850,belt:ap.belt,upper:upper})
}
import {CylinderGeometry} from './three.module.js'
const ring2=()=>new CylinderGeometry(.0195,.0205,.002,28).rotateX(PI/2).scale(1.03,.43,1)

// ── 144 and 145, 1971 ──
function early(c){
 const {k,sheet,ap,cloth,charged:boost}=c,Z=-.5,dark=0x131416
 c.pad({top:.984,face:Z+.02,drop:-.045,colour:dark,round:.03})
 for(const [x,w] of [[-.46,.16],[-.02,.16],[.42,.16]])k.box('hard',0x060708,x,.9975,Z-.1,w,.003,.012,.001)
 // One long band between a thin bright line above and one below.
 k.box('soft',dark,0,.975,Z-.01,1.36,.028,.075,.013);k.box('soft',dark,0,.812,Z+.006,1.36,.062,.1,.022)
 for(const s of [-1,1])k.box('soft',dark,s*.665,.9,Z-.0,.05,.2,.09,.02)
 k.at(0,.904,Z,-.14,0,0,()=>{
  k.box('hard',0x0e0f11,0,0,-.012,1.29,.125,.02,.003);k.box('metal',CHROME,.17,.0585,.0,.92,.0022,.004);k.box('metal',CHROME,0,-.0565,.0,1.27,.0026,.005,.001);k.box('metal',CHROME,-.638,-.045,.0,.0024,.022,.004)
  // Push and pull knobs in chrome collars.
  const pull=(x,y,name,o={})=>{k.cyl('metal',CHROME,x,y,.004,.0145,.01,'z',.0122);k.cyl('gloss',0x0c0d0e,x+.003,y-.002,.02,.0122,.03,'z',.0142);k.cyl('gloss',0x0a0b0c,x+.003,y-.002,.036,.0147,.005);sheet.plate(k,25,25,9,p=>{p.disc('#0b0c0e',12.5,12.5,12.5);if(name.length>6)name.split(' ').forEach((t,i)=>p.text(t,12.5,9+i*7,5,'#f1f2ec'));else p.sign(name,12.5,12.5,1.8,'#f1f2ec')},x+.003,y-.002,.0388)}
  pull(-.605,.004,'wiper');pull(-.562,.022,'CHOKE  ');pull(-.518,.022,'beam');pull(-.54,-.026,'REAR DEFR')
  c.ribbon140(k,-.345)
  k.cyl('hard',0x34373a,-.492,-.041,.006,.0062,.014)
  pull(-.158,.022,'fan');pull(-.178,-.02,'wiper');pull(-.135,-.018,'park')
  for(const [i,t] of ['TEMP','DEFR','FLOOR'].entries()){const x=-.085+i*.031;k.box('hard',0x050607,x,-.006,-.0,.016,.074,.006,.004);k.cyl('gloss',0x101113,x,-.006,-.024,.036,.011,'x');k.box(i<2?'gloss':'hard',i<2?0xa82019:0x1b1d20,x-.0062,-.006,.003,.0012,.05,.018);sheet.plate(k,26,8,9,p=>{p.fill('#0e0f11',0,0,26,8);p.text(t,13,4.4,5.4)},x,.045,-.0012)}
  k.box('hard',0x090a0b,.055,-.004,-.001,.07,.05,.006,.002);k.box('hard',0x17191c,.055,-.004,.003,.062,.042,.004,.003)
  radio(k,sheet,.185,-.002,.004,.158,.043,'old')
  // The handle for the one who has to hold on.
  k.tube('soft',dark,[[.3,.012,.0],[.312,.012,.022],[.33,.012,.03],[.45,.012,.03],[.468,.012,.022],[.48,.012,.0]],.0095);k.box('hard',0x070809,.39,.0,-.001,.2,.07,.004,.01)
  sheet.plate(k,110,70,4,(p,w,h)=>{p.fill('#101113',0,0,w,h,2);for(let i=0;i<20;i++)for(let j=0;j<12;j++)p.disc('#030303',5+i*5.25,6+j*5.25,1.1)},.565,.0,-.0015)
 })
 if(boost)k.at(-.02,1.018,Z-.03,-.25,0,0,()=>{k.cyl('gloss',0x0c0d0f,0,0,-.012,.0285,.05);k.ring('metal',CHROME,0,0,.013,.0275,.0018);k.at(0,0,.0135,0,0,0,()=>c.boost(k,.0262))})
 // On the tunnel: a clock that looks up, two rockers and a small tray.
 c.tunnel({y:.4,w:.2,from:Z+.06,colour:0x121315,carpet:0x3b241a});k.at(0,.45,-.33,-.75,0,0,()=>{k.box('soft',dark,0,0,-.02,.13,.12,.06,.02);k.cyl('gloss',0x0b0c0e,0,.006,.012,.039,.012);k.ring('metal',CHROME,0,.006,.018,.0385,.0022);k.at(0,.006,.0185,0,0,0,()=>c.clock(k,.0365,{}))})
 k.at(0,.436,-.23,-1.2,0,0,()=>{k.box('hard',0x141518,0,0,-.006,.11,.066,.014,.004);for(const x of [-.03,0])rocker(k,sheet,x,0,.002,.024,.04,x?'rear':'fog');blank(k,.031,0,.002,.028,.046)})
 c.under({y:.79,face:Z+.02,colour:0x0e0f11});pedals(k,{z:Z-.09,y:.4})
 // The column with the long selector of the automatic box on its right.
 k.at(-.37,.795,Z+.09,-.5,0,0,()=>{k.box('soft',0x17181b,0,-.006,.0,.1,.085,.15,.018)})
 k.tube('metal',0x7b8084,[[-.325,.81,Z+.1],[-.27,.85,Z+.115],[-.18,.925,Z+.135]],.0052);k.at(-.158,.944,Z+.14,0,.1,-.86,()=>k.box('hard',0x25272a,0,0,0,.026,.062,.024,.009))
 k.at(-.35,.853,Z+.07,-.75,0,0,()=>sheet.plate(k,76,9,8,p=>{p.fill('#0c0d0f',0,0,76,9,1);['P','R','N','D','2','1'].forEach((t,i)=>p.text(t,9+i*11.6,4.8,6.6,t==='D'?'#ffce86':'#eceee6'))},0,0,.028))
 k.tube('metal',0x7b8084,[[-.42,.8,Z+.1],[-.48,.822,Z+.11],[-.532,.834,Z+.112]],.0036);k.ball('dull',0x9a9ea1,-.535,.835,Z+.112,.0072)
 c.column({x:-.37,y:.838,z:-.295,tilt:-.55,r:.205,none:true})
 c.wheel=(q,s)=>{
  // Large and thin, in glossy black, with a chromed horn ring inside.
  q.ring('gloss',0x0a0a0b,0,0,0,.205,.0112);for(const u of [-1,1]){q.tube('gloss',0x0a0a0b,[[u*.075,.0,.004],[u*.13,-.006,.002],[u*.198,-.012,0]],.0098);q.cyl('metal',CHROME,u*.119,-.004,.004,.0098,.018,'x')}
  const pts=range(41,i=>{const t=i/40,a=mix(-PI*.02,PI*1.02,t);return [cos(a)*.115,.024+sin(a)*.045,.012]});q.slab('soft',0x1b1c1f,[...pts.map(([x,y])=>[x*.9,y*.72+.004]),[-.1,-.024],[.1,-.024]],-.006,.024,.005);for(let i=-8;i<=8;i++)q.box('hard',0x0c0d0f,i*.0115,.032-abs(i)*.0021,.0235,.0011,.02,.002);q.box('soft',0x141517,0,-.008,.0245,.17,.024,.004,.002)
  const n=48;q.tube('metal',CHROME,range(n,i=>{const a=i/n*2*PI,up=sin(a);return [cos(a)*.119*(up<0?1+.03*up:1),up>0?up*.075:up*.132,.018-abs(up)*.006]}),.0034,true)
 }
 c.doors({colour:0x141517,inlay:0x17181a,style:140,belt:ap.belt})
}

// ── PV544, 1964 ──
function pv(c){
 const {k,sheet,ap,paint,cloth,vinyl,charged:boost}=c,Z=-.44,X=-.316
 // A painted steel dash below a soft roll, with two bright strips along it.
 c.pad({top:1.052,face:Z+.0,drop:-.045,colour:0x141518,round:.022,quilt:true})
 k.box('lacquer',paint,0,.968,Z-.022,1.18,.118,.05,.012);k.box('lacquer',paint,0,.885,Z-.012,1.18,.07,.07,.026)
 for(const [y,z] of [[1.021,.006],[.921,.012]])k.box('metal',CHROME,0,y,Z+z,1.17,.0072,.009,.0028)
 // The trapeze round the speedometer.
 k.at(X,0,Z+.006,0,0,0,()=>{
  const o=[[-.158,.921],[-.118,1.028],[-.108,1.036],[.108,1.036],[.118,1.028],[.158,.921]],i=o.map(([x,y])=>[x*.955,(y-.975)*.93+.976])
  k.slab('metal',CHROME,o,0,.006,.0022,[i]);k.slab('hard',0x5a584c,i,-.004,.004,0);c.ribbonPV(k,0,.988)
  for(let j=0;j<9;j++)k.box('metal',0xc3c7c9,0,.9265+j*.00355,.0065,.302-j*.0027,.0021,.003,.0008);[...'VOLVO'].forEach((t,j)=>sheet.plate(k,11,13,10,p=>{p.fall('#33373a','#4d5255',0,0,11,13);p.text(t,5.5,7,11.5,'#f7f8f6',{weight:700,dark:true});p.line('#3a3d3f',[0,12.6,11,12.6],.3)},-.0475+j*.0238,.9405,.0092))
 })
 // The name of the car, the glovebox, and the knobs below the strip.
 k.box('lacquer',paint,.035,.971,Z+.007,.19,.07,.008,.0035);sheet.plate(k,96,20,9,(p,w,h)=>{p.fill('#'+c.paintHex,0,0,w,h);p.line('#aeb5b8',[4,10,92,10],2.4);p.line('#6d7478',[4,11.4,92,11.4],.5);['5','4','4'].forEach((t,i)=>p.text(t,28+i*20,10,17,'#6d7478',{weight:800,dark:true}))},.035,.971,Z+.0114)
 k.box('lacquer',paint,.385,.936,Z+.012,.37,.142,.03,.012);k.box('metal',CHROME,.385,.921,Z+.029,.362,.0062,.006,.0022);k.cyl('metal',CHROME,.385,.984,Z+.03,.0125,.012,'z',.0105);k.cyl('dull',0x33363a,.385,.984,Z+.037,.0055,.003)
 const knob=(x,word,r=.0135)=>{k.cyl('metal',CHROME,x,.884,Z+.031,.0165,.014,'z',.0135);if(word)sheet.plate(k,34,34,9,p=>{p.fill('#'+c.paintHex,0,0,34,34);p.disc('#cfd3d4',17,17,16.6);p.disc('#e6e9ea',17,17,13);p.c.save();p.c.translate(17,17);[...word].forEach((t,i)=>{p.c.save();p.c.rotate((i-(word.length-1)/2)*.36);p.text(t,0,-14.4,4.6,'#17181a',{dark:true});p.c.restore()});p.c.restore()},x,.884,Z+.0268);k.cyl('hard',0x33353a,x+.002,.882,Z+.052,r*.8,.032);k.cyl('hard',0x3a3c40,x+.002,.882,Z+.07,r*1.12,.007,'z',r)}
 knob(-.432,'LJUS');knob(-.386,'FLÄKT');knob(-.196,'TORK');knob(.105,'')
 // The lock with its keys, the ashtray and the two slides of the heater.
 k.cyl('metal',CHROME,-.24,.884,Z+.031,.0152,.014,'z',.013);k.cyl('dull',0x8f9497,-.24,.884,Z+.039,.008,.006);k.box('metal',CHROME,-.24,.872,Z+.05,.0025,.026,.02,.001);k.ring('metal',CHROME,-.24,.851,Z+.052,.0105,.0011);k.box('dull',0xb3b7b9,-.236,.824,Z+.052,.017,.036,.002,.001,0,0,.15)
 k.box('lacquer',paint,-.045,.881,Z+.026,.105,.034,.012,.004);k.box('metal',CHROME,-.045,.869,Z+.034,.046,.013,.008,.004)
 k.box('metal',CHROME,-.53,.884,Z+.024,.116,.036,.006,.003);for(const [y,x,t] of [[.891,-.574,'VÄRME'],[.876,-.488,'DEFROSTER']]){k.box('hard',0x3b3e41,-.53,y,Z+.0275,.09,.0034,.002);k.box('gloss',0x0b0c0d,x,y,Z+.032,.012,.0165,.014,.003)}
 sheet.plate(k,40,38,8,p=>{p.fill('#'+c.paintHex,0,0,40,38);p.disc('#d3d7d8',20,19,18.5);p.text('CHOKE',20,6.4,5,'#17181a',{dark:true})},-.555,.972,Z+.005);k.at(-.555,.972,Z+.008,0,0,.12,()=>{k.cyl('gloss',0x0b0c0d,0,0,.006,.012,.01);k.box('gloss',0x0b0c0d,0,-.004,.014,.0125,.05,.014,.005)})
 if(boost)k.at(-.09,1.082,Z-.05,-.25,0,0,()=>{k.cyl('gloss',0x0c0d0f,0,0,-.012,.0285,.05);k.ring('metal',CHROME,0,0,.013,.0275,.0018);k.at(0,0,.0135,0,0,0,()=>c.boost(k,.0262))})
 // Grey ribbed rubber over the tunnel and the long lever with its flat knob.
 c.tunnel({y:.4,w:.22,from:Z+.0,colour:0x7f837f,carpet:0x767a77,ribs:true});k.ball('soft',0x857d6b,-.0,.44,-.33,.042,1,1.05,1.1);k.tube('metal',0xaeb3b6,[[0,.46,-.335],[-.004,.515,-.27],[-.012,.585,-.13]],.0062);k.at(-.013,.603,-.115,-.95,0,0,()=>{k.cyl('hard',0x2b2d2f,0,0,-.004,.0295,.02);k.ball('hard',0x2b2d2f,0,0,-.008,.0285,1,1,.6);k.ring('metal',CHROME,0,0,.007,.0215,.0016);sheet.plate(k,42,42,8,p=>{p.disc('#17090a',21,21,20.5);p.c.save();shift(p,21,21,1.15,4);p.c.restore()},0,0,.0085)})
 c.under({y:.845,face:Z+.01,colour:0x5d625f});pedals(k,{z:Z-.1,manual:true,y:.42,x:-.3})
 k.at(X,.835,Z+.12,-.55,0,0,()=>k.cyl('gloss',0x0e0f11,0,0,-.03,.036,.2,'z',.043))
 k.tube('metal',0xaab0b3,[[X-.03,.88,-.315],[X-.09,.9,-.31],[X-.15,.916,-.305]],.0035);k.tube('hard',0x17181a,[[X-.15,.916,-.305],[X-.178,.922,-.302]],.0058)
 c.column({x:X,y:.885,z:-.235,tilt:-.55,r:.205,none:true})
 c.wheel=(q,s)=>{
  q.ring('gloss',0x0a0a0b,0,0,0,.205,.0108);for(let i=0;i<36;i++){const a=PI+.25+i/35*(PI-.5);q.ball('gloss',0x0a0a0b,cos(a)*.205,sin(a)*.205,-.004,.0098,1,1,1)}
  // Two bright arms, a full horn ring, and the red shield with its V.
  for(const u of [-1,1]){q.skin('metal',0xc3c8ca,[[.034,.0,.012],[.09,-.004,.004],[.15,-.01,0],[.2,-.014,0]].map(([x,y,z],i)=>range(7,j=>{const t=j/6*2*PI,h=[.021,.013,.009,.0085][i];return [u*x,y+h*cos(t),z+.005*sin(t)]})))}
  q.ring('metal',CHROME,0,-.004,.012,.128,.0036);for(const a of [-.05,PI+.05,PI*1.5])q.tube('metal',CHROME,[[cos(a)*.036,sin(a)*.036,.02],[cos(a)*.085,sin(a)*.085,.018],[cos(a)*.128,sin(a)*.128-.004,.012]],.0036)
  q.cyl('gloss',0x0d0e10,0,0,-.004,.046,.05,'z',.05);q.cyl('metal',CHROME,0,0,.021,.041,.014,'z',.044);q.cyl('dull',0xc9cccb,0,0,.0285,.036,.002)
  s.plate(q,44,44,9,p=>{p.disc('#c6cac9',22,22,22);p.disc('#5d1210',22,22,16);p.disc('#7c1713',22,21,14);p.c.lineCap='round';p.line('#e9ecea',[15.5,14,22,30,28.5,14],3.2)},0,0,.0298)
 }
 c.doors({colour:vinyl,inlay:vinyl,style:544,belt:ap.belt,upper:paint})
}

export const boards={244:two,245:two,744:seven,745:seven,940:nine,945:nine,850:eight,855:eight,144:early,145:early,544:pv}
export {square,serif,scale,rocker,wing,radio,selector,gaiter,pedals,shift}
