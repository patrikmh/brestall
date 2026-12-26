// Driver's views. Dimensions are in metres, except artwork on the printing
// sheets (mm). See docs/nya-interiorer.md for the photographs and assumptions.
import {winterModels} from './winterModels.js'
import {winterShapes} from './winterBody.js'
import {modelYFrame} from './modelY.js'
import {Sheet,scale} from './fittings.js'
import {cluster,vent,rocker,wing,radio,selector,gaiter,pedals,shift,serif} from './dashboards.js'

const {PI,sin,cos}=Math
const dark=0x121315,chrome=0xcbd0d3,leather=0x222326,ivory='#f2f0e9'
function cabin(id,seat,roof,cloth,lower,upper,carpet,needle){
 const {width,opening:[belt,header],bPost}=winterModels[id]
 // Seat the seals just inside the actual A-pillar and rail. The Model Y has
 // a separately modelled windscreen, extending well forward of the side glass.
 let ap
 if(id===2026)ap={low:[.829,1.012,-1.117,-1.286],high:[.68,1.472,-.325,-.366],
  side:[.89,.672],bFrame:modelYFrame}
 else{
  const {pillars:[foot,head,,,rail],bFrame}=winterShapes[id],wall=width/2-.046
  ap={low:[wall-.022,belt+.024,foot+.012,foot-.007],high:[rail-.016,header+.002,head+.02,head-.005],side:[wall,rail+.015],bFrame}
 }
 return {ap:{...ap,bPost,belt,top:header,crown:id===2026?.044:.025},seat,roof,cloth,lower,upper,carpet,needle}
}
export const winterTrim={
 1036:cabin(1036,[-.35,1.138,.184],0xb8b6af,0x4e545b,0x313237,0x222327,0x212225,0xf5f0e8),
 1089:cabin(1089,[-.348,1.145,.19],0xb2b4b6,0x7d868d,0x646972,0x363a42,0x43454a,0xf76a28),
 360:cabin(360,[-.339,1.17,.201],0xbfb7ab,0x55575e,0x393c42,0x282a2f,0x282a30,0xf16534),
 1201:cabin(1201,[-.352,1.157,.197],0xc9c3b6,0x6c6358,0x3b3531,0x272528,0x473832,0xffab37),
 1300:cabin(1300,[-.367,1.16,.203],0xbfbeba,0x706e69,0x414141,0x252627,0x383637,0xf4f3ee),
 1079:cabin(1079,[-.335,1.132,.189],0xd4c4a6,0x9c6f47,0x62452d,0x252426,0x754f31,0xffd043),
 2026:cabin(2026,[-.39,1.337,.092],0xacadaf,0x66696d,0x343638,0x232529,0x232326,0x5ec2ff),
 1083:cabin(1083,[-.378,1.18,.218],0xc4b7a4,0x807365,0x4b423d,0x302c2a,0x402f29,0xffbe46),
 960:cabin(960,[-.365,1.172,.2],0xc2bcae,0x8a8986,0x6b6a65,0x414142,0x53514d,0xff4325)
}

