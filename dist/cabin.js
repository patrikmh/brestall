import * as T from './three.module.js'
import {mergeGeometries} from './geometry.js'
import {winterModels} from './winterModels.js'
import {winterColumns} from './winterSteering.js'
import {archLift} from './coachwork.js'
import {panelMapping} from './lacquer.js'

// Seats, door trim, dashboard and headlining. Clear glass shows all of it, so
// every panel that would otherwise be bare painted metal gets an inner skin.
// The parts end up in two draws: woven cloth and moulded vinyl.
const clamp=t=>Math.max(0,Math.min(1,t)),mix=(a,b,t)=>a+(b-a)*t
const swell=(v,p)=>Math.sign(v)*Math.abs(v)**p
const smooth=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)}

const fabrics={244:[0x5d4a38,0x8f7a5e],245:[0x2f3c52,0x5c6f8e],744:[0x44474e,0x73777f],745:[0x34363c,0x7a4a48]}

function textile(material,woven){
 material.customProgramCacheKey=()=>woven?'cloth':'vinyl'
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 localPos,localNor;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPos=position;localNor=normal;')
  shader.fragmentShader='varying vec3 localPos,localNor;\n'+panelMapping+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 vec2 co=panelPlane(localPos,localNor);
 float pixel=max(length(dFdx(localPos)),length(dFdy(localPos)));
 ${woven?`
 // Twill at the scale of the yarn, and a broken stripe that survives at a distance.
 vec2 yarn=co*vec2(1480.,1480.);
 float twill=.5+.25*(sin(yarn.x+yarn.y)+sin(yarn.x*.5-yarn.y));
 float near=1.-smoothstep(.0008,.0042,pixel);
 float stripe=smoothstep(.72,.94,cos(co.x*132.))*(.6+.4*cos(co.y*70.));
 diffuseColor.rgb*=1.+near*(.46*twill-.23)+.24*stripe*(1.-smoothstep(.006,.022,pixel));
 roughnessFactor=.94;`:`
 vec3 cell=cellNoise(localPos*620.);
 diffuseColor.rgb*=1.+(cell.x-.5)*.17*(1.-smoothstep(.001,.006,pixel));
 roughnessFactor+=(cell.y-.5)*.16;`}
`)
 }
 return material
}

export function cabin({body,group,mesh,loft,tube,rounded,box,cyl,std,canvas,shade,night,model,old,wagon,spec,top,steeringFace}){
 const {roofEnd:back,sillEnd:base,screen:fw,header:front,bPost:b,cPost:c}=spec
 const [tone,accent]=fabrics[model]
 const cloth=std(tone,.94,0),inlay=std(accent,.94,0),felt=std(0x202228,.96,0)
 const vinyl=std(0x1b1d21,.58,.02),soft=std(0x24262b,.7,.01),pale=std(old?0x8c877b:0x868a8e,.9,0),dark=std(0x0c0d10,.5,.05),metal=std(0xb4b9bd,.27,.8)
 const woven=new Set([cloth,inlay,felt,pale]),inside=new T.Group()
 const wall=h=>.839-.224*(h-.917)

 // A closed, softly squared cushion. Each station gives the centre line, half
 // width, half depth and how far the side bolsters come forward.
 function cushion(x,stations,m,round=22,twin=0){
  loft(inside,stations.map(([y,z,w,d,k])=>Array.from({length:round+1},(_,i)=>{
   const a=Math.PI*(.5+2*i/round),u=swell(Math.cos(a),.52),v=swell(Math.sin(a),.78)
   const lobe=twin?Math.abs(Math.cos(Math.PI*u*1.02))**1.4:smooth(.5,.95,Math.abs(u))
   return [x+u*w,y,z+v*d-(v<0?k*lobe-.011*(1-lobe)*(k?1:0):0)]
  })),m)
 }
 function headrest(x,y,z){
  for(const i of [-1,1])cyl(inside,x+i*.072,y-.103,z,.0068,.14,metal,10)
  const w=old?.146:.157
  for(const k of [-1,1]){
   rounded(inside,x+k*(w-.021),y,z,.044,.158,.094,soft,.02,3)
   rounded(inside,x,y+.068*k,z,2*w-.022,.04,.096,soft,.019,3)
  }
  for(const j of [-1,0,1])rounded(inside,x,y+j*.033,z,2*w-.056,.0165,.084,soft,.008,2)
 }
 for(const s of [-1,1]){
  const x=s*.387
  cushion(x,[[.52,.17,.2,.03,.0],[.545,.172,.243,.058,.02],[.66,.196,.258,.066,.044],[.79,.232,.262,.067,.05],
   [.91,.268,.258,.063,.04],[1.0,.296,.243,.057,.024],[1.058,.314,.218,.05,.01],[1.092,.324,.178,.038,0],[1.106,.328,.12,.018,0]].map(([y,z,w,d,k])=>[y,z-.03,w,d,k]),cloth)
  // Contrast panel, set into the bolsters. It shows the stripe in the weave.
  cushion(x,[[.6,.146,.146,.016,0],[.78,.2,.152,.017,0],[.95,.25,.15,.016,0],[1.032,.276,.135,.01,0],[1.05,.282,.1,.004,0]].map(([y,z,w,d,k])=>[y,z-.077,w,d,k]),inlay,18)
  rounded(inside,x,.5,-.06,.52,.17,.53,cloth,.062,3)
  rounded(inside,x,.368,.0,.42,.135,.42,dark,.02)
  headrest(x,1.205,.31)
 }
 // Rear bench with two seating positions.
 const bench=wagon?1.12:1.07,lip=wagon?.995:.962
 cushion(0,[[.5,-.02,.6,.04,0],[.56,0,.632,.075,.03],[.74,.045,.642,.078,.042],[lip-.09,.098,.64,.07,.034],[lip-.028,.116,.622,.056,.016],[lip,.122,.585,.032,0],[lip+.008,.124,.53,.012,0]].map(([y,z,w,d,k])=>[y,z+bench,w,d,k]),cloth,40,1)
 rounded(inside,0,.49,.86,1.27,.17,.5,cloth,.06,2)
 if(!wagon||!old)for(const s of [-1,1])headrest(s*.387,lip+(wagon?.085:.11),bench+.135)

 for(const s of [-1,1]){
  // Door cards: padded top rail, recess, armrest and map pocket.
  const card=[[.838,.918],[.807,.929],[.783,.921],[.773,.895],[.777,.8],[.772,.742],[.726,.727],[.717,.705],[.727,.681],[.772,.667],[.778,.56],[.784,.47]]
  for(const [a,z] of [[fw+.055,b-.006],[b+.022,(wagon?c-.03:base-.17)]]){
   // Turn the bottom of the rear door card up over the wheel tub.
   const ax=spec.base/2,rails=[a,a+.006,a+.05,(a+z)*.5]
   for(let q=ax-.33;q<z-.055;q+=.03)rails.push(q)
   rails.push(z-.05,z-.006,z)
   loft(inside,rails.map((q,i)=>{
    const u=(q-ax)/.36,edge=Math.min(i,rails.length-1-i)
    const rise=Math.max(0,.325+.36*Math.sqrt(Math.max(0,1-u*u))+archLift(old,u)-.47)
    return card.map(([x,y])=>[s*(x+(edge===0?.03:edge===1?.009:0)),y+rise*clamp((.77-y)/.3),q])
   }),vinyl)
   loft(inside,[a+.045,a+.052,z-.052,z-.045].map((q,i)=>[[.7755,.885],[.7705,.88],[.7735,.77],[.7785,.764]].map(([x,y])=>[s*(x+(i===0||i===3?.004:0)),y,q])),inlay)
   rounded(inside,s*.764,.838,z-.3,.018,.034,.105,dark,.008,2);rounded(inside,s*.757,.84,z-.29,.01,.016,.07,metal,.005,2)
   cyl(inside,s*.763,.79,z-.5,.024,.016,dark,16).rotation.z=Math.PI/2
   tube(inside,[[s*.753,.79,z-.5],[s*.745,.8,z-.455],[s*.74,.803,z-.425]],.0062,metal)
  }
  // Pillar trim follows the inside of the painted frames.
  const post=(rows,m=pale)=>loft(inside,rows.map(([h,z0,z1])=>[[wall(h)-.005,z0-.01],[wall(h)-.034,z0],[wall(h)-.044,(z0+z1)*.5],[wall(h)-.034,z1],[wall(h)-.005,z1+.01]].map(([x,z])=>[s*x,h,z])),m)
  const hs=[.93,1.05,1.2,1.33,top-.03],up=h=>(h-.914)/(top-.914)
  post(hs.map(h=>[h,mix(fw,front,up(h))+.004,mix(fw,front,up(h))+.068]))
  const {bLean=.05,cLean,dWidth}=spec
  post(hs.map(h=>[h,b-.018+bLean*up(h),b+.066+bLean*up(h)]),old?dark:pale)
  if(wagon){
   post(hs.map(h=>[h,c-.046-cLean*up(h),c+.046-cLean*up(h)]))
   post(hs.map(h=>[h,mix(base,back,up(h))-dWidth,mix(base-.035,back-.035,up(h))]))
   rounded(inside,s*.752,.897,(c+base)*.5+.02,.1,.055,base-c-.1,vinyl,.02,2)
   // Gas struts for the tailgate.
   const lo=[s*.726,.985,base-.135],hi=[s*.69,top-.062,back-.055],half=lo.map((v,i)=>mix(v,hi[i],.54))
   tube(inside,[lo,half],.0088,dark);tube(inside,[half,hi],.0044,metal)
  }else post(hs.map(h=>[h,mix(1.45,1.075,up(h)),mix(base-.05,back-.045,up(h))]))
  // Cant rail and a folded sun visor.
  tube(inside,[[s*.704,top-.036,front+.07],[s*.708,top-.031,b],[s*.706,top-.036,back-.06]],.024,pale)
  const visor=rounded(inside,s*.345,top-.049,front+.092,.375,.015,.158,pale,.0072,2);visor.rotation.x=.17
  // Webbing rests against the post, with the tongue at elbow height.
  const strap=(z,hi)=>{
   const x=h=>s*(wall(h)-.057)
   loft(inside,[hi,hi-.12,1.06,.985,.93].map((h,i)=>[[x(h),h,z-.022+.004*i],[x(h)-s*.0018,h,z+.022+.004*i]]),dark)
   rounded(inside,x(hi),hi+.012,z,.018,.034,.062,vinyl,.008,2)
   rounded(inside,x(1.005)-s*.006,1.005,z+.012,.013,.05,.044,dark,.005,2)
   box(inside,x(.973)-s*.006,.973,z+.012,.003,.026,.026,metal)
  }
  strap(b+(wagon?bLean*up(1.29):.03),1.29)
  strap(wagon?c-cLean*up(1.25):1.282,wagon?1.25:1.17)
 }

 // Dashboard. The crown of the pad falls away at the ends and towards the glass.
 const pad=[[.918,.012],[.944,.05],[.957,.12],[.959,.21],[.954,.288],[.94,.325],[.914,.341],[.872,.338],[.79,.317],[.7,.29],[.6,.27]]
 loft(inside,[-.79,-.784,-.74,-.55,-.28,0,.28,.55,.74,.784,.79].map(x=>pad.map(([y,z],i)=>{
  const e=smooth(.55,.79,Math.abs(x)),lip=Math.abs(x)>.785?.012:0
  return [x,y-.013*e*(i>0)-lip*(i>1&&i<6),fw+z-.03*e*(i>2)-lip]
 })),soft)
 for(const s of [-1,1])for(let i=0;i<10;i++)box(inside,s*(.09+i*.056),.9535,fw+.076,.042,.004,.014,dark)
 // Instrument binnacle with its own hood and a lit cluster.
 loft(inside,[[-.605,.6],[-.596,.86],[-.56,1],[-.387,1.07],[-.215,1],[-.178,.86],[-.169,.6]].map(([x,k])=>[[.948,.1],[.988,.15],[1.012,.21],[1.021,.28],[1.018,.335],[1.007,.352],[.992,.349],[.99,.3]].map(([y,z],i)=>[x,.95+(y-.95)*k*(i?1:0),fw+z])),vinyl)
 rounded(inside,-.387,.955,fw+.302,.37,.105,.03,dark,.012,2)
 const dials=canvas(512,144,(g,w,h)=>{
  g.fillStyle='#06070a';g.fillRect(0,0,w,h);g.lineCap='round'
  for(const [x,r,from,n] of [[152,58,2.35,10],[352,58,2.35,8],[252,30,2.6,5],[462,30,2.6,5],[48,30,2.6,5]]){
   g.lineWidth=2;g.strokeStyle='#5d6a62';g.beginPath();g.arc(x,74,r,0,7);g.stroke()
   for(let i=0;i<=n;i++){
    const a=from+i*(9.42-2*(from-1.571))/n*.72;g.lineWidth=r>40?3:2;g.strokeStyle=i>n*.8?'#ff5a36':'#d9f2dc'
    g.beginPath();g.moveTo(x+Math.cos(a)*r*.93,74+Math.sin(a)*r*.93);g.lineTo(x+Math.cos(a)*r*.76,74+Math.sin(a)*r*.76);g.stroke()
   }
   g.lineWidth=r>40?4:3;g.strokeStyle='#ff7a3c';g.beginPath();g.moveTo(x,74);g.lineTo(x+Math.cos(from+.3)*r*.72,74+Math.sin(from+.3)*r*.72);g.stroke()
   g.fillStyle='#15171b';g.beginPath();g.arc(x,74,r*.15,0,7);g.fill()
  }
 })
 // Centre console: two vents, radio with an amber readout, heater slides.
 rounded(inside,.05,.8,fw+.33,.31,.27,.06,vinyl,.018,2)
 for(const s of [-1,1]){
  rounded(inside,.05+s*.072,.895,fw+.362,.125,.055,.012,dark,.006)
  for(let i=-1;i<=1;i++)box(inside,.05+s*.072,.895+i*.015,fw+.37,.112,.004,.007,soft)
  rounded(inside,s*.7,.893,fw+.332,.1,.055,.014,dark,.006)
 }
 rounded(inside,.05,.828,fw+.363,.2,.052,.012,dark,.005);rounded(inside,.05,.767,fw+.361,.22,.035,.012,dark,.005)
 for(const s of [-1,1])cyl(inside,.05+s*.083,.828,fw+.375,.0125,.017,metal,14).rotation.x=Math.PI/2
 for(let i=-2;i<=2;i++)rounded(inside,.05+i*.036,.767,fw+.37,.012,.02,.01,metal,.003)

 // Headlining, interior mirror and the shelf or load cover behind the seats.
 loft(inside,[front+.018,front+.1,.35,back-.1,back-.012].map((z,i)=>[-.71,-.6,-.3,0,.3,.6,.71].map(x=>[x,top-.021+[-.006,.006,.014,.008,-.006][i]*(1-(x/.71)**2)-.012*Math.abs(x/.71)**8,z])),pale)
 rounded(inside,0,1.302,front+.055,.236,.066,.03,dark,.022,3)
 tube(inside,[[0,1.392,front+.03],[0,1.36,front+.042],[0,1.312,front+.044]],.0085,dark)
 const mirror=mesh(body,new T.PlaneGeometry(.216,.048),std(0x93a1ad,.05,.95,{envMapIntensity:1.5}),0,1.301,front+.0712);mirror.userData.noBatch=true
 if(wagon){
  loft(inside,[bench+.16,bench+.19,1.6,2.0,2.2,2.235].map((z,i)=>[-.715,-.4,0,.4,.715].map(x=>[x,.9-(i>1&&i<5?.012*(1-(x/.715)**2):0)-(i===0||i===5?.012:0),z])),felt)
  cyl(inside,0,.893,bench+.165,.026,1.44,vinyl,14).rotation.z=Math.PI/2
  tube(inside,[[-.71,.897,2.238],[.71,.897,2.238]],.011,vinyl)
 }else{
  loft(inside,[1.075,1.1,1.25,1.42,1.548].map((z,i)=>[-.755,-.74,-.35,0,.35,.74,.755].map(x=>[x,(i===0?.872:.905)-(Math.abs(x)>.75?.02:0)-.004*i,z])),felt)
  for(const s of [-1,1]){
   rounded(inside,s*.5,.903,1.33,.235,.017,.165,vinyl,.008,2)
   for(let j=-4;j<=4;j++)box(inside,s*.5+j*.022,.9125,1.33,.012,.003,.135,dark)
  }
 }

 mergeInterior(inside,body,woven,mesh,std,shade)
 seatDriver({body,group,mesh,loft,tube,rounded,std,shade,model,b,dark})
 const lit=std(0xffffff,.32,0,{map:dials,emissiveMap:dials,emissive:0xe8fff0,emissiveIntensity:.5})
 const face=mesh(body,new T.PlaneGeometry(.335,.092),lit,-.387,.957,fw+.3185);face.userData.noBatch=true;face.rotation.x=-.12
 const radio=mesh(body,new T.PlaneGeometry(.066,.014),new T.MeshBasicMaterial({color:0xff9a3a}),.05,.832,fw+.3702);radio.userData.noBatch=true

 // The wheel turns on its own column, a cowl and two stalks stay still.
 const mount=group(body,-.378,1.039,-.371);mount.rotation.x=-.56
 const rs=group(mount);body.userData.rs=rs
 const grip=std(0x111215,.64,.02),hub=std(0x17181c,.5,.08)
 mesh(rs,new T.TorusGeometry(.175,.0168,14,64),grip)
 rounded(rs,0,.004,.002,.176,.062,.036,hub,.017,3)
 for(const s of [-1,1]){
  tube(rs,[[s*.064,.01,0],[s*.121,.006,0],[s*.17,0,0]],.0145,hub)
  tube(rs,[[s*.078,.012,0],[s*.021,-.054,0],[s*.01,-.166,0]],.0115,hub)
 }
 rounded(mount,0,-.004,-.082,.108,.092,.13,hub,.026,2)
 for(const s of [-1,1])tube(mount,[[s*.05,.004,-.075],[s*.115,.012,-.066],[s*.182,.026,-.052]],.0066,hub)
 return {rs,face}
}

 // Merge. Colour is kept per vertex, the weave comes from the material.
 function mergeInterior(inside,into,woven,mesh,std,shade){
 // The software path batches by material later, preserving seat fabric,
 // skin and clothing colours without a separate vertex-colour shader.
 if(!shade){
  for(const o of [...inside.children])into.add(o)
  return
 }
 for(const kind of [true,false]){
  const list=[]
  for(const o of inside.children){
   if(woven.has(o.material)!==kind)continue
   o.updateMatrix()
   const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(),n=g.attributes.position.count,colour=new Float32Array(n*3)
   for(let i=0;i<n;i++)o.material.color.toArray(colour,i*3)
   g.applyMatrix4(o.matrix);g.deleteAttribute('uv');g.setAttribute('color',new T.BufferAttribute(colour,3));list.push(g)
  }
  const m=textile(std(0xffffff,kind?.94:.56,kind?0:.03,{side:T.DoubleSide,vertexColors:true,envMapIntensity:kind?.8:1.1}),kind)
  shade.attach(m)
  const part=mesh(into,mergeGeometries(list),m);part.userData.noBatch=part.userData.cabin=true;part.layers.set(1)
 }}

export function seatDriver({body,group,mesh,loft,tube,rounded,std,shade,model,b,dark}){
 const woven=new Set(),pv=model===544,classic=pv||model===144||model===145
 // With clear windows an empty seat would drive itself. The driver gets in
 // when the round starts and is left out of the garage view.
 const driver=group(body),person=new T.Group()
 const column=winterColumns[model]
 if(column)driver.position.y=model===2026?.094:Math.min(-.025,winterModels[model].height-1.425)
 {
  const coat=std({244:0x3c4a35,245:0x27435c,744:0x5a2f2c,745:0x2b2d33,144:0x273b50,145:0x483927,544:0x32473e,940:0x2d3e56,945:0x582832,850:0x253644,855:0x303934,
   1036:0x48383b,1089:0x243851,360:0x4e3237,1201:0x283b35,1300:0x364456,1079:0x5c4932,2026:0x354354,1083:0x39402e,960:0x344253}[model],.95,0),knit=std(0xb23a2c,.97,0),cuff=std(0xd8d2c4,.97,0),glove=std(0x15161a,.7,.01),skin=std(0xb98768,.62,0)
  woven.add(coat).add(knit).add(cuff)
  const x=column?.x??-.387,ringOf=(stations,m,n=20)=>loft(person,stations.map(([y,z,w,d,cx=x])=>Array.from({length:n+1},(_,i)=>{const a=2*Math.PI*i/n+Math.PI/2;return [cx+w*swell(Math.cos(a),.82),y,z+d*swell(Math.sin(a),.9)]})),m)
  ringOf([[.56,.02,.17,.13],[.66,.035,.175,.135],[.8,.06,.178,.13],[.93,.075,.2,.125],[1.02,.085,.208,.108],[1.066,.09,.18,.092],[1.092,.092,.12,.078],[1.112,.09,.078,.07],[1.15,.084,.07,.066],[1.158,.083,.058,.055]],coat)
  ringOf([[1.13,.078,.05,.052],[1.165,.07,.053,.062],[1.195,.062,.064,.083],[1.235,.06,.073,.094],[1.265,.062,.075,.096],[1.288,.063,.074,.095]],skin)
  rounded(person,x,1.222,-.036,.021,.034,.026,skin,.01,2)
  for(const s of [-1,1]){
   rounded(person,x+s*.029,1.243,-.0285,.021,.0075,.008,dark,.0035,2)
   rounded(person,x+s*.077,1.228,.066,.012,.05,.03,skin,.006,2)
  }
  ringOf([[1.266,.064,.0785,.0995],[1.271,.064,.0835,.104],[1.292,.065,.084,.1045],[1.299,.065,.081,.1015]],cuff)
  ringOf([[1.297,.066,.08,.1005],[1.315,.067,.0775,.097],[1.334,.069,.067,.084],[1.348,.071,.05,.062],[1.355,.072,.027,.033],[1.357,.072,.003,.004]],knit)
  for(const s of [-1,1]){
   if(column){
    // Grip the actual rim slightly above nine and three. The steering
    // wheel turns through the gloves, so the arms stay on the driver's
    // side of the wheel even at full lock.
    const {y,z,r,tilt}=column,grasp=.35,rise=r*Math.sin(grasp)
    const hand=[x+s*r*Math.cos(grasp),y+rise*Math.cos(tilt)-driver.position.y,z+rise*Math.sin(tilt)]
    const elbow=[x+s*.246,.856,-.081]
    tube(person,[[x+s*.17,1.018,.085],[x+s*.211,.985,.06],[x+s*.243,.883,-.045],elbow],.052,coat)
    tube(person,[elbow,[x+s*.226,(elbow[1]+hand[1])*.5-.017,(elbow[2]+hand[2])*.5],
     [hand[0]+s*.005,hand[1]-.018,hand[2]+.036]],.04,coat)
    rounded(person,...hand,.056,.079,.062,glove,.023,3).rotation.set(tilt,0,s*grasp)
    continue
   }
   const hand=model===850||model===855?[-.378+s*.17,.999,-.346]:classic?[x+s*(pv?.183:.173),.964,pv?-.31:-.289]:[-.378+s*.166,1.052,-.366]
   tube(person,[[x+s*.17,1.018,.085],[x+s*.215,.985,.06],[x+s*.262,.87,-.09],[x+s*.258,.852,-.15]],.052,coat)
   tube(person,[[x+s*.26,.86,-.13],[x+s*.225,.93,-.25],[hand[0],hand[1]-.022,hand[2]+.035]],.042,coat)
   rounded(person,...hand,.05,.075,.062,glove,.022,3)
  }
  const anchor=body.userData.beltAnchor
  const shoulder=anchor?[anchor[0],anchor[1]-driver.position.y,anchor[2]]:[-.735,1.21,b+.03]
  const chest=[shoulder,[-.6,1.098,.128],[-.52,1.052,.0],[-.42,.92,-.062],[-.32,.77,-.088],[-.235,.63,-.05]]
  loft(person,chest.map(([a,y,z],i)=>[[a-.018,y-.012,z],[a+.016,y+.016,z]]),dark)
 }
 if(classic){
  // Place mittens on the lower, more upright vintage wheel. Position
  // the seated driver without altering the seat, wheel or pillar meshes.
  driver.position.set(pv?.071:.009,pv?-.018:-.024,pv?-.012:-.079)
 }
 mergeInterior(person,driver,woven,mesh,std,shade)
 driver.visible=false;body.userData.driver=driver
}

// Secondary fittings visible through the P80 and 900 windows. Keep all
// static fittings available to the body's material merger and leave the
// steering wheel on its live shaft. No additional display textures.
export function ninetiesCabin({body,spec,box,rounded,cyl,loft,std,dark,alloy,mould}){
 const p=spec.fwd,trim=std(p?0x474445:0x313336,.57,.11,{side:T.DoubleSide})
 const ivory=std(0xb2b1a6,.61,.03),red=std(0xa32a25,.49,.11)
 const block=(...args)=>box(body,...args)
 const dial=(x,y,z,r,d,m)=>{const a=cyl(body,x,y,z,r,d,m,12);a.rotation.x=Math.PI/2}
 const panel=p?-.431:-.429
 if(p){
  block(0,.775,-.483,.257,.29,.097,trim)
  block(-.38,.943,-.49,.407,.077,.009,dark)
  for(const x of [-.452,-.307]){
   dial(x,.945,-.482,.037,.006,mould)
   block(x-.011,.95,-.478,.0025,.032,.002,ivory).rotation.z=.82
  }
  block(.343,.805,-.455,.46,.138,.016,trim)
  block(.205,.843,-.443,.092,.032,.01,dark)
  block(.196,.847,-.436,.052,.007,.006,alloy)
 }else{
  dial(.369,.808,-.496,.018,.02,dark)
  dial(.369,.808,-.481,.009,.012,alloy)
  block(0,.598,-.128,.223,.171,.734,mould)
 }
 // Centre vents, hazard switch, heater, cassette deck and selector.
 const ventY=p?.885:.884
 for(const x of [-.05,.05,.637,-.659]){
  const z=Math.abs(x)>.5?(p?-.447:-.495):panel
  block(x,ventY,z,.097,.046,.017,dark)
  for(let i=-1;i<=1;i++)block(x,ventY+.011*i,z+.01,.095,.002,.003,trim)
  for(const s of [-1,1])block(x+.02*s,ventY,z+.011,.002,.044,.003,mould)
 }
 block(-.113,ventY-.006,panel,.019,.023,.02,red)
 block(0,.803,panel+.009,.199,.063,.01,mould)
 for(let i=-1;i<=1;i++){
  dial(.063*i,.803,panel+.019,.022,.021,dark)
  block(.063*i,.806,panel+.031,.003,.022,.002,ivory).rotation.z=i*.6
 }
 block(0,.713,panel,.201,.105,.032,dark)
 block(0,.742,panel+.017,.119,.008,.003,trim)
 block(0,.716,panel+.018,.062,.015,.003,ivory)
 for(let i=0;i<6;i++)block(.024*(i-2.5),.685,panel+.017,.019,.009,.006,trim)
 for(const x of [-.077,.077])dial(x,.718,panel+.022,.011,.018,mould)
 block(0,.619,-.247,.182,.047,.276,trim)
 block(-.012,.648,-.246,.023,.012,.144,dark)
 cyl(body,-.012,.7,-.242,.011,.114,mould,10)
 rounded(body,-.012,.767,-.242,.081,.05,.042,mould,.016)
 for(const s of [-1,1]){
  const h=spec.height-.096,z=p?-.089:-.154
  // Folded sun visors and seat belts with metal upper guides.
  block(s*.378,h,z,.391,.019,.119,trim).rotation.x=.075
  block(s*.674,1.176,spec.bPost+.049,.055,.054,.047,mould)
  block(s*.649,1.174,spec.bPost+.049,.01,.021,.047,alloy)
  loft(body,[[.673,1.175,.045],[.69,.99,.028],[.703,.836,-.032],[.676,.534,-.09]]
   .map(([x,y,d])=>[-1,1].map(k=>[x*s,y,spec.bPost+d+k*.023])),trim)
  block(s*.133,.598,.102,.033,.066,.042,mould).rotation.x=-.19
  block(s*.133,.633,.096,.028,.009,.026,red)
  for(const q of [-1,1]){
   const dz=q<0?-.134:.801
   block(s*.717,.773,dz,.026,.057,.127,mould)
   block(s*.702,.777,dz,.008,.013,.081,alloy)
  }
 }
}
