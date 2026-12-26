import * as T from './three.module.js'
import {Kit,Sheet,scale} from './fittings.js'
import {winterTrim,winterBoard} from './winterDash.js'
import {nineties} from './nineties.js'
import {boards,square,serif} from './dashboards.js'

// The view from the driver's seat. The cabin that shows through the windows
// from outside is far too simple to sit in, so this one is only built when the
// camera moves in, once for each car. While it is on, the rest of the body is
// left out, apart from what can be seen through the windscreen.
const {sin,cos,PI,abs,min,max,exp,floor}=Math
const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>max(a,min(b,v)),soft=t=>{t=clamp(t);return t*t*(3-2*t)},range=(n,f)=>Array.from({length:n},(_,i)=>f(i))
export const ORANGE=0xff4a1c
const glassTop=(ap,u)=>ap.high[1]+(ap.crown??0)*(1-u*u)

// Where the glass sits in each body. w, y, zs, zc: half width, height, and how
// far back the lower edge is at the side and in the middle; then the same for
// the upper edge. belt: the lower edge of the side windows, then half widths.
const openings={
 144:{low:[.705,.99,-.72,-.78],high:[.635,1.36,-.365,-.39],belt:.965,side:[.80,.684],top:1.347},
 244:{low:[.795,.915,-.685,-.763],high:[.698,1.357,-.222,-.293],belt:.906,side:[.843,.722],top:1.371},
 245:{low:[.795,.934,-.678,-.756],high:[.698,1.365,-.251,-.322],belt:.927,side:[.843,.722],top:1.379},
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
for(const [id,t] of Object.entries(winterTrim)){
 openings[id]=t.ap;trims[id]=t;roofs[id]=t.roof;seat[id]=t.seat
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
  const root=new T.Group(),kit=new Kit({coarse,dress}),sheet=coarse?new Sheet(1536,1536,.75):new Sheet(2048,2048),ap=openings[model],trim=trims[model]
  const needles=[],lamps=[],slides=[],glow=[],[w0,y0,zs0,zc0]=ap.low,[w1,y1,zs1,zc1]=ap.high
  root.userData.cockpit=true
  const small=new Sheet(512,128),odo=new Sheet(512,64)
  // A lamp in the instruments. It is dark until something switches it on.
  const lamp=(k,on_,name,color,x,y,z,w=9,h=7)=>{small.plate(k,w,h,5,p=>{p.c.fillStyle=color;p.c.fillRect(0,0,w,h);p.sign(name,w/2,h/2,min(1,w/8.4),'#14110c')},x,y,z);lamps.push({on:on_,g:small.plates.pop()})}
  const needle=(k,o)=>needles.push({color:ORANGE,wide:.0017,tail:.006,hub:.006,z:.0022,...o,at:k.frame.clone().multiply(new T.Matrix4().makeTranslation(o.x??0,o.y??0,o.z??.0022))})
  const counter=(k,read,digits,w,h,x,y,z,o={})=>{odo.list??=[];odo.list.push({read,digits,w,h,o,last:null,room:odo.plate(k,w,h,5,p=>drums(p,0,digits,w,h,o),x,y,z)})}
  const face=(p,x,y,r,tone='#17191c')=>{p.disc('#050607',x,y,r+.8);p.disc(tone,x,y,r)}
  const lit='#f1f2ec'

  const c={k:kit,sheet,ap,needle,counter,lamp,slides,charged:boost,diesel,model,cloth:trim.cloth,lower:trim.lower,upper:trim.upper,vinyl:trim.vinyl,carpet:trim.carpet,paint:color,paintHex:new T.Color(color).getHexString(),
   // The top of the dash, from the glass to its rounded edge.
   pad({top,face:Z,drop=0,colour,round=.016,quilt=false,pod=null}){
    const n=25,W=w0+.03,at=range(n,i=>(i/(n-1)*2-1)*W);if(pod)at.push(pod[0]-.001,pod[0]+.001,pod[1]-.001,pod[1]+.001);at.sort((a,b)=>a-b)
    // Where the instruments stand the top ends behind them.
    const wide=Z,rows=at.map((x,i)=>{const u=x/W,Z=pod&&x>pod[0]&&x<pod[1]?wide-.085:wide,zf=mix(zc0,zs0,u*u)+.004,q=quilt?.003*abs(sin((i+.5)*PI*.5)):0,yf=y0-.004
     return [[x,yf-.05,zf-.02],[x,yf,zf],[x,mix(yf,top,.6),mix(zf,Z,.16)],[x,top-q,mix(zf,Z,.4)],[x,top-q,mix(zf,Z,.75)],[x,top-.001-q,Z-round*.6],[x,top-round*.35-q,Z+round*.1],[x,top-round-q,Z+round*.45],[x,top-round-.05-drop,Z+round*.3]]})
    kit.skin('soft',colour,rows)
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
   gauges240(k,z){
    const X=-.365,Y=.899
    sheet.plate(k,334,142,5.2,(p,w,h)=>{
     p.fall('#16181a','#0f1112',0,0,w,h,4);const x=163,y=71-3
     // Rev counter, speedometer, and fuel with temperature in one.
     for(const u of [-90,90])face(p,x+u,y+4,35,'#1a1c1f');face(p,x,y,46.5,'#1a1c1f')
     const red=diesel?5000:6000
     p.arc('#ff5a24',x-90,y+4,30.6,mix(-125,125,red/7000),125,3.2)
     scale(p,x-90,y+4,35,{from:-125,to:125,low:0,high:7000,step:500,every:1000,say:v=>v/1000,ink:lit,size:6.6,number:.66,long:.15,short:.09});p.text('1/min × 1000',x-90,y+24,3.6,'#c9cbc5')
     scale(p,x,y,46.5,{from:-137,to:137,low:20,high:200,step:5,every:20,mid:10,ink:lit,size:6.8,number:.77,long:.13,short:.06});p.ink('#ff5a24',[...p.spot(x,y,45,-137+30*1.522),...p.spot(x,y,38.5,-137+30*1.522)],1)
     p.text('km/h',x,y+39.5,5,lit);p.fill('#060708',x-23,y-17.5,46,10,1);p.fill('#060708',x-19,y+13,38,9.4,1)
     const cx=x+90,cy=y+4;p.line('#3c3f43',[cx,cy-26,cx,cy+22],.7);p.text('VOLVO',cx,cy+27,5.4,lit,{font:serif,wide:1.2,weight:700})
     for(const s of [-1,1]){p.arc(lit,cx,cy,29.5,s<0?-128:52,s<0?-52:128,.6);p.arc('#ff4a24',cx,cy,28.4,s<0?-66:104,s<0?-52:128,2.6);for(const a of [-128,-109,-90,-71,-52])p.ink(lit,[...p.spot(cx,cy,30,s*a),...p.spot(cx,cy,26,s*a)],.6)}
     p.sign('temp',cx-10,cy-17,1.2,lit);p.sign('pump',cx+11,cy-17,1.2,lit)
     for(const s of [-1,1])p.solid(p.lit?'#000':'#26292c',[x+s*47,y-46,x+s*53,y-46,x+s*53,y-49,x+s*60,y-43,x+s*53,y-37,x+s*53,y-40,x+s*47,y-40])
     for(let i=0;i<11;i++){p.edge('#33363a',x-101.5+i*18.6,122,17,13,1,.5)}
    },X+.0035,Y-.001,z)
    const at=(u,v)=>[X+.0035+(u-167)/1000,Y-.001+(71-v)/1000,z+.0006]
    const put=(o,u,v)=>{const [x,y]=at(u,v);needle(k,{...o,x,y,z:z+.0035})}
    put({read:'rpm',from:-125,to:125,low:0,high:7000,len:.029},73,72);put({read:'kmh',from:-137,to:137,low:20,high:200,len:.0385,hub:.0075,stop:true},163,68)
    // Both hands stand on the same dial, one for each side.
    put({read:'temp',from:-128,to:-52,low:0,high:1,len:.0255,tail:-.009,hub:0},253,72);put({read:'fuel',from:128,to:52,low:0,high:1,len:.0255,tail:-.009,hub:0},253,72)
    counter(k,'km',6,44,8.4,...at(163,55.6));counter(k,'trip',4,30,7.6,...at(163,77.7),{tenths:true})
    const cell=(i,on_,name,color)=>{const [x,y,zz]=at(163-101.5+i*18.6+8.5,128.5);lamp(k,on_,name,color,x,y,zz,15,11)}
    cell(1,'start','battery','#ff4030');cell(2,'start','oil','#ff4030');cell(4,'hand','hand','#ff4030');cell(6,'high','beam','#4aa2ff');cell(8,'start','engine','#ffa02e');cell(9,'belt','belt','#ff4030')
    for(const s of [-1,1]){const [x,y,zz]=at(163+s*53,25);lamp(k,s<0?'left':'right','turn','#42e07c',x,y,zz,13,9)}
   },
   gauges700(k,z){
    const X=-.362,Y=.893
    sheet.plate(k,412,136,4.9,(p,w,h)=>{
     p.fall('#1b1d20','#141618',0,0,w,h,2);const x=206,y=61,t={wide:1.12,weight:600}
     p.line('#0a0b0c',[60,0,60,h],.8);p.line('#0a0b0c',[w-60,0,w-60,h],.8);p.line('#0a0b0c',[0,60,60,60],.8);p.line('#0a0b0c',[w-60,60,w,60],.8)
     for(const u of [-86,86])face(p,x+u,y,37,'#1c2024');face(p,x,y,42,'#1c2024');p.fill('#1a1c1f',x-30,y+38,60,5)
     scale(p,x-86,y,37,{from:0,to:360,low:0,high:12,step:1,every:3,say:v=>v||12,skip:v=>v%3===0,ink:lit,size:6.6,number:.76,short:.15,thin:.8,wide:1.1})
     scale(p,x,y,42,{from:-134,to:136,low:20,high:220,step:10,every:20,ink:lit,size:6.2,number:.8,out:.62,long:.14,short:.1,thick:.8,thin:.6,wide:1.12});p.ink('#ff3a2c',[...p.spot(x,y,29.5,-134+30*1.35),...p.spot(x,y,24.5,-134+30*1.35)],1)
     p.text('km/h',x,y+34,6,lit,t);p.fill('#060708',x-18.5,y-16,37,7.4,.6);p.fill('#060708',x-11,y+8.5,29,7.4,.6)
     p.arc('#ff3a2c',x+86,y,24,mix(-120.5,121.5,6/7),121.5,2.6);scale(p,x+86,y,37,{from:-120.5,to:121.5,low:0,high:7,step:.5,every:1,ink:lit,size:6.4,number:.82,out:.68,long:.15,short:.12,wide:1.12});p.text('1/min×1000',x+86,y+26,4,lit,t)
     // Fuel below on the left, coolant on the right; the air outside, or boost, above.
     for(const [u,name] of [[31,'pump'],[w-31,'temp']]){face(p,u,95,20,'#1c2024');p.arc(lit,u,99,15.5,-62,62,.7);for(const a of [-62,0,62])p.ink(lit,[...p.spot(u,99,16.4,a),...p.spot(u,99,13.6,a)],.7);p.arc('#ff3a2c',u,99,16.8,name==='pump'?-62:44,name==='pump'?-46:62,1.6);p.sign(name,u+(name==='pump'?9:-9),101,.75,lit)}
     face(p,31,29,20,'#1c2024');if(!boost){p.fill('#0b2a12',15,21,32,13,1);p.text('-6°',31,28,10,'#46e060',{weight:700});p.sign('temp',31,42,.7)}
     p.fill('#17191b',w-54,8,46,44,2)
     for(let i=0;i<15;i++)if(i!==7)p.fall('#1b1e21','#111315',x-118.5+i*15.9,y+48,13.8,11.5,.4),p.edge('#0a0b0c',x-118.5+i*15.9,y+48,13.8,11.5,.4,.5)
     for(const s of [-1,1])p.solid(p.lit?'#000':'#2b3033',[x+s*45,y-41,x+s*50,y-41,x+s*50,y-44,x+s*56,y-38,x+s*50,y-32,x+s*50,y-35,x+s*45,y-35])
    },X,Y,z)
    const at=(u,v)=>[X+(u-206)/1000,Y+(68-v)/1000,z+.0006],put=(o,u,v)=>{const [x,y]=at(u,v);needle(k,{...o,x,y,z:z+.0035})}
    put({read:'hours',from:0,to:360,low:0,high:12,len:.02,wide:.0024},120,61);put({read:'minutes',from:0,to:360,low:0,high:60,len:.0275,hub:.0066},120,61)
    put({read:'kmh',from:-134,to:136,low:20,high:220,len:.0285,tail:.0075,hub:.0068,wide:.0022,stop:true},206,61);put({read:'rpm',from:-120.5,to:121.5,low:0,high:7000,len:.0265,tail:.0075,hub:.0066,wide:.0021},292,61)
    put({read:'fuel',from:-62,to:62,low:0,high:1,len:.0165,hub:.0052},31,99);put({read:'temp',from:-62,to:62,low:0,high:1,len:.0165,hub:.0052},381,99)
    if(boost)k.at(...at(31,29).map((v,i)=>i===2?z+.0006:v),0,0,0,()=>c.boost(k,.0196))
    counter(k,'km',6,35,6.4,...at(206,48.7));counter(k,'trip',4,27,6.4,...at(209.5,73.2),{tenths:true})
    k.at(...at(206,115),0,0,0,()=>{k.cyl('hard',0x0c0d0f,0,0,.004,.0032,.01);k.cyl('metal',0xe0e3e4,0,0,.0095,.0017,.001)})
    const cell=(i,on_,name,color)=>{const [x,y,zz]=at(206-118.5+i*15.9+6.9,114.7);lamp(k,on_,name,color,x,y,zz,13.4,11)}
    cell(1,'start','battery','#ff3b2c');cell(3,'start','oil','#ff3b2c');cell(5,'hand','hand','#ff3b2c');cell(9,'high','beam','#4aa2ff');cell(11,'start','engine','#ffa02e');cell(13,'belt','belt','#ff3b2c')
    for(const s of [-1,1]){const [x,y,zz]=at(206+s*50.5,23);lamp(k,s<0?'left':'right','turn','#42e07c',x,y,zz,12,10)}
   },
   gauges900(k,z,X){
    const Y=.893
    sheet.plate(k,412,142,4.9,(p,w,h)=>{
     p.fall('#17191b','#101214',0,0,w,h,2);const x=206,y=68,t={wide:1.05}
     face(p,x-100,y+2,40,'#16181a');face(p,x+100,y+2,40,'#16181a');face(p,x,y,54,'#16181a');p.fill('#131517',x-34,y+48,68,8);for(const u of [-166,168])face(p,x+u,y+17,22,'#16181a')
     scale(p,x-100,y+2,40,{from:0,to:360,low:0,high:12,step:1,every:3,say:v=>v||12,skip:v=>v%3===0,ink:lit,size:6.8,number:.82,out:.9,short:.17,thin:.9})
     scale(p,x,y,54,{from:-133,to:133,low:0,high:240,step:5,every:20,mid:10,ink:lit,size:7.2,number:.84,out:.69,long:.12,short:.07,thick:.9,thin:.6});p.ink('#ff3a2c',[...p.spot(x,y,42,-133+50*1.108),...p.spot(x,y,38,-133+50*1.108)],.9)
     p.text('km/h',x,y+34,5,lit,t);p.fill('#050607',x-18,y-18,36,7.4,.6);p.fill('#050607',x-17,y+11,34,7.4,.6)
     p.arc('#ff3a2c',x+100,y+2,27.5,mix(-120,120,6/7),120,2.2);scale(p,x+100,y+2,40,{from:-120,to:120,low:0,high:7,step:.5,every:1,ink:lit,size:7,number:.84,out:.68,long:.14,short:.11,wide:1.05});p.text('×1000r/min',x+100,y+22,4.2,lit,t)
     for(const [u,name] of [[40,'pump'],[374,'temp']]){p.arc(lit,u,90,17,-58,58,.7);for(const a of [-58,0,58])p.ink(lit,[...p.spot(u,90,18,a),...p.spot(u,90,15,a)],.7);p.arc('#ff3a2c',u,90,18.2,name==='pump'?-58:43,name==='pump'?-43:58,1.6);p.sign(name,u+(name==='pump'?10:-11),93,.8,lit)}
     p.fall('#1c1e21','#121416',40,124,w-80,14,1);for(let i=1;i<14;i++)p.line('#0b0c0d',[40+i*23.7,124,40+i*23.7,138],.4)
     for(const s of [-1,1])p.solid(p.lit?'#000':'#23292b',[x+s*56,y-50,x+s*62,y-50,x+s*62,y-53,x+s*69,y-46.5,x+s*62,y-40,x+s*62,y-43,x+s*56,y-43])
    },X,Y,z)
    const at=(u,v)=>[X+(u-206)/1000,Y+(71-v)/1000,z+.0006],put=(o,u,v)=>{const [x,y]=at(u,v);needle(k,{...o,x,y,z:z+.0035})}
    put({read:'hours',from:0,to:360,low:0,high:12,len:.023,wide:.0024},106,70);put({read:'minutes',from:0,to:360,low:0,high:60,len:.031,hub:.0074},106,70)
    put({read:'kmh',from:-133,to:133,low:0,high:240,len:.041,tail:.009,hub:.0078,wide:.0022},206,68);put({read:'rpm',from:-120,to:120,low:0,high:7000,len:.029,tail:.008,hub:.0074,wide:.0021},306,70)
    put({read:'fuel',from:-58,to:58,low:0,high:1,len:.0185,hub:.0056},40,90);put({read:'temp',from:-58,to:58,low:0,high:1,len:.0185,hub:.0056},374,90)
    counter(k,'km',6,34,6.4,...at(206,53.7));counter(k,'trip',4,30,6.4,...at(206,82.7),{tenths:true})
    for(const u of [62,268])k.at(...at(u,113),0,0,0,()=>{k.cyl('hard',0x0c0d0f,0,0,.006,.0034,.014);k.cyl('dull',0x8a8f92,0,0,.0135,.0017,.001)})
    const cell=(i,on_,name,color)=>{const [x,y,zz]=at(40+i*23.7+11.9,131);lamp(k,on_,name,color,x,y,zz,20,12)}
    cell(1,'start','engine','#ffa02e');cell(3,'start','oil','#ff3b2c');cell(5,'hand','hand','#ff3b2c');cell(7,'high','beam','#4aa2ff');cell(9,'start','battery','#ff3b2c');cell(12,'belt','belt','#ff3b2c')
    for(const s of [-1,1]){const [x,y,zz]=at(206+s*62.5,21.5);lamp(k,s<0?'left':'right','turn','#42e07c',x,y,zz,14,12)}
   },
   gauges850(k,z,X){
    const Y=.866
    k.box('hard',0x101215,X,Y+.052,z+.012,.36,.004,.05,.001)
    sheet.plate(k,356,162,4.9,(p,w,h)=>{
     p.fall('#16181a','#1b1d20',0,0,w,h,3);const x=178,y=66,t={wide:1.03}
     face(p,x-96,y+3,38,'#191b1e');face(p,x+100,y+3,40,'#191b1e');face(p,x,y,50,'#191b1e');for(const u of [-96,0,100])p.fill('#181a1d',x+u-30,y+(u?30:36),60,16)
     scale(p,x,y,50,{from:-131,to:130,low:0,high:240,step:10,every:20,ink:lit,size:6.3,number:.735,out:.96,long:.12,short:.12,thick:.8,thin:.8});p.text('km/h',x,y+23,4.8,lit,t);p.fill('#050607',x-15,y-15.5,30,6.6,.6);p.fill('#050607',x-13,y+8,27,6.6,.6)
     const a=v=>mix(-122,121,v/8);for(let v=6.3;v<7;v+=.18)p.arc('#ff3a24',x+100,y+3,36.6,a(v),a(v+.1),3);p.arc('#ff3a24',x+100,y+3,36.6,a(7),a(8),3)
     scale(p,x+100,y+3,40,{from:-122,to:121,low:0,high:8,step:.5,every:1,ink:lit,size:7.4,number:.7,out:.96,long:.14,short:.1})
     // Fuel in litres to the left, the engine's heat to the right.
     p.arc(lit,x-96-14,y+3,21,-125,-20,.6);for(const [i,v] of [10,30,50,70].entries()){const b=-125+i*35;p.ink(lit,[...p.spot(x-110,y+3,21,b),...p.spot(x-110,y+3,18,b)],.7);p.text(String(v),...p.spot(x-110,y+3,14,b),5,lit)}
     p.arc(lit,x-96+14,y+3,21,20,125,.6);p.arc('#ff3a24',x-82,y+3,20,20,38,2.6);p.sign('pump',x-114,y-23,.95,lit);p.sign('temp',x-79,y-23,.95,lit)
     // A small clock with digits, and the row of lamps.
     p.edge('#0b0c0d',x-69,118,148,26,3,.8);p.fill('#8d9474',x-14,123,30,13,1);p.text(clockText,x+1,130,10.5,p.lit?'#d9e6a4':'#15180f',{weight:700});p.text('h',x-54,127,5.4,lit);p.text('m',x-54,136,5.4,lit);for(const v of [127,136])p.disc('#08090a',x-61,v,2.2)
     for(const u of [6,w-92])p.edge('#0b0c0d',u,118,86,26,3,.8)
     for(const s of [-1,1])p.solid(p.lit?'#000':'#2a3032',[x+s*49,y-28,x+s*55,y-28,x+s*55,y-31,x+s*61,y-25,x+s*55,y-19,x+s*55,y-22,x+s*49,y-22])
    },X,Y-.015,z)
    const at=(u,v)=>[X+(u-178)/1000,Y-.015+(81-v)/1000,z+.0006],put=(o,u,v)=>{const [x,y]=at(u,v);needle(k,{...o,x,y,z:z+.0035})}
    put({read:'kmh',from:-131,to:130,low:0,high:240,len:.041,tail:.004,hub:.0062,wide:.002},178,66);put({read:'rpm',from:-122,to:121,low:0,high:8000,len:.0315,tail:.004,hub:.0062,wide:.002},278,69)
    put({read:'fuel',from:-125,to:-20,low:0,high:1,len:.0165,hub:.005},68,69);put({read:'temp',from:125,to:20,low:0,high:1,len:.0165,hub:.005},96,69)
    counter(k,'km',6,29,5.8,...at(178,53.8));counter(k,'trip',4,25,5.8,...at(178.5,77.3),{tenths:true})
    const cell=(u,on_,name,color)=>{const [x,y,zz]=at(u,131);lamp(k,on_,name,color,x,y,zz,15,12)}
    cell(18,'start','battery','#ff3b2c');cell(38,'start','oil','#ff3b2c');cell(58,'hand','hand','#ff3b2c');cell(78,'belt','belt','#ff3b2c');cell(278,'high','beam','#4aa2ff');cell(300,'start','engine','#ffa02e')
    for(const s of [-1,1]){const [x,y,zz]=at(178+s*55,41);lamp(k,s<0?'left':'right','turn','#42e07c',x,y,zz,12,10)}
   },
   // The 140 shows its speed with a red pointer that walks along a line.
   ribbon140(k,X){
    k.box('hard',0x050607,X,.004,-.004,.294,.1,.01,.004)
    sheet.plate(k,288,96,7,(p,w,h)=>{
     p.fall('#111214','#0b0c0e',0,0,w,h,3);const u=v=>24+(v-20)*1.31
     p.fall('#0a0b0c','#17181a',10,34,w-20,16,1);for(let i=0;i<46;i++)p.line('#25272a',[12+i*5.8,46,12+i*5.8,50],.5)
     for(let v=20;v<=200;v+=10){p.ink(lit,[u(v),29,u(v),v%20?31.6:33.6],.8);if(v%20===0)p.text(String(v),u(v),22,8.6,lit,{font:square,wide:1.3,weight:700})}
     p.text('KM/H',268,40,4.6,lit,{font:square,wide:1.2});p.fall('#1d1e20','#121315',90,52,184,14,1);for(let i=0;i<4;i++)p.edge('#2b2d30',94+i*16,54,13,10,1,.5)
     for(const [x,t] of [[12,'TANK'],[52,'TEMP']]){p.fill('#060708',x,56,34,17,1);p.fill('#1f6b3c',x+3,59,28,5);p.fill('#a3261c',t==='TANK'?x+3:x+24,59,7,5);if(p.lit){p.c.fillStyle='#1f6b3c';p.c.fillRect(x+3,59,28,5);p.c.fillStyle='#a3261c';p.c.fillRect(t==='TANK'?x+3:x+24,59,7,5)}p.text(t,x+17,69.4,4.6,lit,{font:square,wide:1.15});p.text(t==='TANK'?'0  ½  1':'C   H',x+17,58.2,2.8,lit)}
     p.fill('#060708',164,54,44,11,1);p.fill('#060708',222,54,40,11,1);p.text('P  R  N  D  2  1',132,78,5.4,'#0b0c0e')
    },X,.004,.0014)
    const at=(u,v)=>[X+(u-144)/1000,.004+(48-v)/1000,.002]
    slides.push({read:'kmh',low:20,high:200,from:at(24,0)[0],to:at(24+180*1.31,0)[0],at:k.frame.clone(),y:at(0,41)[1],shape:'marker'})
    for(const [u,read] of [[15,'fuel'],[55,'temp']])slides.push({read,low:0,high:1,from:at(u+1,0)[0],to:at(u+27,0)[0],at:k.frame.clone(),y:at(0,62)[1],shape:'pin'})
    counter(k,'km',5,40,8,...at(186,59.5));counter(k,'trip',4,34,8,...at(242,59.5),{tenths:true})
    const cell=(i,on_,name,color)=>{const [x,y,zz]=at(100.5+i*16,59);lamp(k,on_,name,color,x,y,zz,12,9)}
    cell(0,'start','battery','#ff4030');cell(1,'start','oil','#ff4030');cell(2,'hand','hand','#ff4030');cell(3,'high','beam','#4aa2ff')
    for(const s of [-1,1]){const [x,y,zz]=at(s<0?98:146,79);lamp(k,s<0?'left':'right','turn','#42e07c',x,y,zz,11,8)}
   },
   // The PV pushes a red band forward behind its numbers.
   ribbonPV(k,X,Y){
    sheet.plate(k,282,102,7,(p,w,h)=>{
     p.fall('#6d6b5c','#5b594b',0,0,w,h);p.solid(p.lit?'#000':'#0a0b0b',[42,8,w-42,8,w-22,46,22,46]);p.line('#a9a895',[42,8,w-42,8,w-22,46,22,46,42,8],.8)
     const u=v=>49+(v-20)*1.205;p.text('VDO',32,41,4,lit,{wide:1.2});p.text('W=564',34,34,3,'#b9b8aa');p.text('km/h',w-40,40,5.6,lit)
     for(let v=20;v<=180;v+=10){p.ink(lit,[u(v),37.5,u(v),v%20?41:43],v%20?1:1.6);if(v%20===0)p.text(String(v),u(v),25.6,13,'#f3efdc',{wide:.82,weight:700})}
     for(const [x,t] of [[6,'TEMP'],[w-46,'BENSIN']]){p.solid(p.lit?'#000':'#0b0c0c',t==='TEMP'?[x+4,60,x+40,60,x+37,79,x-2,79]:[x,60,x+36,60,x+42,79,x+3,79]);p.text(t,x+20,75,4.6,lit);p.text(t==='TEMP'?'K        V':'T   ½   F',x+20,63.6,3.6,lit);p.fill('#1f7a45',x+8,66.4,24,3);if(t==='TEMP')p.fill('#b23020',x+27,66.4,5,3);else p.fill('#b23020',x+8,66.4,5,3)}
     for(const [x,col,t] of [[62,'#5c0f0c','AMP'],[138,'#0b1030',''],[153,'#0d3a26','OL'],[219,'#5c260c','OIL']]){p.disc('#2c2b24',x,69.5,6);p.disc(col,x,69.5,4.8);if(t)p.text(t,x,69.8,3.4,'#d8d6c6')}
     p.fill('#08090a',81,62,38,15,1);p.fill('#08090a',166,62,38,15,1)
    },X,Y-.012,.0008)
    const at=(u,v)=>[X+(u-141)/1000,Y-.012+(51-v)/1000,.0016]
    slides.push({read:'kmh',low:0,high:180,from:at(27,0)[0],to:at(49+160*1.205,0)[0],at:k.frame.clone(),y:at(0,31.5)[1],shape:'band'})
    for(const [u,read] of [[14,'temp'],[236,'fuel']])slides.push({read,low:0,high:1,from:at(u+2,0)[0],to:at(u+22,0)[0],at:k.frame.clone(),y:at(0,68)[1],shape:'pin'})
    counter(k,'trip',4,34,11,...at(100,69.5));counter(k,'km',5,35,11,...at(185,69.5))
    const cell=(u,on_,name,color)=>{const [x,y,zz]=at(u,69.5);lamp(k,on_,name,color,x,y,zz,7,7)}
    cell(62,'start','battery','#ff3a28');cell(138,'high','beam','#5aa8ff');cell(153,'blink','turn','#42e07c');cell(219,'start','oil','#ff8a2a')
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
   column({x,y,z,tilt,r,stalk,signs,flat,none,single=false}){
    c.hub={x,y,z,tilt,r}
    if(none)return
    // Two flat arms that reach out beside the wheel, each with its signs.
    kit.at(x,y,z,tilt,0,0,()=>{for(const [i,s] of (single?[-1]:[-1,1]).entries()){
     kit.tube('hard',stalk,[[s*.045,-.01,-.105],[s*.09,.022,-.098],[s*.118,.05,-.088]],.0062);kit.at(s*.153,.0565,-.084,0,0,s*-.05,()=>{kit.box('hard',stalk,0,0,0,.082,.0165,.0135,.004);sheet.plate(kit,46,11,8,p=>{p.fall('#1c1f23','#17191d',0,0,46,11,1);p.sign(signs[i],23+s*8,5.5,1.05);if(!i)p.sign(signs[0]==='beam'?'turn':'beam',10,5.5,.95)},0,0,.0071)})
    }})
   },
   doors({colour,inlay,style,belt,upper=colour}){
    const [xb]=ap.side,card=xb-.068,front=ap.bPost?min(-.74,ap.low[2]+.018):-.74,end=.62
    for(const s of [-1,1]){
     const line=(rows,kind,col)=>kit.skin(kind,col,[front,-.6,-.2,.2,end].map(z=>rows.map(([x,y])=>[s*x,y,z])))
     // The upper edge by the glass, the card, and what belongs on it.
     line([[xb+.004,belt+.004],[xb-.016,belt+.008],[xb-.042,belt+.002],[card+.004,belt-.03],[card,belt-.075]],style===544?'lacquer':'soft',style===544?upper:upper)
     kit.box('hard',0x08090a,s*(xb-.008),belt+.008,(front+end)/2,.012,.012,end-front-.02,.003)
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
     if(ap.bPost){
      const foot=ap.low[2]+.04
      kit.skin('hard',0x15171a,[[[xb-.014,belt,foot],[xb-.017,belt,foot+.166]],[[xb-.032,belt+.04,foot+.036],[xb-.042,belt+.04,foot+.151]],[[xb-.049,belt+.121,foot+.116],[xb-.049,belt+.121,foot+.121]]].map(r=>r.map(([x,y,z])=>[s*x,y,z])))
     }else if(style>=740)kit.skin('hard',0x15171a,[[[xb-.02,belt+.0,-.66],[xb-.02,belt+.0,-.50]],[[xb-.028,belt+.03,-.62],[xb-.028,belt+.03,-.505]],[[xb-.048,belt+.115,-.52],[xb-.048,belt+.115,-.515]]].map(r=>r.map(([x,y,z])=>[s*x,y,z])));if(style===740||style===940)kit.box('hard',0x1b1e21,s*(xb-.044),belt+.03,ap.bPost?ap.low[2]+.19:-.55,.02,.03,.026,.005)
    }
   }
  }
  const lift=drawn[model]?y0-drawn[model]:0
  kit.at(0,lift,0,0,0,0,()=>winterTrim[model]?winterBoard(c):boards[model](c))
  shell(kit,model,ap,c)
  kit.build(root);sheet.build(root,glow,dress);odo.build(root,glow,dress)
  c.display?.sheet.build(root,glow,dress)
  // Number drums are written again when they have turned.
  odo.list.forEach(d=>d.write=v=>{if(v===d.last)return;d.last=v;odo.paint(d.room,p=>drums(p,v,d.digits,d.w,d.h,d.o))})

  // The wheel turns on the column.
  const hub=c.hub,mount=new T.Group(),rs=new T.Group(),wk=new Kit({coarse,dress}),ws=new Sheet(512,512)
  mount.position.set(hub.x,hub.y+lift,hub.z);mount.rotation.x=hub.tilt;mount.add(rs);root.add(mount);c.wheel(wk,ws);wk.build(rs);if(ws.plates.length)ws.build(rs,[],dress)
  // Hands and pointers.
  const hand=trim.needle??ORANGE
  const bright=new T.MeshStandardMaterial({color:hand,emissive:hand,emissiveIntensity:.3,roughness:.5});glow.push(bright);bright.userData.hand=true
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
  small.settle();const shine=new T.MeshBasicMaterial({map:small.maps[0],color:0xffffff,toneMapped:false})
  for(const l of lamps){l.mesh=add(l.g,shine,root);l.mesh.position.set(0,0,0);l.mesh.visible=false}
  const screen=glazing(root,model,ap,c)
  root.visible=false;body.add(root)
  return {root,rs,needles,slides,lamps,odo,display:c.display,glow,screen,ap,body,model,color,boost,diesel}
 }

 // ── What surrounds the driver ──
 function shell(k,model,ap,c){
  const [w0,y0,zs0,zc0]=ap.low,[w1,y1,zs1,zc1]=ap.high,roof=roofs[model],post=model===544?c.paint:model>=740&&model<900?c.lower:model>800?c.upper??0x33373c:0x1b1c1f,kind=model===544?'lacquer':'soft'
  const [xb,xt]=ap.side,postZ=ap.bPost??.32
  const [head,lower,upper]=ap.bFrame??[postZ,.11,.11]
  for(const s of [-1,1]){
   // The windscreen pillar, from the dash up to the roof.
   k.skin(kind,post,range(9,i=>{const t=i/8*1.14-.04,y=mix(y0,y1,t),z=mix(zs0,zs1,t),w=mix(w0,w1,t),out=mix(xb,xt,clamp((y-ap.belt)/(ap.top-ap.belt)))
    return [[w+.02,y,z-.045],[w-.004,y,z-.022],[w-.018,y,z+.002],[w-.016,y,z+.03],[mix(w,out,.5)-.012,y,z+.058],[out-.004,y,z+.08]].map(([x,v,d])=>[s*x,v,d])}))
   k.tube('hard',0x08090a,range(9,i=>{const t=i/8;return [s*(mix(w0,w1,t)-.002),mix(y0,y1,t),mix(zs0,zs1,t)-.02]}),.0055)
   // Above the door, and the post behind it.
   k.skin('soft',model===544?c.paint:0x1a1b1e,[zs1-.03,zs1+.3,.3,.8].map(z=>[[s*(xt+.01),ap.top-.004,z],[s*(xt-.012),ap.top-.006,z],[s*(xt-.03),ap.top+.012,z]]))
   k.skin(kind,post,range(6,i=>{
    const t=i/5,y=mix(ap.belt-.02,ap.top,t),x=mix(xb,xt,t)
    const z=mix(postZ,head,t),w=mix(lower,upper,t)/.11
    return [[s*x,y,z-.05*w],[s*(x-.035),y,z-.035*w],
     [s*(x-.04),y,z+.04*w],[s*x,y,z+.06*w]]
   }))
   // Follow the upholstered face in both directions as the pillar narrows.
   if(ap.bFrame)k.skin('cloth',0x141518,[.03,.37].map(d=>{
    const t=1-d/(ap.top-ap.belt+.02)
    return [-.022,.022].map(z=>[s*(mix(xb,xt,t)-.041),ap.top-d,mix(postZ,head,t)+z])
   }))
   else k.box('cloth',0x141518,s*(xt-.02),ap.top-.2,postZ,.004,.34,.045)
   // A folded sun visor.
   k.at(s*.335,glassTop(ap,.335/w1)+.004,mix(zc1,zs1,.4)+.1,.16,0,0,()=>k.box('soft',roof,0,0,0,.37,.016,.155,.007))
  }
  // Headlining with a slight sag, and the edge over the glass.
  k.skin('cloth',roof,[-.01,.04,.2,.45,.75,1.1].map((d,i)=>range(13,j=>{const u=j/12*2-1,z=mix(zc1,zs1,u*u)+d;return [u*(xt-.012),glassTop(ap,u)+[.0,.022,.032,.036,.032,.02][i]-.03*abs(u)**6,z]})))
  k.skin('soft',model===544?c.paint:0x1b1c1f,[-.03,-.008,.006].map((d,i)=>range(13,j=>{const u=j/12*2-1;return [u*(w1+.02),y1-[.02,.022,.01][i],mix(zc1,zs1,u*u)+d]})))
  // The mirror on its arm. What it shows comes from the picture that the wing
  // mirrors use as well.
  const mz=zc1+.075,my=glassTop(ap,0)-.062;k.tube('hard',0x101113,[[0,my+.062,zc1+.03],[0,my+.042,zc1+.045],[0,my+.004,mz-.012]],.0055);k.at(0,my,mz,.12,-.3,0,()=>k.box('hard',0x0d0e10,0,0,0,model===544?.17:.238,model===544?.05:.062,.024,.012))
  c.mirror={y:my,z:mz,w:model===544?.156:.222,h:model===544?.037:.047}
  // The seat beside, and the front of the driver's own.
  const cloth=c.cloth,edge=model===544?c.vinyl:model===144||model===145?0x131415:cloth
  for(const s of [-1,1]){k.box('cloth',cloth,s*.385,.5,-.03,.34,.135,.5,.05);for(const u of [-1,1])k.box(edge===cloth?'cloth':'soft',edge,s*.385+u*.205,.512,-.02,.1,.15,.5,.045);k.box('hard',0x0c0d0f,s*.385,.4,.0,.44,.1,.42,.02)
   if(model===144||model===145)for(let i=-3;i<=3;i++)k.box('cloth',0x3b2115,s*.385+i*.042,.569,-.0,.004,.004,.3,.001)
   if(model>=740&&model<900)for(let i=-9;i<=9;i++)k.box('cloth',new T.Color(cloth).lerp(new T.Color(0xffffff),.35).getHex(),s*.385+i*.017,.5675,-.03,.0016,.002,.44)}
  k.box('cloth',cloth,.385,.82,.32,.46,.55,.12,.05,.25)
 }

 // ── The glass: snow that the wipers don't reach, and the tinted strip ──
 function glazing(root,model,ap,c){
  const [w0,y0,zs0,zc0]=ap.low,[w1,y1,zs1,zc1]=ap.high,nx=24,ny=10,p=[],uv=[],f=[]
  const point=(u,v,lift=0)=>{const w=mix(w0,w1,v),bow=sin(v*PI)*.012;return [u*w,mix(y0,glassTop(ap,u),v)+lift*.6,mix(mix(zc0,zc1,v),mix(zs0,zs1,v),u*u)-.012-bow-lift]}
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){p.push(...point(i/nx*2-1,j/ny));uv.push(i/nx,j/ny);if(i&&j){const a=j*(nx+1)+i;f.push(a-nx-2,a-nx-1,a,a-nx-2,a,a-1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(f);g.computeVertexNormals()
  const tall=Math.hypot(y1-y0,zs1-zs0),pins=model===1201?[[0,0]]:model===544?[[-.3,0],[.28,0]]:[[-.47,0],[.1,0]],reach=model===1201?[.06,min(.61,tall)]:model===544?[.12,.375]:[.13,min(.5,tall*.98)]
  const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=512
  const x=sheet.getContext('2d');let state=7;const rnd=()=>(state=(1664525*state+1013904223)>>>0)/4294967296
  // Metres on the glass to points on the picture.
  const X=u=>(u/w0*.5+.5)*1024,Y=v=>512-v/tall*512
  for(let i=0;i<42000;i++){const u=rnd(),v=rnd(),e=min(u,1-u)*2*w0,d=min(v,1-v)*tall,edge=exp(-min(e,d)*16);if(rnd()>edge*1.1+.05)continue;const r=.6+rnd()**3*1.9;x.fillStyle=`rgba(255,255,255,${.05+.42*edge*rnd()})`;x.beginPath();x.ellipse(u*1024,v*512,r*1.2,r,rnd()*3,0,7);x.fill()}
  // Loose snow lies along the lower edge and in the corners.
  for(let i=0;i<900;i++){const u=rnd(),h=.012+.05*abs(u-.5)**2*4,v=rnd()**1.6*h;x.fillStyle=`rgba(255,255,255,${.35+rnd()*.5})`;x.beginPath();x.arc(u*1024,512-v/tall*512,2+rnd()*7,0,7);x.fill()}
  x.globalCompositeOperation='destination-out'
  for(const [px] of pins){const s=1024/(2*w0),t=512/tall;x.save();x.translate(X(px),Y(-.012));x.scale(s,t);x.beginPath();x.arc(0,0,reach[1]+.03,-PI*.86,-.09);x.arc(0,0,reach[0]-.05,-.09,-PI*.86,true);x.closePath();x.fillStyle='rgba(0,0,0,.965)';x.filter='blur(3px)';x.fill();x.restore()}
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const snow=new T.Mesh(g,new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.95,metalness:0,side:T.DoubleSide,color:0xdfe8f0,envMapIntensity:.7}))
  snow.renderOrder=61;snow.userData.noBatch=true;snow.layers.set(1);root.add(snow)
  if(model>200&&model!==544){
   // The blue strip along the top takes some of the light away.
   const strip=document.createElement('canvas');strip.width=4;strip.height=256;const q=strip.getContext('2d'),r=q.createLinearGradient(0,0,0,256);for(const [a,col] of [[0,'#7fa6c9'],[.07,'#94b6d3'],[.14,'#d3e2ee'],[.19,'#ffffff'],[1,'#ffffff']])r.addColorStop(a,col);q.fillStyle=r;q.fillRect(0,0,4,256)
   const tint=new T.CanvasTexture(strip);tint.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(g,new T.MeshBasicMaterial({map:tint,blending:T.MultiplyBlending,premultipliedAlpha:true,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:false}));o.renderOrder=60;o.userData.noBatch=true;o.layers.set(1);root.add(o)
  }
  // Wipers on the outside, resting towards the passenger.
  const arms=pins.map(([px],i)=>{const k=new Kit({coarse,dress}),L=reach[1]-reach[0],m=(reach[0]+reach[1])/2,g=new T.Group(),bright=model===544||model<200,tone=bright?0xb9bec1:0x0c0d0e,sort=bright?'metal':'hard'
   k.tube(sort,tone,[[0,0,-.012],[.05,.004,-.024],[m*.8,.0,-.028],[m,0,-.02]],.0042);k.box(sort,tone,m,0,-.013,L*.62,.006,.006,.002);k.box('hard',0x07080a,m,0,-.0045,L,.0055,.009,.001);k.cyl(sort,tone,0,0,-.01,.011,.016)
   const a=point(px/w0,.0),b=point(px/w0,.5),base=new T.Vector3(...a),up=new T.Vector3(...b).sub(base).normalize(),side=new T.Vector3(...point(px/w0+.2,.25)).sub(new T.Vector3(...point(px/w0-.2,.25))).normalize(),out=side.clone().cross(up).normalize();up.crossVectors(out,side)
   const frame=new T.Group();frame.matrixAutoUpdate=false;frame.matrix.makeBasis(side,up,out).setPosition(base.addScaledVector(up,-.012).addScaledVector(out,-.008));frame.add(g);root.add(frame);k.build(g);return g})
  // The glass of the inner mirror.
  const {y,z,w,h}=c.mirror,mirror=new T.Mesh(new T.PlaneGeometry(w,h),around.attach(new T.MeshStandardMaterial({color:0xa9b6c0,roughness:.05,metalness:.95,envMapIntensity:1.5})))
  const hold=new T.Group();hold.position.set(0,y,z);hold.rotation.set(.12,-.3,0,'XYZ');mirror.position.z=.0125;mirror.layers.set(1);mirror.userData.noBatch=true;hold.add(mirror);root.add(hold)
  return {snow,arms}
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
  if(!it){clockText=options.clock??'0:16';it=make(model,body,options);built.set(key,it);settled=false}
  if(on===it)return
  on=it;look=leanX=leanZ=nod=0;it.root.visible=true
  const half=it.ap.side[0]+.004
  for(const o of [...body.children]){
   if(o===it.root||o.userData.cockpit)continue
   if(o.isMesh&&!o.material.transparent&&!o.userData.cabin&&o.geometry.attributes.position){const part=trimmed(o,it.ap,half);if(part){follow(part);body.add(part);outside.push(part)}}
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
  Object.assign(value,{kmh:s.kmh,rpm:s.rpm,bar:s.bar??-.5,fuel:.64,temp:warm,cold:s.cold,hours:s.hour%12,minutes:s.hour%1*60})
  on.rs.rotation.z=s.wheel
  for(const n of on.needles){const t=clamp((value[n.read]-n.low)/(n.high-n.low),n.stop?-.012:0,1.02),a=mix(n.from,n.to,t);n.shown=n.shown===undefined||dt<=0?a:mix(n.shown,a,1-exp(-dt*22));n.arm.rotation.z=-n.shown*PI/180}
  for(const q of on.slides){const t=clamp((value[q.read]-q.low)/(q.high-q.low),-.03,1.01),x=mix(q.from,q.to,t);if(q.tip){q.tip.position.x=x;q.mesh.scale.x=max(.0005,x-q.from);q.mesh.position.x=(x+q.from)/2}else q.mesh.position.x=x}
  const flags={hand:s.hand,high:s.high,left:s.flash<0,right:s.flash>0,blink:!!s.flash,start:s.rpm<350,belt:false}
  for(const l of on.lamps)l.mesh.visible=!!flags[l.on]
  for(const d of on.odo.list)d.write(d.read==='km'?floor(s.km):floor(s.trip*10))
  on.display?.update(s)
  const dark=1-climate.day.value;for(const m of on.glow)m.emissiveIntensity=m.userData.hand?.22+.75*dark:.04+.92*dark
  on.screen.snow.material.opacity=s.snowing?1:.72
  // The wipers go for as long as it snows, and always finish the stroke.
  if(s.snowing&&!wiping)wiping=true
  if(wiping){sweep+=dt*(s.snowing>1?1.15:.8);if(sweep>=1){sweep-=1;if(!s.snowing){sweep=0;wiping=false}}}
  const a=(.5-.5*cos(sweep*2*PI))*PI*.8;for(const g of on.screen.arms)g.rotation.z=a+.05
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
  const eye=near?[x+.0,y+.012,on.ap.high[2]+(tall?.21:.235)]:[x+(tall?.0:.035),y-(tall?0:.008),z+(tall?.07:.14)]
  local.set(eye[0]+leanX,eye[1]+nod*.35,eye[2]+leanZ)
  const fov=near?tall?70:55:tall?78:62,pitch=near?tall?-.12:-.085:tall?-.2:-.17
  if(abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}
  on.body.updateWorldMatrix(true,false);cam.position.copy(local).applyMatrix4(on.body.matrixWorld)
  // The neck takes up half of what the body leans.
  tip.set(pitch+nod*.12,look+(near?0:-.02),-leanX*.25);on.body.getWorldQuaternion(cam.quaternion);cam.quaternion.multiply(turn.setFromEuler(tip));cam.updateMatrixWorld()
 }
 return {enter,leave,update,aim,get on(){return !!on},get current(){return on}}
}
let clockText='0:16'
// Drums with digits, the last one light on dark when it counts tenths.
function drums(p,value,digits,w,h,{tenths,digital}={}){
 if(digital){
  p.fill('#101316',0,0,w,h)
  p.text(tenths?(value/10).toFixed(1):String(value),w/2,h/2,h*.86,digital,{font:'monospace'})
  return
 }
 const t=String(max(0,value)%10**digits).padStart(digits,'0'),d=w/digits;p.fill('#040506',0,0,w,h)
 for(let i=0;i<digits;i++){const last=tenths&&i===digits-1;p.fall(last?'#c9cbc4':'#17181a',last?'#8f918b':'#060708',i*d+.25,.3,d-.5,h-.6,.3);p.text(t[i],(i+.5)*d,h/2,h*.82,last?'#17181a':'#f0f1ea',{weight:600})}
}