// The crest, horn push and switch pads turn with the spokes.
function steering(k,sheet,id,r){
 const classic=id===1079,ev=id===2026,ford=id===1089||id===1083,mercedes=id===1201
 const tone=id===1083?0x48423f:id===960?0x74736f:id===1089?0x41444b:id===360?0x35363a:leather
 const grip=classic?.012:ev?.0195:id===1036?.017:.015
 if(ev){
  const loop=Array.from({length:80},(_,i)=>{const a=i*PI/40;return [sin(a)*r,Math.max(-.158,cos(a)*r),0]})
  k.tube('soft',tone,loop,grip,true,14)
 }else k.ring('soft',id===960?dark:tone,0,0,0,r,grip,k.coarse?48:84)
 // Embossed seam on the inside, strengthened at the spoke roots.
 if(!classic&&!ev)k.ring('soft',0x101113,0,0,.004,r-grip*.92,.00105,72)
 k.cyl('hard',dark,0,0,-.036,.054,.075)
 for(const sign of [-1,1]){
  const side=outline=>outline.map(([u,v])=>[u*sign,v])
  const arm=side([[.022,.044],[.11,.023],[r-.012,.034],[r,-.011],[.107,-.016],[.04,-.055]])
  k.slab(classic?'dull':'soft',classic?0xaca9a2:tone,arm,-.01,.017,classic?.001:.004)
  if(classic)for(let i=0;i<3;i++)k.box('hard',dark,sign*(.071+i*.031),.006,.009,.012,.031,.002,.001)
  if([360,1201,1083,1089,1300,960].includes(id)){
   const end=id===1300?.124:id===1089?.09:.104
   k.slab('soft',tone,side([[.029,-.024],[.079,-.025],[end+.019,-.128],[end-.013,-.155],[.037,-.08]]),-.014,.019,.004)
  }
  if([1089,1083,360].includes(id)){
   const x=id===1089?.116:.085
   k.box('hard',dark,sign*x,.005,.014,.031,.031,.005,.002)
   k.box('soft',tone,sign*x,.005,.018,.028,.029,.006,.002)
   for(let j=-1;j<=1;j++)k.box('hard',0x999995,sign*x,.004+j*.003,.0215,.007,.0007,.0008)
  }
  if(ev){
   k.slab('dull',0x98999b,side([[.025,-.034],[.055,-.029],[.027,-.154],[.005,-.157]]),-.009,.015)
   k.box('gloss',dark,sign*.119,.009,.007,.066,.05,.014,.006)
   k.cyl('dull',0x707379,sign*.11,.005,.017,.009,.016,'x')
   for(let j=-3;j<=3;j++)k.box('hard',dark,sign*.11+j*.002,.005,.026,.0007,.008,.001)
   sheet.plate(k,21,17,6,p=>{p.fill('#15171a',0,0,21,17,2);p.sign(sign<0?'beam':'wiper',10,8,1.25)},sign*.139,.01,.015)
  }
 }
 if(classic||id===1036){
  k.slab(classic?'dull':'soft',classic?0xaca9a2:tone,[[-.047,-.022],[.047,-.022],[.019,-r],[-.019,-r]],-.01,.018,.002)
  if(classic)for(let j=0;j<3;j++)k.box('hard',dark,0,-.071-j*.031,.011,.031,.012,.003,.001)
  k.cyl('soft',tone,0,0,.012,classic?.052:.071,.032,'z',.055,56)
 }else if(id===1089){
  k.cyl('soft',tone,0,0,.016,.073,.044,'z',.085,48);k.ring('hard',dark,0,0,.038,.065,.001)
 }else{
  const w=ev?.081:id===1201?.113:id===1083?.086:.097
  k.slab('soft',tone,[[-w,.044],[-w*.8,.06],[w*.8,.06],[w,.044],[w*(ev?.54:.87),-.069],[w*.4,-.08],[-w*.4,-.08],[-w*(ev?.54:.87),-.069]],.004,.033,.007)
 }
 const z=id===1036||classic?.029:id===1089?.039:.045
 if(id===1036||mercedes||classic){
  const R=mercedes?.026:classic?.022:.024
  k.cyl('gloss',dark,0,0,z,R,.002);k.ring('dull',chrome,0,0,z+.0015,R,.0013)
  if(mercedes)for(let i=0;i<3;i++)k.at(0,0,z+.002,0,0,i*PI*2/3,()=>k.slab('dull',chrome,[[-.003,-.001],[0,R],[.003,-.001]],0,.001,.0004))
  if(id===1036)sheet.plate(k,46,46,8,p=>{
   p.disc('#0b0b0c',23,23,23);p.disc('#f7f8fa',23,23,14)
   for(let j=0;j<2;j++)p.arc(p.lit?'#000':'#176eb8',23,23,7,-90+180*j,180*j,14)
   for(const [i,t] of [...'BMW'].entries())p.text(t,...p.spot(23,23,18,(i-1)*36),5.6,'#fff',{dark:true})
  },0,0,z+.002)
 }
 if(ford)sheet.plate(k,45,20,8,p=>{
  if(!p.lit){p.c.beginPath();p.c.ellipse(22.5,10,21,8.6,0,0,PI*2);p.c.fillStyle='#174181';p.c.fill();p.c.strokeStyle='#c0c1c2';p.c.lineWidth=1;p.c.stroke()}
  p.text('Ford',22.5,10,12.8,'#eee',{font:'cursive',dark:true})
 },0,0,z+.002)
 if(classic||id===1300){
  const y=classic?0:-.052
  k.ring('dull',chrome,0,y,z+.002,.015,.0014)
  k.slab('dull',chrome,[[-.021,y+.004],[.005,y+.004],[0,y],[.021,y-.004],[-.005,y-.004],[0,y]],z+.002,.001,.0005)
 }
 if(id===960||id===360)sheet.plate(k,42,14,8,p=>{
  p.fill('#18191b',0,0,42,14,3);p.edge('#101214',.8,.8,40.4,12.4,2.5,.6);p.text('VOLVO',21,7.1,8.1,'#cbcdd0',{font:serif,wide:1.13,dark:true})
 },0,id===960?.016:-.045,z+.001)
 if(id===960||ev)sheet.plate(k,46,9,6,p=>p.text(ev?'T E S L A':'S R S',23,4.5,ev?5.7:5,'#88898a',{dark:true}),0,ev?.008:-.04,z+.001)
}

