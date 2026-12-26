import * as T from './three.module.js'
import {Kit,Sheet,scale} from './fittings.js'
import {nineties} from './nineties.js'
import {boards,square,serif} from './dashboards.js'

// The view from the driver's seat. The cabin that shows through the windows
// from outside is far too simple to sit in, so this one is only built when the
// camera moves in, once for each car. While it is on, the rest of the body is
// left out, apart from what can be seen through the windscreen.
const {sin,cos,PI,abs,min,max,exp,floor}=Math
const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>max(a,min(b,v)),soft=t=>{t=clamp(t);return t*t*(3-2*t)},range=(n,f)=>Array.from({length:n},(_,i)=>f(i))
export const ORANGE=0xff4a1c

// Where the glass sits in each body. w, y, zs, zc: half width, height, and how
// far back the lower edge is at the side and in the middle; then the same for
// the upper edge. belt: the lower edge of the side windows, then half widths.
const openings={
 144:{low:[.705,.99,-.72,-.78],high:[.635,1.36,-.365,-.39],belt:.965,side:[.80,.684],top:1.347},
 244:{low:[.795,.915,-.685,-.763],high:[.698,1.351,-.222,-.293],belt:.906,side:[.843,.722],top:1.365},
 245:{low:[.795,.934,-.678,-.756],high:[.698,1.374,-.251,-.322],belt:.927,side:[.843,.722],top:1.388},
 744:{low:[.795,.884,-.772,-.853],high:[.699,1.33,-.196,-.266],belt:.868,side:[.843,.725],top:1.344},
 745:{low:[.795,.887,-.773,-.854],high:[.699,1.351,-.225,-.295],belt:.871,side:[.843,.725],top:1.366},
 940:{low:[.723,.93,-.79,-.851],high:[.64,1.334,-.302,-.324],belt:.917,side:[.821,.704],top:1.335},
 850:{low:[.72,.945,-.755,-.913],high:[.65,1.326,-.27,-.336],belt:.931,side:[.813,.701],top:1.345},
 544:{low:[.628,1.077,-.588,-.619],high:[.572,1.392,-.262,-.325],belt:1.045,side:[.696,.619],top:1.389}
}
openings[145]=openings[144];openings[945]=openings[940];openings[855]=openings[850]
// What the height of the lower edge of the glass was when the dash was drawn.
const drawn={245:.915,745:.884}
// Colours of the trim. Where the car came in several, one that belongs with
// the cloth in cabin.js.
const trims={
 244:{cloth:0x5d4a38},245:{cloth:0x3a4a63},
 744:{cloth:0x4b5058,lower:0x3b3f46,carpet:0x26292e},745:{cloth:0x742725,lower:0x521b1a,carpet:0x3a1716},
 940:{cloth:0x6d7178,lower:0x565b62,upper:0x33373c,carpet:0x3d3b40},945:{cloth:0x6d7178,lower:0x565b62,upper:0x33373c,carpet:0x3d3b40},
 850:{cloth:0x7a7a80,lower:0x6c7077,upper:0x4a4e54,carpet:0x45424a},855:{cloth:0x7a7a80,lower:0x6c7077,upper:0x4a4e54,carpet:0x45424a},
 144:{cloth:0x54301f},145:{cloth:0x54301f},544:{cloth:0x8c4a3c,vinyl:0xa32219}
}
const roofs={244:0xb9b4a6,245:0xb9b4a6,744:0xb4b0a6,745:0xb4b0a6,940:0x9f9688,945:0x9f9688,850:0x978f81,855:0x978f81,144:0xc9c5b8,145:0xc9c5b8,544:0xc3ab8c}
// Where the head is: beside the middle, height and distance from the axles.
const seat={544:[-.316,1.232,.18],144:[-.37,1.19,.2],244:[-.37,1.172,.2],245:[-.37,1.185,.2],744:[-.365,1.165,.2],745:[-.365,1.168,.2],940:[-.365,1.17,.2],850:[-.36,1.178,.2]}
seat[145]=seat[144];seat[945]=seat[940];seat[855]=seat[850]

// Outside diameter across the rim, left and right front blade lengths,
// pivot locations and sweep. Dimensions in mm. See docs/volvo-interior.md.
// The same front door and screen serve both body styles of each series.
const fittings={
 544:[420,305,305,-317,115,112],
 144:[430,400,400,-403,96,113],
 244:[375,410,410,-448,113,112],
 744:[375,450,450,-451,112,111],
 940:[385,510,510,-415,116,110],
 850:[374,530,510,-414,130,109]
}
function sizes(model){return fittings[model]||fittings[model-1]||fittings[model-5]}

// Body-local openings follow the width calibration on 240/740. Build
// the interior in metres, otherwise this scaling also squeezes every dial.
function aperture(ap,sx){
 const widen=([x,...etc])=>[x*sx,...etc]
 return {...ap,low:widen(ap.low),high:widen(ap.high),side:ap.side.map(x=>x*sx)}
}

