import * as T from './three.module.js'
import {Kit,Sheet,scale} from './fittings.js'
import {winterColumns} from './winterSteering.js'
import {winterTrim,winterBoard} from './winterDash.js'
import {mergeGeometries} from './geometry.js'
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
for(const [id,t] of Object.entries(winterTrim)){
 openings[id]=t.ap;trims[id]=t;roofs[id]=t.roof;seat[id]=t.seat
}

// Outside diameter across the rim in mm. The nine winter columns share
// their dimensions with the steering seen through the windscreen.
const wheelDiameters={544:420,144:430,244:375,744:375,940:385,850:374}
// Left and right front blade lengths, pivot locations and sweep.
// Dimensions in mm and degrees. See docs/volvo-interior.md.
// The same front door and screen serve both body styles of each series.
const wipers={
 544:[305,305,-317,115,112],
 144:[400,400,-403,96,113],
 244:[410,410,-448,113,112],
 744:[450,450,-451,112,111],
 940:[510,510,-415,116,110],
 850:[530,510,-414,130,109],
 // Blade lengths use replacement catalogues and the Model Y owner's
 // manual. Pivot spacing and travel are fitted to the screen openings.
 1036:[530,500,-408,139,109],
 1089:[500,500,-426,126,109],
 360:[450,450,-431,105,109],
 1201:[600,0,0,null,166],
 1300:[475,475,-445,126,110],
 1079:[450,450,-431,105,109],
 2026:[650,500,-490,190,104],
 1083:[450,450,-461,106,111],
 960:[530,530,-418,134,109]
}
function family(model){return wipers[model]?model:wipers[model-1]?model-1:model-5}

// Body-local openings follow the width calibration on 240/740. Build
// the interior in metres, otherwise this scaling also squeezes every dial.
function aperture(ap,sx){
 const widen=([x,...etc])=>[x*sx,...etc]
 return {...ap,low:widen(ap.low),high:widen(ap.high),side:ap.side.map(x=>x*sx)}
}