// Speedometer, tachometer, fuel and coolant (centre and radius in the print).
// The Ascona uses a standard three-pod instrument with no tachometer. Sierra
// has vertical auxiliary meters between its two main faces.
const dials={
 1036:{speed:[126,62,48],rev:[228,62,48],aux:[[48,77,26],[306,77,26]],limit:260,rpm:7,red:6.5,angle:130},
 1089:{speed:[71,64,48],rev:[283,68,44],aux:[[147,54,23],[207,54,23]],limit:240,rpm:7,red:6,angle:137},
 360:{speed:[113,61,47],rev:[221,61,47],aux:[[308,43,22],[308,94,22]],limit:220,rpm:7,red:6,angle:127},
 1201:{speed:[177,62,53],rev:[280,57,41],aux:[[73,43,26],[52,88,20]],limit:220,rpm:7,red:6,angle:134},
 1300:{speed:[179,61,50],rev:[77,65,42],aux:[[279,40,23],[279,91,23]],limit:260,rpm:7,red:6.5,angle:135},
 1079:{speed:[177,63,49],aux:[[69,61,29],[285,61,29]],limit:220,angle:140},
 1083:{speed:[87,60,48],rev:[273,60,46],aux:[[156,45,18],[204,45,18]],limit:220,rpm:7,red:6,angle:132}
}
function instruments(c,x,y,z){
 const {model:id,k,sheet}=c,spec=dials[id]
 c.lens(k,354,136,x,y,z)
 const {speed:[u,v,r],rev,aux,limit,rpm,red,angle}=spec
 const bmw=id===1036,benz=id===1201,opel=id===1079,ford=id===1089||id===1083
 const at=(i,j,d=.001)=>[x+(i-177)/1000,y+(68-j)/1000,z+d]
 const put=(read,u,v,r,from,to,high)=>{const [x,y,z]=at(u,v,.003);c.needle(k,{read,x,y,z,low:0,high,from,to,len:r/1000,wide:r>30?.002:.00155,hub:r>30?.006:.0037})}
 const ink=opel?'#f1e6ce':benz?'#e9e1c7':ivory
 sheet.plate(k,354,136,5.5,p=>{
  p.fall('#191b1e','#101113',0,0,354,136,3)
  function face(x,y,r){
   if(!ford){p.disc('#080a0b',x,y,r+2);p.disc('#1a1b1d',x,y,r);p.rim(benz||opel?'#686865':'#27282b',x,y,r,.8)}
   else p.fall('#1d1d20','#18191a',x-r,y-r,r*2,r*2,5)
  }
  face(u,v,r)
  scale(p,u,v,r,{from:-angle,to:angle,low:0,high:limit,step:5,mid:10,every:20,ink,size:7.4,number:.735,long:.143,short:.067,wide:limit===260?.8:.9,thick:.97,weight:benz?500:600})
  p.text('km/h',u,v+(bmw?-15:29),5.4,ink)
  if(benz)for(const [i,km] of [56,93,142].entries())for(let j=0;j<=i;j++)p.arc('#e99138',u,v,r*.94,-angle+km*2*angle/limit+j*3,-angle+km*2*angle/limit+j*3+1.6,7)
  if(rev){
   const [a,b,d]=rev
   face(a,b,d)
   p.arc('#da361e',a,b,d*.9,-122+244*red/rpm,122,d*.14)
   scale(p,a,b,d,{from:-122,to:122,low:0,high:rpm,step:.2,every:1,say:Math.round,ink,size:7.1,number:.72,long:.16,short:.078,thick:1})
   p.text('1/min × 1000',a,b+16,4,ink)
   if(bmw){
    p.arc(ink,a,b,35,136,224,.8)
    for(let i=0;i<5;i++)p.text(String(20-i*5),...p.spot(a,b,40,140+i*20),3.8,ink)
    p.text('l/100km',a,b+28,3.3,ink)
   }
   if(benz)scale(p,a,b+35,19,{from:0,to:360,low:0,high:12,step:1,every:3,say:v=>v||12,ink,size:4.4,number:.75})
  }
  if(benz){
   p.rim('#666565',74,65,46,.8)
   p.arc(ink,96,89,17,-55,55,.9);p.text('OIL',96,94,4.4,ink)
   p.ink('#ffab37',[96,89,106,78],1.3)
  }
  if(id===360){
   p.fill('#101112',18,13,36,93,1)
   for(let j=0;j<8;j++)p.edge('#39393b',21,17+j*11,30,9,1,.7)
  }
  for(const [i,[a,b,d]] of aux.entries()){
   if(opel)face(a,b,45)
   if(bmw)face(a,b-2,d+3)
   p.arc(ink,a,b,d,-65,65,.8)
   p.arc('#f25936',a,b,d,i?47:-65,i?65:-47,2.5)
   for(const h of [-65,-32.5,0,32.5,65])p.ink(ink,[...p.spot(a,b,d,h),...p.spot(a,b,d-3.2,h)],.8)
   p.sign(i?'temp':'pump',a,b+9,1,ink)
   if(opel)for(let j=0;j<3;j++)p.edge('#4e4a45',a-19+j*13,b+19,11,8,1,.7)
  }
  if(bmw)for(let i=0;i<8;i++)p.fill(i<5?'#69b96a':i===5?'#d5a44b':'#952921',144+i*8.4,107,6.5,3)
  if(ford)for(let i=0;i<4;i++)p.edge('#353539',136+i*21,76,18,11,1,.7)
  for(let i=0;i<12;i++)p.edge('#343539',51+i*21,119,20,13,1,.65)
 },x,y,z)
 put('kmh',u,v,r*.89,-angle,angle,limit)
 if(rev)put('rpm',rev[0],rev[1],rev[2]*.9,-122,122,rpm*1000)
 if(benz)for(const [read,len,high] of [['hours',10,12],['minutes',16,60]])put(read,rev[0],rev[1]+35,len,0,360,high)
 aux.forEach(([a,b,d],i)=>put(i?'temp':'fuel',a,b,d,-65,65,1))
 const digital=bmw?'#ff952c':null
 c.counter(k,'km',6,35,8,...at(bmw?159:u,bmw?93:v-14),{digital})
 c.counter(k,'trip',4,26,8,...at(bmw?192:u,bmw?93:v+14),{digital,tenths:true})
 for(const [i,on,sign,col] of [[1,'start','oil','#ff3c23'],[3,'start','battery','#f2331d'],[5,'hand','hand','#ff4936'],[7,'high','beam','#498aff'],[9,'start','engine','#f99822'],[10,'belt','belt','#ff3827']])c.lamp(k,on,sign,col,...at(61+i*21,125),16,9)
 for(const sign of [-1,1])c.lamp(k,sign<0?'left':'right','turn','#37d650',...at(177+sign*(ford?20:58),12),14,10)
}

