import {winterModels} from './winterModels.js'
import {nineties} from './nineties.js'
import {allModels as models,modelName,classicSpecs} from './classics.js'
// Fixed dial artwork is painted once per cluster. Dynamic passes only move
// the clock, needles, number drums and warning lamps.
const PI=Math.PI,rad=a=>a*PI/180,clamp=x=>Math.max(0,Math.min(1,x))
const orange='#ff6827',green='#b3e4c4',blue='#6dd3ff'
function drawing(c){
 function box(x,y,w,h,r,col){
  c.fillStyle=col;c.beginPath()
  if(r&&c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)
  c.fill()
 }
 function circ(x,y,r,col){c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=col;c.fill()}
 function stroke(p,col,width=1){
  c.strokeStyle=col;c.lineWidth=width;c.beginPath()
  for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.stroke()
 }
 function label(t,x,y,size,color,scale=1,font='Arial,sans-serif',weight='bold'){
  c.save();c.translate(x,y);c.scale(scale,1);c.textAlign='center';c.textBaseline='middle'
  c.fillStyle=color;c.font=weight+' '+size+'px '+font;c.fillText(String(t),0,1);c.restore()
 }
 function gradient(x,y,a,b,colors){
  const g=c.createLinearGradient(x,y,a,b)
  for(const [k,v] of colors)g.addColorStop(k,v)
  return g
 }
 function ring(x,y,r,a,b,width,color){
  c.beginPath();c.arc(x,y,r,rad(a-90),rad(b-90));c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function at(x,y,r,d){return [x+r*Math.sin(rad(d)),y-r*Math.cos(rad(d))]}
 function dial(x,y,r,old){
  circ(x,y,r+3,'#696a6559');circ(x,y-1,r+3,'#060607');circ(x,y,r+1,'#0d1013')
  let g=c.createRadialGradient(x+8,y+12,0,x,y,r)
  g.addColorStop(0,old?'#363739':'#16181a');g.addColorStop(.83,old?'#27292b':'#0d0f11');g.addColorStop(1,'#0b0c0e')
  circ(x,y,r,g)
  ring(x,y,r-1,116,237,1.3,'#aeafb335')
 }
 function lamp(x,y,on,p){
  c.save();c.translate(x,y)
  box(-25,-15,50,30,1,'#111216')
  if(on){c.shadowColor=on;c.shadowBlur=15;box(-24,-14,48,28,2,on);c.shadowBlur=0}
  const ink=on?'#111922':'#7b797389'
  if(p==='P'){
   label('P',0,0,17,ink)
   ring(0,0,11,0,360,1.8,ink);ring(0,0,16,44,136,2,ink);ring(0,0,16,224,316,2,ink)
  }else if(p==='H'||p==='L'){
   const tilt=p==='L'?4:0
   for(let j=-8;j<9;j+=5)stroke([-17,j+tilt,-4,j],ink,2.1)
   c.strokeStyle=ink;c.lineWidth=2.3;c.beginPath();c.moveTo(0,-10);c.bezierCurveTo(23,-11,23,11,0,10);c.quadraticCurveTo(-3,0,0,-10);c.stroke()
  }else if(p==='battery'){
   box(-14,-9,28,18,1,ink);box(-12,-7,24,14,1,'#151616');box(-10,-12,6,3,0,ink);box(4,-12,6,3,0,ink)
   label('+ −',0,0,14,ink)
  }else if(p==='oil'){
   stroke([-14,-7,-12,6,4,6,13,-5,17,-2,14,-7,4,-3,-12,-3,-16,-7,-9,-7],ink,2)
   stroke([-6,-9,4,-9,-1,-9,-1,-3],ink,2)
  }else if(p==='belt'){
   circ(-5,-8,3,ink);stroke([-6,-3,-3,6,6,6,10,12],ink,3);stroke([-12,9,10,-10],ink,2)
  }
  c.restore()
 }
 return {box,circ,stroke,label,gradient,ring,at,dial,lamp}
}
const dash240={w:792,h:315,x:396,y:134,r:121,tx:155,ty:151,tr:100,old:true}
const dash740={w:986,h:306,x:493,y:135,r:122,tx:728,ty:145,tr:96,old:false}
function angle(kmh,old){
 // Low-speed travel between the stop pin and the first marked division.
 return -148+13*clamp(kmh/20)+270*clamp((kmh-20)/(old?180:200))
}
const manifoldAngle=bar=>-128+256*clamp((bar+.5)/2)
// The game's optional HUD is separate from the Model Y's centre screen.
// Show actual rotor speed up to 16,000 rpm, without the combustion red band,
// afterfire notch or the oil pressure and fuel gauges.
const rotorScale=16000
const rotorAngle=rpm=>-126+252*clamp(rpm/rotorScale)
function electricFace(c,{w,h,tx,ty,solo}){
 const {box,stroke,ring,at,label}=drawing(c)
 const light='#f5f8ff',muted='#b1bbc8'
 box(1,1,w-2,h-2,28,'#566171')
 box(3,3,w-6,h-6,26,'#14191ff7')
 if(!solo){
  stroke([256,38,256,h-38],'#38404b',2)
  label('km/h',w/2,175,24,muted,1,'Arial,sans-serif',500)
  label('km',132,195,21,muted)
 }
 ring(tx,ty,75,-126,126,8,'#454d57')
 for(let k=0;k<=rotorScale;k+=1000){
  const a=rotorAngle(k),major=k%2000===0
  stroke([...at(tx,ty,81,a),...at(tx,ty,major?88:85,a)],muted,2)
  if(major)label(k/1000,...at(tx,ty,101,a),19,light)
 }
 label('× 1000',tx,ty+81,15,muted)
 label('varv/min',tx,ty+34,17,muted)
}
function electricUpdate(a,{w,h,tx,ty,solo},speed,rpm,gear,odo,flash,hand,high,kw){
 const {label,lamp,ring}=a
 if(!solo){
  label(speed,w/2,100,128,'#fff',.92,'Arial,sans-serif',500)
  label((kw<0?'−':'')+Math.abs(kw)+' kW',w/2,210,25,kw<0?'#69e7a3':kw>0?'#85c9ff':'#adb8c6')
  label(gear,132,82,66,gear==='R'?'#ffaf73':'#f2f7ff')
  label(odo,132,158,33,'#e1e6ed',1,'monospace')
 }
 if(rpm>0)ring(tx,ty,75,-126,rotorAngle(rpm),8,blue)
 label(Math.round(rpm/10)*10,tx,ty-4,40,'#fff',.97)
 if(high)lamp(solo?34:56,solo?h-29:95,blue,'H')
 if(hand)lamp(solo?w-34:208,solo?h-29:95,'#ff5537','P')
 if(flash){
  const x=flash<0?33:w-33
  a.stroke([x-11*flash,20,x,30,x-11*flash,40],'#6cf697',5)
  a.stroke([x,20,x+11*flash,30,x,40],'#6cf697',5)
 }
}
function turboFace(c,x,y,r,old){
 const {dial,at,stroke,label,ring}=drawing(c),ink=old?'#f4f0d7':'#d7f4ff'
 dial(x,y,r,old)
 for(const [lo,hi,col] of [[-.5,0,'#8e9da4'],[0,1.15,'#df9f44'],[1.15,1.5,'#e84435']]){
  ring(x,y,r*.61,manifoldAngle(lo),manifoldAngle(hi),r*.072,col)
 }
 for(let i=-5;i<=15;i++){
  const a=manifoldAngle(i/10),major=i%5===0
  stroke([...at(x,y,r*(major?.55:.66),a),...at(x,y,r*.74,a)],major?ink:'#a8b1ac',major?3.5:1.75)
  if(major)label(String(i/10).replace('.',','),...at(x,y,r*.86,a),r*.188,ink,.81)
 }
 label('TURBO',x,y+r*.385,r*.17,ink,.94)
 label('bar',x,y+r*.603,r*.139,'#b3c9c4')
}
function decorate(c,d,boost,solo){
 const {w,h,x,y,r,tx,ty,tr,old}=d, {box,circ,stroke,label,gradient,ring,at,dial,lamp}=drawing(c)
 const ink=old?'#f3f4db':'#def9ff',fine=old?'#d1d1b6':'#b3c5c6'
 if(!solo){
 box(0,0,w,h,old?19:24,gradient(0,0,0,h,[[0,'#61615e'],[.018,'#242527'],[.092,'#0c0d0e'],[.91,'#050609'],[.977,'#333435'],[1,'#0d0d0e']]))
 box(7,6,w-14,h-16,15,'#070909')
 box(12,13,w-24,h-31,9,gradient(0,0,0,h,[[0,'#060707'],[.28,old?'#27292a':'#17191b'],[.78,old?'#222225':'#0b0b0e'],[1,'#080809']]))
 }else{
  const centres=boost?[tx,d.bx]:[tx]
  for(const u of centres){
   circ(u,ty,tr+11,'#090d13')
   circ(u,ty,tr+9,gradient(0,4,0,h,[[0,'#73767a'],[.11,'#34393b'],[.6,'#15171a'],[1,'#494c50']]))
   circ(u,ty,tr+6,'#0e1114')
  }
 }
 c.save()
 for(let j=solo?1:0;j<2;j++){
  const i=j===0,ox=i?x:tx,oy=i?y:ty,or=i?r:tr
  dial(ox,oy,or,old)
  const last=i?(old?200:220):7000,start=i?20:0,step=i?10:500
  // The red part begins just under six thousand, for a diesel a good deal earlier.
  if(!i){const red=d.red?-126+d.red*.036:89;ring(ox,oy,or*.72,red,129,12,old?'#f59140':'#ed2844');ring(ox,oy,or*.79,red-1,130,1.7,fine)}
  for(let num=start;num<=last;num+=step){
   let a=i?angle(num,old):-126+num*.036
   const major=num%(step*2)===0
   stroke([...at(ox,oy,or*(major?.628:.657),a),...at(ox,oy,or*(major?.741:.716),a)],major?ink:fine,major?3.5:2)
   if(major){
    let [u,v]=at(ox,oy,or*.877,a)
    c.shadowColor=old?'#ebdf966d':'#93dcf278';c.shadowBlur=5
    label(i?num:num/1000,u,v,i?22:21,ink,old?.79:.93)
    c.shadowBlur=0
   }
  }
  if(i){
   stroke([...at(x,y,76,angle(old?50:60,old)),...at(x,y,90,angle(old?50:60,old))],old?'#f5a360':'#cb3447',4)
   for(let s of [-1,1]){circ(x+42*s,y,3.8,'#060708');circ(x+42*s,y-1,2.6,'#454648');stroke([x+42*s-2,y-2,x+42*s+2,y],'#080909',1.8)}
   box(x-56,y-51,112,23,2,'#060707');box(x-51,y+31,102,47,5,'#030404')
   box(x-48,y+33,96,43,3,'#101617')
   label('km/h',x,y+93,21,ink,.98)
  }else{
   label('1/min × 1000',tx,ty+tr*.6,tr*.132,fine,.93)
   // A narrow brass index shows the start of the high-rpm range, where the
   // exhaust can be made to bang. A diesel never does.
   if(!d.red)stroke([...at(tx,ty,tr*.55,10.8),...at(tx,ty,tr*.61,10.8)],'#f5b765',4)
  }
 }
 c.restore()
 if(boost)turboFace(c,d.bx,d.by,tr,old)
 if(solo){
  for(const u of boost?[tx,d.bx]:[tx]){
   ring(u,ty,tr-.5,-66,46,2,'#bcd3da48')
   circ(u,ty,tr,gradient(u-80,8,u+70,h,[[0,'#dde4ef16'],[.52,'#bbe8f300'],[1,'#6789a510']]))
  }
  return
 }
 function aux(fx,fy,sign){
  const a=sign<0?-90:90
  ring(fx,fy,88,a-26,a+26,14,'#5d6164')
  ring(fx,fy,88,a-26,a+26,10,'#16191b')
  ring(fx,fy,88,a+15,a+26,10,sign<0?'#eca052':'#e03128')
  stroke([...at(fx,fy,78,a),...at(fx,fy,98,a)],ink,2)
  let u=fx+sign*46,v=fy-(old?54:39)
  if(sign===1){
   box(u-7,v-9,13,19,2,fine);box(u-5,v-7,9,7,0,'#161717')
   stroke([u+4,v-1,u+10,v+1,u+10,v+8,u+13,v+8,u+13,v-6,u+9,v-10],fine,2)
  }else{
   circ(u,v+2,4,fine);stroke([u,v-12,u,v],fine,3)
   for(let i=0;i<3;i++)stroke([u,v-12+i*4,u+5,v-12+i*4],fine,1.5)
   for(let i=0;i<2;i++)stroke([u-11,v+6+i*4,u-5,v+4+i*4,u+2,v+6+i*4,u+9,v+4+i*4],fine,1.5)
  }
  let t=sign<0?-88:85
  stroke([fx+sign*29,fy,...at(fx,fy,93,t)],'#09090a',7)
  stroke([fx+sign*29,fy,...at(fx,fy,93,t)],orange,4)
 }
 if(old){
  if(!boost){
  dial(637,151,100,true);aux(637,151,-1);aux(637,151,1)
  label('VOLVO',637,217,16,'#e5e3d2',1.2,'Georgia,serif')
  }
 }else{
  if(!boost){
  dial(258,145,96,false)
  for(let i=1;i<=12;i++){
   let a=i*30
   if(i%3===0)label(i,...at(258,145,76,a),21,ink)
   else stroke([...at(258,145,73,a),...at(258,145,85,a)],ink,3)
  }
  }
  aux(128,176,-1);aux(w-128,176,1)
  for(let side of [-1,1]){
   let cx=x+side*(x-81)
   ring(cx,131,82,-23,23,3,fine);ring(cx,131,82,-23,-11,8,'#b82e40')
   stroke([cx,94,...at(cx,131,84,side*11)],orange,4)
   label(side<0?'V':'bar',cx,103,16,ink)
  }
 }
 for(let s of [-1,1]){
  const cx=x+(old?141:153)*s,cy=53
  c.save();c.translate(cx,cy);c.scale(s,1)
  c.beginPath();for(let [u,v] of [[-16,-5],[1,-5],[1,-13],[17,0],[1,13],[1,5],[-16,5]])c.lineTo(u,v)
  c.closePath();c.fillStyle='#15302b';c.fill();c.strokeStyle='#060b0c';c.lineWidth=2;c.stroke();c.restore()
 }
 let row=h-40
 for(let i=-5;i<=5;i++){
  let ux=x+i*55
  box(ux-26,row-16,52,32,1,'#424140')
  box(ux-25,row-15,50,30,1,'#111214')
  if(i===-3)lamp(ux,row,null,'battery')
  if(i===-2)lamp(ux,row,null,'oil')
  if(i===4)lamp(ux,row,null,'belt')
 }
 for(let u of [x-312,x+312]){
  circ(u,row+1,12,'#060607');circ(u-1,row-1,9,'#292927')
  ring(u-1,row-2,7,-73,47,1.6,'#878984')
 }
 // Reflections of the binnacle lip, deliberately faint across the scale.
 const g=gradient(0,0,w*.7,h*.46,[[0,'#ffffff00'],[.14,'#f8e9be11'],[.2,'#fdedd606'],[.46,'#bacdea09'],[.89,'#a8b8c100'],[1,'#a4baff05']])
 box(12,12,w-24,h-31,9,g)
 box(18,9,w-36,4,2,'#8596a52d')
}
// The 140 has a rectangular counter with a sliding marker. The PV has
// a brushed trapezoidal housing and a red band advancing behind the scale.
// Extra tacho and boost pods use the same calibration as the solo view.
function ribbonFace(c,d){
 const {box,stroke,label,gradient,circ}=drawing(c),{pv,limit}=d
 const ink=pv?'#ffecca':'#ecf2df'
 const metal=gradient(0,0,0,272,[[0,'#383d3a'],[.065,'#eeeadc'],[.17,'#80827e'],[.4,'#cbc6b4'],[.59,'#858983'],[.77,'#d6d2c2'],[.91,'#575957'],[.95,'#b5b4ab'],[1,'#191a18']])
 function plate(inset,fill){
  if(!pv){box(inset,inset,756-2*inset,268-2*inset,16,fill);return}
  c.beginPath()
  c.moveTo(inset+38,236-inset)
  c.lineTo(inset+105,40+inset)
  c.quadraticCurveTo(inset+113,16+inset,inset+146,16+inset)
  c.lineTo(610-inset,16+inset)
  c.quadraticCurveTo(643-inset,16+inset,651-inset,40+inset)
  c.lineTo(718-inset,236-inset)
  c.quadraticCurveTo(723-inset,252-inset,703-inset,252-inset)
  c.lineTo(53+inset,252-inset)
  c.quadraticCurveTo(33+inset,252-inset,38+inset,236-inset)
  c.fillStyle=fill;c.fill()
 }
 plate(0,'#0a0c0d');plate(4,metal);plate(9,pv?'#363636':'#050608')
 plate(13,pv?metal:gradient(0,0,0,270,[[0,'#1a1b1b'],[.45,'#0a0c0d'],[.66,'#42443f'],[.97,'#282826'],[1,'#070909']]))
 const left=pv?141:53,right=756-left,span=right-left
 if(pv){
  c.beginPath();c.moveTo(98,126);c.lineTo(126,44);c.lineTo(630,44);c.lineTo(658,126);c.closePath()
  c.fillStyle='#252421';c.fill()
  for(let i=0;i<8;i++)box(73-i,210+i*3,610+i*2,1,0,'#242622c4')
 }else{
  box(21,24,714,106,5,'#111313')
  for(let i=0;i<5;i++)box(23,125+i*4,710,2,1,'#666a64')
 }
 d.left=left;d.span=span
 const pos=k=>left+span*k/limit
 for(let k=0;k<=limit;k+=5){
  const major=k%20===0,x=pos(k)
  stroke([x,96,x,major?78:k%10===0?84:90],ink,major?3:1.55)
  if(major)label(k,x,60,pv?24:27,ink,pv?.77:.86)
 }
 box(left-4,99,span+8,17,3,'#060607')
 box(left-3,114,span+6,1,0,'#d1ceae')
 for(const s of [-1,1]){
  const x=378+s*(pv?228:267)
  box(x-51,158,102,40,4,'#070909')
  stroke([x-38,173,x+39,173],'#91bbac',5)
  stroke([x+27,173,x+39,173],'#cf5c3c',5)
  stroke([x-8,181,x+2,166],ink,3)
  label(s<0?'TEMP':'TANK',x,190,12,ink)
  if(!pv){circ(x+s*65,224,13,'#0c0e0e');circ(x+s*65,222,9,'#75797a')}
 }
 box(296,143,164,68,6,'#151616')
 box(305,149,146,56,4,'#07090a')
 label('km/h',424,178,19,ink,.88)
 box(180,202,94,30,3,'#111514')
 box(482,202,94,30,3,'#111514')
 label(pv?'PV 544':'VOLVO',227,217,18,ink,.93,'Georgia,serif')
 box(83,30,590,83,4,gradient(80,0,674,90,[[0,'#ffffff00'],[.34,'#ffffff0d'],[.42,'#d0e6fc02'],[1,'#ffffff00']]))
 c.save();c.translate(762,14)
 decorate(c,{old:true,w:d.boost?480:240,h:240,tx:120,ty:120,tr:107,bx:360,by:120},d.boost,true)
 c.restore()
}
function ribbonUpdate(c,a,d,kmh,gear,odo,flash,hand,high){
 const {box,stroke,label,gradient,lamp}=a,{left,span,limit,pv}=d
 const travel=span*clamp(kmh/limit),x=left+travel
 if(pv)box(left,101,travel,12,1,gradient(0,101,0,113,[[0,'#ffb587'],[.36,'#ff4521'],[1,'#bc180c']]))
 else{
  c.beginPath();c.moveTo(x,88);c.lineTo(x-9,114);c.lineTo(x+9,114);c.closePath()
  c.fillStyle='#ff6339';c.fill()
  box(x-8,114,16,28,2,'#b8b8b2')
  for(let i=-1;i<=1;i++)stroke([x+i*4,116,x+i*4,140],'#454a49',2)
 }
 label(Math.round(kmh),354,177,49,'#fff1c8',.88)
 label(String(odo).slice(-6).padStart(6,'0'),529,217,19,'#fff4d6',1,'monospace')
 if(pv)box(286,207,184,32,5,'#272923')
 label(gear,378,226,23,gear==='R'?'#ff8142':'#f3d9ac')
 lamp(253,172,hand?'#ff4a30':null,'P')
 lamp(503,172,high?blue:null,'H')
 for(const s of [-1,1])label(s<0?'◀':'▶',378+s*63,226,27,s===flash?'#51ff96':'#738577')
}

// How far each car had gone before it came here.
export const odometers=models.map((id,i)=>winterModels[id]?.km??nineties[id]?.km??[307745,186244,293245,214744,164144,203145,128544][i])
export function cluster(canvas){
 let c,model,last,base,art,drums,plate,panel,backdrop,previous,painted
 const scaled=1.25
 function prepare(old,boost,solo,classic,red,electric){
  const d=electric?{old,solo,boost,w:solo?240:760,h:240,tx:solo?120:614,ty:120}:
   classic&&!solo?{old,solo,boost,classic,pv:classic===544,limit:classic===544?160:200,
   w:boost?1242:1002,h:268,tx:882,ty:134,tr:107,bx:1122,by:134}:solo?{old,solo,boost,w:boost?480:240,h:240,tx:120,ty:120,tr:107,bx:360,by:120}:
   {...(old?dash240:dash740),boost,solo,bx:old?637:258,by:old?151:145}
  d.red=red;d.electric=electric
  canvas.width=Math.round(d.w*scaled);canvas.height=Math.round(d.h*scaled)
  const page=document.createElement('canvas');page.width=canvas.width;page.height=canvas.height
  const p=page.getContext('2d');p.scale(scaled,scaled)
  if(electric)electricFace(p,d)
  else if(d.classic)ribbonFace(p,d)
  else decorate(p,d,boost,solo)
  base=page;c=canvas.getContext('2d');c.setTransform(scaled,0,0,scaled,0,0)
  art=drawing(c);model=d;last=-1;drums=''
  plate=document.createElement('canvas');plate.width=canvas.width;plate.height=canvas.height
  panel=plate.getContext('2d');panel.scale(scaled,scaled);backdrop=drawing(panel)
  previous=painted=null
  if(canvas.style)canvas.style.setProperty?.('--ratio',String(d.w/d.h))
 }
 // red: where the red part of the rev counter begins, if not in the usual place.
 return function update(index,old,kmh,rpm,gear,hand,high,km,flash=0,pressure=null,solo=false,red=0,kw=0){
  const boost=pressure!==null,bar=boost?Math.round(pressure*250)/250:null
  const id=models[index],classic=!solo&&classicSpecs[id]?id:undefined,electric=id===2026
  if(model?.old!==old||model.solo!==solo||model.boost!==boost||model.classic!==classic||model.red!==red||model.electric!==electric)prepare(old,boost,solo,classic,red,electric)
  const {w,h,x,y,tx,ty,tr}=model,{box,label,gradient}=art
  const speed=Math.max(0,Math.round(kmh))
  const quantum=electric?10:100
  const readout=solo?Math.round(rpm/quantum)*quantum:speed
  const tenth=boost?Math.round(bar*10):0
  if(readout!==last||drums!==index||tenth!==painted?.tenth){
   canvas.setAttribute?.('aria-label',(winterModels[id]||classicSpecs[id]||nineties[id]?modelName(id):'Volvo '+(old?'240':'740'))+' · '+readout+(solo?' varv/min':' km/h')+(boost?' · Turbo '+(tenth/10).toFixed(1).replace('.',',')+' bar':''))
   last=readout;drums=index
  }
  function needle(c,{circ,stroke},px,py,a,len,wide=1,hub=13){
   c.save();c.translate(px,py);c.rotate(rad(a));c.scale(wide,1)
   c.shadowColor='#030306e6';c.shadowOffsetX=3;c.shadowOffsetY=3;c.shadowBlur=5
   circ(0,0,hub+2,'#08090a')
   c.fillStyle='#ee4819';c.beginPath();c.moveTo(-4,6);c.lineTo(-2,-len);c.lineTo(1,-len);c.lineTo(4,6);c.closePath();c.fill()
   c.shadowOffsetX=c.shadowOffsetY=c.shadowBlur=0
   stroke([-.7,3,-.6,-len+1],'#ff924b',2.4)
   circ(0,0,hub-2,'#292b2c');circ(0,0,hub-5,'#131515');c.restore()
  }
  const row=h-40,odo=Math.floor(odometers[index]+km)
  if(electric){
   const rev=Math.round(rpm/10)
   if(painted&&painted.speed===speed&&painted.kw===kw&&painted.rev===rev&&painted.gear===gear&&painted.odo===odo&&painted.flash===flash&&painted.hand===hand&&painted.high===high)return
   c.clearRect(0,0,w,h);c.drawImage(base,0,0,w,h)
   electricUpdate(art,model,speed,rpm,gear,odo,flash,hand,high,kw)
   painted={speed,rev,gear,odo,flash,hand,high,tenth,kw}
   return
  }
  const {bx,by}=model,ba=manifoldAngle(bar)
  if(solo){
   if(painted&&painted.rpm===rpm&&painted.bar===bar&&painted.flash===flash&&painted.high===high&&painted.hand===hand)return
   c.clearRect(0,0,w,h);c.drawImage(base,0,0,w,h)
   needle(c,art,tx,ty,-126+clamp(rpm/7000)*252,tr*.78,.94,11)
   if(boost)needle(c,art,bx,by,ba,tr*.755,.89,11)
   if(high)art.lamp(29,h-23,blue,'H')
   if(hand)art.lamp(w-29,h-23,'#ff5537','P')
   if(flash)label(flash<0?'◀':'▶',flash<0?22:w-22,22,32,'#73ffc0')
   painted={rpm,bar,flash,hand,high,tenth}
   return
  }
  if(classic){
   const notch=Math.round(10*kmh),rev=Math.round(rpm/10)
   if(painted&&painted.notch===notch&&painted.rev===rev&&painted.bar===bar&&painted.gear===gear&&painted.odo===odo&&painted.flash===flash&&painted.hand===hand&&painted.high===high)return
   c.clearRect(0,0,w,h);c.drawImage(base,0,0,w,h)
   ribbonUpdate(c,art,model,kmh,gear,odo,flash,hand,high)
   needle(c,art,tx,ty,-126+clamp(rpm/7000)*252,tr*.78,.94,11)
   if(boost)needle(c,art,bx,by,ba,tr*.755,.89,11)
   painted={notch,rev,gear,odo,bar,flash,hand,high,tenth}
   return
  }
  let hour=canvas.hour
  if(old||boost)hour=0
  else if(hour==null){
   const now=new Date()
   hour=now.getHours()+now.getMinutes()/60+now.getSeconds()/3600
  }
  // The bulbs, clock and mechanical odometer change independently of the
  // needles. Rebuild their full-resolution layer only when its input changes.
  const refresh=!previous||previous.hour!==hour||previous.odo!==odo||
   previous.flash!==flash||previous.hand!==hand||previous.high!==high
  if(refresh){
   const c=panel,{box,label,gradient,lamp}=backdrop
   previous={hour,odo,flash,hand,high}
   c.clearRect(0,0,w+1,h+1);c.drawImage(base,0,0,w,h)
   const odometer=String(odo).slice(-6)
   for(let i=0;i<6;i++){
    const a=x-52+i*17.6
    box(a,y-50,16,21,1,gradient(0,y-50,0,y-29,[[0,'#030405'],[.51,'#34393b'],[1,'#080809']]))
    label(odometer[i],a+8,y-40,18,'#dddccf',.94,'monospace')
   }
   if(!old&&!boost){
    const m=hour%1*60
    needle(c,backdrop,258,145,m*6,71,.64,9);needle(c,backdrop,258,145,(Math.floor(hour)+m/60)*30,44,.95,10)
   }
   if(flash){
    c.save();c.translate(x+(old?141:153)*flash,53);c.scale(flash,1)
    c.beginPath();for(let [u,v] of [[-16,-5],[1,-5],[1,-13],[17,0],[1,13],[1,5],[-16,5]])c.lineTo(u,v)
    c.closePath();c.fillStyle='#73ffc0';c.shadowColor='#12ff8b';c.shadowBlur=15;c.fill();c.restore()
   }
   lamp(x-55,row,high?blue:null,'H');lamp(x+55,row,hand?'#ff5337':null,'P')
   lamp(x+110,row,green,'L')
  }
  if(!refresh&&painted&&painted.kmh===kmh&&painted.rpm===rpm&&painted.gear===gear&&painted.bar===bar)return
  // Repaint the swept areas of the needles and the number window. Leave
  // room for the original antialiasing and the blurred shadow on both ends.
  const partial=!refresh&&painted&&painted.gear===gear
  const sa=angle(kmh,old),ra=-126+clamp(rpm/7000)*252
  const changeSpeed=!partial||painted.kmh!==kmh
  const changeBoost=boost&&(!partial||painted.bar!==bar)
  const changeRpm=!partial||painted.rpm!==rpm
  if(partial){
   c.save();c.beginPath()
   // Align rectangle edges to integral backing pixels at 1.25x scale.
   // Clip disjoint needle rectangles so an unchanged middle dial is never erased.
   const sweep=(cx,cy,a,b,len,display)=>{
    const u=len*Math.sin(rad(a)),v=-len*Math.cos(rad(a))
    const r=len*Math.sin(rad(b)),t=-len*Math.cos(rad(b))
    const left=Math.floor((cx+Math.min(display?-75:0,u,r)-26)/4)*4
    const right=Math.ceil((cx+Math.max(display?75:0,u,r)+26)/4)*4
    const top=Math.max(12,Math.floor((cy+Math.min(0,v,t)-26)/4)*4)
    const bottom=Math.min(240,Math.ceil((cy+Math.max(display?81:0,v,t)+26)/4)*4)
    c.rect(left,top,right-left,bottom-top)
   }
   if(changeSpeed)sweep(x,y,painted.sa,sa,97,true)
   if(changeRpm)sweep(tx,ty,painted.ra,ra,tr*.78,false)
   if(changeBoost)sweep(bx,by,painted.ba,ba,tr*.755,false)
   c.clip()
  }
  c.save();c.setTransform(1,0,0,1,0,0)
  c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(plate,0,0);c.restore()
  if(changeSpeed){
   label(speed,x,y+55,52,old?'#fff5ce':'#e2faff',1)
   needle(c,art,x,y,sa,97)
  }
  if(changeBoost)needle(c,art,bx,by,ba,tr*.755,.89,11)
  if(changeRpm)needle(c,art,tx,ty,ra,tr*.78,.87,10)
  c.save()
  c.globalCompositeOperation='screen'
  box(11,14,w-22,h-67,14,gradient(0,0,w,h*.28,[[0,'#96b4db06'],[.11,'#adc4d216'],[.26,'#d7e5ed02'],[.7,'#e3eff903'],[.78,'#ffc0790f'],[.94,'#d2dee400']]))
  c.restore()
  if(partial)c.restore()
  else{box(x-25,row-15,50,30,1,'#11181a');label(gear,x,row,25,gear==='R'?'#ffac72':'#f8ecc4')}
  painted={kmh,rpm,gear,sa,ra,bar,ba,tenth}
 }
}