export function createCockpit({shade,around,climate,coarse=false}){
 const built=new Map()
 let on=null,near=0,look=0,leanX=0,leanZ=0,nod=0,hiddenParts=[],outside=[]
 function make(model,body,{color,boost,diesel}){
  // Incandescent bulbs behind filters. The tint is a visual approximation,
  // not a colour measurement. Keep the indicator and high-beam lenses separate.
  const early=model<200||model===544,two=model===244||model===245,eight=model===850||model===855
  const filter=new T.Color(winterTrim[model]?0xffffff:model===544?0xffdaa1:early?0xffe6ba:two?0xd4eee2:eight?0xc1ebcb:model>=940?0xeaf0c6:0xcbefd9)
  const spill={value:new T.Color()},centre={value:new T.Vector3()}
  function dress(m){
   shade.attach(m)
   const compile=m.onBeforeCompile,key=m.customProgramCacheKey.call(m)
   m.onBeforeCompile=(s,r)=>{
    compile.call(m,s,r)
    Object.assign(s.uniforms,{dialLight:spill,dialCentre:centre})
    // The occlusion pass already knows the surface point and normal in
    // body space. The narrow patch of reflected light stays with the wheel
    // in a slide, and only touches surfaces facing the instruments.
    s.fragmentShader='uniform vec3 dialLight,dialCentre;\n'+s.fragmentShader
     .replace('reflectedLight.indirectDiffuse*=fillIn;',`
      reflectedLight.indirectDiffuse*=mix(fillIn,vec3(1.),.52+.12*fieldNormal.y);
      vec3 toDials=dialCentre-(intoField*vec4(shadeWorld,1.)).xyz;
      vec3 d=toDials*vec3(3.8,6.6,4.1);
      float falloff=max(0.,1.-.21*dot(d,d));
      float toward=max(dot(fieldNormal,toDials)*inversesqrt(.005+dot(toDials,toDials)),0.);
      reflectedLight.indirectDiffuse+=dialLight*diffuseColor.rgb*(falloff*falloff)*(.1+toward);`)
     .replace('reflectedLight.indirectSpecular*=openRay;','reflectedLight.indirectSpecular*=mix(openRay,1.,.22);')
   }
   m.customProgramCacheKey=()=>'cockpit-'+key
  }
  const root=new T.Group(),kit=new Kit({coarse,dress}),sheet=coarse?new Sheet(1536,1536,.75):new Sheet(2048,2048),sx=body.scale.x,ap=aperture(openings[model],sx),trim=trims[model]
  const needles=[],lamps=[],slides=[],glow=[],[w0,y0,zs0,zc0]=ap.low,[w1,y1,zs1,zc1]=ap.high
  root.userData.cockpit=true
  root.scale.x=1/sx
  const small=new Sheet(512,128),odo=new Sheet(512,64)
  const stalks={}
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
  const counter=(k,read,digits,w,h,x,y,z,o={})=>{o.red=model===544&&o.tenths;odo.list??=[];odo.list.push({read,digits,w,h,o,last:null,room:odo.plate(k,w,h,5,p=>drums(p,0,digits,w,h,o),x,y,z)})}
  // Form the clear cover in the plate's coordinate system so that it
  // follows the instrument binnacle, including its non-unit scale.
  let glass
  const lens=(k,w,h,x,y,z)=>{
   const pv=model===544
   centre.value.set(x,y,z).applyMatrix4(k.frame)
   const g=new T.PlaneGeometry(w/1000,h/1000,coarse?10:20,6),p=g.attributes.position
   for(let i=0;i<p.count;i++){
    const u=p.getX(i)*2000/w,v=p.getY(i)*2000/h
    const inset=pv?.065*(v+1):.015*abs(v)**6
    const arch=ap.bFrame&&model!==960?0:eight?.016*abs(u)**6:model>=940?.021*abs(u)**4:0
    const crown=(early?.0007:.0025)*(1-u*u)+.0007*(1-v*v)
    p.setXYZ(i,x+p.getX(i)*(1-inset),y+p.getY(i)-arch*(v+1)*.5,z+(pv?.003:early?.0045:.007)+crown)
   }
   g.computeVertexNormals();g.applyMatrix4(k.frame)
   // Sample the same surroundings as the side mirrors. The glass is
   // recessed under a hood, so its reflection must remain very faint.
   const m=around.attach(new T.MeshStandardMaterial({color:0xb2c2d1,metalness:.91,
    roughness:early?.17:.235,envMapIntensity:.46,transparent:true,opacity:.08,depthWrite:false}))
   glass=new T.Mesh(g,m);glass.layers.set(1);glass.userData.noBatch=true
   root.add(glass)
  }
  const face=(p,x,y,r,tone='#17191c')=>{p.disc('#050607',x,y,r+.8);p.disc(tone,x,y,r)}
  const lit='#f1f2ec'
  // Light from the windscreen catches the bottom of the moulded lip.
  // Bake its shadow into the daytime face, outside the luminous print.
  function dial(p,x,y,r,tone){
   face(p,x,y,r,tone)
   if(p.lit)return
   const shadow=p.c.createLinearGradient(0,y-r,0,y+r)
   shadow.addColorStop(0,'rgba(0,0,0,.46)')
   shadow.addColorStop(.55,'rgba(0,0,0,.15)')
   shadow.addColorStop(1,'rgba(0,0,0,.02)')
   const width=r*.026
   p.c.save()
   for(let i=0;i<5;i++){
    p.c.globalAlpha=(1-i/5)**2
    p.rim(shadow,x,y,r-(i+.5)*width,width+.14)
   }
   p.c.restore()
   const lip=p.c.createLinearGradient(0,y-r,0,y+r)
   lip.addColorStop(0,'#08090a')
   lip.addColorStop(.62,'#25272a')
   lip.addColorStop(1,'#515355')
   p.rim(lip,x,y,r-.8,.58)
  }
  // The number wheels run behind a stamped opening, with a bright
  // lower bevel and a narrow shadow gap all the way around the drums.
  function windowRim(p,x,y,w,h,bright=false){
   const u=x-w/2,v=y-h/2
   p.fall(bright?'#232321':'#060708',bright?'#b4b1a3':'#515457',u-.8,v-.8,w+1.6,h+1.6,1)
   p.fill('#030405',u,v,w,h,.55)
   p.line(bright?'#e1ddc8':'#616468',[u+.8,v+h+.24,u+w-.8,v+h+.24],.36)
  }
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

  // Both band instruments use rectangular numerals. Keep the broad
  // TP 756 lettering and tall PV lettering independent of system fonts.
  function bandNumber(p,value,x,y,pv=false){
   const stroke=pv?1.29:1.12,w=pv?3.7:4.15,h=pv?8.2:3.85,pitch=pv?6.25:6.17
   const digits=String(value),ink=pv?'#f3efdc':lit
   const shapes={
    0:[0,0,1,0,1,1,0,1,0,0],
    1:[.26,.17,.73,0,.73,1],
    2:pv?[0,.22,0,0,1,0,1,.34,0,.76,0,1,1,1]:[0,0,1,0,1,.49,0,.49,0,1,1,1],
    4:[.8,1,.8,0,.62,0,0,.62,0,.69,1.14,.69],
    6:[1,0,0,0,0,1,1,1,1,.47,0,.47],
    8:[0,.48,1,.48,1,1,0,1,0,0,1,0,1,.48]
   }
   for(let i=0;i<digits.length;i++){
    const u=x+(i-(digits.length-1)/2)*pitch-w/2
    p.ink(ink,shapes[digits[i]].map((v,j)=>j%2?y+(v-.5)*h:u+v*w),stroke)
   }
  }

  const c={k:kit,sheet,ap,needle,counter,lamp,slides,lens,charged:boost,diesel,model,cloth:trim.cloth,lower:trim.lower,upper:trim.upper,vinyl:trim.vinyl,carpet:trim.carpet,paint:color,paintHex:new T.Color(color).getHexString(),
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
    const R=r*1000;sheet.plate(k,2*R,2*R,9,p=>{dial(p,R,R,R);scale(p,R,R,R,{from:0,to:360,low:0,high:12,step:1,every:3,say:v=>v===0?'':v,ink:lit,size:R*.23,number:.74,skip:v=>v===0,thick:.7,thin:.6,long:.12,short:.17});p.text('12',R,R-R*.74,R*.23,lit);if(!plain)p.text('VDO',R,R*1.42,R*.1,'#b8bab4')},0,0,0)
    needle(k,{read:'hours',from:0,to:360,low:0,high:12,len:r*.55,wide:.0022});needle(k,{read:'minutes',from:0,to:360,low:0,high:60,len:r*.86,z:.0032})
   },
   boost(k,r){
    const R=r*1000;sheet.plate(k,2*R,2*R,9,p=>{dial(p,R,R,R,'#121416');p.arc('#7d8a90',R,R,R*.84,-125,-40,R*.1);p.arc('#f0a03c',R,R,R*.84,-40,62,R*.1);p.arc('#ef3b2a',R,R,R*.84,62,125,R*.1);scale(p,R,R,R,{from:-125,to:125,low:-.5,high:1.5,step:.25,every:.5,say:v=>v===.5?'0,5':v===1.5?'1,5':v===-.5?'-0,5':String(v),ink:lit,size:R*.19,number:.5,out:.78,long:.12,short:.07});p.text('TURBO',R,R*1.5,R*.17,lit);p.text('bar',R,R*1.72,R*.14,'#b9bcb6')},0,0,0)
    needle(k,{read:'bar',from:-125,to:125,low:-.5,high:1.5,len:r*.8})
   },
   outside(k,r){
    const R=r*1000;sheet.plate(k,2*R,2*R,9,p=>{dial(p,R,R,R,'#121416');scale(p,R,R,R,{from:-120,to:120,low:-30,high:50,step:5,every:20,mid:10,say:v=>v+10===0?'':v,ink:lit,size:R*.24,number:.62,long:.15});p.text('°C',R,R*1.55,R*.24,lit)},0,0,0)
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
    lens(k,320,131,-.365,.895,z)
    const at=(u,v)=>[X+(u-167)/1000,Y+(71-v)/1000,z+.0008]
    const put=(o,u,v)=>{const [x,y]=at(u,v);needle(k,{...o,x,y,z:z+.0035})}
    const windows=[-106,-85,-64,-43,-22,0,22,47,78,104,125]
    sheet.plate(k,334,142,5.2,(p,w,h)=>{
     p.fall('#24262a','#0c0e10',0,0,w,h,3)
     p.edge('#070809',2,2,w-4,h-4,2,2)
     p.fill('#101214',7,6,w-14,10,1)
     for(const [a,r] of [[x-d,40],[x,50],[x+d,40]]){
      dial(p,a,y,r,'#141619')
      for(const s of [-1,1]){
       const u=a+13*s
       p.disc('#08090a',u,y,1.55).disc('#36383c',u,y,1.12)
       p.line('#0a0b0c',[u-.66,y+.49,u+.66,y-.49],.38)
      }
     }
     const red=diesel?5000:6000,lo=-126,hi=115,start=mix(lo,hi,red/7000)
     p.arc('#e44526',x-d,y,27.7,start,hi,5.5)
     scale(p,x-d,y,40,{from:lo,to:hi,low:0,high:7000,step:500,every:1000,say:v=>v/1000,ink:lit,size:7.9,number:.854,out:.759,long:.14,short:.094,wide:.88,thick:1.04,thin:.65,skip:v=>v>=red})
     p.text('1/min x 1000',x-d,y+27,3.6,lit)
     scale(p,x,y,50,{from:-137,to:137,low:20,high:200,step:10,every:20,ink:lit,size:8.45,number:.865,out:.756,long:.128,short:.084,wide:.8,thick:1.05,thin:.67})
     p.text('K 6091',x,y+34,3.7,lit)
     p.text('km/h',x,y+40,5.1,lit)
     windowRim(p,x,y-12,46,9.7)
     windowRim(p,x,y+14,32,8.9)
     const cx=x+d
     for(const s of [-1,1]){
      const a=s*90-26,b=s*90+26
      p.arc(lit,cx,y,33,a,b,6.2)
      p.arc('#090b0c',cx,y,33,a+1,b-1,4.8)
      p.arc('#ef431e',cx,y,33,b-(s<0?11:10),b-1,4.8)
      p.sign(s<0?'temp':'pump',cx+s*16,y-20,1.25,lit)
      p.solid(p.lit?'#000':'#25282a',[x+s*48,23,x+s*54,23,x+s*54,21,x+s*60,25,x+s*54,29,x+s*54,27,x+s*48,27])
     }
     p.text('VOLVO',cx,y+32,5.2,lit,{font:serif,wide:1.22,weight:700})
     windows.forEach((u,i)=>{
      const w=i===7||i===8?29:19
      p.fall('#17191b','#0b0c0d',x+u-w/2,119,w,14,1).edge('#323439',x+u-w/2,119,w,14,1,.42)
     })
     // TP 2730, p. 8. Choke, failed bulb and overdrive lockout
     // share the row with the charging, oil and braking warnings.
     if(!p.lit){
      const choke=x+windows[1],bulb=x+windows[9],od=x+windows[10],faint='#55585a'
      p.line(faint,[choke-4,122,choke-4,130],.65)
      p.line(faint,[choke+4,122,choke+4,130],.65)
      p.line(faint,[choke-3,124,choke+3,128],1)
      p.rim(faint,bulb,125,2.9,.65)
      p.line(faint,[bulb-1.6,129,bulb+1.6,129],.85)
      for(const sign of [-1,1])p.line(faint,[bulb-4,126+sign*4,bulb+4,126-sign*4],.65)
      if(!diesel)p.line(faint,[od-3.5,125,od,122,od+3.5,125,od+1.3,125,od+1.3,130,od-1.3,130,od-1.3,125,od-3.5,125],.7)
     }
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
    cell(8,'start','brake','#ff4030')
    c.squareTurns(k,at,x,54,25)
   },
   gauges700(k,z){
    const X=-.362,Y=.888
    lens(k,408,132,X,Y,z)
    sheet.plate(k,412,136,4.9,(p,w,h)=>{
     p.fall('#1d2024','#111315',0,0,w,h,2)
     p.edge('#090a0c',1,1,w-2,h-2,2,1.6)
     const x=206,y=61,t={wide:1.12,weight:600}
     p.line('#0a0b0c',[60,0,60,h],.8);p.line('#0a0b0c',[w-60,0,w-60,h],.8);p.line('#0a0b0c',[0,60,60,60],.8);p.line('#0a0b0c',[w-60,60,w,60],.8)
     // MY87 GLE in the Volvo sales brochure, p.14. The clock has
     // only four numerals and the tachometer sits on the right.
     for(const [u,r] of [[-86,38],[0,45],[86,38]]){
      dial(p,x+u,y,r,'#15181b')
     }
     const ivory=p.lit?'#a5ebce':lit
     scale(p,x-86,y,37,{from:30,to:360,low:1,high:12,step:1,every:3,say:v=>v||12,skip:v=>v%3===0,ink:ivory,size:7.4,number:.795,short:.15,thin:.8,wide:1.1})
     scale(p,x,y,45,{from:-134,to:136,low:20,high:220,step:10,every:20,ink:ivory,size:7.65,number:.85,out:.704,long:.13,short:.085,thick:1,thin:.6,wide:.94});p.ink('#ff3a2c',[...p.spot(x,y,31.7,-134+30*1.35),...p.spot(x,y,27.5,-134+30*1.35)],1)
     p.text('km/h',x,y+36.5,5.5,ivory,t)
     windowRim(p,x,y-12.3,37,7.4)
     windowRim(p,x+3.5,y+12.2,29,7.4)
     p.arc('#e63729',x+86,y,26,mix(-120.5,121.5,6/7),121.5,4.4)
     scale(p,x+86,y,38,{from:-120.5,to:121.5,low:0,high:7,step:.5,every:1,ink:ivory,size:7.2,number:.85,out:.68,long:.15,short:.12,wide:1.12});p.text('1/min×1000',x+86,y+26,4,ivory,t)
     // Fuel below on the left, coolant on the right; the air outside, or boost, above.
     for(const [u,name] of [[31,'pump'],[w-31,'temp']]){
      dial(p,u,91,27,'#181b1e')
      p.arc(ivory,u,105,24,-52,52,1)
      for(const a of [-52,0,52])p.ink(ivory,[...p.spot(u,105,26,a),...p.spot(u,105,22.3,a)],1)
      p.arc('#ff3a2c',u,105,24,name==='pump'?-52:43,name==='pump'?-43:52,3.6)
      p.sign(name,u+(name==='pump'?12:-12),104,1.12,ivory)
     }
     if(!boost){
      windowRim(p,31,29,44,23)
      p.fall('#060b08','#17251b',10,19,42,21,1)
      p.text('-6 °C',31,29,9.2,'#86ce91',{font:square,weight:700})
     }
     p.fill('#17191b',w-54,8,46,44,2)
     // The trip reset interrupts the strip. Oil and alternator sit
     // together on the left, the brake warnings on the right.
     const labels=['','service','','','oil','battery','beam','','','brake','hand','','wiper','','belt']
     for(const [i,name] of labels.entries()){
      if(i===7)continue
      const u=x-118.5+i*15.9
      p.fall('#1b1e21','#111315',u,y+48,13.8,11.5,.4).edge('#0a0b0c',u,y+48,13.8,11.5,.4,.5)
      if(name==='service'){
       p.text('SER',u+6.9,y+51.5,3.8,'#56585b',{dark:true})
       p.text('VICE',u+6.9,y+56,3.8,'#56585b',{dark:true})
      }else if(name&&!p.lit)p.sign(name,u+6.9,y+53.7,1.36,'#515355')
     }
     for(const s of [-1,1])p.solid(p.lit?'#000':'#2b3033',[x+s*45,y-41,x+s*50,y-41,x+s*50,y-44,x+s*56,y-38,x+s*50,y-32,x+s*50,y-35,x+s*45,y-35])
     cover(p,w,h)
    },X,Y,z)
    const at=(u,v)=>[X+(u-206)/1000,Y+(68-v)/1000,z+.0006],put=(o,u,v)=>{const [x,y]=at(u,v);needle(k,{...o,x,y,z:z+.0035})}
    for(const [u,r] of [[120,.038],[206,.045],[292,.038]])k.ring('hard',0x0a0c0e,...at(u,61),r,.0012)
    for(const u of [31,381]){
     const [x,y]=at(u,124)
     k.ring('hard',0x0d0f11,...at(u,91),.027,.001)
     k.box('hard',0x22252a,x,y,z+.003,.049,.015,.006,.001)
     k.box('hard',0x0d0f11,x,y,z+.006,.046,.012,.002,.001)
     k.cyl('hard',0x0c0d0e,x,y,z+.009,.004,.014)
    }
    put({read:'hours',from:0,to:360,low:0,high:12,len:.02,wide:.0024},120,61);put({read:'minutes',from:0,to:360,low:0,high:60,len:.0275,hub:.0066},120,61)
    put({read:'kmh',from:-134,to:136,low:20,high:220,len:.0345,tail:.0075,hub:.0068,wide:.0022,stop:true},206,61);put({read:'rpm',from:-120.5,to:121.5,low:0,high:7000,len:.028,tail:.0075,hub:.0066,wide:.0021},292,61)
    put({read:'fuel',from:-52,to:52,low:0,high:1,len:.024,hub:.0045},31,105);put({read:'temp',from:-52,to:52,low:0,high:1,len:.024,hub:.0045},381,105)
    if(boost)k.at(...at(31,29).map((v,i)=>i===2?z+.0006:v),0,0,0,()=>c.boost(k,.0196))
    counter(k,'km',6,35,6.4,...at(206,48.7));counter(k,'trip',4,27,6.4,...at(209.5,73.2),{tenths:true})
    k.at(...at(206,115),0,0,0,()=>{k.cyl('hard',0x0c0d0f,0,0,.004,.0032,.01);k.cyl('metal',0xe0e3e4,0,0,.0095,.0017,.001)})
    const cell=(i,on_,name,color)=>{const [x,y,zz]=at(206-118.5+i*15.9+6.9,114.7);lamp(k,on_,name,color,x,y,zz,13.4,11)}
    cell(4,'start','oil','#ff3b2c');cell(5,'start','battery','#ff3b2c');cell(6,'high','beam','#4aa2ff')
    cell(9,'start','brake','#ff3b2c');cell(10,'hand','hand','#ff3b2c');cell(14,'belt','belt','#ff3b2c')
    c.squareTurns(k,at,206,50.5,23)
   },
   gauges900(k,z,X){
    // MY95 instrument drawing 1:2. The two small gauges sit lower than
    // the clock and tach, both of which share the speedometer centreline.
    const Y=.893,at=(u,v)=>[X+(u-206)/1000,Y+(71-v)/1000,z+.0006]
    lens(k,408,138,X,Y,z)
    const put=(o,u,v)=>{const [x,y]=at(u,v);needle(k,{...o,x,y,z:z+.0035})}
    const cells=[[0,'start','engine','#ffa02e'],[6,'start','battery','#ff3b2c'],[7,'start','oil','#ff3b2c'],
     [8,'high','beam','#4aa2ff'],[10,'hand','hand','#ff3b2c'],[15,'belt','belt','#ff3b2c']]
    sheet.plate(k,412,142,4.9,(p,w,h)=>{
     const lit=p.lit?'#d7e8ad':'#f1f2ec'
     p.fall('#151619','#27292b',0,0,w,h,2)
     for(const [u,v,r] of [[30,88,18.5],[94,68,41],[206,68,55],[318,68,41],[382,88,18.5]]){
      dial(p,u,v,r,'#202225')
     }
     // A flat chord at the foot of the speedometer leaves the warning strip clear.
     p.fall('#222426','#252729',166,109,80,14.5)
     p.line('#090a0d',[169,109,243,109],1.25)
     // Four printed numerals, eight slim marks and two live hands.
     for(let i=1;i<=12;i++){
      if(i%3)p.ink(lit,[...p.spot(94,68,37,i*30),...p.spot(94,68,30,i*30)],.86)
      else p.text(String(i),...p.spot(94,68,34,i*30),8.4,lit,{weight:500})
     }
     scale(p,206,68,55,{from:-133,to:133,low:0,high:240,step:10,every:20,mid:10,ink:lit,size:8.05,number:.847,out:.71,long:.15,short:.065,thick:1,thin:.66,weight:500,wide:.95})
     const fifty=mix(-133,133,50/240)
     p.ink('#fa4433',[...p.spot(206,68,40,fifty),...p.spot(206,68,33,fifty)],1.1)
     p.text('km/h',206,101,5.3,lit,{weight:500})
     windowRim(p,206,49,37,8)
     windowRim(p,206,86,32,8)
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
     for(let i=0;i<16;i++)p.fall('#131417','#1e2022',40+i*20.8,123,19.9,14,1)
     if(!p.lit)for(const [i,,name] of cells)
      p.sign(name,50+i*20.8,130,1.5,'#404246')
     for(const s of [-1,1])p.solid(p.lit?'#000':'#13181a',[206+s*56,24,206+s*63,24,206+s*63,20,206+s*70,27,206+s*63,34,206+s*63,30,206+s*56,30])
     cover(p,w,h)
    },X,Y,z)
    // Separate the recess of each instrument from the moulded mask.
    for(const [u,v,r] of [[30,88,19],[94,68,41.6],[318,68,41.6],[382,88,19]]){
     k.ring('hard',0x101114,...at(u,v),r/1000,.00085)
    }
    const angle=Math.acos(-41/55.6)
    k.add('hard',0x101114,new T.TorusGeometry(.0556,.00085,6,48,angle*2),...at(206,68),0,0,PI/2-angle)
    k.box('hard',0x101114,...at(206,109),.075,.0016,.0014)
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
    for(const [i,on_,name,color] of cells)lamp(k,on_,name,color,...at(50+i*20.8,130),18,12)
    for(const s of [-1,1])lamp(k,s<0?'left':'right','turn','#42e07c',...at(206+s*63,27),14,12)
   },
   gauges850(k,z,X){
    // VDO metric cluster. The upper distance drum and the eight on the
    // tach distinguish this unit from the contemporary Yazaki version.
    const Y=.866,at=(u,v)=>[X+(u-178)/1000,Y-.015+(81-v)/1000,z+.0006]
    lens(k,352,152,X,Y-.015,z)
    const put=(o,u,v)=>{const [x,y]=at(u,v);needle(k,{...o,x,y,z:z+.0035})}
    const hood=[[-.18,-.073],[-.18,.01],[-.175,.031],[-.147,.059],[-.132,.066],[-.105,.069],[0,.07],[.105,.069],[.132,.066],[.147,.059],[.175,.031],[.18,.01],[.18,-.073]]
    k.skin('hard',0x101215,[[0,0],[.014,.006],[.023,.009],[.027,.013]].map(([d,h])=>
     hood.map(([u,v])=>[X+u*(1+d),Y+v+h,z+d])))
    const cells=[[18,125.5,'start','oil','#ff3b2c'],[34,125.5,'start','battery','#ff3b2c'],
     [18,137.5,'hand','hand','#ff3b2c'],[50,137.5,'belt','belt','#ff3b2c'],
     [274,125.5,'high','beam','#4aa2ff'],[306,137.5,'start','engine','#ffa02e']]
    sheet.plate(k,356,162,4.9,(p,w,h)=>{
     p.fall('#16181a','#232529',0,0,w,h,3);const x=178
     for(const [u,v,r] of [[81,72,40],[178,64,52],[278,72,40]]){
      dial(p,u,v,r,'#1e2023')
     }
     // The three apertures in the VDO mask have level, flat lower edges.
     for(const [u,v,r] of [[81,72,40],[178,64,52],[278,72,40]]){
      const span=Math.sqrt(r*r-(104-v)**2)
      p.fall('#1e2023','#202226',u-span-1,104,2*span+2,13)
      p.line('#0a0c0e',[u-span,104,u+span,104],1.1)
     }
     scale(p,x,64,52,{from:-131,to:130,low:0,high:240,step:10,every:20,ink:lit,size:7.6,number:.731,out:.96,long:.111,short:.078,thick:1.08,thin:.65,weight:500,wide:.92})
     p.text('km/h',x,96,4.7,lit)
     windowRim(p,x,51,31,7)
     windowRim(p,x,78,27,7)
     const a=v=>mix(-122,121,v/8)
     for(let v=6.3;v<7;v+=.18)p.arc('#ff3a24',278,72,36.5,a(v),a(v+.1),3.7)
     p.arc('#ff3a24',278,72,36.5,a(7),a(8),3.7)
     scale(p,278,72,40,{from:-122,to:121,low:0,high:8,step:.5,every:1,ink:lit,size:7.8,number:.74,out:.965,long:.125,short:.094,weight:500})
     p.text('×1000 r/min',278,96,4.1,lit)
     // These pointers swing outwards. Normal temperature is at 3 o'clock.
     p.arc(lit,68,73,18.75,-130,-60,.8)
     for(const [i,v] of [10,30,50,70].entries()){
      const b=-130+i*70/3
      p.ink(lit,[...p.spot(68,73,20.15,b),...p.spot(68,73,17.4,b)],.8)
      p.text(String(v),...p.spot(68,73,22.95,b),5.1,lit,{wide:.81,weight:500})
     }
     p.arc('#f43f29',68,73,18.75,-130,-124,2.1)
     p.arc(lit,94,73,22,55,125,.8)
     for(const a of [55,125])p.ink(lit,[...p.spot(94,73,24,a),...p.spot(94,73,20,a)],.9)
     p.arc('#ff3a24',94,73,22,55,64,2.6)
     p.sign('pump',58,52,1.12,lit);p.sign('temp',105,52,1.12,lit)
     // Two five-column warning panels flank the clock.
     p.line('#0a0b0d',[2,115,w-2,115],1.4)
     p.edge('#0b0c0d',x-69,118,148,26,3,.8)
     p.fill('#191c1e',x-40,121,82,17,1.3);p.edge('#0a0b0c',x-40,121,82,17,1.3,.65)
     p.sign('sun',x+51,130,.92,lit);p.disc('#73342d',x+58,130,1.75)
     windowRim(p,x+1,129.5,32,15)
     p.text('h',x-54,127,5.4,lit);p.text('m',x-54,136,5.4,lit);for(const v of [127,136])p.disc('#08090a',x-61,v,2.2)
     for(const u of [10,266]){
      p.fill('#111214',u,119,80,25,1.6)
      for(let j=0;j<10;j++)p.fall('#141618','#1d1f22',u+.8+(j%5)*15.8,j<5?120:132,15,11.1,1)
     }
     if(!p.lit)for(const [u,v,,name] of cells)
      p.sign(name,u,v,1.24,'#383a3d')
     for(const s of [-1,1])p.solid(p.lit?'#000':'#121619',[x+s*49,32,x+s*55,32,x+s*55,29,x+s*61,35,x+s*55,41,x+s*55,38,x+s*49,38])
     cover(p,w,h)
    },X,Y-.015,z)
    for(const [u,v,r] of [[81,72,40],[178,64,52],[278,72,40]]){
     const angle=Math.acos((v-104)/r)
     k.add('hard',0x101114,new T.TorusGeometry(r/1000,.0007,6,44,angle*2),...at(u,v),0,0,PI/2-angle)
     k.box('hard',0x101114,...at(u,104),2*r*sin(angle)/1000,.0013,.0013)
    }
    // Share the small changing atlas with the two distance drums.
    lcd={minute:-1,room:odo.plate(k,30,13,4,p=>digitalTime(p,0),...at(179,129.5))}
    // Trip reset and clock setting buttons project through the clear cover.
    for(const [u,v,r] of [[124,102,.004],[230,102,.0035],[117,127,.0019],[117,136,.0019]]){
     k.at(...at(u,v),0,0,0,()=>{
      k.cyl('hard',0x101115,0,0,r*1.6,r*.82,r*3.2)
      k.cyl('hard',0x292b2f,0,0,r*3.25,r,r*.8)
     })
    }
    put({read:'kmh',from:-131,to:130,low:0,high:240,len:.0465,tail:.004,hub:.0062,wide:.002},178,64)
    put({read:'rpm',from:-122,to:121,low:0,high:8000,len:.0355,tail:.004,hub:.0062,wide:.002},278,72)
    put({read:'fuel',from:-130,to:-60,low:0,high:1,len:.0195,hub:.005},68,73)
    put({read:'temp',from:125,to:55,low:0,high:1,len:.0215,hub:.005},94,73)
    counter(k,'km',6,29,5.8,...at(178,51));counter(k,'trip',4,25,5.8,...at(178,78),{tenths:true})
    for(const [u,v,on_,name,color] of cells)lamp(k,on_,name,color,...at(u,v),15,10)
    for(const s of [-1,1])lamp(k,s<0?'left':'right','turn','#42e07c',...at(178+s*55,35),12,10)
   },
   // Both generations use a band. The separate white arrow on the 140
   // marks a speed chosen by the driver, not the car's current speed.
   ribbon140(k,X){
    const at=(u,v)=>[X+(u-144)/1000,.004+(48-v)/1000,.002]
    const u=v=>19+v*1.12,warning=u(110)
    lens(k,282,93,X,.004,.0014)
    k.box('hard',0x090a0b,X,.004,-.004,.294,.1,.01,.004)
    k.box('metal',0xb6b7b4,X,.046,.002,.285,.0015,.002)
    sheet.plate(k,288,96,7,(p,w,h)=>{
     p.fall('#242526','#0c0d0f',0,0,w,h,3)
     p.fall('#060708','#2c2e31',12,12,264,30,1)
     p.fall('#040506','#16171a',18,32,228,10)
     p.line('#666865',[18,42,246,42],.42)
     p.edge('#343538',12,12,264,30,1,.55)
     p.fill('#0a0a0a',15,89,258,4)
     p.line('#929595',[14,91,274,91],1.2)
     for(let v=20;v<=200;v+=10){
      p.ink(lit,[u(v),26,u(v),v%20?29.6:31],v%20?.72:1.28)
      if(v%20===0)bandNumber(p,v,u(v),20.4)
     }
     p.text('KM/H',265,37,4.3,lit,{font:square,wide:1.2})
     p.fall('#070809','#222427',13,43,262,10)
     for(let j=0;j<5;j++)p.line('#363739',[14,44+j*1.8,274,44+j*1.8],.45)
     for(const [x,t] of [[21,'TANK'],[65,'TEMP']]){
      const fuel=t==='TANK'
      windowRim(p,x+18,64,36,16)
      p.ink('#287950',[x+3,63,x+33,63],3.6)
      p.ink('#b2382b',fuel?[x+3,63,x+9,63]:[x+28,63,x+33,63],3.6)
      if(!fuel)for(let j=28;j<=31;j+=1.3)p.ink('#eeb8a1',[x+j,64.7,x+j+1.9,61.3],.38)
      p.ink(lit,[x+3,61,x+33,61,x+33,65,x+3,65],.38,true)
      for(const j of fuel?[9,21]:[9,28])p.ink(lit,[x+j,61,x+j,65],.46)
      p.text(t,x+18,68.7,4.3,lit,{font:square,wide:1.22})
      for(const [j,m] of fuel?[[3,'0'],[9,'R'],[21,'1/2'],[33,'F']]:[[3,'C'],[33,'H']])p.text(m,x+j,58.9,3.7,lit)
     }
     p.fall('#4e4e4c','#161819',189,55,81,17,1)
     p.edge('#07080a',189,55,81,17,1,.8)
     windowRim(p,211,63.5,40.5,10.6)
     windowRim(p,252,63.5,29.5,10.6)
     windowRim(p,144,82.5,66,13)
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
     for(let i=0;i<12;i++){
      const a=i*PI/6
      k.box('hard',0x202226,.0068*cos(a),.0068*sin(a),.007,.001,.0012,.011,0,0,0,a)
     }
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
    const at=(u,v)=>[X+(u-144)/1000,Y+(38-v)/1000,.0017],u=v=>45+v*1.05
    lens(k,235,29,X,Y+.0205,.0008)
    sheet.plate(k,288,76,7,p=>{
     const metal=[35,0,253,0,282,76,6,76],glass=[40,3,248,3,262,32,26,32]
     p.solid(p.lit?'#000':'#72716b',metal)
     p.solid(p.lit?'#000':'#101114',glass)
     p.line('#393934',[...glass,40,3],1.4)
     p.line('#bbbcb6',[26,33,262,33],.8)
     p.fall('#030405','#1c1b19',44,23,193,8)
     const ivory='#f3efdc'
     p.text('VDO',38,26.5,3.8,ivory,{wide:1.18,font:square})
     p.text('km/h',248,26.5,4.9,ivory,{font:square})
     // The red triangle stays between 40 and 60 even at rest. Only the
     // horizontal ribbon moves (1964 Swedish cluster close-up).
     const limit=u(50)
     p.solid('#e35436',[limit-3.5,4,limit+3.5,4,limit,15])
     for(let v=20;v<=180;v+=10){
      p.ink(ivory,[u(v),17,u(v),v%20?20.3:21.8],v%20?1:1.9)
      if(v%20===0)bandNumber(p,v,u(v),10.6,true)
     }
     for(const [x,t] of [[16,'TEMP'],[234,'BENSIN']]){
      const temp=t==='TEMP'
      const bezel=temp?[x+4,49,x+38,49,x+36,66,x-2,66]:[x,49,x+34,49,x+40,66,x+2,66]
      p.line('#ccc8b7',bezel,1.5,true)
      p.solid(p.lit?'#000':'#101214',bezel)
      p.line('#34332e',bezel.slice(0,4),1.1)
      p.text(t,x+19,62.7,4.4,lit)
      for(const [j,label] of temp?[[7,'K'],[31,'V']]:[[6,'T'],[19,'½'],[32,'F']])
       p.text(label,x+j,51.9,3.6,lit,{font:square})
      p.ink('#669665',[x+6,56.5,x+32,56.5],3.7)
      p.ink('#c6c19d',temp?[x+26,56.5,x+32,56.5]:[x+6,56.5,x+12,56.5],3.7)
      for(const j of [12,19,26])p.ink(lit,[x+j,54.8,x+j,58.2],.55)
     }
     for(const x of [104,184])windowRim(p,x,57.5,37,14,true)
     if(!p.lit){
      p.solid('rgba(158,183,196,.09)',[40,3,248,3,253,13,35,13])
      p.line('#cdcabc',[26,33,262,33],.8)
     }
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
   // The hinge belongs to the fixed column, not to the steering wheel.
   // Keep the legends on the same atlas as the rest of the dashboard.
   turnStalk(k,x,y,z,draw){
    c.hinge(k,x,y,z,draw,'signal')
   },
   hinge(k,x,y,z,draw,control){
    const hinge=new T.Group(),lever=new T.Group(),q=new Kit({coarse,dress})
    k.frame.clone().multiply(new T.Matrix4().makeTranslation(x,y,z)).decompose(hinge.position,hinge.quaternion,hinge.scale)
    root.add(hinge);hinge.add(lever)
    const start=sheet.plates.length
    q.at(-x,-y,-z,0,0,0,()=>draw(q))
    q.build(lever)
    stalks[control]={lever,labels:sheet.plates.splice(start)}
   },
   column({x,y,z,tilt,r,stalk,none,single=false}){
    c.hub={x,y,z,tilt,r}
    if(none)return
    const estate=[245,745,945,855].includes(model),two=model===244||model===245,eight=model===850||model===855
    kit.at(x,y,z,tilt,0,0,()=>{
     kit.cyl('hard',0x141619,0,0,-.073,.038,.138,'z',.031)
     kit.cyl('hard',0x222427,0,0,-.041,.036,.006)
     const dy=eight?-.023:0
     for(const side of single?[-1]:[-1,1]){
      const left=side<0,rear=estate&&!left,pivot=.034,end=two?.216:eight?.226:.222
      kit.box('hard',0x0d0e10,side*.038,0,-.102,.021,.036,.036,.007)
      c.hinge(kit,side*pivot,0,-.102,q=>{
       q.tube('hard',stalk,[[side*pivot,0,-.102],[side*.088,.022+dy,-.098],[side*.145,.047+dy,-.088]],.0062)
       // Slight taper, bevelled tip and parting line around the grip.
       const len=.088,h=two?.009:eight?.011:.0095
       q.at(side*(end-len/2),.052+dy,-.085,0,0,side*(two?.165:.085),()=>{
        const edge=(u,depth)=>[side*u,h*(u<0?.73:1)*depth]
        const outline=[edge(-.044,-1),edge(.039,-1),edge(.044,-.71),edge(.044,.69),edge(.039,1),edge(-.044,1)]
        q.slab('hard',stalk,outline,-.009,.015,.0018)
        q.box('hard',0x0a0c0e,0,-h*.83,.0002,len-.008,.00085,.015)
        const W=72,H=two?12:14
        sheet.plate(q,W,H,5,p=>{
         // Unlit white silkscreen, seen only in reflected light.
         if(p.lit)return
         const ink='#deded7',mid=H/2
         if(left){
          p.sign('beam',13,mid,1.26,ink)
          p.ink(ink,[21,1.7,21,H-1.7],.65)
          p.sign('turn',30,mid,1.27,ink)
          if(model===1201){
           p.ink(ink,[39,1.7,39,H-1.7],.65)
           p.sign('wiper',48,mid,1.2,ink)
           p.sign('washer',62,mid,1.1,ink)
          }
         }else{
          const a=rear?23:46
          p.sign('wiper',a,mid,1.2,ink)
          p.ink(ink,[a+7,1.7,a+7,H-1.7],.65)
          p.sign('washer',a+14,mid,1.1,ink)
          if(rear)p.sign('tailWiper',67,mid,.94,ink)
         }
        },0,0,.00815)
        if(rear){
         // The tailgate wiper switch is separate from the washer push-cap.
         q.box('hard',0x07080a,.016,0,.0082,.021,h*1.65,.004,.001)
         for(let j=-5;j<=5;j++)q.box('hard',j===0?0xc0c1b9:0x36393b,.016+j*.00158,0,.0105,.00085,h*1.46,.001)
         q.cyl('hard',0x222529,.044,0,0,.006,.005,'x')
         q.cyl('hard',0xc2c5bd,.0467,0,0,.0013,.0008,'x')
        }else q.box('hard',two?0x393c40:0x111315,side*.04,0,.0078,.006,h*1.4,.0016,.0006)
       })
      },left?'signal':'wiper')
     }
    })
   },
   doors({colour,inlay,style,belt,upper=colour}){
    const [xb]=ap.side,card=xb-.068,front=ap.bPost?min(-.74,ap.low[2]+.018):-.74,end=.62
    for(const s of [-1,1]){
     const line=(rows,kind,col)=>kit.skin(kind,col,[front,-.6,-.2,.2,end].map(z=>rows.map(([x,y])=>[s*x,y,z])))
     // The upper edge by the glass, the card, and what belongs on it.
     line([[xb+.004,belt+.004],[xb-.016,belt+.008],[xb-.042,belt+.002],[card+.004,belt-.03],[card,belt-.075]],style===544?'lacquer':'soft',upper)
     kit.box('hard',0x08090a,s*(xb-.008),belt+.008,(front+end)/2,.012,.012,end-front-.02,.003)
     // Return the window seal down the outside of the door. It also
     // covers the cut edge of the exterior skin in a sideways glance.
     line([[xb-.008,belt+.008],[xb+.006,belt+.01],[xb+.048,belt-.001],[xb+.056,belt-.026]],'hard',0x101113)
     kit.tube('soft',upper,[[s*(card+.006),belt-.054,front],[s*(card+.006),belt-.054,end]],.002)
     line([[card,belt-.075],[card-.002,.72],[card+.002,.5],[card+.006,.3]],'soft',colour)
     const X=s*(card-.006),turned=s<0?PI/2:-PI/2
     kit.at(X,0,0,0,turned,0,()=>{
      // Along the door: u grows towards the front on the left side. y is up.
      const f=-s,at=z=>-f*z
      const inset=(u,y,w,h,tone)=>{
       kit.box('hard',0x101114,at(u),y,.001,w+.009,h+.01,.009,.004)
       kit.box('cloth',tone,at(u),y,.005,w,h,.008,.003)
      }
      const pull=(u,y,metal)=>{
       kit.box(metal?'metal':'hard',metal?0xc2c5c6:0x25282b,at(u),y,.012,.124,.062,.015,.006)
       kit.box('hard',0x090a0b,at(u),y,.019,.106,.047,.006,.003)
       kit.box(metal?'metal':'dull',metal?0xd1d3d5:0x747574,at(u-.012),y,.024,.014,.038,.011,.003,0,0,f*.22)
      }
      if(style===240){
       inset(-.052,.681,.885,.286,inlay)
       pull(-.095,.774,false)
       // Early 240 front speaker and metal trim ring.
       const u=at(-.376)
       kit.box('hard',0x191b1d,u,.758,.013,.141,.129,.013,.005)
       kit.cyl('hard',0x0b0c0d,u,.758,.019,.057,.006)
       kit.ring('dull',0xa59f94,u,.758,.023,.054,.003)
       kit.cyl('hard',0x212327,u,.758,.023,.043,.004)
       kit.cyl('hard',0x101214,u,.758,.026,.016,.004)
       for(let j=-9;j<=9;j++)kit.box('hard',0x303235,u,.758+.005*j,.029,2*Math.sqrt(.049**2-(.005*j)**2),.0014,.002)
       // The winder pivots just below the speaker, clear of the pull.
       kit.cyl('hard',0x131518,u,.638,.014,.024,.016)
       kit.cyl('soft',colour,u,.638,.026,.018,.012)
       kit.tube('soft',colour,[[u,.638,.026],[at(-.336),.626,.031],[at(-.292),.611,.032]],.014)
       kit.cyl('hard',0x101214,at(-.292),.611,.046,.014,.036)
       kit.cyl('soft',colour,at(-.292),.611,.061,.017,.012)
       kit.box('soft',colour,at(.065),.65,.042,.402,.068,.084,.013)
       kit.box('hard',0x222326,at(.065),.65,.084,.358,.041,.004,.002)
       for(const off of [-.134,.134])kit.cyl('hard',0x0b0c0d,at(.065+off),.65,.087,.007,.004)
       kit.tube('soft',colour,[[at(-.246),.791,.009],[at(-.244),.787,.046],[at(-.13),.657,.061],[at(-.107),.65,.064]],.018)
       kit.box('dull',0x878887,at(.02),.555,.006,.98,.004,.005,.0015)
       kit.box('soft',colour,at(.02),.44,.023,.98,.18,.052,.016)
       kit.box('hard',0x090a0b,at(.02),.524,.036,.94,.012,.03,.004)
      }
      if(style===740||style===940){
       const seven=style===740
       inset(.05,.761,.778,.104,inlay)
       kit.box('soft',colour,at(.066),.636,.03,.86,.143,.066,.015)
       kit.box('hard',0x131518,at(-.44),.641,.034,.165,.142,.06,.007)
       for(let i=-11;i<=11;i++){
        kit.box('hard',seven?0x303338:0x25282a,at(-.44+i*.0066),.641,.065,.0033,.127,.005,.001)
       }
       // The side window demister is let into the top of the door.
       kit.box('hard',0x141619,at(-.426),belt+.006,-.031,.126,.005,.022,.001)
       for(let j=-3;j<=3;j++)kit.box('soft',upper,at(-.426+j*.016),belt+.009,-.031,.003,.003,.021,0,0,.24)
       // Four window keys and the safety switch on the driver's armrest.
       kit.box('hard',0x121416,at(-.102),.708,.039,.368,.012,.062,.004)
       kit.box('hard',0x090a0b,at(-.004),.713,.04,.127,.012,.041,.004)
       kit.box('hard',0x34363a,at(-.043),.724,.04,.038,.022,.03,.005,0,0,-.28*f)
       const keys=s<0?5:1
       for(let i=0;i<keys;i++){
        const u=at(-.25+Math.floor(i/2)*.036),d=.026+(i%2)*.025
        kit.box('hard',0x303336,u,.718,d,.029,.009,.02,.002,0,0,f*.13)
        kit.box('hard',0x8c918f,u+f*.009,.724,d,.0018,.001,.012)
       }
       kit.box('soft',colour,at(-.08),.482,.025,.85,.132,.065,.013)
       kit.box('hard',0x0f1113,at(-.18),.544,.039,.593,.018,.036,.006)
      }
      if(style===850){
       // Recessed textile insert, inset latch, front grille and map pocket.
       const shape=[[-.36,.836],[.343,.836],[.294,.714],[-.278,.714]]
       const outline=shape.map(([u,y])=>[at(u),y])
       kit.slab('hard',0x212428,outline,0,.004,.004)
       kit.slab('cloth',inlay,outline.map(([u,y])=>[u*.967,.775+(y-.775)*.91]),.004,.005,.003)
       for(let j=-7;j<=7;j++)kit.box('cloth',colour,at(j*.033),.775,.0093,.001,.098,.001,0,0,0,.06*sin(j))
       kit.box('soft',colour,at(.012),.651,.034,.765,.127,.073,.021)
       kit.box('hard',0x25272a,at(-.125),.711,.042,.144,.012,.052,.005)
       kit.box('hard',0x0d0e10,at(-.125),.718,.042,.125,.006,.035,.002)
       kit.box('hard',0x393c3f,at(-.156),.722,.041,.043,.018,.026,.006,0,0,-f*.26)
       kit.box('hard',0x282b30,at(-.46),.751,.018,.152,.168,.03,.012)
       for(let j=-11;j<=11;j++){
        const w=.135-.043*(j/11)**4
        kit.box('soft',upper,at(-.46),.751+j*.006,.035,w,.0028,.006,.001)
       }
       kit.box('carpet',c.carpet,at(-.024),.472,.024,.972,.162,.059,.02)
       kit.box('hard',0x0e1012,at(-.335),.543,.033,.31,.043,.047,.011)
      }
      if(style===140){for(let i=0;i<8;i++)kit.box('hard',0x08090a,at(0),.84-i*.026,.0045,1.16,.0018,.002);kit.box('metal',0xcfd3d5,at(0),.868,.006,1.2,.005,.005,.0015);kit.tube('soft',0x17181b,[[at(-.27),.83,.012],[at(-.24),.8,.045],[at(-.18),.74,.055]],.014);kit.box('soft',0x17181b,at(-.02),.728,.034,.34,.034,.055,.014)
       kit.box('metal',0xcfd3d5,at(-.1),.812,.005,.104,.055,.006,.012);kit.box('hard',0x050607,at(-.1),.812,.0075,.09,.042,.005,.009);kit.box('metal',0xcfd3d5,at(0),.5,.006,1.1,.004,.004,.001);kit.cyl('metal',0xcfd3d5,at(-.32),.62,.016,.016,.02);kit.cyl('hard',0x191a1c,at(-.23),.67,.048,.011,.026);kit.tube('metal',0xcfd3d5,[[at(-.32),.62,.03],[at(-.27),.65,.036],[at(-.23),.67,.034]],.006)}
      if(style===544){for(let i=0;i<3;i++)kit.box('hard',0x6d150f,at(0),.76-i*.045,.004,1.0,.0014,.0016);kit.box('metal',0xcfd3d5,at(0),.6,.005,1.02,.006,.005,.002);kit.box('metal',0xcfd3d5,at(-.2),.875,.022,.11,.017,.012,.005);kit.cyl('metal',0xcfd3d5,at(-.25),.875,.01,.016,.02);kit.cyl('metal',0xcfd3d5,at(-.38),.86,.012,.016,.02);kit.tube('metal',0xcfd3d5,[[at(-.38),.86,.026],[at(-.33),.83,.034],[at(-.3),.81,.034]],.0062);kit.cyl('hard',0x202021,at(-.3),.81,.046,.011,.027);kit.tube('hard',0x101113,[[at(.0),.745,.004],[at(.01),.74,.03],[at(.13),.74,.03],[at(.14),.745,.004]],.0085)}
     })
     const pv=style===544
     if(ap.bFrame){
      // These mirror bases follow the individual front window openings.
      const foot=ap.low[2]+.04
      kit.skin('hard',0x15171a,[[[xb-.014,belt,foot],[xb-.017,belt,foot+.166]],
       [[xb-.032,belt+.04,foot+.036],[xb-.042,belt+.04,foot+.151]],
       [[xb-.049,belt+.121,foot+.116],[xb-.049,belt+.121,foot+.121]]].map(r=>r.map(([x,y,z])=>[s*x,y,z])))
      if(style===740||style===940)kit.box('hard',0x1b1e21,s*(xb-.044),belt+.03,foot+.15,.02,.03,.026,.005)
     }else if(pv||style===140){
      // The exterior window channels disappear with the outer door mesh.
      // Reconstruct their inner faces on the same line as pv544/series140.
      const rail=(t,d)=>[s*(mix(xb,ap.side[1],t)-d),mix(belt,ap.top,t),pv?-.061+.015*t:-.416+.084*t]
      const maxT=pv?1:.86
      kit.tube('hard',0x101112,[rail(0,.01),rail(maxT,.01)],.0118)
      kit.tube('metal',0xc4c7c7,[rail(0,.017),rail(maxT,.017)],.0067)
      const [x,y,z]=rail(.21,.024)
      kit.cyl('metal',0xb7b9b9,x,y,z,.011,.021,'x')
      kit.box('metal',0xbec2c4,x-s*.012,y,z-.019,.012,.01,.054,.004,.16)
      kit.box('hard',0x17181a,x-s*.012,y+.004,z-.041,.014,.013,.018,.004,.16)
      if(style===140)kit.at(X,.814,-.1,0,turned,0,()=>{
       kit.box('metal',0xbcbfc0,.006,0,.014,.014,.032,.009,.003,0,0,.24)
      })
     }else{
      // The cover on the inside of the mirror mounting and its adjuster.
      const front=style===240?-.57:style===850?-.533:-.592
      kit.at(s*(xb-.025),belt,front,0,turned,0,()=>{
       const f=-s
       kit.slab('hard',0x14161a,[[f*.095,0],[-f*.082,0],[-f*.078,.118],[-f*.042,.104]],0,.014,.005)
       if(style!==850){
        kit.cyl('hard',0x24262a,-f*.031,.036,.019,.018,.013)
        kit.cyl('hard',0x0c0e0f,-f*.031,.036,.032,.008,.022)
        kit.box('hard',0x272a2e,-f*.031,.036,.046,.023,.017,.02,.005)
       }
      })
     }
    }
   }
  }
  const lift=drawn[model]?y0-drawn[model]:0
  kit.at(0,lift,0,0,0,0,()=>winterTrim[model]?winterBoard(c):boards[model](c))
  shell(kit,model,ap,c)
  kit.build(root)
  const print=sheet.build(root,glow,dress)
  for(const {lever,labels} of Object.values(stalks))for(const g of labels){
   const o=new T.Mesh(g,print.material)
   o.layers.set(1);o.userData.noBatch=true;lever.add(o)
  }
  c.display?.sheet.build(root,glow,dress)
  const drumsPanel=odo.build(root,glow,dress)
  for(const panel of [print,drumsPanel])panel.material.emissive.copy(filter)
  drumsPanel.material.userData.drum=true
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
  const diameter=(winterColumns[model]?.diameter??wheelDiameters[family(model)])/1000
  const bounds=new T.Box3().setFromObject(rs,true)
  rs.scale.setScalar(diameter/(bounds.max.x-bounds.min.x))
  // A translucent pointer with a bright spine and a dark counterweight.
  // Bake both and the hub into one mesh per hand to keep draw counts low.
  const paint=trim.needle??(early?0xf9e6c6:two?0xff5225:eight?0xff6952:0xff4025)
  const bright=new T.MeshStandardMaterial({color:paint,emissive:paint,roughness:.48})
  const band=new T.MeshStandardMaterial({color:0xba271d,emissive:0xb92316,roughness:.62,vertexColors:true})
  const hands=new T.MeshStandardMaterial({vertexColors:true,roughness:.42})
  hands.emissive.set(0xffffff)
  // Use the vertex colours for the lamp mask too. Black hubs and
  // counterweights must not glow when only the blade is illuminated.
  hands.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
   '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor.rgb*smoothstep(.04,.5,vColor.r);')}
  for(const m of [bright,band,hands]){m.userData.hand=true;glow.push(m)}
  const add=(g,m,p)=>{const o=new T.Mesh(g,m);o.layers.set(1);o.userData.noBatch=true;p.add(o);return o}
  for(const n of needles){
   n.group=new T.Group();n.at.decompose(n.group.position,n.group.quaternion,n.group.scale);n.arm=new T.Group();n.group.add(n.arm);root.add(n.group)
   const hand=n.read==='hours',minute=n.read==='minutes'
   // Two clock hands, one central cap. Put the minute hand above the hour.
   if(minute)n.arm.position.z=.001
   const q=new Kit({coarse}),w=n.wide,L=n.len,b=max(-n.tail,0)
   q.slab('hard',paint,[[-w*.57,b],[w*.57,b],[w*.29,L],[-w*.29,L]],0,.00048,.00012)
   q.slab('hard',trim.needle??(eight?0xff9f86:0xff8a59),[[-w*.18,b],[w*.18,b],[w*.09,L-.0008],[-w*.09,L-.0008]],.0006,.00008,0)
   if(n.tail>0)q.box('hard',0x222326,0,-n.tail*.5,0,w*1.52,n.tail,.0012)
   if(n.hub&&!hand){
    const r=n.hub
    q.cyl('hard',0x0b0c0d,0,0,-.00015,r,.0021,'z',r*.98,24)
    q.cyl('hard',0x393a3a,0,0,.00115,r*.98,.0005,'z',r*.85,24)
    q.cyl('hard',0x181a1b,0,0,.00152,r*.85,.00025,'z',r*.79,24)
    if(!two)q.cyl('hard',0x343737,0,0,.00175,r*.19,.00024,'z',r*.15,12)
   }
   add(mergeGeometries(q.parts.get('hard')),hands,n.arm)
  }
  for(const s of slides){
   s.group=new T.Group();s.at.decompose(s.group.position,s.group.quaternion,s.group.scale);root.add(s.group)
   if(s.shape==='pin'){
    s.mesh=add(new T.PlaneGeometry(.0014,.011),bright,s.group)
    s.mesh.position.set(0,s.y,.0034)
   }else{
    const g=new T.PlaneGeometry(1,.0075,1,5),colors=[]
    for(const light of [.49,1.28,1.1,.98,.85,.39])for(let i=0;i<2;i++)colors.push(light,light,light)
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    s.mesh=add(g,band,s.group)
    s.mesh.position.set(0,s.y-.0095,.0026)
   }
  }
  small.settle();const shine=new T.MeshBasicMaterial({map:small.maps[0],color:0xffffff,alphaTest:.5,toneMapped:false})
  for(const l of lamps){l.mesh=add(l.g,shine,root);l.mesh.position.set(0,0,0);l.mesh.visible=false}
  const screen=glazing(root,model,ap,c,dress)
  root.visible=false;body.add(root)
  return {root,rs,display:c.display,stalks,filter,spill,glass,warm:.02,needles,slides,lamps,odo,lcd,glow,screen,ap,body,model,color,boost,diesel,selector:kit.selector}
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
   k.at(s*.335,glassTop(ap,.335/w1)+.014,mix(zc1,zs1,.4)+.096,.08,0,0,()=>{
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
  k.skin('cloth',roof,[-.01,.04,.2,.45,.75,1.1].map((d,i)=>range(13,j=>{const u=j/12*2-1,z=mix(zc1,zs1,u*u)+d;return [u*(xt-.012),glassTop(ap,u)+[.0,.022,.032,.036,.032,.02][i]-.03*abs(u)**6,z]})))
  const moulding=model===544?c.paint:0x1b1c1f
  k.skin('soft',moulding,[-.03,-.008,.006,.014,.022].map((d,i)=>range(21,j=>{
   const u=j/10-1
   return [u*(w1+.02),glassTop(ap,u)-[.02,.022,.01,-.008,-.023][i],mix(zc1,zs1,u*u)+d]
  })))
  k.tube('hard',0x101013,range(21,j=>{
   const u=j/10-1
   return [u*w1,glassTop(ap,u)-.022,mix(zc1,zs1,u*u)-.008]
  }),.004)
  // The mirror on its arm. What it shows comes from the picture that the wing
  // mirrors use as well.
  const pv=model===544,early=pv||model<200,mz=zc1+.075,centre=glassTop(ap,0),my=centre-.062
  const [w,h]=pv?[.156,.037]:early?[.194,.044]:model<800?[.212,.047]:[.222,.049]
  const arm=early?'metal':'hard',trim=early?0xb4b5b1:0x151719
  k.box(arm,trim,0,centre-.001,zc1+.025,.04,.022,.04,.005)
  k.tube(arm,trim,[[0,centre,zc1+.03],[0,centre-.02,zc1+.045],[0,my+.004,mz-.012]],.0055)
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
 function glazing(root,model,ap,c,dress){
  const [w0,y0,zs0,zc0]=ap.low,[w1,y1,zs1,zc1]=ap.high,nx=24,ny=10,p=[],uv=[],f=[]
  const point=(u,v,lift=0)=>{const w=mix(w0,w1,v),bow=sin(v*PI)*.012;return [u*w,mix(y0,glassTop(ap,u),v)+lift*.6,mix(mix(zc0,zc1,v),mix(zs0,zs1,v),u*u)-.012-bow-lift]}
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){p.push(...point(i/nx*2-1,j/ny));uv.push(i/nx,j/ny);if(i&&j){const a=j*(nx+1)+i;f.push(a-nx-2,a-nx-1,a,a-nx-2,a,a-1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(f);g.computeVertexNormals()
  // The 190 E sweeps from the middle with one longer blade.
  const [driver,passenger,left,right,angle]=wipers[family(model)]
  const tall=Math.hypot(y1-y0,zs1-zs0),start=.027,end=start+angle*PI/180
  const pins=(right===null?[left]:[left,right]).map((mm,i)=>{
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
  return {snow,arms,start,end,sweep:0}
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
 const detachShared=g=>{for(const name of Object.keys(g.attributes))g.deleteAttribute(name)}
 function follow(o){
  const g=o.userData.source.geometry
  if(o.userData.last===g)return
  detachShared(o.geometry)
  o.userData.last=g
  for(const [k,a] of Object.entries(g.attributes))o.geometry.setAttribute(k,a)
 }
 // Keep a few recent cabins. The full day and night atlases alone take
 // tens of MiB per car. Only the two readings need to outlive a cabin.
 const capacity=coarse?2:3,parked=new WeakMap()
 function evict(it){
  built.delete(it.body.uuid)
  parked.set(it.body,{warm:it.warm,sweep:it.screen.sweep})
  it.root.removeFromParent()
  // The stalks share the dashboard material. The tint and snow use one
  // windscreen mesh. The environment and its textures belong to the scene.
  const owned=new Set()
  it.root.traverse(o=>{
   if(o.geometry)owned.add(o.geometry)
   if(o.material){
    owned.add(o.material)
    if(o.material.map)owned.add(o.material.map)
    if(o.material.emissiveMap)owned.add(o.material.emissiveMap)
   }
  })
  for(const resource of owned)resource.dispose()
 }
 function enter(body,options){
  const model=body.userData.model,key=body.uuid;let it=built.get(key)
  if(it&&(it.color!==options.color&&model===544||it.boost!==options.boost||it.diesel!==options.diesel)){
   if(on===it)leave()
   evict(it);it=null
  }
  if(it&&on===it)return
  if(on)leave()
  if(it)built.delete(key) // Move to the end of the access order.
  else{
   if(built.size>=capacity)evict(built.values().next().value)
   it=make(model,body,options)
   const state=parked.get(body)
   if(state){it.warm=state.warm;it.screen.sweep=state.sweep}
  }
  built.set(key,it)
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
  // Trimmed geometry owns its index and GPU bindings only. Detach the
  // body's vertex buffers first so Three.js won't free those as well.
  for(const o of outside){o.removeFromParent();detachShared(o.geometry);o.geometry.dispose()}
  hiddenParts=[];outside=[];on=null
 }

 // ── Every picture ──
 const value={}
 function update(dt,s){
  if(!on)return
  for(const o of outside)follow(o)
  // A bumper that has come loose lies on the road and is to be seen again.
  if(s.broken)for(const e of hiddenParts)if(e[2].parent!==on.body&&e[1]){e[0].layers.mask=e[1];e[1]=0}
  on.warm=min(.52,on.warm+dt*.006)
  if(on.lcd){
   const minute=(floor(s.hour*60+1e-6)%1440+1440)%1440
   if(minute!==on.lcd.minute){
    on.lcd.minute=minute
    on.odo.paint(on.lcd.room,p=>digitalTime(p,minute))
   }
  }
  if(on.selector)on.selector.setReverse(!!s.reverse)
  Object.assign(value,{selector140:s.reverse?1:3,kmh:s.kmh,rpm:s.rpm,bar:s.bar??-.5,fuel:.64,temp:on.warm,cold:s.cold,hours:s.hour%12,minutes:s.hour%1*60})
  on.rs.rotation.z=s.wheel
  // The stalk stays latched through the dark half of each blink.
  // On the left of the column a positive rotation lowers the tip.
  const ease=dt>0?1-exp(-dt*30):1
  const {signal,wiper}=on.stalks
  if(signal)signal.lever.rotation.z=mix(signal.lever.rotation.z,-(s.signal??0)*.14,ease)
  if(wiper)wiper.lever.rotation.z=mix(wiper.lever.rotation.z,s.snowing>1?-.22:s.snowing?-.12:0,ease)
  for(const n of on.needles){const t=clamp((value[n.read]-n.low)/(n.high-n.low),n.stop?-.012:0,1.02),a=mix(n.from,n.to,t)
   // Clocks wrap at 12. Interpolation through zero would spin the hands backwards.
   n.shown=n.shown===undefined||dt<=0||n.read==='hours'||n.read==='minutes'?a:mix(n.shown,a,1-exp(-dt*22))
   n.arm.rotation.z=-n.shown*PI/180
  }
  for(const q of on.slides){
   const t=clamp((value[q.read]-q.low)/(q.high-q.low)),x=mix(q.from,q.to,t)
   if(q.shape==='band'){
    q.mesh.visible=t>0
    q.mesh.scale.x=max(.0005,x-q.from)
    q.mesh.position.x=(x+q.from)/2
   }else q.mesh.position.x=x
  }
  const flags={hand:s.hand,high:s.high,left:s.flash<0,right:s.flash>0,blink:!!s.flash,start:s.rpm<350,belt:false}
  for(const l of on.lamps)l.mesh.visible=!!flags[l.on]
  for(const d of on.odo.list)d.write(d.read==='km'?floor(s.km):floor(s.trip*10))
  on.display?.update(s)
  const dark=1-clamp(climate.day.value)
  // The sky is far brighter than the dials. More than this turns them grey.
  on.glass.material.opacity=mix(.026,.016,dark)
  on.spill.value.copy(on.filter).multiplyScalar(.34*dark)
  for(const m of on.glow)m.emissiveIntensity=m.userData.hand?.13+.61*dark:m.userData.drum?.025+.51*dark:.085+.63*dark
  on.screen.snow.material.opacity=s.snowing?1:.72
  // The wipers go for as long as it snows, and always finish the stroke.
  const screen=on.screen
  if(s.snowing||screen.sweep>0){
   screen.sweep+=dt*(s.snowing>1?1.15:.8)
   if(screen.sweep>=1)screen.sweep=s.snowing?screen.sweep%1:0
  }
  const a=mix(screen.start,screen.end,.5-.5*cos(screen.sweep*2*PI))
  for(const g of screen.arms)g.rotation.z=a
 }

 // The head: it looks where the car is going in a slide and gives way a little
 // when the car brakes and turns. mode 2 is right behind the glass.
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
function drums(p,value,digits,w,h,{tenths,red,digital}={}){
 if(digital){
  p.fill('#101316',0,0,w,h)
  p.text(tenths?(value/10).toFixed(1):String(value),w/2,h/2,h*.86,digital,{font:'monospace'})
  return
 }
 const t=String(max(0,value)%10**digits).padStart(digits,'0'),d=w/digits;p.fill('#040506',0,0,w,h)
 for(let i=0;i<digits;i++){
  const last=tenths&&i===digits-1,pale=last&&!red,x=i*d+.25
  const ink=pale?'#17181a':'#f0f1ea'
  if(p.lit&&last){
   p.c.fillStyle=red?'#64211a':'#cacbc3';p.c.fillRect(x,.3,d-.5,h-.6)
  }
  p.fall(pale?'#dddcd5':last?'#93362d':'#1f2224',pale?'#aaa99e':last?'#5c160e':'#07080a',x,.3,d-.5,h-.6,.3)
  p.text(t[i],(i+.5)*d,h*.5,h*.78,ink,{weight:600})
  // Narrow lips of the cutout cast a shadow across the curved drums.
  p.fall('#0009','#0000',x,.3,d-.5,h*.27)
  p.fall('#0000','#000a',x,h*.72,d-.5,h*.27)
 }
}