export function createCockpit({shade,around,climate,coarse=false}){
 const built=new Map()
 let on=null,near=0,look=0,leanX=0,leanZ=0,nod=0,sweep=0,wiping=false,warm=.02,hiddenParts=[],outside=[],settled=false
 // Light comes in through all the windows and bounces about between the seats.
 // The measure for the outside of the car finds it darker here than it is.
 const dress=m=>{
  shade.attach(m);const compile=m.onBeforeCompile,key=m.customProgramCacheKey.call(m)
  m.onBeforeCompile=(s,r)=>{compile.call(m,s,r);s.fragmentShader=s.fragmentShader
   .replace('reflectedLight.indirectDiffuse*=fillIn;','reflectedLight.indirectDiffuse*=mix(fillIn,vec3(1.),.52+.12*fieldNormal.y);')
   .replace('reflectedLight.indirectSpecular*=openRay;','reflectedLight.indirectSpecular*=mix(openRay,1.,.22);')}
  m.customProgramCacheKey=()=>'cockpit-'+key
 }

 function make(model,body,{color,boost,diesel}){
  const root=new T.Group(),kit=new Kit({coarse,dress}),sheet=coarse?new Sheet(1536,1536,.75):new Sheet(2048,2048),sx=body.scale.x,ap=aperture(openings[model],sx),trim=trims[model]
  const needles=[],lamps=[],slides=[],glow=[],[w0,y0,zs0,zc0]=ap.low,[w1,y1,zs1,zc1]=ap.high
  root.userData.cockpit=true
  root.scale.x=1/sx
  const small=new Sheet(512,128),odo=new Sheet(512,64)
  let lcd=null
  // A lamp in the instruments. It is dark until something switches it on.
  const lamp=(k,on_,name,color,x,y,z,w=9,h=7)=>{
   small.plate(k,w,h,5,p=>{
    p.fill('#0d100e',0,0,w,h,.8)
    if(name==='turn'&&(on_==='left'||on_==='right')){
     const side=on_==='left'?-1:1
     p.solid(color,[-5,-1.4,0,-1.4,0,-3.4,5.3,0,0,3.4,0,1.4,-5,1.4].map((v,i)=>i%2?v+h/2:w/2+side*v))
    }else p.sign(name,w/2,h/2,min(h/6.6,w/8.4),color)
   },x,y,z)
   lamps.push({on:on_,g:small.plates.pop()})
  }
  const needle=(k,o)=>needles.push({color:ORANGE,wide:.0017,tail:.006,hub:.006,z:.0022,...o,at:k.frame.clone().multiply(new T.Matrix4().makeTranslation(o.x??0,o.y??0,o.z??.0022))})
  const counter=(k,read,digits,w,h,x,y,z,o={})=>{odo.list??=[];odo.list.push({read,digits,w,h,o,last:null,room:odo.plate(k,w,h,5,p=>drums(p,0,digits,w,h,o),x,y,z)})}
  const face=(p,x,y,r,tone='#17191c')=>{p.disc('#050607',x,y,r+.8);p.disc(tone,x,y,r)}
  const lit='#f1f2ec'
  // Soft shadow from the hood and a faint reflection along the upper
  // edge. Bake these into the day plate, leaving the lamp mask alone.
  function cover(p,w,h){
   if(p.lit)return
   const c=p.c,g=c.createLinearGradient(0,0,0,h)
   g.addColorStop(0,'rgba(0,0,0,.37)')
   g.addColorStop(.12,'rgba(0,0,0,.06)')
   g.addColorStop(.32,'rgba(166,202,219,.05)')
   g.addColorStop(.53,'rgba(166,202,219,0)')
   g.addColorStop(1,'rgba(0,0,0,.12)')
   c.fillStyle=g;c.fillRect(0,0,w,h)
  }

  const c={k:kit,sheet,ap,charged:boost,diesel,model,cloth:trim.cloth,lower:trim.lower,upper:trim.upper,vinyl:trim.vinyl,carpet:trim.carpet,paint:color,paintHex:new T.Color(color).getHexString(),
   // The top of the dash, from the glass to its rounded edge.
   pad({top,face:Z,drop=0,colour,round=.016,quilt=false,pod=null}){
    const n=25,W=w0+.03,at=range(n,i=>(i/(n-1)*2-1)*W);if(pod)at.push(pod[0]-.001,pod[0]+.001,pod[1]-.001,pod[1]+.001);at.sort((a,b)=>a-b)
    // Where the instruments stand the top ends behind them.
    const wide=Z,rows=at.map((x,i)=>{const u=x/W,Z=pod&&x>pod[0]&&x<pod[1]?wide-.085:wide,zf=mix(zc0,zs0,u*u)+.004,q=quilt?.003*abs(sin((i+.5)*PI*.5)):0,yf=y0-lift-.004
     return [[x,yf-.05,zf-.02],[x,yf,zf],[x,mix(yf,top,.6),mix(zf,Z,.16)],[x,top-q,mix(zf,Z,.4)],[x,top-q,mix(zf,Z,.75)],[x,top-.001-q,Z-round*.6],[x,top-round*.35-q,Z+round*.1],[x,top-round-q,Z+round*.45],[x,top-round-.05-drop,Z+round*.3]]})
    kit.skin('soft',colour,rows)
    // Demister outlets follow the curved cowl, just behind the glass.
    const early=model<200||model===544
    for(const mid of (early?[-.61,0,.61]:[-.47,.47])){
     const half=early?.125:.211
     const slots=rows.filter(row=>abs(row[0][0]/W-mid)<half+.06)
     const rim=(t,h)=>slots.map(row=>{
      const [x,y,z]=row[2],[,yb,zb]=row[3]
      return [x,mix(y,yb,t)+h,mix(z,zb,t)]
     })
     kit.skin('hard',0x090b0c,[rim(.08,.001),rim(.36,.001)])
     kit.tube('hard',0x24262a,rim(.22,.0016),.0012)
    }
    kit.box('hard',0x08090a,0,.7,Z-.09,1.3,.42,.06)
   },
   clock(k,r,{plain}){
    const R=r*1000;sheet.plate(k,2*R,2*R,9,p=>{face(p,R,R,R);scale(p,R,R,R,{from:0,to:360,low:0,high:12,step:1,every:3,say:v=>v===0?'':v,ink:lit,size:R*.23,number:.74,skip:v=>v===0,thick:.7,thin:.6,long:.12,short:.17});p.text('12',R,R-R*.74,R*.23,lit);if(!plain)p.text('VDO',R,R*1.42,R*.1,'#b8bab4')},0,0,0)
    needle(k,{read:'hours',from:0,to:360,low:0,high:12,len:r*.55,wide:.0022});needle(k,{read:'minutes',from:0,to:360,low:0,high:60,len:r*.86,z:.0032})
   },
   boost(k,r){
    const R=r*1000;sheet.plate(k,2*R,2*R,9,p=>{face(p,R,R,R,'#121416');p.arc('#7d8a90',R,R,R*.84,-125,-40,R*.1);p.arc('#f0a03c',R,R,R*.84,-40,62,R*.1);p.arc('#ef3b2a',R,R,R*.84,62,125,R*.1);scale(p,R,R,R,{from:-125,to:125,low:-.5,high:1.5,step:.25,every:.5,say:v=>v===.5?'0,5':v===1.5?'1,5':v===-.5?'-0,5':String(v),ink:lit,size:R*.19,number:.5,out:.78,long:.12,short:.07});p.text('TURBO',R,R*1.5,R*.17,lit);p.text('bar',R,R*1.72,R*.14,'#b9bcb6')},0,0,0)
    needle(k,{read:'bar',from:-125,to:125,low:-.5,high:1.5,len:r*.8})
   },
   outside(k,r){
    const R=r*1000;sheet.plate(k,2*R,2*R,9,p=>{face(p,R,R,R,'#121416');scale(p,R,R,R,{from:-120,to:120,low:-30,high:50,step:5,every:20,mid:10,say:v=>v+10===0?'':v,ink:lit,size:R*.24,number:.62,long:.15});p.text('°C',R,R*1.55,R*.24,lit)},0,0,0)
    needle(k,{read:'cold',from:-120,to:120,low:-30,high:50,len:r*.78})
   },
   // One arrow per aperture, on a dark mask when the bulb is off.
   squareTurns(k,at,centre,spread,height){
    for(const side of [-1,1]){
     const [x,y,z]=at(centre+side*spread,height)
     small.plate(k,13,10,5,p=>{
      p.fill('#101916',0,0,13,10)
      p.solid('#4bea81',[6.5-side*5.8,3,6.5,3,6.5,.6,6.5+side*6,5,6.5,9.4,6.5,7,6.5-side*5.8,7])
     },x,y,z)
     lamps.push({on:side<0?'left':'right',g:small.plates.pop()})
    }
   },
   gauges240(k,z){
    // TP 2730 pp. 6–8. The tachometer and the auxiliary clock are the
    // paired option. Speed and distance are on the central instrument.
    const X=-.3615,Y=.893,x=163,y=65,d=94
    const at=(u,v)=>[X+(u-167)/1000,Y+(71-v)/1000,z+.0008]
    const put=(o,u,v)=>{const [x,y]=at(u,v);needle(k,{...o,x,y,z:z+.0035})}
    const windows=[-106,-85,-64,-43,-22,0,22,47,78,104,125]
    sheet.plate(k,334,142,5.2,(p,w,h)=>{
     p.fall('#24262a','#0c0e10',0,0,w,h,3)
     p.edge('#070809',2,2,w-4,h-4,2,2)
     p.fill('#101214',7,6,w-14,10,1)
     for(const [a,r] of [[x-d,40],[x,50],[x+d,40]]){
      face(p,a,y,r,'#141619')
      p.rim('#313437',a,y,r-.75,.4)
      for(const s of [-1,1])p.disc('#08090a',a+13*s,y,1.5).disc('#333538',a+13*s,y,1)
     }
     const red=diesel?5000:6000,lo=-126,hi=115,start=mix(lo,hi,red/7000)
     p.arc(lit,x-d,y,29.2,start,hi,5.6)
     p.arc('#db4021',x-d,y,29.2,start+1,hi-1,4.3)
     p.ink(lit,[...p.spot(x-d,y,27,(start+hi)/2),...p.spot(x-d,y,32,(start+hi)/2)],.5)
     scale(p,x-d,y,40,{from:lo,to:hi,low:0,high:7000,step:500,every:1000,say:v=>v/1000,ink:lit,size:7.4,number:.86,out:.76,long:.14,short:.094,skip:v=>v>=red})
     p.text('1/min x 1000',x-d,y+27,3.6,lit)
     scale(p,x,y,50,{from:-137,to:137,low:20,high:200,step:10,every:20,ink:lit,size:7.8,number:.865,out:.765,long:.128,short:.084,wide:.92})
     p.text('K 6091',x,y+34,3.7,lit)
     p.text('km/h',x,y+40,5.1,lit)
     for(const [v,width] of [[y-12,46],[y+14,33]]){
      p.fill('#050606',x-width/2,v-5,width,10,.6)
      p.line('#494b4c',[x-width/2,v+5,x+width/2,v+5],.65)
     }
     const cx=x+d
     for(const s of [-1,1]){
      const a=s*90-26,b=s*90+26
      p.arc(lit,cx,y,33,a,b,6.2)
      p.arc('#090b0c',cx,y,33,a+1,b-1,4.8)
      p.arc('#ef431e',cx,y,33,b-(s<0?9:8),b-1,4.8)
      p.sign(s<0?'temp':'pump',cx+s*16,y-20,1.25,lit)
      p.solid(p.lit?'#000':'#25282a',[x+s*48,23,x+s*54,23,x+s*54,21,x+s*60,25,x+s*54,29,x+s*54,27,x+s*48,27])
     }
     p.text('VOLVO',cx,y+32,5.2,lit,{font:serif,wide:1.22,weight:700})
     windows.forEach((u,i)=>{
      const w=i===7||i===8?29:19
      p.fall('#17191b','#0b0c0d',x+u-w/2,119,w,14,1).edge('#323439',x+u-w/2,119,w,14,1,.42)
     })
     for(const [i,name] of [[2,'battery'],[3,'oil'],[6,'beam']])p.sign(name,x+windows[i],126,1.18,p.lit?'#000':'#aeb0a9')
     for(const [i,name] of [[7,'PARKING'],[8,'BRAKE']]){
      p.text(name,x+windows[i],123.8,4,'#c0c0b9',{dark:true})
      p.text(i===7?'BRAKE':'FAILURE',x+windows[i],128.6,4,'#c0c0b9',{dark:true})
     }
     cover(p,w,h)
    },X,Y,z)
    for(const [a,r] of [[x-d,40],[x,50],[x+d,40]])k.ring('hard',0x0b0c0e,...at(a,y),r/1000,.00125)
    put({read:'rpm',from:-126,to:115,low:0,high:7000,len:.032},x-d,y)
    put({read:'kmh',from:-137,to:137,low:20,high:200,len:.04,hub:.0065,stop:true},x,y)
    put({read:'temp',from:-120,to:-60,low:0,high:1,len:.036,tail:-.019,hub:0},x+d,y)
    put({read:'fuel',from:120,to:60,low:0,high:1,len:.036,tail:-.019,hub:0},x+d,y)
    counter(k,'km',6,44,8.4,...at(x,y-12))
    counter(k,'trip',4,30,7.6,...at(x,y+14),{tenths:true})
    k.at(...at(x,126),0,0,0,()=>{
     k.cyl('hard',0x060708,0,0,.007,.0042,.014)
     k.cyl('hard',0x222428,0,0,.015,.005,.004)
    })
    const cell=(i,on_,name,color)=>lamp(k,on_,name,color,...at(x+windows[i],126),16,11)
    cell(2,'start','battery','#ff4030');cell(3,'start','oil','#ff4030')
    cell(7,'hand','hand','#ff4030');cell(6,'high','beam','#4aa2ff')
    cell(8,'start','brake','#ff4030');cell(9,'start','engine','#ffa02e')
    cell(10,'belt','belt','#ff4030')
    c.squareTurns(k,at,x,54,25)
   },
   gauges700(k,z){
    const X=-.362,Y=.888
    sheet.plate(k,412,136,4.9,(p,w,h)=>{
     p.fall('#1d2024','#111315',0,0,w,h,2)
     p.edge('#090a0c',1,1,w-2,h-2,2,1.6)
     const x=206,y=61,t={wide:1.12,weight:600}
     p.line('#0a0b0c',[60,0,60,h],.8);p.line('#0a0b0c',[w-60,0,w-60,h],.8);p.line('#0a0b0c',[0,60,60,60],.8);p.line('#0a0b0c',[w-60,60,w,60],.8)
     // MY87 GLE in the Volvo sales brochure, p.14. The clock has
     // only four numerals and the tachometer sits on the right.
     for(const [u,r] of [[-86,38],[0,45],[86,38]]){
      face(p,x+u,y,r,'#15181b')
      p.rim('#34363a',x+u,y,r-.7,.6)
     }
     const ivory=p.lit?'#a5ebce':lit
     scale(p,x-86,y,37,{from:30,to:360,low:1,high:12,step:1,every:3,say:v=>v||12,skip:v=>v%3===0,ink:ivory,size:7.4,number:.795,short:.15,thin:.8,wide:1.1})
     scale(p,x,y,45,{from:-134,to:136,low:20,high:220,step:10,every:20,ink:ivory,size:7.35,number:.855,out:.73,long:.14,short:.1,thick:.8,thin:.6,wide:1.12});p.ink('#ff3a2c',[...p.spot(x,y,32.8,-134+30*1.35),...p.spot(x,y,28,-134+30*1.35)],1)
     p.text('km/h',x,y+36.5,5.5,ivory,t);p.fill('#060708',x-18.5,y-16,37,7.4,.6);p.fill('#060708',x-11,y+8.5,29,7.4,.6)
     p.arc('#e63729',x+86,y,26,mix(-120.5,121.5,6/7),121.5,4.4)
     scale(p,x+86,y,38,{from:-120.5,to:121.5,low:0,high:7,step:.5,every:1,ink:ivory,size:7.2,number:.85,out:.68,long:.15,short:.12,wide:1.12});p.text('1/min×1000',x+86,y+26,4,ivory,t)
     // Fuel below on the left, coolant on the right; the air outside, or boost, above.
     for(const [u,name] of [[31,'pump'],[w-31,'temp']]){
      p.fall('#111316','#191b1d',u-25,72,50,42,4)
      p.arc(ivory,u,105,24,-52,52,1)
      for(const a of [-52,0,52])p.ink(ivory,[...p.spot(u,105,26,a),...p.spot(u,105,22.3,a)],1)
      p.arc('#ff3a2c',u,105,24,name==='pump'?-52:43,name==='pump'?-43:52,3.6)
      p.sign(name,u+(name==='pump'?12:-12),104,1.12,ivory)
     }
     if(!boost){
      p.fill('#0e1215',9,18,44,23,2).edge('#393d40',10,19,42,21,2)
      p.text('-6 °C',31,29,9.2,'#86ce91',{font:square,weight:700})
     }
     p.fill('#17191b',w-54,8,46,44,2)
     for(let i=0;i<15;i++)if(i!==7)p.fall('#1b1e21','#111315',x-118.5+i*15.9,y+48,13.8,11.5,.4),p.edge('#0a0b0c',x-118.5+i*15.9,y+48,13.8,11.5,.4,.5)
     for(const s of [-1,1])p.solid(p.lit?'#000':'#2b3033',[x+s*45,y-41,x+s*50,y-41,x+s*50,y-44,x+s*56,y-38,x+s*50,y-32,x+s*50,y-35,x+s*45,y-35])
     cover(p,w,h)
    },X,Y,z)
    const at=(u,v)=>[X+(u-206)/1000,Y+(68-v)/1000,z+.0006],put=(o,u,v)=>{const [x,y]=at(u,v);needle(k,{...o,x,y,z:z+.0035})}
    for(const [u,r] of [[120,.038],[206,.045],[292,.038]])k.ring('hard',0x0a0c0e,...at(u,61),r,.0012)
    for(const u of [31,381]){
     const [x,y]=at(u,124)
     k.box('hard',0x22252a,x,y,z+.002,.041,.012,.003,.001)
     k.cyl('hard',0x0c0d0e,x,y,z+.009,.004,.014)
    }
    put({read:'hours',from:0,to:360,low:0,high:12,len:.02,wide:.0024},120,61);put({read:'minutes',from:0,to:360,low:0,high:60,len:.0275,hub:.0066},120,61)
    put({read:'kmh',from:-134,to:136,low:20,high:220,len:.0345,tail:.0075,hub:.0068,wide:.0022,stop:true},206,61);put({read:'rpm',from:-120.5,to:121.5,low:0,high:7000,len:.028,tail:.0075,hub:.0066,wide:.0021},292,61)
    put({read:'fuel',from:-52,to:52,low:0,high:1,len:.024,hub:.0045},31,105);put({read:'temp',from:-52,to:52,low:0,high:1,len:.024,hub:.0045},381,105)
    if(boost)k.at(...at(31,29).map((v,i)=>i===2?z+.0006:v),0,0,0,()=>c.boost(k,.0196))
    counter(k,'km',6,35,6.4,...at(206,48.7));counter(k,'trip',4,27,6.4,...at(209.5,73.2),{tenths:true})
    k.at(...at(206,115),0,0,0,()=>{k.cyl('hard',0x0c0d0f,0,0,.004,.0032,.01);k.cyl('metal',0xe0e3e4,0,0,.0095,.0017,.001)})
    const cell=(i,on_,name,color)=>{const [x,y,zz]=at(206-118.5+i*15.9+6.9,114.7);lamp(k,on_,name,color,x,y,zz,13.4,11)}
    cell(1,'start','battery','#ff3b2c');cell(3,'start','oil','#ff3b2c');cell(5,'hand','hand','#ff3b2c');cell(9,'high','beam','#4aa2ff');cell(11,'start','engine','#ffa02e');cell(13,'belt','belt','#ff3b2c')
    c.squareTurns(k,at,206,50.5,23)
   },
   gauges900(k,z,X){
    // MY95 instrument drawing 1:2. The two small gauges sit lower than
    // the clock and tach, both of which share the speedometer centreline.
    const Y=.893,at=(u,v)=>[X+(u-206)/1000,Y+(71-v)/1000,z+.0006]
    const put=(o,u,v)=>{const [x,y]=at(u,v);needle(k,{...o,x,y,z:z+.0035})}
    sheet.plate(k,412,142,4.9,(p,w,h)=>{
     p.fall('#151619','#27292b',0,0,w,h,2)
     for(const [u,v,r] of [[30,88,18.5],[94,68,41],[206,68,55],[318,68,41],[382,88,18.5]]){
      face(p,u,v,r,'#202225');p.rim('#34373a',u,v,r-1,.45)
     }
     // Four printed numerals, eight slim marks and two live hands.
     for(let i=1;i<=12;i++){
      if(i%3)p.ink(lit,[...p.spot(94,68,37,i*30),...p.spot(94,68,30,i*30)],.86)
      else p.text(String(i),...p.spot(94,68,34,i*30),8.4,lit,{weight:500})
     }
     scale(p,206,68,55,{from:-133,to:133,low:0,high:240,step:5,every:20,mid:10,ink:lit,size:7.6,number:.847,out:.715,long:.15,short:.065,thick:1,thin:.55,weight:500})
     const fifty=mix(-133,133,50/240)
     p.ink('#fa4433',[...p.spot(206,68,40,fifty),...p.spot(206,68,33,fifty)],1.1)
     p.text('km/h',206,97,5.5,lit,{weight:500})
     for(const [v,width] of [[49,37],[86,32]]){
      p.edge('#424449',206-width/2,v-4,width,8,.6,.55);p.fill('#050607',206-width/2,v-4,width,8,.6)
     }
     p.arc('#ee372b',318,68,28,mix(-120,120,6/7),120,2.6)
     scale(p,318,68,41,{from:-120,to:120,low:0,high:7,step:.5,every:1,ink:lit,size:8.1,number:.84,out:.68,long:.16,short:.09,wide:1.05,weight:500})
     p.text('×1000 r/min',318,91,4.3,lit)
     for(const [u,name] of [[30,'pump'],[382,'temp']]){
      p.arc(lit,u,94,20,-53,53,.74)
      for(const a of [-53,0,53])p.ink(lit,[...p.spot(u,94,21,a),...p.spot(u,94,18,a)],.8)
      p.arc('#ff3a2c',u,94,20,name==='pump'?-53:40,name==='pump'?-40:53,1.5)
      p.sign(name,u+(name==='pump'?11:-11),94,1.05,lit)
     }
     p.fall('#0c0d0f','#191b1c',39,122,334,16,1)
     for(let i=0;i<16;i++)p.fill('#202224',40+i*20.8,123,19.9,14,1)
     for(const s of [-1,1])p.solid(p.lit?'#000':'#13181a',[206+s*56,24,206+s*63,24,206+s*63,20,206+s*70,27,206+s*63,34,206+s*63,30,206+s*56,30])
     cover(p,w,h)
    },X,Y,z)
    // Separate the recess of each instrument from the moulded mask.
    for(const [u,v,r] of [[30,88,19],[94,68,41.6],[206,68,55.6],[318,68,41.6],[382,88,19]]){
     k.ring('hard',0x101114,...at(u,v),r/1000,.00085)
    }
    put({read:'hours',from:0,to:360,low:0,high:12,len:.024,wide:.0024},94,68)
    put({read:'minutes',from:0,to:360,low:0,high:60,len:.034,hub:.0074},94,68)
    put({read:'kmh',from:-133,to:133,low:0,high:240,len:.041,tail:.009,hub:.0078,wide:.0022},206,68)
    put({read:'rpm',from:-120,to:120,low:0,high:7000,len:.029,tail:.008,hub:.0074,wide:.0021},318,68)
    put({read:'fuel',from:-53,to:53,low:0,high:1,len:.019,hub:.0056},30,94)
    put({read:'temp',from:-53,to:53,low:0,high:1,len:.019,hub:.0056},382,94)
    counter(k,'km',6,35,6.4,...at(206,49));counter(k,'trip',4,30,6.4,...at(206,86),{tenths:true})
    for(const u of [56,263])k.at(...at(u,108),0,0,0,()=>{
     k.cyl('hard',0x0c0d0f,0,0,.006,.0034,.014)
     k.cyl('hard',0x24272a,0,0,.012,.0042,.004)
     k.cyl('dull',0x8a8f92,0,0,.014,.0017,.001)
    })
    const cell=(i,on_,name,color)=>lamp(k,on_,name,color,...at(50+i*20.8,130),18,12)
    cell(0,'start','engine','#ffa02e');cell(6,'start','battery','#ff3b2c');cell(7,'start','oil','#ff3b2c')
    cell(8,'high','beam','#4aa2ff');cell(10,'hand','hand','#ff3b2c');cell(15,'belt','belt','#ff3b2c')
    for(const s of [-1,1])lamp(k,s<0?'left':'right','turn','#42e07c',...at(206+s*63,27),14,12)
   },
   gauges850(k,z,X){
    // VDO metric cluster. The upper distance drum and the eight on the
    // tach distinguish this unit from the contemporary Yazaki version.
    const Y=.866,at=(u,v)=>[X+(u-178)/1000,Y-.015+(81-v)/1000,z+.0006]
    const put=(o,u,v)=>{const [x,y]=at(u,v);needle(k,{...o,x,y,z:z+.0035})}
    const hood=[[-.18,-.073],[-.18,.01],[-.175,.031],[-.147,.059],[-.132,.066],[-.105,.069],[0,.07],[.105,.069],[.132,.066],[.147,.059],[.175,.031],[.18,.01],[.18,-.073]]
    k.skin('hard',0x101215,[[0,0],[.014,.006],[.023,.009],[.027,.013]].map(([d,h])=>
     hood.map(([u,v])=>[X+u*(1+d),Y+v+h,z+d])))
    sheet.plate(k,356,162,4.9,(p,w,h)=>{
     p.fall('#16181a','#232529',0,0,w,h,3);const x=178
     for(const [u,v,r] of [[81,72,40],[178,64,52],[278,72,40]]){
      face(p,u,v,r,'#1e2023');p.rim('#35383a',u,v,r-1,.4)
     }
     p.fill('#202225',135,98,86,18)
     scale(p,x,64,52,{from:-131,to:130,low:0,high:240,step:10,every:20,ink:lit,size:7.2,number:.74,out:.966,long:.103,short:.086,thick:1,thin:.66,weight:500})
     p.text('km/h',x,91,4.7,lit)
     for(const [v,d] of [[51,31],[78,27]]){
      p.edge('#484a4c',x-d/2,v-3.5,d,7,.45,.54);p.fill('#050607',x-d/2,v-3.5,d,7,.45)
     }
     const a=v=>mix(-122,121,v/8)
     for(let v=6.3;v<7;v+=.18)p.arc('#ff3a24',278,72,36.5,a(v),a(v+.1),3.7)
     p.arc('#ff3a24',278,72,36.5,a(7),a(8),3.7)
     scale(p,278,72,40,{from:-122,to:121,low:0,high:8,step:.5,every:1,ink:lit,size:7.8,number:.74,out:.965,long:.125,short:.094,weight:500})
     p.text('×1000 r/min',278,96,4.1,lit)
     // These pointers swing outwards. Normal temperature is at 3 o'clock.
     p.arc(lit,70,73,24,-130,-60,.8)
     for(const [i,v] of [10,30,50,70].entries()){
      const b=-130+i*70/3
      p.ink(lit,[...p.spot(70,73,26,b),...p.spot(70,73,23,b)],.8)
      p.text(String(v),...p.spot(70,73,30,b),5.3,lit)
     }
     p.arc(lit,92,73,24,55,125,.8)
     for(const a of [55,125])p.ink(lit,[...p.spot(92,73,26,a),...p.spot(92,73,22,a)],.9)
     p.arc('#ff3a24',92,73,24,55,64,2.6)
     p.sign('pump',53,53,1.12,lit);p.sign('temp',109,53,1.12,lit)
     // Two five-column warning panels flank the clock.
     p.line('#0a0b0d',[2,115,w-2,115],1.4)
     p.edge('#0b0c0d',x-69,118,148,26,3,.8);p.fill('#10120c',x-15,122,32,15,1);p.text('h',x-54,127,5.4,lit);p.text('m',x-54,136,5.4,lit);for(const v of [127,136])p.disc('#08090a',x-61,v,2.2)
     for(const u of [10,266]){
      p.fill('#111214',u,119,80,25,1.6)
      for(let j=0;j<10;j++)p.fill('#242527',u+.8+(j%5)*15.8,j<5?120:132,15,11.1,1)
     }
     for(const s of [-1,1])p.solid(p.lit?'#000':'#121619',[x+s*49,32,x+s*55,32,x+s*55,29,x+s*61,35,x+s*55,41,x+s*55,38,x+s*49,38])
     cover(p,w,h)
    },X,Y-.015,z)
    // Share the small changing atlas with the two distance drums.
    lcd={minute:-1,room:odo.plate(k,30,13,4,p=>digitalTime(p,0),...at(179,129.5))}
    // Trip reset and clock setting buttons project through the clear cover.
    for(const [u,v,r] of [[124,102,.004],[117,127,.0019],[117,136,.0019]]){
     k.at(...at(u,v),0,0,0,()=>{
      k.cyl('hard',0x101115,0,0,r*1.6,r*.82,r*3.2)
      k.cyl('hard',0x292b2f,0,0,r*3.25,r,r*.8)
     })
    }
    put({read:'kmh',from:-131,to:130,low:0,high:240,len:.0465,tail:.004,hub:.0062,wide:.002},178,64)
    put({read:'rpm',from:-122,to:121,low:0,high:8000,len:.0355,tail:.004,hub:.0062,wide:.002},278,72)
    put({read:'fuel',from:-130,to:-60,low:0,high:1,len:.023,hub:.005},70,73)
    put({read:'temp',from:125,to:55,low:0,high:1,len:.023,hub:.005},92,73)
    counter(k,'km',6,29,5.8,...at(178,51));counter(k,'trip',4,25,5.8,...at(178,78),{tenths:true})
    const cell=(u,v,on_,name,color)=>lamp(k,on_,name,color,...at(u,v),15,10)
    cell(18,125.5,'start','oil','#ff3b2c');cell(34,125.5,'start','battery','#ff3b2c')
    cell(18,137.5,'hand','hand','#ff3b2c');cell(50,137.5,'belt','belt','#ff3b2c')
    cell(274,125.5,'high','beam','#4aa2ff');cell(306,137.5,'start','engine','#ffa02e')
    for(const s of [-1,1])lamp(k,s<0?'left':'right','turn','#42e07c',...at(178+s*55,35),12,10)
   },
   // Both generations use a band. The separate white arrow on the 140
   // marks a speed chosen by the driver, not the car's current speed.
   ribbon140(k,X){
    const at=(u,v)=>[X+(u-144)/1000,.004+(48-v)/1000,.002]
    const u=v=>15+v*1.18,warning=u(110)
    k.box('hard',0x090a0b,X,.004,-.004,.294,.1,.01,.004)
    k.box('metal',0xb6b7b4,X,.046,.002,.285,.0015,.002)
    sheet.plate(k,288,96,7,(p,w,h)=>{
     p.fall('#242526','#0c0d0f',0,0,w,h,3)
     p.fall('#060708','#2c2e31',12,12,264,30,1)
     p.fill('#08090a',14,32,241,10)
     p.edge('#343538',12,12,264,30,1,.55)
     for(let v=20;v<=200;v+=10){
      p.ink(lit,[u(v),26,u(v),v%20?29.6:31],v%20?.72:1.28)
      if(v%20===0)p.text(String(v),u(v),20.4,8.3,lit,{font:square,wide:1.35,weight:800})
     }
     p.text('KM/H',265,37,4.3,lit,{font:square,wide:1.2})
     p.fall('#070809','#222427',13,43,262,10)
     for(let j=0;j<5;j++)p.line('#363739',[14,44+j*1.8,274,44+j*1.8],.45)
     for(const [x,t] of [[21,'TANK'],[65,'TEMP']]){
      const fuel=t==='TANK'
      p.fill('#060708',x,56,36,16,1)
      p.ink('#287950',[x+3,63,x+33,63],3.6)
      p.ink('#b2382b',fuel?[x+3,63,x+9,63]:[x+28,63,x+33,63],3.6)
      p.ink(lit,[x+3,61,x+33,61,x+33,65,x+3,65],.38,true)
      for(const j of fuel?[9,21]:[9,28])p.ink(lit,[x+j,61,x+j,65],.46)
      p.text(t,x+18,68.7,4.3,lit,{font:square,wide:1.22})
      for(const [j,m] of fuel?[[3,'0'],[9,'R'],[21,'1/2'],[33,'F']]:[[3,'C'],[33,'H']])p.text(m,x+j,58.9,3.7,lit)
     }
     p.fall('#292b2d','#111214',189,55,81,17,1)
     p.fill('#030405',111,76,66,13,1)
     p.edge('#444649',111,76,66,13,1,.45)
     ;[...'PRNDL'].forEach((t,i)=>p.text(t,118+i*13,82.5,7.1,lit,{font:square}))
     cover(p,w,h)
    },X,.004,.0014)
    k.at(...at(warning,43),0,0,0,()=>{
     k.slab('dull',0xe8e7d8,[[-.004,0],[0,.012],[.004,0],[0,.006]],.002,.001,0)
     k.box('hard',0x1b1c1e,0,-.004,.003,.009,.011,.004,.001)
     for(let j=-2;j<=2;j++)k.box('hard',0x48494a,j*.0017,-.004,.005,.0007,.01,.001)
    })
    for(const x of [10,278])k.at(...at(x,83),0,0,0,()=>{
     k.cyl('hard',0x090a0b,0,0,.006,.0068,.013)
     k.ring('dull',0x8b8d8d,0,0,.012,.0056,.00065)
    })
    slides.push({read:'kmh',low:0,high:200,from:at(u(0),0)[0],to:at(u(200),0)[0],at:k.frame.clone(),y:at(0,27.5)[1],shape:'band'})
    for(const [x,read] of [[24,'fuel'],[68,'temp']])slides.push({read,low:0,high:1,from:at(x,0)[0],to:at(x+30,0)[0],at:k.frame.clone(),y:at(0,63)[1],shape:'pin'})
    for(const x of [112,124])slides.push({read:'selector140',low:0,high:4,from:at(x,0)[0],to:at(x+52,0)[0],at:k.frame.clone(),y:at(0,82.5)[1],shape:'pin'})
    counter(k,'km',6,39,9,...at(211,63.5));counter(k,'trip',4,28,9,...at(252,63.5),{tenths:true})
    for(const [i,[on,label,tint]] of [['start','AMP','#ff4127'],['blink','turn','#59f391'],['hand','BR','#ff4426'],['high','beam','#63b2ff'],['start','OIL','#ffc62a']].entries())
     c.periodLamp(k,at(120+i*12,63.5),on,label,tint,false)
   },
   // PV544, chromed surround and cast shelf between the two levels.
   ribbonPV(k,X,Y){
    const at=(u,v)=>[X+(u-144)/1000,Y+(38-v)/1000,.0017],u=v=>35+v*1.09
    sheet.plate(k,288,76,7,p=>{
     const metal=[35,0,253,0,282,76,6,76],glass=[40,3,248,3,262,32,26,32]
     p.solid(p.lit?'#000':'#72716b',metal)
     p.solid(p.lit?'#000':'#101114',glass)
     p.line('#393934',[...glass,40,3],1.4)
     p.line('#bbbcb6',[26,33,262,33],.8)
     p.fill('#050607',34,23,208,8)
     p.text('VDO',44,19,4.2,lit,{wide:1.2});p.text('km/h',248,26,5,lit)
     for(let v=20;v<=180;v+=10){
      p.ink(lit,[u(v),17,u(v),v%20?20.3:21.8],v%20?1:1.9)
      if(v%20===0)p.text(String(v),u(v),10.6,12.2,'#f3efdc',{wide:.83,weight:700})
     }
     for(const [x,t] of [[16,'TEMP'],[234,'BENSIN']]){
      const temp=t==='TEMP'
      p.solid(p.lit?'#000':'#101214',temp?[x+4,49,x+38,49,x+36,66,x-2,66]:[x,49,x+34,49,x+40,66,x+2,66])
      p.text(t,x+19,62.7,4.4,lit)
      p.text(temp?'K                 V':'T       ½       F',x+19,51.9,3.6,lit)
      p.ink('#328153',[x+6,56.5,x+32,56.5],3.7)
      p.ink('#c6c19d',temp?[x+26,56.5,x+32,56.5]:[x+6,56.5,x+12,56.5],3.7)
      for(const j of [12,19,26])p.ink(lit,[x+j,54.8,x+j,58.2],.55)
     }
     for(const x of [104,184]){p.fill('#08090a',x-19,50,38,15,1);p.edge('#444441',x-19,50,38,15,1,.7)}
    },X,Y,.0008)
    k.box('dull',0x85847b,X,Y-.002,.002,.254,.006,.004,.0015)
    slides.push({read:'kmh',low:0,high:180,from:at(u(0),0)[0],to:at(u(180),0)[0],at:k.frame.clone(),y:at(0,17.5)[1],shape:'band'})
    for(const [x,read] of [[22,'temp'],[240,'fuel']])slides.push({read,low:0,high:1,from:at(x,0)[0],to:at(x+26,0)[0],at:k.frame.clone(),y:at(0,56.5)[1],shape:'pin'})
    counter(k,'trip',4,33,11,...at(104,57.5),{tenths:true});counter(k,'km',5,34,11,...at(184,57.5))
    for(const [x,on,label,tint] of [[68,'start','AMP','#ff3927'],[137,'high','beam','#62adff'],[151,'blink','turn','#53eb95'],[220,'start','OIL','#ff9325']])
     c.periodLamp(k,at(x,57.5),on,label,tint,true)
   },
   // A translucent lens with its original lettering, visible even when off.
   periodLamp(k,[x,y,z],on,label,tint,round){
    const draw=active=>p=>{
     if(p.lit)return
     if(round)p.disc('#403f39',5.5,6.5,5.5).disc(tint,5.5,6.5,4.7)
     else p.fill('#080909',0,0,11,13).fill(tint,.45,.45,10.1,12.1,.4)
     if(!active){
      if(round)p.disc('#040405b8',5.5,6.5,4.7)
      else p.fill('#050507e6',.45,.45,10.1,12.1,.4)
     }
     const ink=active?'#131210':'#c2c3b6',v=round?6.5:9.2
     if(label==='beam'||label==='turn')p.sign(label,5.5,v,.95,ink)
     else p.text(label,5.5,v,round?3.6:4,ink)
    }
    sheet.plate(k,11,13,6,draw(false),x,y,z)
    small.plate(k,11,13,6,draw(true),x,y,z+.00025)
    lamps.push({on,g:small.plates.pop()})
   },
   tunnel({y,w,from,colour,carpet,ribs}){
    const t=ribs?'soft':'carpet';kit.skin(t,carpet??0x17181a,[-.95,-.6,-.3,.1,.7].map((z,i)=>range(11,j=>{const u=j/10*2-1,s=[1.5,1.25,1,1,1][i];return [u*(w/2+.07)*s,mix(.27,y-.012+[.04,.02,0,0,0][i],soft((1-abs(u))*2.6)),z]})))
    if(ribs)for(let i=-4;i<=4;i++)kit.tube('soft',colour,[[i*.021,y-.012-abs(i)*.0035+.02,-.6],[i*.02,y-.012-abs(i)*.004,-.3],[i*.02,y-.012-abs(i)*.004,.4]],.0025)
    else kit.box('soft',colour,0,y-.05,from+.24,w*.92,.1,.5,.02)
    kit.box(ribs?'soft':'carpet',carpet??0x17181a,0,.27,-.2,1.5,.02,1.7);kit.box('carpet',ribs?0x2b2c2b:0x0c0d0e,0,.52,-.86,1.4,.56,.03,0,-.18)
    // Rubber mats, as every winter.
    for(const s of [-1,1]){kit.box('hard',0x101112,s*.4,.284,-.33,.42,.012,.62,.005);for(let i=0;i<9;i++)kit.box('hard',0x191a1c,s*.4,.2925,-.6+i*.066,.39,.005,.012,.001)}
    for(const s of [-1,1])kit.box('soft',colour,s*.73,.55,-.62,.03,.5,.5,.01)
   },
   // The panel under the dash that hides the wires.
   under({y,face:Z,colour}){for(const s of [-1,1])kit.skin('soft',colour,[-.72,-.4,-.14].map(x=>[[s*x,y,Z],[s*x,y-.045,Z-.02],[s*x,y-.1,Z-.1],[s*x,y-.1,Z-.3]]))},
   column({x,y,z,tilt,r,stalk,signs,flat,none}){
    c.hub={x,y,z,tilt,r}
    if(none)return
    // Two flat arms that reach out beside the wheel, each with its signs.
    kit.at(x,y,z,tilt,0,0,()=>{
     kit.cyl('hard',0x141619,0,0,-.073,.038,.138,'z',.031)
     kit.cyl('hard',0x222427,0,0,-.041,.036,.006)
     const dy=model===850||model===855?-.023:0
     for(const [i,s] of [-1,1].entries()){
      kit.tube('hard',stalk,[[s*.045,-.01,-.105],[s*.09,.022+dy,-.098],[s*.118,.05+dy,-.088]],.0062)
      kit.at(s*.153,.0565+dy,-.084,0,0,s*-.05,()=>{kit.box('hard',stalk,0,0,0,.082,.0165,.0135,.004);sheet.plate(kit,46,11,8,p=>{p.fall('#1c1f23','#17191d',0,0,46,11,1);p.sign(signs[i],23+s*8,5.5,1.05);if(!i)p.sign(signs[0]==='beam'?'turn':'beam',10,5.5,.95)},0,0,.0071)})
     }
    })
   },
   doors({colour,inlay,style,belt,upper=colour}){
    const [xb]=ap.side,card=xb-.068,front=-.74,end=.62
    for(const s of [-1,1]){
     const line=(rows,kind,col)=>kit.skin(kind,col,[front,-.6,-.2,.2,end].map(z=>rows.map(([x,y])=>[s*x,y,z])))
     // The upper edge by the glass, the card, and what belongs on it.
     line([[xb+.004,belt+.004],[xb-.016,belt+.008],[xb-.042,belt+.002],[card+.004,belt-.03],[card,belt-.075]],style===544?'lacquer':'soft',upper)
     kit.box('hard',0x08090a,s*(xb-.008),belt+.008,-.06,.012,.012,1.34,.003)
     // Return the window seal down the outside of the door. It also
     // covers the cut edge of the exterior skin in a sideways glance.
     line([[xb-.008,belt+.008],[xb+.006,belt+.01],[xb+.048,belt-.001],[xb+.056,belt-.026]],'hard',0x101113)
     kit.tube('soft',upper,[[s*(card+.006),belt-.054,front],[s*(card+.006),belt-.054,end]],.002)
     line([[card,belt-.075],[card-.002,.72],[card+.002,.5],[card+.006,.3]],'soft',colour)
     const X=s*(card-.006),turned=s<0?PI/2:-PI/2
     kit.at(X,0,0,0,turned,0,()=>{
      // Along the door: u grows towards the front on the left side. y is up.
      const f=s<0?1:-1,at=z=>-f*z*1
      if(style===240){kit.box('cloth',inlay,at(-.0),.66,.0,1.0,.2,.006,.003);kit.box('metal',0xb9bdbf,at(0),.548,.004,1.05,.004,.004,.001);kit.box('soft',colour,at(.02),.47,.022,.98,.13,.05,.016)
       kit.box('soft',colour,at(.03),.70,.034,.34,.052,.07,.018);kit.tube('soft',colour,[[at(-.2),.83,.02],[at(-.17),.8,.05],[at(-.12),.735,.052]],.016);kit.box('hard',0x060708,at(-.04),.812,.004,.1,.052,.012,.006);kit.box('dull',0x64686b,at(-.05),.812,.013,.04,.012,.01,.003)}
      if(style===740||style===940){kit.box('cloth',inlay,at(.03),.758,.0,.74,.1,.008,.02);kit.box('soft',colour,at(.0),.655,.02,1.2,.1,.06,.02);kit.box('hard',0x060708,at(-.1),.7075,.024,.3,.003,.034,.004)
       if(style===740)for(let i=0;i<14;i++)kit.box('soft',colour,at(-.5+i*.0075),.66,.052,.0035,.085,.004,.001);else for(let i=0;i<16;i++)kit.box('soft',colour,at(-.56+i*.0085),.775,.004,.004,.12,.008,.002)
       kit.tube('soft',colour,[[at(-.31),.655,.052],[at(-.31),.655,.068],[at(-.225),.7,.075]],.0085);kit.cyl('soft',colour,at(-.225),.7,.09,.014,.022);kit.box('hard',0x0c0d0f,at(.02),.8,.012,.1,.03,.012,.004)}
      if(style===850){kit.box('cloth',inlay,at(.05),.79,.0,.8,.085,.008,.02);kit.box('soft',colour,at(.0),.68,.02,1.22,.085,.06,.022);kit.box('hard',0x07080a,at(-.02),.705,.04,.17,.03,.03,.008);kit.box('hard',0x090a0c,at(-.32),.5,.02,.36,.13,.03,.02);kit.tube('soft',colour,[[at(-.36),.67,.05],[at(-.36),.67,.066],[at(-.28),.715,.072]],.008);kit.cyl('soft',colour,at(-.28),.715,.086,.013,.02)}
      if(style===140){for(let i=0;i<8;i++)kit.box('hard',0x08090a,at(0),.84-i*.026,.0045,1.16,.0018,.002);kit.box('metal',0xcfd3d5,at(0),.868,.006,1.2,.005,.005,.0015);kit.tube('soft',0x17181b,[[at(-.27),.83,.012],[at(-.24),.8,.045],[at(-.18),.74,.055]],.014);kit.box('soft',0x17181b,at(-.02),.728,.034,.34,.034,.055,.014)
       kit.box('metal',0xcfd3d5,at(-.1),.812,.005,.104,.055,.006,.012);kit.box('hard',0x050607,at(-.1),.812,.0075,.09,.042,.005,.009);kit.box('metal',0xcfd3d5,at(0),.5,.006,1.1,.004,.004,.001);kit.cyl('metal',0xcfd3d5,at(-.32),.62,.016,.016,.02);kit.tube('metal',0xcfd3d5,[[at(-.32),.62,.03],[at(-.27),.65,.036],[at(-.23),.67,.034]],.006)}
      if(style===544){for(let i=0;i<3;i++)kit.box('hard',0x6d150f,at(0),.76-i*.045,.004,1.0,.0014,.0016);kit.box('metal',0xcfd3d5,at(0),.6,.005,1.02,.006,.005,.002);kit.box('metal',0xcfd3d5,at(-.2),.875,.022,.11,.017,.012,.005);kit.cyl('metal',0xcfd3d5,at(-.25),.875,.01,.016,.02);kit.cyl('metal',0xcfd3d5,at(-.38),.86,.012,.016,.02);kit.tube('metal',0xcfd3d5,[[at(-.38),.86,.026],[at(-.33),.83,.034],[at(-.3),.81,.034]],.0062);kit.tube('hard',0x101113,[[at(.0),.745,.004],[at(.01),.74,.03],[at(.13),.74,.03],[at(.14),.745,.004]],.0085)}
     })
     // The black triangle where the wing mirror is fixed, inside the glass.
     if(style>=740)kit.skin('hard',0x15171a,[[[xb-.02,belt+.0,-.66],[xb-.02,belt+.0,-.50]],[[xb-.028,belt+.03,-.62],[xb-.028,belt+.03,-.505]],[[xb-.048,belt+.115,-.52],[xb-.048,belt+.115,-.515]]].map(r=>r.map(([x,y,z])=>[s*x,y,z])));if(style===740||style===940)kit.box('hard',0x1b1e21,s*(xb-.044),belt+.03,-.55,.02,.03,.026,.005)
    }
   }
  }
  const lift=drawn[model]?y0-drawn[model]:0
  kit.at(0,lift,0,0,0,0,()=>boards[model](c))
  shell(kit,model,ap,c)
  kit.build(root);sheet.build(root,glow,dress);odo.build(root,glow,dress)
  if(kit.selector){
   const {frame,handle}=kit.selector,base=new T.Group()
   frame.decompose(base.position,base.quaternion,base.scale)
   root.add(base);base.add(handle)
  }
  // Number drums are written again when they have turned.
  odo.list.forEach(d=>d.write=v=>{if(v===d.last)return;d.last=v;odo.paint(d.room,p=>drums(p,v,d.digits,d.w,d.h,d.o))})

  // The wheel turns on the column.
  const hub=c.hub,mount=new T.Group(),rs=new T.Group(),wk=new Kit({coarse,dress}),ws=new Sheet(512,512)
  mount.position.set(hub.x,hub.y+lift,hub.z);mount.rotation.x=hub.tilt;mount.add(rs);root.add(mount);c.wheel(wk,ws);wk.build(rs);if(ws.plates.length)ws.build(rs,[],dress)
  // The modelling radius follows the middle of the grip. Fit the entire
  // rotating assembly to the outside of the rim, including the grip.
  const diameter=sizes(model)[0]/1000
  const bounds=new T.Box3().setFromObject(rs,true)
  rs.scale.setScalar(diameter/(bounds.max.x-bounds.min.x))
  // Hands and pointers.
  const bright=new T.MeshStandardMaterial({color:ORANGE,emissive:ORANGE,emissiveIntensity:.3,roughness:.5});glow.push(bright);bright.userData.hand=true
  const black=new T.MeshStandardMaterial({color:0x1a1c1e,roughness:.5}),band=new T.MeshStandardMaterial({color:0xb3201a,emissive:0xb3201a,emissiveIntensity:.2,roughness:.6});glow.push(band);band.userData.hand=true
  const add=(g,m,p)=>{const o=new T.Mesh(g,m);o.layers.set(1);o.userData.noBatch=true;p.add(o);return o}
  for(const n of needles){
   n.group=new T.Group();n.at.decompose(n.group.position,n.group.quaternion,n.group.scale);n.arm=new T.Group();n.group.add(n.arm);root.add(n.group)
   const s=new T.Shape([new T.Vector2(-n.wide*.62,-n.tail),new T.Vector2(n.wide*.62,-n.tail),new T.Vector2(n.wide*.3,n.len),new T.Vector2(-n.wide*.3,n.len)])
   add(new T.ExtrudeGeometry(s,{depth:.0007,bevelEnabled:false}),bright,n.arm)
   if(n.hub)add(new T.CylinderGeometry(n.hub*.9,n.hub,.0034,20).rotateX(PI/2),black,n.group).position.z=-.0006
  }
  for(const s of slides){
   s.group=new T.Group();s.at.decompose(s.group.position,s.group.quaternion,s.group.scale);root.add(s.group)
   if(s.shape==='marker'){const o=s.mesh=new T.Group();add(new T.ShapeGeometry(new T.Shape([[0,.0075],[.0042,-.002],[-.0042,-.002]].map(q=>new T.Vector2(...q)))),bright,o);add(new T.PlaneGeometry(.0052,.017),band,o).position.set(0,-.0098,-.0001);s.group.add(o);o.position.set(0,s.y+.003,.0034)}
   else if(s.shape==='pin'){s.mesh=add(new T.PlaneGeometry(.0014,.011),bright,s.group);s.mesh.position.set(0,s.y,.0034)}
   else{s.mesh=add(new T.PlaneGeometry(1,.0075),band,s.group);s.mesh.position.set(0,s.y-.0095,.0026);s.tip=add(new T.ShapeGeometry(new T.Shape([[-.003,.0035],[.003,.0035],[0,-.0045]].map(q=>new T.Vector2(...q)))),bright,s.group);s.tip.position.set(0,s.y+.0118,.0032)}
  }
  small.settle();const shine=new T.MeshBasicMaterial({map:small.maps[0],color:0xffffff,alphaTest:.5,toneMapped:false})
  for(const l of lamps){l.mesh=add(l.g,shine,root);l.mesh.position.set(0,0,0);l.mesh.visible=false}
  const screen=glazing(root,model,ap,c)
  root.visible=false;body.add(root)
  return {root,rs,needles,slides,lamps,odo,lcd,glow,screen,ap,body,model,color,boost,diesel,selector:kit.selector}
 }

 // ── What surrounds the driver ──
 function shell(k,model,ap,c){
  const [w0,y0,zs0,zc0]=ap.low,[w1,y1,zs1,zc1]=ap.high,roof=roofs[model],post=model===544?c.paint:model>=740&&model<900?c.lower:model>800?c.upper??0x33373c:0x1b1c1f,kind=model===544?'lacquer':'soft'
  const [xb,xt]=ap.side
  for(const s of [-1,1]){
   // The windscreen pillar, from the dash up to the roof.
   k.skin(kind,post,range(9,i=>{const t=i/8*1.14-.04,y=mix(y0,y1,t),z=mix(zs0,zs1,t),w=mix(w0,w1,t),out=mix(xb,xt,clamp((y-ap.belt)/(ap.top-ap.belt)))
    return [[w+.02,y,z-.045],[w-.004,y,z-.022],[w-.018,y,z+.002],[w-.016,y,z+.03],[mix(w,out,.5)-.012,y,z+.058],[out-.004,y,z+.08]].map(([x,v,d])=>[s*x,v,d])}))
   k.tube('hard',0x08090a,range(9,i=>{const t=i/8;return [s*(mix(w0,w1,t)-.002),mix(y0,y1,t),mix(zs0,zs1,t)-.02]}),.0055)
   // Above the door, and the post behind it.
   k.skin('soft',model===544?c.paint:0x1a1b1e,[zs1-.03,zs1+.3,.3,.8].map(z=>[[s*(xt+.01),ap.top-.004,z],[s*(xt-.012),ap.top-.006,z],[s*(xt-.03),ap.top+.012,z]]))
   k.skin(kind,post,range(6,i=>{const t=i/5,y=mix(ap.belt-.02,ap.top,t),x=mix(xb,xt,t);return [[s*(x-.0),y,.27],[s*(x-.035),y,.285],[s*(x-.04),y,.36],[s*(x-.0),y,.38]]}))
   // The belt hangs from the post.
   k.box('cloth',0x141518,s*(xt-.02),ap.top-.2,.32,.004,.34,.045)
   // A folded sun visor.
   k.at(s*.335,y1+.014,mix(zc1,zs1,.4)+.096,.08,0,0,()=>{
    k.box('soft',roof,0,0,0,.37,.016,.14,.007)
    k.cyl('dull',0x797977,0,0,-.07,.004,.395,'x')
    for(const t of [-1,1])k.box('hard',roof,t*.194,.002,-.07,.017,.02,.025,.005)
    k.tube('soft',roof,[[-.17,-.008,.058],[.17,-.008,.058]],.0016)
   })
   // The pressed rubber channel and the fine edge of the pillar cover.
   for(const [dx,dz,r] of [[-.017,.008,.006],[-.014,.033,.0022]]){
    k.tube('hard',r>.003?0x0c0e10:post,range(10,i=>{
     const t=i/9
     return [s*(mix(w0,w1,t)+dx),mix(y0,y1,t),mix(zs0,zs1,t)+dz]
    }),r)
   }
  }
  // Headlining with a slight sag, and the edge over the glass.
  k.skin('cloth',roof,[-.01,.04,.2,.45,.75,1.1].map((d,i)=>range(13,j=>{const u=j/12*2-1,z=mix(zc1,zs1,u*u)+d;return [u*(xt-.012),y1+[.0,.022,.032,.036,.032,.02][i]-.03*abs(u)**6,z]})))
  const moulding=model===544?c.paint:0x1b1c1f
  k.skin('soft',moulding,[-.03,-.008,.006,.014,.022].map((d,i)=>range(21,j=>{
   const u=j/10-1
   return [u*(w1+.02),y1-[.02,.022,.01,-.008,-.023][i],mix(zc1,zs1,u*u)+d]
  })))
  k.tube('hard',0x101013,range(21,j=>{
   const u=j/10-1
   return [u*w1,y1-.022,mix(zc1,zs1,u*u)-.008]
  }),.004)
  // The mirror on its arm. What it shows comes from the picture that the wing
  // mirrors use as well.
  const pv=model===544,early=pv||model<200,mz=zc1+.075,my=y1-.062
  const [w,h]=pv?[.156,.037]:early?[.194,.044]:model<800?[.212,.047]:[.222,.049]
  const arm=early?'metal':'hard',trim=early?0xb4b5b1:0x151719
  k.box(arm,trim,0,y1-.001,zc1+.025,.04,.022,.04,.005)
  k.tube(arm,trim,[[0,y1,zc1+.03],[0,y1-.02,zc1+.045],[0,my+.004,mz-.012]],.0055)
  k.at(0,my,mz,.12,-.3,0,()=>{
   k.box(arm,trim,0,0,-.003,w+.016,h+.015,.024,.01)
   k.box('hard',0x0a0c0d,0,0,.008,w+.007,h+.007,.008,.003)
   if(!pv){
    k.box('hard',0x090b0c,0,-h/2-.008,.001,.03,.009,.012,.003)
    k.box('hard',0x292a2c,0,-h/2-.012,.006,.026,.005,.014,.002)
   }
  })
  c.mirror={y:my,z:mz,w,h}
  // Seat cushions centred on the driver and passenger.
  const cloth=c.cloth,edge=pv?c.vinyl:early?0x131415:cloth
  const [wide,deep]=pv?[.54,.46]:early?[.57,.49]:[.51,.50],mid=abs(seat[model][0])
  for(const s of [-1,1]){
   k.box('cloth',cloth,s*mid,.5,-.03,wide-.17,.135,deep,.05)
   for(const u of [-1,1])k.box(edge===cloth?'cloth':'soft',edge,s*mid+u*(wide/2-.05),.512,-.03,.1,.15,deep,.045)
   k.box('hard',0x0c0d0f,s*mid,.4,.0,wide-.07,.1,deep-.08,.02)
   if(model===144||model===145)for(let i=-3;i<=3;i++)k.box('cloth',0x3b2115,s*mid+i*.042,.569,-.0,.004,.004,.3,.001)
   if(model>=740&&model<900)for(let i=-9;i<=9;i++)k.box('cloth',new T.Color(cloth).lerp(new T.Color(0xffffff),.35).getHex(),s*mid+i*.017,.5675,-.03,.0016,.002,.44)
  }
  k.box('cloth',cloth,mid,.82,.32,wide-.05,.55,.12,.05,.25)
 }

 // ── The glass: snow that the wipers don't reach, and the tinted strip ──
 function glazing(root,model,ap,c){
  const [w0,y0,zs0,zc0]=ap.low,[w1,y1,zs1,zc1]=ap.high,nx=24,ny=10,p=[],uv=[],f=[]
  const point=(u,v,lift=0)=>{const w=mix(w0,w1,v),bow=sin(v*PI)*.012;return [u*w,mix(y0,y1,v)+lift*.6,mix(mix(zc0,zc1,v),mix(zs0,zs1,v),u*u)-.012-bow-lift]}
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){p.push(...point(i/nx*2-1,j/ny));uv.push(i/nx,j/ny);if(i&&j){const a=j*(nx+1)+i;f.push(a-nx-2,a-nx-1,a,a-nx-2,a,a-1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(f);g.computeVertexNormals()
  const [,driver,passenger,left,right,angle]=sizes(model)
  const tall=Math.hypot(y1-y0,zs1-zs0),start=.027,end=start+angle*PI/180
  const pins=[left,right].map((mm,i)=>{
   const px=mm/1000,L=(i?passenger:driver)/1000
   // Keep the fitted blade length. Shorten the gap at the pivot on
   // narrow screens so the tip still clears the seal on the right.
   const inner=min(.078,tall-.018-L,w0-.024-px-L)
   return [px,inner,inner+L]
  })
  const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=512
  const x=sheet.getContext('2d');let state=7;const rnd=()=>(state=(1664525*state+1013904223)>>>0)/4294967296
  // Metres on the glass to points on the picture.
  const X=(u,v)=>(u/mix(w0,w1,v/tall)*.5+.5)*1024,Y=v=>512-v/tall*512
  for(let i=0;i<42000;i++){const u=rnd(),v=rnd(),e=min(u,1-u)*2*w0,d=min(v,1-v)*tall,edge=exp(-min(e,d)*16);if(rnd()>edge*1.1+.05)continue;const r=.6+rnd()**3*1.9;x.fillStyle=`rgba(255,255,255,${.05+.42*edge*rnd()})`;x.beginPath();x.ellipse(u*1024,v*512,r*1.2,r,rnd()*3,0,7);x.fill()}
  // Loose snow lies along the lower edge and in the corners.
  for(let i=0;i<900;i++){const u=rnd(),h=.012+.05*abs(u-.5)**2*4,v=rnd()**1.6*h;x.fillStyle=`rgba(255,255,255,${.35+rnd()*.5})`;x.beginPath();x.arc(u*1024,512-v/tall*512,2+rnd()*7,0,7);x.fill()}
  x.globalCompositeOperation='destination-out'
  // Project the same two swept edges onto the taper of the glass.
  for(const [px,inner,outer] of pins){
   x.save();x.beginPath()
   for(const r of [outer+.006,max(.001,inner-.006)])for(let i=0;i<=48;i++){
    const a=mix(start,end,r>outer?i/48:1-i/48),v=r*sin(a)-.012
    x.lineTo(X(px+r*cos(a),v),Y(v))
   }
   x.closePath();x.fillStyle='rgba(0,0,0,.965)';x.filter='blur(3px)';x.fill();x.restore()
  }
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const snow=new T.Mesh(g,new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.95,metalness:0,side:T.DoubleSide,color:0xdfe8f0,envMapIntensity:.7}))
  snow.renderOrder=61;snow.userData.noBatch=true;snow.layers.set(1);root.add(snow)
  if(model>200&&model!==544){
   // The blue strip along the top takes some of the light away.
   const strip=document.createElement('canvas');strip.width=4;strip.height=256;const q=strip.getContext('2d'),r=q.createLinearGradient(0,0,0,256);for(const [a,col] of [[0,'#7fa6c9'],[.07,'#94b6d3'],[.14,'#d3e2ee'],[.19,'#ffffff'],[1,'#ffffff']])r.addColorStop(a,col);q.fillStyle=r;q.fillRect(0,0,4,256)
   const tint=new T.CanvasTexture(strip);tint.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(g,new T.MeshBasicMaterial({map:tint,blending:T.MultiplyBlending,premultipliedAlpha:true,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:false}));o.renderOrder=60;o.userData.noBatch=true;o.layers.set(1);root.add(o)
  }
  // Wipers on the outside, resting towards the passenger.
  const arms=pins.map(([px,inner,outer])=>{
   const k=new Kit({coarse,dress}),L=outer-inner,m=(inner+outer)/2,g=new T.Group()
   const bright=model===544||model<200,tone=bright?0xb9bec1:0x17191b,sort=bright?'metal':'hard'
   k.tube(sort,tone,[[0,0,-.012],[.05,.004,-.024],[m*.8,.0,-.028],[m,0,-.021]],.0042)
   k.cyl(sort,tone,0,0,-.01,.011,.016)
   k.cyl('hard',0x121417,0,0,-.018,.007,.004)
   k.box('hard',0x07080a,m,0,-.0045,L,.0055,.009,.001)
   k.box(sort,tone,m,0,-.01,L*.96,.006,.003,.001)
   k.box(sort,tone,m,0,-.02,.034,.012,.011,.003)
   for(const side of [-1,1]){
    const u=m+side*L*.265
    k.tube(sort,tone,[[m,0,-.023],[m+side*.1*L,0,-.023],[u,0,-.016]],.0034)
    if(!coarse)k.tube(sort,tone,[[u-.17*L,0,-.01],[u,0,-.017],[u+.17*L,0,-.01]],.0022)
   }
   const a=point(px/w0,.0),b=point(px/w0,.5),base=new T.Vector3(...a),up=new T.Vector3(...b).sub(base).normalize(),side=new T.Vector3(...point(px/w0+.2,.25)).sub(new T.Vector3(...point(px/w0-.2,.25))).normalize(),out=side.clone().cross(up).normalize();up.crossVectors(out,side)
   const frame=new T.Group();frame.matrixAutoUpdate=false;frame.matrix.makeBasis(side,up,out).setPosition(base.addScaledVector(up,-.012).addScaledVector(out,-.008));frame.add(g);root.add(frame);k.build(g);return g})
  // The glass of the inner mirror.
  const {y,z,w,h}=c.mirror,mirror=new T.Mesh(new T.PlaneGeometry(w,h),around.attach(new T.MeshStandardMaterial({color:0xa9b6c0,roughness:.05,metalness:.95,envMapIntensity:1.5})))
  const hold=new T.Group();hold.position.set(0,y,z);hold.rotation.set(.12,-.3,0,'XYZ');mirror.position.z=.0125;mirror.layers.set(1);mirror.userData.noBatch=true;hold.add(mirror);root.add(hold)
  return {snow,arms,start,end}
 }

 // ── Coming and going ──
 // Everything in front of the glass keeps its place and its material. The
 // copies share the points of the body, so that dents show here as well.
 function trimmed(source,ap,half){
  const g=source.geometry,at=g.attributes.position,index=g.index,n=index?index.count:at.count,keep=[],v=new T.Vector3,[w0,y0,zs,zc]=ap.low
  // The wipers of the body lie still, so the ones that move take their place.
  const late=nineties[on.model],reach=late?.07:.022,away=late?.23:.115
  source.updateMatrix()
  for(let i=0;i<n;i+=3){
   let ahead=true,wing=true,mid=0,arm=!source.material.userData.carFinish
   for(let j=0;j<3;j++){const q=index?index.getX(i+j):i+j;v.fromBufferAttribute(at,q).applyMatrix4(source.matrix);const u=min(1,abs(v.x)/w0);if(v.z>mix(zc,zs,u*u)+.08||v.y>y0+.07)ahead=false;mid+=v.z-mix(zc,zs,u*u);if(v.y<y0-reach||v.z<mix(zc,zs,u*u)-away||abs(v.x)>w0+.05)arm=false;if(abs(v.x)<half-.03*(v.y-ap.belt)||v.y<ap.belt-.03||v.z>-.1||v.y>ap.belt+.28)wing=false}
   if(ahead&&mid<.2&&!arm||wing)for(let j=0;j<3;j++)keep.push(index?index.getX(i+j):i+j)
  }
  if(!keep.length)return null
  const o=new T.Mesh(new T.BufferGeometry(),source.material);o.userData={noBatch:true,cockpit:true,source};o.layers.mask=source.layers.mask;o.renderOrder=source.renderOrder;o.matrixAutoUpdate=false;o.matrix.copy(source.matrix)
  o.geometry.setIndex(new T.BufferAttribute(at.count>65535?new Uint32Array(keep):new Uint16Array(keep),1));o.frustumCulled=false
  return o
 }
 const follow=o=>{const g=o.userData.source.geometry;if(o.userData.last===g)return;o.userData.last=g;for(const [k,a] of Object.entries(g.attributes))o.geometry.setAttribute(k,a)}
 function enter(body,options){
  const model=body.userData.model,key=body.uuid;let it=built.get(key)
  if(it&&(it.color!==options.color&&model===544||it.boost!==options.boost||it.diesel!==options.diesel)){leave();it.root.removeFromParent();it.root.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.emissiveMap?.dispose();o.material.dispose()}});built.delete(key);it=null}
  if(on&&on!==it)leave()
  if(!it){it=make(model,body,options);built.set(key,it);settled=false}
  if(on===it)return
  on=it;look=leanX=leanZ=nod=0;it.root.visible=true
  const raw=openings[model],half=raw.side[0]+.004
  for(const o of [...body.children]){
   if(o===it.root||o.userData.cockpit)continue
   if(o.isMesh&&!o.material.transparent&&!o.userData.cabin&&o.geometry.attributes.position){const part=trimmed(o,raw,half);if(part){follow(part);body.add(part);outside.push(part)}}
   hide(o)
  }
 }
 const hide=o=>o.traverse(q=>{hiddenParts.push([q,q.layers.mask,o]);q.layers.mask=0})
 function leave(){
  if(!on)return
  on.root.visible=false;for(const [o,mask] of hiddenParts)o.layers.mask=mask
  for(const o of outside){o.removeFromParent();o.geometry.index=null}
  hiddenParts=[];outside=[];on=null
 }

 // ── Every picture ──
 const value={}
 function update(dt,s){
  if(!on)return
  for(const o of outside)follow(o)
  // A bumper that has come loose lies on the road and is to be seen again.
  if(s.broken)for(const e of hiddenParts)if(e[2].parent!==on.body&&e[1]){e[0].layers.mask=e[1];e[1]=0}
  warm=min(.52,warm+dt*.006)
  if(on.lcd){
   const minute=(floor(s.hour*60+1e-6)%1440+1440)%1440
   if(minute!==on.lcd.minute){
    on.lcd.minute=minute
    on.odo.paint(on.lcd.room,p=>digitalTime(p,minute))
   }
  }
  if(on.selector)on.selector.setReverse(!!s.reverse)
  Object.assign(value,{selector140:s.reverse?1:3,kmh:s.kmh,rpm:s.rpm,bar:s.bar??-.5,fuel:.64,temp:warm,cold:s.cold,hours:s.hour%12,minutes:s.hour%1*60})
  on.rs.rotation.z=s.wheel
  for(const n of on.needles){const t=clamp((value[n.read]-n.low)/(n.high-n.low),n.stop?-.012:0,1.02),a=mix(n.from,n.to,t)
   // Clocks wrap at 12. Interpolation through zero would spin the hands backwards.
   n.shown=n.shown===undefined||dt<=0||n.read==='hours'||n.read==='minutes'?a:mix(n.shown,a,1-exp(-dt*22))
   n.arm.rotation.z=-n.shown*PI/180
  }
  for(const q of on.slides){const t=clamp((value[q.read]-q.low)/(q.high-q.low),-.03,1.01),x=mix(q.from,q.to,t);if(q.tip){q.tip.position.x=x;q.mesh.scale.x=max(.0005,x-q.from);q.mesh.position.x=(x+q.from)/2}else q.mesh.position.x=x}
  const flags={hand:s.hand,high:s.high,left:s.flash<0,right:s.flash>0,blink:!!s.flash,start:s.rpm<350,belt:false}
  for(const l of on.lamps)l.mesh.visible=!!flags[l.on]
  for(const d of on.odo.list)d.write(d.read==='km'?floor(s.km):floor(s.trip*10))
  const dark=1-climate.day.value;for(const m of on.glow)m.emissiveIntensity=m.userData.hand?.22+.75*dark:.04+.92*dark
  on.screen.snow.material.opacity=s.snowing?1:.72
  // The wipers go for as long as it snows, and always finish the stroke.
  if(s.snowing&&!wiping)wiping=true
  if(wiping){sweep+=dt*(s.snowing>1?1.15:.8);if(sweep>=1){sweep%=1;if(!s.snowing){sweep=0;wiping=false}}}
  const a=mix(on.screen.start,on.screen.end,.5-.5*cos(sweep*2*PI))
  for(const g of on.screen.arms)g.rotation.z=a
 }

 // The head: it looks where the car is going in a slide and gives way a little
 // when the car brakes and turns. mode 1 is right behind the glass.
 const local=new T.Vector3,turn=new T.Quaternion,tip=new T.Euler(0,0,0,'YXZ')
 function aim(cam,dt,{mode,slide,side,push,motion=1,shake=0}){
  if(!on)return
  const k=motion>0?1:0,[x,y,z]=seat[on.model],tall=cam.aspect<1
  near=mode===2?1:0
  look=mix(look,clamp(slide,-.62,.62)*.62,1-exp(-dt*5.5));leanX=mix(leanX,k*clamp(side*.0045,-.035,.035),1-exp(-dt*6));leanZ=mix(leanZ,k*clamp(push*.005,-.035,.03),1-exp(-dt*7));nod=mix(nod,k*shake,1-exp(-dt*24))
  // From the seat everything is in view. Forward, the road takes over.
  const eye=near?[x+.0,y+.012,on.ap.high[2]+(tall?.24:.25)]:[x+.013,y-.008,z+.14]
  local.set((eye[0]+leanX)/on.body.scale.x,eye[1]+nod*.35,eye[2]+leanZ)
  const fov=near?tall?70:55:tall?78:57,pitch=near?tall?-.12:-.085:tall?-.2:-.19
  if(abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}
  on.body.updateWorldMatrix(true,false);cam.position.copy(local).applyMatrix4(on.body.matrixWorld)
  // The neck takes up half of what the body leans.
  tip.set(pitch+nod*.12,look+(near?0:-.02),-leanX*.25);on.body.getWorldQuaternion(cam.quaternion);cam.quaternion.multiply(turn.setFromEuler(tip));cam.updateMatrixWorld()
 }
 return {enter,leave,update,aim,get on(){return !!on},get current(){return on}}
}

