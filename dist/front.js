import {softwarePane,flankWidth} from './corners.js'
import {lensesAtWing} from './nose.js'
import * as T from './three.module.js'
import {lampGLSL,lampVertex as vertexShader,lensPlaces} from './lampglass.js'

// The glass of the front lamps. The bowl behind it is in lamps.js. Here are the
// ribs, which change from field to field, the moulded border and the dirt.
const fragmentShader=lampGLSL+`
uniform float day,powerBeam,kind,early,turnSignal;
varying vec2 coord;
varying vec3 eye,faceNormal,axis;
float line(float u,float w){
 float f=fwidth(u)*.6+.0004;
 return 1.-smoothstep(w-f,w+f,abs(u));
}
void main(){
 vec2 uv=coord,p=uv*2.-1.;
 vec3 V=normalize(eye),N=normalize(faceNormal),col;
 if(dot(V,N)<0.)N=-N;
 // Domed round glasses sit on a lamp that faces straight ahead.
 vec3 ahead=normalize(axis);
 Lamp l=lampAt(eye,kind>.5&&kind<1.5?(dot(ahead,N)<0.?-ahead:ahead):N,uv);
 float edge=min(min(uv.y,uv.x),min(1.-uv.y,1.-uv.x));
 float grain=fract(sin(dot(floor(uv*543.),vec2(38.26,13.07)))*625.72);
 float low=uv.y;
 if(kind<1.5){
  bool circle=kind>.5,main_=kind>1.1||kind<.5;
  float radius=length(p),field,rim;
  vec2 rib,bend;
  if(circle){
   // Two halves with their ribs half a step apart, and a plain outer ring.
   field=step(.16,p.y)+step(-.49,p.y);rim=1.-radius;
   rib=vec2(uv.x*33.+.5*step(.16,p.y),uv.y*11.);
   bend=vec2(mix(.34,.2,step(.5,mod(field,2.))),.05)*(1.-.75*smoothstep(.8,.9,radius));
  }else{
   field=step(.24,uv.y)+step(.48,uv.y)+step(.75,uv.y);rim=edge*2.;
   rib=vec2(uv.x*(54.+5.*early)+field*.15,uv.y*24.);
   bend=vec2(field<.5?.36:field<1.5?.2:field<2.5?.26:.38,.08);
  }
  float power=main_?(.79-.52*day)+powerBeam*2.4:powerBeam*3.7;
  if(broken>.5)power=0.;
  col=reflectorLamp(l,V,uv,vec4(0.,0.,1.,1.),circle,rib,bend,power,mix(vec3(1.,.70,.37),vec3(1.,.80,.53),powerBeam));
  // Borders between the fields, and the lip where the glass is ground flat.
  float cut=circle?line(p.y-.16,.014)+line(p.y+.49,.012):line(uv.y-.24,.005)+line(uv.y-.48,.004)+line(uv.y-.75,.005);
  col*=1.-.3*min(1.,cut)*(circle?1.-smoothstep(.8,.86,radius):1.);
  col*=.42+.58*smoothstep(.0,circle?.13:.1,rim);
  col+=nearbyLight((vec4(N,0.)*viewMatrix).xyz)*(.16*line(rim-(circle?.075:.05),circle?.02:.011)+.1*line(rim-.02,.012));
 }else{
  float clear=step(2.5,kind),blink=broken>.5?0.:turnSignal;
  vec3 tint=mix(vec3(.95,.215,.004),vec3(.72,.79,.83),clear);
  col=pressedLens(l,V,uv,vec2(.285,.5),uv*vec2(48.,17.),tint,tint,blink*(1.-clear)*4.6+(broken>.5?0.:clear*.06*(1.-day)));
  col+=tint*blink*clear*exp(-uv.y*8.)*vec3(.61,.2,.03);
  col*=.38+.62*smoothstep(.0,.075,edge);
  col+=nearbyLight((vec4(N,0.)*viewMatrix).xyz)*tint*.22*line(edge-.027,.007);
 }
 // Winter: grey at the bottom of the glass, salt specks and a dry seam.
 float salt=(1.-smoothstep(.0,.15,low))*(.2+.5*grain);
 col=lampSkin(col,V,N,salt);
 col=mix(col,nearbyLight((vec4(N,0.)*viewMatrix).xyz)*vec3(.5,.5,.48),salt*.6);
 if(broken>.5)col=shatter(col,coord*vec2(5.7,4.1)+kind);
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
// Software equivalent of the round reflector above. The three fields
// have offset flutes, two horizontal cuts and a clear ground edge.
function sealedBeam(aux,high){
 const {hypot,cos,sin,exp,abs,PI}=Math,n=128,data=new Uint8ClampedArray(n*n*4)
 const power=aux?(high?1.18:0):high?1.34:.76
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const u=(i+.5)/n,v=1-(j+.5)/n,x=2*u-1,y=2*v-1,r=hypot(x,y)
  const rib=2*PI*(u*33+(y>.16?.5:0)),flute=sin(rib)
  const edge=r>.98?.52:r>.94?.77:r>.906?1.12:1
  const seam=r<.85&&(abs(y-.16)<.011||abs(y+.49)<.011)
  const bowl=r+.021*flute
  const silver=132+27*y+23*cos(bowl*9)+37*exp(-abs(bowl-.65)*23)
   +48*exp(-abs(y-.64+.22*x*x)*28)-32*exp(-abs(bowl-.24)*35)
  const ribs=r<.89?17*flute+9*cos(rib*2)+7*cos(22*PI*v):0
  const metal=edge*(silver+ribs)*(seam?.63:1)
  const light=power*(22+exp(-bowl*bowl*3.1)*(139+flute*32)+118*exp(-r*r*39))
  const k=4*(i+n*j)
  data[k]=metal-9+light*1.35
  data[k+1]=metal+light*.91
  data[k+2]=metal+9+light*.49
  data[k+3]=255
 }
 return {width:n,height:n,data}
}
export function createFront({mesh,box,cyl,tube,loft,rounded,glow,std,flat,bright,alloy,mould,rubber,shadowTrim,shield,badgeGeometry,R,day,around}){
 const gpu=R.isWebGLRenderer, powerBeam={value:0},pi=Math.PI
 // A round sealed-beam unit. Project each curved lens onto its own
 // reflector plane before batching, so both lens shapes use the same ribs.
 const round=gpu?new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{...around?.uniforms,day,powerBeam,
  kind:{value:1.25},early:{value:1},turnSignal:{value:0}},side:T.DoubleSide}):flat(0xffdcab)
 const driving=gpu?new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{...around?.uniforms,day,powerBeam,
  kind:{value:1},early:{value:1},turnSignal:{value:0}},side:T.DoubleSide}):flat(0x92979c)
 round.userData.shared=driving.userData.shared=true
 const beams=[]
 function addRound(body,[x,y,z],aux){
  if(gpu||[544,144,145].includes(body.userData.model))for(const lens of body.children){
   if(lens.material!==round&&lens.material!==driving&&lens.material!==rectangular)continue
   // From here on its own directions are those of the car.
   lens.updateMatrix();lens.geometry.applyMatrix4(lens.matrix)
   lens.position.set(0,0,0);lens.rotation.set(0,0,0);lens.scale.set(1,1,1)
   lensPlaces(lens)
   // Project the sphere on the PV and the cylinder caps on the 140
   // into the same frontal plane. Keep auxiliary glass dark on low beam.
   if(!gpu){
    const spot=lens.material===driving
    const pair=beams[+spot]??=[sealedBeam(spot,false),sealedBeam(spot,true)]
    lens.userData.lens=()=>pair[powerBeam.value>.5?1:0]
   }
  }
  for(const s of [-1,1]){
   hot.push([lensFlare(body,s*x,y,z-.063,.7,.42,0xffe1ad,0),false])
   if(aux)hot.push([lensFlare(body,s*aux[0],aux[1],aux[2]-.021,.59,.33,0xffeacd,0),true])
  }
 }
 const smoked=std(0x151719,.32,.21),chrome=std(0xe4e4de,.15,.78),graphite=std(0x34363a,.4,.21)
 const turns=[{value:0},{value:0}],side=[std(0xcb620b,.25,.23,{emissive:0xff7c06}),std(0xcb620b,.25,.23,{emissive:0xff7c06})]
 for(let m of side)m.userData.shared=true
 const silver=std(0xe4e6ed,.21,.6,{emissive:0xaebad0,emissiveIntensity:.31})
 silver.userData.shared=true
 const insert=(kind,old,id=0)=>gpu?new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{...around?.uniforms,day,kind:{value:kind},early:{value:old?1:0},powerBeam,turnSignal:turns[id]},side:T.DoubleSide}):flat([0xffe6be,0x939493,0xef7918,0xcacdd3][kind])
 const lenses=[false,true].map(old=>[0,1,2,3,2,3].map((n,i)=>insert(n,old,i>3?1:0)))
 const rectangular=lenses[0][0]
 rectangular.userData.shared=true
 // Limit flare to the visible side of the car, with a continuous fade in
 // grazing views. Depth testing remains on for poles and other foreground objects.
 const hot=[],repeaters=[],flares=new WeakMap()
 const dir=new T.Vector3(),eye=new T.Vector3()
 function lensFlare(body,x,y,z,w,h,color,amount,dx=0,dz=-1){
  const sprite=glow(body,x,y,z,w,h,color,amount)
  if(!flares.has(body))flares.set(body,[])
  flares.get(body).push({sprite,dx,dz})
  sprite.onBeforeRender=(renderer,scene,camera)=>{
   eye.setFromMatrixPosition(sprite.matrixWorld)
   eye.subVectors(camera.position,eye).normalize()
   dir.set(dx,0,dz).transformDirection(body.matrixWorld)
   let weight=sprite.userData.dead?0:T.MathUtils.smoothstep(dir.dot(eye),.06,.82)
   sprite.material.opacity=(sprite.userData.level||0)*weight
  }
  return sprite
 }
 // Cull additive lenses whose contribution is exactly zero in this view.
 // Keep onBeforeRender for the one-off six-face environment capture.
 function aim(camera,body){
  for(const {sprite} of flares.get(body)||[]){
   sprite.onBeforeRender(null,null,camera)
   sprite.visible=sprite.material.opacity>0
  }
 }
 function update(beam,indicator=0){
  powerBeam.value=beam
  if(!gpu){
   rectangular.color.set(beam>.5?0xfffee7:0xffe6be)
   round.color.set(beam>.5?0xfffee7:0xffdcab)
   driving.color.set(beam>.5?0xfef1ae:0x92979c)
  }
  for(let i=0;i<2;i++){
   const lit=Math.max(0,indicator*(i*2-1))
   turns[i].value=lit;side[i].emissiveIntensity=.056+2.484*lit
   if(!gpu)for(const l of lenses)l[2+i*2].color.set(lit?0xffdb69:0xe37b14)
  }
  for(const [sprite,s] of repeaters)sprite.userData.level=.62*Math.max(0,s*indicator)
  for(let [sprite,fog] of hot){
   sprite.userData.level=(fog?.84*beam:.31+.43*beam)*(1.-.49*day.value)
   sprite.scale.x=(fog?.685:.93)+beam*.41
   sprite.scale.y=(fog?.625:.42)+beam*.22
  }
  if(!gpu){
   lenses[0][1].color.set(beam>.5?0xfff6d6:0x858d95)
   for(let items of lenses)items[0].color.set(beam>.5?0xfffee4:0xffe4ae)
  }
 }
 function fit(body,model,paint,fw){
  const old=model<500,gw=old?.734:.641,hh=old?.276:.28,cy=.671
  const [main,spot]=lenses[old?1:0],grilleStart=body.children.length
  if(gpu){
   if(old){
    const gl=mesh(body,badgeGeometry('GL',.067,.029),silver,-gw*.32,.598,-2.4595)
    gl.rotation.y=pi
    rounded(body,-gw*.32,.598,-2.457,.077,.037,.006,shadowTrim,.003)
   }
   for(let j=0;j<4;j++)box(body,0,.578+j*.071,-2.445,gw-.011,.004,.006,rubber)
  }
  // Painted leading return, gasket, chrome surround and deep recess.
  rounded(body,0,.834,-2.414,gw+.018,.025,.048,rubber,.006)
  rounded(body,0,cy,-2.378,gw+.043,hh+.048,.083,rubber,.017,2)
  rounded(body,0,cy,-2.413,gw+.033,hh+.039,.048,chrome,.016,3)
  rounded(body,0,cy,-2.427,gw+.011,hh+.012,.023,graphite,.008)
  rounded(body,0,cy,-2.436,gw,hh,.014,shadowTrim,.007)
  for(let y of [-.088,0,.088])box(body,0,cy+y,-2.444,gw-.002,.006,.003,smoked)
  let count=old?32:29
  for(let i=0;i<count;i++){
   let x=(i-(count-1)*.5)*gw/count
   box(body,x,cy,-2.449,.0083,hh-.002,.013,smoked)
   box(body,x,cy,-2.456,.0031,hh-.004,.003,alloy)
   if(gpu)box(body,x-.0027,cy+.001,-2.457,.00113,hh-.008,.002,silver)
  }
  for(let s of [-1,1]){
   rounded(body,s*(gw*.5+.011),cy,-2.445,.012,hh+.024,.022,silver,.005)
   rounded(body,0,cy+s*(hh*.5+.011),-2.445,gw+.026,.011,.021,silver,.005)
  }
  rounded(body,0,.51,-2.396,gw+.058,.035,.038,old?alloy:mould,.006)
  let ang=-Math.atan2(hh-.012,gw-.016),span=Math.hypot(gw-.016,hh-.012)
  rounded(body,0,cy,-2.46,span,.028,.008,smoked,.003).rotation.z=ang
  rounded(body,0,cy,-2.466,span,.022,.009,old?silver:graphite,.003).rotation.z=ang
  for(const y of old?[.007]:[-.008,.008]){
   rounded(body,0,cy+y,-2.471,span-.005,old?.003:.005,.004,silver,.001).rotation.z=ang
  }
  // Square iron mark. The ring and arrow stand proud of the enamel.
  let badge=old?.084:.071
  rounded(body,0,cy,-2.477,badge+.009,badge+.012,.016,mould,.006,2)
  rounded(body,0,cy,-2.484,badge+.003,badge+.005,.008,bright,.003,2)
  let cap=mesh(body,new T.PlaneGeometry(badge,badge),new T.MeshBasicMaterial({map:shield}),0,cy,-2.489)
  cap.rotation.y=pi
  if(gpu){
   for(let [start,len] of [[.42,2.24],[3.56,2.21]]){
    mesh(body,new T.TorusGeometry(badge*.32,.00145,6,26,len),bright,.003,cy-.003,-2.4901).rotation.z=start
   }
   for(let s of [-1,1]){
    const h=old?.679:.774,z=fw-(old?.213:.128)
    const x=flankWidth(old,z,h)
    for(const [m,d,y] of [[shadowTrim,.003,h-.0017],[silver,.0057,h]]){
     const fender=mesh(body,badgeGeometry('VOLVO',old?.132:.134,.019),m,s*(x+d),y,z)
     fender.rotation.y=s*pi*.5
    }
   }
  }
  for(let j=grilleStart;j<body.children.length;j++){
   const part=body.children[j]
   if(Math.abs(part.position.x)<.61)part.position.z+=old?.017:.011
  }
  for(const s of [-1,1]){
   const id=s===-1?0:1,amber=lenses[old?1:0][2+2*id],white=lenses[old?1:0][3+2*id]
   const {lx,mid,bottom,face,section,divider,foot,top}=lensesAtWing({body,loft,old,fw,s,gw,main,amber,white,gpu,powerBeam,blink:turns[id],
    paint,gap:shadowTrim,rubber,mould,bright,alloy,chrome,graphite})
   const hotSpot=lensFlare(body,s*lx,mid,-2.511,.93,.42,0xffdeb7,.244)
   if(s>0)body.userData.rear.head=hotSpot.position
   hot.push([hotSpot,false])
   if(gpu){
    // Three fasteners on the two-colour 240 corner lens.
    for(const [y,i] of old?[[foot+.023,0],[divider,3],[top-.023,0]]:[[.774,2]]){
     const [x,,z]=section(y,.0015)[i],cx=x+(i===0?s*.014:0)
     cyl(body,cx,y,z,.0045,.004,alloy,9).rotation.x=pi*.5
     cyl(body,cx,y,z-.002,.0017,.002,mould,6).rotation.x=pi*.5
    }
   }
   // The blade lies against the raked glass on both ends.
   const point=(u,y,depth)=>face(bottom+y,u,depth)
   const pos=point(.146,.016,.017)
   cyl(body,...pos,.013,.028,mould,12).rotation.x=pi*.5
   cyl(body,...point(.146,.016,.034),.008,.007,graphite,8).rotation.x=pi*.5
   tube(body,[pos,point(.21,.024,.027),point(.57,.059,.023)],.0046,mould)
   tube(body,[point(.25,.058,.014),point(.5,.065,.021),point(.88,.054,.014)],.0048,mould)
   tube(body,[point(.23,.054,.009),point(.55,.056,.011),point(.9,.05,.009)],.0036,rubber)
   const z=fw-(old?.088:.13),h=old?.681:.581,x=flankWidth(old,z,h)
   rounded(body,s*(x+.004),h,z,.01,.043,.073,mould,.004)
   rounded(body,s*(x+.011),h,z,.009,.034,.064,side[id],.004)
   if(gpu){
    for(let d=-3;d<=3;d++)box(body,s*(x+.016),h,z+.008*d,.001,.026,.0011,0x96400b)
    box(body,s*(x+.016),h+.013,z,.001,.0016,.055,0xffcb71)
   }
   repeaters.push([lensFlare(body,s*.797,(foot+divider)*.5,-2.467,.406,.297,0xff7211,0,s*.47,-1),s])
   repeaters.push([lensFlare(body,s*(x+.043),h,z,.34,.211,0xff7111,0,s,0),s])
   if(!gpu&&model===745){
    const x=s*.278
    box(body,x,.531,-2.486,.049,.097,.065,graphite)
    cyl(body,x,.702,-2.501,.131,.079,rubber,22).rotation.x=pi*.5
    cyl(body,x,.702,-2.544,.127,.024,chrome,22).rotation.x=pi*.5
    const disk=mesh(body,new T.CircleGeometry(.114,24),spot,x,.702,-2.559)
    disk.rotation.y=pi
    softwarePane(disk,'spot',false,()=>powerBeam.value>.5)
   }
   if(gpu&&model===745){
    const k=s*.278
    // Auxiliary lamp clamps, bowl, spun chrome ring and circular fluted face.
    rounded(body,k,.545,-2.485,.046,.118,.052,graphite,.009)
    rounded(body,k,.503,-2.464,.093,.027,.107,mould,.009)
    cyl(body,k,.702,-2.501,.131,.079,rubber,40).rotation.x=pi*.5
    cyl(body,k,.702,-2.544,.129,.024,chrome,40).rotation.x=pi*.5
    cyl(body,k,.702,-2.559,.123,.009,smoked,40).rotation.x=pi*.5
    mesh(body,new T.TorusGeometry(.117,.0047,6,48),alloy,k,.702,-2.566)
    mesh(body,new T.CircleGeometry(.114,48),spot,k,.702,-2.567).rotation.y=pi
    hot.push([lensFlare(body,k,.702,-2.72,.68,.62,0xffdfac,0),true])
   }
  }
 }
 // gone(sprite) tells whether the lamp that a flare belongs to is broken.
 function darken(body,gone){for(const {sprite} of flares.get(body)||[])sprite.userData.dead=gone(sprite)}
 return {fit,update,powerBeam,aim,round,rectangular,driving,addRound,darken}
}