// Form a recess for the instruments. The two lips are joined by a sloped
// return, leaving room for the pointers and their hubs inside the hood.
function surround(c,x,y,z){
 const {k,model:id,upper}=c,wide=id===960,bow=[1036,1300,960,1201].includes(id)
 const w=wide?.209:.179,h=wide?.072:.069
 function rim(d){
  const a=w+d,b=h+d,t=bow?.037:.004
  return [[-a,-b],[-a,b-t],[-a+t*.32,b-t*.3],[-a+t*1.6,b],[0,b+d*.25],[a-t*1.6,b],[a-t*.32,b-t*.3],[a,b-t],[a,-b],[-a,-b]]
 }
 const path=(d,Z)=>rim(d).map(([X,Y])=>[X+x,Y+y,z+Z])
 k.skin('soft',upper,[path(.013,-.158),path(.018,.02),path(.014,.029),path(.008,.033),path(0,.029)])
 k.skin('hard',dark,[path(0,.029),path(0,-.038)])
 k.box('hard',dark,x,y,z-.047,w*2+.001,h*2+.005,.014)
 // Keep the entire instrument face inside the view through the wheel.
 cluster(k,x,y,z-.038,wide?.825:.88,()=>{
  if(wide)c.gauges900(k,z-.038,x)
  else instruments(c,x,y,z-.038)
 })
}

function timber(k,sheet,x,y,z,w,h){
 k.box('gloss',0x633017,x,y,z-.005,w,h,.009,.003)
 sheet.plate(k,w*990,h*940,1.48,(p,W,H)=>{
  p.fall('#693417','#9b5730',0,0,W,H,2)
  for(let j=1;j<Math.floor(H*1.6);j++){
   const pts=[]
   for(let i=0;i<=40;i++)pts.push(W*i/40,j*.62+sin(i*.64+j*.11)*1.2+sin(i*.21+j*.038)*1.05)
   p.line(j%3?'#4321105b':'#ed985534',pts,j%5?.32:.68)
  }
 },x,y,z)
}