// Four seven-segment LCD cells and a permanently lit separator.
function digitalTime(p,minute){
 const t=String(floor(minute/60)).padStart(2,'0')+String(minute%60).padStart(2,'0')
 const masks=[63,6,91,79,102,109,125,7,127,111],ink=p.lit?'#0b100a':'#1b200f'
 p.c.fillStyle=p.lit?'#a5bd72':'#9ca380';p.c.fillRect(0,0,30,13)
 for(let i=0;i<4;i++){
  const x=2.15+i*6.1+(i>=2?2.7:0),y=2.2
  for(const [j,[a,b,c,d]] of [[0,0,4,0],[4,0,4,4.3],[4,4.3,4,8.6],[0,8.6,4,8.6],[0,4.3,0,8.6],[0,0,0,4.3],[0,4.3,4,4.3]].entries()){
   const u=a===c?0:.35,v=b===d?0:.35
   p.ink(masks[+t[i]]&(1<<j)?ink:p.lit?'#9bb167':'#939a74',[x+a+u,y+b+v,x+c-u,y+d-v],.93)
  }
 }
 p.c.fillStyle=ink;for(const y of [4.1,7.8])p.c.fillRect(14.5,y,1.1,1.1)
}
// Drums with digits, the last one light on dark when it counts tenths.
function drums(p,value,digits,w,h,{tenths}={}){
 const t=String(max(0,value)%10**digits).padStart(digits,'0'),d=w/digits;p.fill('#040506',0,0,w,h)
 for(let i=0;i<digits;i++){const last=tenths&&i===digits-1;p.fall(last?'#c9cbc4':'#17181a',last?'#8f918b':'#060708',i*d+.25,.3,d-.5,h-.6,.3);p.text(t[i],(i+.5)*d,h/2,h*.82,last?'#17181a':'#f0f1ea',{weight:600})}
}