function roundVent(k,x,y,z){
 k.cyl('hard',dark,x,y,z,.033,.015);k.ring('dull',0x646266,x,y,z+.009,.032,.0015)
 for(let j=-3;j<=3;j++)k.box('hard',0x313235,x,y+j*.008,z+.011,Math.sqrt(.03**2-(j*.008)**2)*2,.003,.008,.001,-.34)
}

function climate(c,x,y,z,sliders){
 const {k,sheet,model:id}=c
 sheet.plate(k,184,62,5.6,(p,W,H)=>{
  p.fall('#242427','#111214',0,0,W,H,1.2)
  if(sliders){
   for(let i=0;i<3;i++){
    const h=11+i*19
    p.fill('#07080b',17,h,116,3.1)
    for(let j=0;j<12;j++)p.line(i===1?(j<6?'#6a95ee':'#f14e3a'):'#d4d6ce',[18+j*10.2,h-2,25+j*10.2,h-2],1.4)
    p.sign(['screen','temp','feet'][i],8,h+1)
   }
   p.sign('fan',157,9)
  }else for(const [i,u] of [33,92,151].entries()){
   for(let j=0;j<14;j++)p.arc(i===2||id===1201&&!i?(j<7?'#5490ff':'#ff4b34'):ivory,u,33,22,-117+j*18,-104+j*18,1.5)
   p.sign(['fan','screen','temp'][i],u,6,.95)
  }
 },x,y,z)
 if(sliders){
  for(let j=0;j<3;j++)k.box('hard',0x404147,x+[-.013,.021,-.038][j],y+.019-j*.019,z+.006,.018,.009,.012,.002)
  wing(k,sheet,x+.065,y-.004,z,.014,-.8)
 }else for(let j=-1;j<=1;j++)wing(k,sheet,x+j*.059,y-.002,z,.016,[-.66,.21,-.87][j+1])
}

// Each stack has its own order of controls. On the Granada the wood panel
// continues in front of the heater; the 360 has two vents above the sliders.
function stack(c,Z,Y){
 const {k,sheet,model:id,upper,lower}=c
 const [x,angle,w,brand]={
  1036:[-.012,-.148,.237,'BMW'],1089:[.035,-.064,.24,'Ford'],360:[.022,-.03,.235,'VOLVO'],
  1201:[0,0,.248,'BECKER'],1300:[.029,-.071,.265,'OPEL'],1079:[.017,0,.218,'BLAUPUNKT'],
  1083:[.009,0,.256,'Ford'],960:[.026,-.035,.268,'VOLVO']
 }[id]
 k.at(x,Y,Z+.044,0,angle,0,()=>{
  const base=Y-.44
  k.box('soft',id===1201?dark:upper,0,-base/2+.018,-.055,w,base+.163,.103,.019)
  k.box('hard',dark,0,-base/2+.03,-.006,w-.024,base+.103,.014,.006)
  for(const sign of [-1,1])k.box('soft',lower,sign*(w/2-.009),-.297,-.023,.022,.274,.113,.011)
  const stereo=y=>radio(k,sheet,0,y,.018,.183,.051,[1036,1300,960].includes(id)?'sc':'cr',brand)
  const air=(y,sliders=false)=>climate(c,0,y,.017,sliders)
  const switches=y=>['rear','fog','hazard','screen','sun'].forEach((name,i)=>rocker(k,sheet,(i-2)*.037,y,.017,.027,.022,name,i===2?{tint:'#a72519'}:{}))
  const pair=(y,h=.055,width=.079)=>{for(const s of [-1,1])vent(k,s*(width/2+.009),y,.018,width,h,{wheel:s,rows:6,cols:5})}
  const shelf=y=>{
   k.box('hard',0x08090b,0,y,.006,.18,.045,.012,.002);k.box('hard',0x2f3031,0,y-.023,.022,.183,.005,.042,.002)
  }
  switch(id){
   case 1036:
    pair(.032,.072,.078);stereo(-.056);air(-.125);switches(-.182);shelf(-.244)
    sheet.plate(k,175,39,5,p=>{
     p.fill('#131415',0,0,175,39);p.fill('#321407',9,5,80,15)
     p.text('TEMP  −6°C',49,12,9,'#ff993d',{font:'monospace'})
     ;['UHR','DATUM','TEMP','MEMO','SET'].forEach((name,i)=>{p.edge('#4c4b48',8+i*33,23,30,11,1);p.text(name,23+i*33,28,4.4,'#ffa95c')})
    },0,-.311,.018)
    break
   case 1089:
    pair(.054,.043);shelf(-.013);air(-.088,true);stereo(-.16);switches(-.226);shelf(-.282)
    break
   case 360:
    pair(.043);air(-.034,true);stereo(-.105);shelf(-.184);switches(-.239)
    // Pair of accessory gauges in a common housing beside the centre stack.
    k.box('hard',dark,.14,.0085,-.01,.066,.132,.048,.009)
    for(const [j,r] of [.023,.024].entries())k.at(.143,.041-j*.065,.02,0,0,0,()=>{k.cyl('hard',dark,0,0,-.014,r+.004,.035);k.at(0,0,.005,0,0,0,()=>j?c.clock(k,r,{plain:true}):c.outside(k,r))})
    break
   case 1201:
    pair(.036,.061,.09);switches(-.037);air(-.095);stereo(-.181);shelf(-.25)
    timber(k,sheet,0,-.323,.012,.2,.07)
    break
   case 1300:
    pair(.042,.063,.09);switches(-.021);air(-.086,true);stereo(-.173);shelf(-.25)
    break
   case 1079:
    for(const s of [-1,1])roundVent(k,s*.046,.021,.011)
    stereo(-.066);air(-.145,true);shelf(-.222)
    break
   case 1083:
    timber(k,sheet,0,-.007,.004,.235,.184)
    stereo(.05);air(-.017);pair(-.075,.033,.072);switches(-.143);shelf(-.202)
    break
   case 960:
    pair(.027,.063,.095)
    timber(k,sheet,0,-.118,.004,.235,.179)
    air(-.08);switches(-.137);stereo(-.192);shelf(-.265)
    break
  }
 })
}

function transmission(c,Z,x){
 const {k,sheet,model:id,lower,carpet}=c
 c.tunnel({y:.454,w:.204,from:Z+.04,colour:lower,carpet})
 pedals(k,{x,z:Z-.143,manual:id!==960})
 if(id===960){
  selector(k,sheet,{y:.462,z:-.168,labels:['P','R','N','D','3','L'],w:.133,l:.232})
  return
 }
 if(id===1201||id===1083)k.at(0,.464,-.161,-PI/2,0,0,()=>timber(k,sheet,0,0,0,.178,.258))
 gaiter(k,0,.466,-.156,.118,.143,.08)
 k.cyl('metal',chrome,0,.555,-.156,.006,.068,'y')
 k.ball('soft',leather,0,.604,-.156,.027,1,1.22,1)
 k.at(0,.633,-.148,-1.21,0,0,()=>{
  sheet.plate(k,30,26,8,p=>{p.disc('#121314',15,13,13);shift(p,15,13,1.1,id===1079||id===1201?4:5)},0,0,.002)
 })
}

function analog(c){
 const {model:id,k,sheet,ap,upper,lower,cloth}=c
 const x=winterTrim[id].seat[0],Y=id===960?.893:Math.max(.865,ap.low[1]-.02),Z=id===1036?-.477:id===1079?-.435:-.461
 const end=ap.low[0]+.022,r=id===1201?.194:id===1036?.179:id===1079?.186:.188
 c.pad({top:Y+.045,face:Z-.018,drop:.009,colour:upper,round:id===1079?.007:.016,pod:[x-.204,x+.204]})
 // Dash frame through the full width. Its face is behind the instrument sheet.
 k.box('soft',upper,0,Y-.04,Z-.128,end*2,.188,.12,.019)
 k.box('soft',lower,0,Y-.16,Z-.059,end*2,.113,.128,.012)
 k.box('soft',upper,.426,Y-.019,Z-.032,end-.136,.111,.081,.014)
 k.box('soft',upper,-end+.093,Y-.022,Z-.038,.179,.121,.078,.012)
 k.box('hard',dark,.404,Y-.157,Z+.003,.449,.098,.009,.004)
 k.box('soft',lower,.404,Y-.158,Z+.008,.445,.094,.017,.006)
 k.box('hard',dark,.406,Y-.138,Z+.018,.076,.019,.008,.003)
 k.box('dull',0x767577,.406,Y-.135,Z+.024,.064,.007,.006,.001)
 if(id===1089||id===360||id===1083){
  k.box('hard',0x0b0c0f,.405,Y-.024,Z+.01,.403,.052,.008,.004)
  k.box('soft',upper,.405,Y-.052,Z+.022,.408,.011,.042,.004)
 }
 if(id===1083){
  for(const s of [-1,1])timber(k,sheet,x+s*.213,Y,Z-.006,.043,.175)
  timber(k,sheet,x,Y-.101,Z,.445,.03)
 }
 if(id===1201||id===1079)k.box('dull',chrome,.416,Y-.085,Z+.008,.51,.0025,.007)
 if(id===960){
  timber(k,sheet,.397,Y-.087,Z+.012,.479,.036)
  for(const sign of [-1,1])k.at(sign*(ap.side[0]-.08),.808,0,0,-sign*PI/2,0,()=>timber(k,sheet,0,0,.003,.51,.026))
 }
 for(const sign of [-1,1]){
  const u=sign*(end-.114)
  k.box('hard',dark,sign*.491,Y+.05,Z-.15,.193,.005,.024,.001)
  for(let j=0;j<4;j++)k.box('hard',leather,sign*.491,Y+.053,Z-.159+j*.006,.19,.001,.0018)
  if(id===1079)roundVent(k,u,Y-.015,Z+.013)
  else if(id!==1089||sign<0)vent(k,u,Y-.021,Z+.026,id===1083?.041:.072,id===1083?.097:.06,{rows:7,cols:3,wheel:-sign})
 }
 k.at(0,Y,Z,-.23,0,0,()=>k.at(0,-Y,-Z,0,0,0,()=>surround(c,x,Y,Z)))
 stack(c,Z,Y)
 wing(k,sheet,-end+.081,Y-.137,Z+.017,.019,-.68)
 for(const [j,name] of ['park','fog'].entries())rocker(k,sheet,-end+.134+j*.034,Y-.135,Z+.019,.025,.039,name)
 c.under({y:Y-.213,face:Z,colour:lower})
 transmission(c,Z,x)
 const y=Y-(id===1089?.048:.036)
 k.at(x,y-.058,Z+.025,-.4,0,0,()=>k.box('hard',leather,0,0,.03,.11,.083,.171,.018))
 if(id===1089){
  k.box('hard',dark,x,y+.012,Z+.117,.039,.043,.027,.005)
  rocker(k,sheet,x,y+.026,Z+.132,.026,.02,'hazard',{tint:'#bf2920'})
 }
 c.column({x,y,z:Z+.243,tilt:-.24,r,stalk:dark,signs:['beam','wiper'],single:id===1201})
 c.wheel=(k,s)=>steering(k,s,id,r)
 c.doors({colour:lower,inlay:cloth,style:id===1079?140:id===360?240:id===960?940:id===1036?850:740,belt:ap.belt,upper})
}

// Model Y. The vehicle graphic and the schematic map are printed once. The
// speed alone needs frequent changes, so it gets its own small texture.
function touchscreen(c){
 const {k,sheet}=c
 c.lens(k,343,204,0,0,-.003)
 k.box('hard',0x08090a,0,0,-.011,.359,.221,.021,.008)
 sheet.plate(k,343,204,5.4,(p,w,h)=>{
  p.fill('#101316',0,0,w,h)
  p.fall('#21252a','#121419',0,0,117,h)
  p.fill('#23272d',118,0,225,181)
  // Schematic streets beside a lake. No network tiles or route service.
  for(const [x,y] of [[130,27],[211,119],[267,59]])p.fill('#283932',x,y,53,41,9)
  for(let j=0;j<8;j++)p.ink('#343b44',[119,22+j*19,164,33+j*17,240,18+j*19,341,52+j*17],1.35)
  for(let j=0;j<8;j++)p.ink('#3c4046',[149+25*j,1,121+25*j,93,164+23*j,180],1.2)
  p.solid(p.lit?'#172734':'#20384c',[335,90,343,102,343,181,262,181,286,163,279,143,312,140])
  p.ink('#545961',[118,136,168,144,228,108,250,65,308,47,343,21],3.5)
  p.ink('#3188ec',[227,111,250,65,308,47,343,21],2.6)
  p.solid('#e55a4a',[229,101,222,115,229,111,236,115])
  p.fill('#14171b',129,10,94,18,9);p.text('Navigera',158,19,6.3,ivory,{weight:400})
  p.text('km/h',29,48,6,'#b5bbc4');p.text('KM',84,148,4.4,'#d2d8e0');p.text('TRIPP',82,160,4.4,'#d2d8e0')
  p.line('#76838e',[11,56,103,56],.6)
  // Vehicle and lane lines in the near field of the display.
  for(const side of [-1,1])p.ink('#515965',[59+side*12,69,59+side*39,136],1.6)
  p.fall('#e3e7e8','#565d65',43,88,32,37,8);p.fill('#14171a',47,92,24,14,4)
  p.fill('#14171a',44,116,30,5,1);p.ink('#e64230',[44,114,74,114],1.2)
  for(const x of [44,71])p.fill('#090b0c',x,121,4,6)
  p.fill('#12151a',0,181,w,23);p.text('20.5°',44,192,7);p.text('20.5°',295,192,7)
  for(const [i,name] of ['screen','rear','fan','wiper','sun'].entries())p.sign(name,102+i*34,192,1.6)
  p.text('−6°C',313,11,5.8)
 },0,0,0)
 for(const [key,sign,x,y,col] of [['left','turn',-.157,.094,'#46d980'],['right','turn',-.074,.094,'#46d980'],['hand','hand',-.085,.073,'#ff443c'],['high','beam',-.11,.073,'#388eea']])c.lamp(k,key,sign,col,x,y,.0008,14,9)
 for(const [key,digits,y] of [['km',6,-.046],['trip',4,-.058]])c.counter(k,key,digits,38,8,-.131,y,.001,{digital:ivory,tenths:key==='trip'})
 c.slides.push({read:'kmh',low:0,high:220,from:-.16,to:-.069,at:k.frame.clone(),y:.046,shape:'pin'})
 const digits=new Sheet(256,128)
 let previous
 const draw=(p,speed)=>{p.fill('#1d2126',0,0,55,30);p.text(String(speed),27.5,15,27,ivory,{weight:500})}
 const room=digits.plate(k,55,30,4,p=>draw(p,0),-.142,.074,.001)
 c.display={sheet:digits,update(s){
  const speed=Math.round(Math.abs(s.kmh))
  if(speed!==previous){digits.paint(room,p=>draw(p,speed));previous=speed}
 }}
}
function electric(c){
 const {k,lower,upper,cloth,carpet,ap}=c,Y=ap.low[1],Z=-.667,x=-.39
 c.pad({top:Y+.013,face:Z-.031,drop:.026,colour:upper,round:.023})
 k.box('soft',upper,0,Y-.079,Z-.09,1.68,.193,.19,.027)
 k.box('cloth',cloth,0,Y-.03,Z+.008,1.66,.045,.045,.012)
 k.box('hard',dark,0,Y-.066,Z+.006,1.65,.027,.02,.005)
 k.box('soft',lower,0,Y-.14,Z-.011,1.65,.131,.092,.024)
 k.box('dull',0x969793,0,Y-.081,Z+.023,1.63,.003,.008,.001)
 k.box('hard',dark,.422,Y-.132,Z+.034,.453,.002,.004)
 k.box('hard',dark,0,Y-.044,Z+.052,.103,.082,.089,.014)
 k.at(0,Y-.038,Z+.111,-.184,0,0,()=>touchscreen(c))
 // Open centre tunnel, slanted charging pad, two cup holders and fabric armrest.
 c.tunnel({y:.408,w:.208,from:Z+.042,colour:lower,carpet})
 k.at(0,.691,-.532,-.68,0,0,()=>{
  k.box('soft',lower,0,0,0,.197,.273,.026,.009)
  for(const sign of [-1,1])k.box('hard',dark,sign*.046,0,.015,.088,.241,.007,.002)
  k.box('soft',lower,0,-.119,.028,.183,.017,.031,.004)
 })
 k.box('soft',lower,0,.52,.047,.217,.218,.43,.032)
 for(const sign of [-1,1])k.at(sign*.046,.632,-.099,-PI/2,0,0,()=>{
  k.cyl('hard',dark,0,0,0,.039,.008);k.ring('dull',0x656668,0,0,.003,.04,.002)
 })
 k.box('cloth',cloth,0,.636,.134,.222,.076,.298,.029)
 c.under({y:Y-.193,face:Z,colour:lower});pedals(k,{x,z:Z-.141})
 k.at(x,.903,Z+.113,-.38,0,0,()=>k.box('hard',upper,0,0,.03,.125,.098,.228,.019))
 c.column({x,y:.943,z:-.412,tilt:-.393,r:.171,stalk:dark,signs:['turn'],single:true})
 c.wheel=(q,s)=>steering(q,s,2026,.171)
 c.doors({colour:lower,inlay:cloth,style:850,belt:ap.belt,upper})
}

export function winterBoard(c){
 if(c.model===2026)electric(c)
 else analog(c)
 // Accessory gauge for engine swaps only.
 if(c.charged&&c.model!==2026)c.k.at(-.165,.757,-.362,0,0,0,()=>{
  c.k.cyl('hard',dark,0,0,-.023,.026,.045);c.boost(c.k,.0225)
 })
}
