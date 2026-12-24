import {softwarePane,flankWidth} from './corners.js'
import {lensesAtWing} from './nose.js'
import * as T from './three.module.js'
import {dentShift,shatterGLSL} from './occlusion.js'

// Optical inserts. Molded ribs distort the parabolic reflector behind the glass.
// At a distance each group of prisms fades into its average to avoid shimmer.
const vertexShader=`${dentShift}
varying vec2 coord;varying float broken;
varying vec3 eye,faceNormal;
void main(){
 coord=uv;broken=1.-shift.w;
 vec4 v=modelViewMatrix*vec4(position,1.);
 eye=-v.xyz;
 faceNormal=normalMatrix*normal;
 gl_Position=projectionMatrix*v;
}`
const fragmentShader=`
uniform float day,powerBeam,kind,early,turnSignal;
varying vec2 coord;varying float broken;
${shatterGLSL}
varying vec3 eye,faceNormal;
float ribs(float u){
 float f=1.-smoothstep(.24,.81,fwidth(u));
 return (.78*sin(6.283185*u)+.22*sin(12.56637*u))*f;
}
float line(float u,float w){
 float f=fwidth(u)*.6+.0004;
 return 1.-smoothstep(w-f,w+f,abs(u));
}
void main(){
 vec2 uv=coord, p=uv*2.-1.;
 vec3 V=normalize(eye),N=normalize(faceNormal);
 if(dot(V,N)<0.)N=-N;
 vec3 R=reflect(-V,N);
 float incidence=max(0.,dot(N,V));
 float edge=min(min(uv.y,uv.x),min(1.-uv.y,1.-uv.x));
 float dip=uv.y-.5;
 float bound=step(.24,uv.y)+step(.48,uv.y)+step(.75,uv.y);
 float rx=ribs(uv.x*(54.+5.*early)+bound*.15);
 float ry=ribs(uv.y*67.);
 float patina=fract(sin(dot(floor(uv*543.),vec2(38.26,13.07)))*625.72);
 vec3 col;
 if(kind<1.5){
  bool fog=kind>.5;
  float azi=length(p);
  float reg=1.-smoothstep(.64,.74,abs(p.x));
  float flute=rx*(.07+.04*reg)+.025*ry;
  vec2 q=p+vec2(R.x,R.y)*vec2(.17,.18)+vec2(flute,.018*ry);
  if(!fog)q.x*=1.24;
  float bowl=length(q);
  float bands=.18+.16*cos(q.y*13.+q.x*q.x*3.)+.135*sin(q.x*14.+q.y*.5)+.07*ry;
  float mirror=.54*abs(sin(bowl*4.85+.22))+.16;
  float cove=smoothstep(.52,.96,bowl);
  vec3 steel=mix(vec3(.096,.126,.159),vec3(.39,.455,.54),mirror);
  steel*=.4+bands+.24*rx;
  steel+=vec3(.107,.128,.16)*(.5+.5*cos(q.x*29.+q.y*.5))*(.63+.37*rx);
  steel+=vec3(.092,.099,.12)*sin(q.y*13.+R.y*.62)*smoothstep(.14,.81,abs(p.x));
  steel+=.42*exp(-abs(q.y-.29+.122*q.x*q.x)*26.)+.14*line(abs(q.x)-.85,.012);
  float filament=exp(-5.3*dot(q,q));
  float rim=fog?1.-azi:edge*2.;
  float bulb=1.-smoothstep(.179,.23,bowl);
  steel=mix(steel,vec3(.082,.083,.086),.66*bulb);
  float reflector=(.17+.8*filament+.27*abs(sin(bowl*6.4)))*(1.-.53*cove);
  float watts=fog?powerBeam*2.88:(.79-.52*day)+powerBeam*1.78;
  if(kind>1.1)watts=.66-.42*day+powerBeam*1.83;
  if(broken>.5)watts=0.;
  float segment=line(abs(p.y)-.445,.012)+line(abs(p.x)-.605,.009);
  float caustic=(1.-smoothstep(.24,.76,abs(p.x)))*exp(-abs(q.y-.056)*13.);
  steel+=vec3(.69,.78,.85)*(.14*segment+.36*caustic+.064*rx+.15*line(rim-.128,.018));
  steel+=vec3(.16,.18,.21)*smoothstep(.0,.8,p.y)*(.74+rx*.21);
  steel*=1.-.41*line(abs(p.x)-.918,.031);
  col=steel*(.803+.42*day)+mix(vec3(1.,.693,.323),vec3(1.,.792,.504),powerBeam)*watts*
    (reflector*(.9+.43*flute+.085*rx)+(.73+.14*ry)*filament+1.77*exp(-13.*length(q*vec2(.41,1.41)))+.26*caustic);
  col+=vec3(.35,.38,.42)*(.55+.35*rx+.15*ry)*smoothstep(.70,.98,abs(p.x));
  col*=.917+.124*rx;
  col+=vec3(.173,.202,.24)*line(uv.y-.263,.013);
  col*=1.-.13*line(uv.y-.264,.004);
  col*=1.-.24*(line(uv.y-.24,.005)+line(uv.y-.48,.003)+line(uv.y-.75,.004));
  col*=1.-.23*line(abs(p.x)-.73,.005);
  col*=.6+.4*smoothstep(.02,.153,rim);
  col+=.27*line(rim-.05,.009);
  if(kind>1.1){
   // Fluted E-code round glass, with shallow corrugations above the
   // cutoff, a smooth peripheral lip and an iodide bulb shield.
   float radius=length(p);
   float inner=1.-smoothstep(.79,.88,radius);
   float glassCut=abs(p.y+.17+.115*max(0.,-p.x));
   float flute=ribs(uv.x*33.+.5*step(.16,p.y));
   float diff=step(.16,p.y)+step(-.49,p.y);
   float rings=line(radius-.884,.018)+.57*line(radius-.937,.012);
   float lens=smoothstep(.76,.97,radius);
   float coreShade=1.-smoothstep(.112,.131,length(q+vec2(.0,.053)));
   col*=1.-inner*(.075*(2.-diff)+.09*flute+.16*line(glassCut,.016)+.36*day*coreShade*(1.-powerBeam));
   col+=vec3(.12,.15,.19)*inner*max(0.,flute)+vec3(.49,.53,.58)*rings;
   col*=1.-.39*lens;
  }
  if(!fog){
   float bottom=1.-smoothstep(.0,.076,uv.y);
   col+=vec3(.27,.29,.26)*bottom;
  }
 }else{
  float clear=step(2.5,kind);
  float u=ribs(uv.x*48.);
  float v=ribs(uv.y*17.);
  float cell=.64+.18*u+.13*v+.113*u*v;
  p.x+=.43;
  float lens=exp(-1.6*length(p*.83));
  float reflector=.52+.13*cos(18.*uv.x)+.21*lens+.14*cos(uv.y*9.+R.x);
  float lamp=exp(-4.2*dot(p+vec2(.054,.0),p+vec2(.054,.0)));
  float returnGlass=smoothstep(.43,.64,uv.x);
  float reflection=.125*sin(13.*uv.x+.31*R.x)+.119*sin(8.*uv.y+.72*R.y);
  reflector+=reflection+.121*cos(28.*uv.x)*returnGlass;
  vec3 tint=mix(vec3(1.,.165,.002),vec3(.61,.71,.79),clear);
  col=tint*cell*(reflector*.61+.31*lens+.16*lamp);
  float blink=broken>.5?0.:turnSignal;
  col+=vec3(1.,.218,.007)*blink*(1.-clear)*(.24+cell*1.52+lamp*1.16);
  col+=vec3(1.,.31,.048)*blink*clear*exp(-uv.y*8.)*.61;
  col+=vec3(.94,.48,.122)*lamp*mix(.32,.08,clear);
  col*=.49+.58*day;
  col+=vec3(.13,.135,.148)*max(0.,u*v)*.53;
  col+=vec3(.11,.12,.143)*exp(-abs(R.y-.24)*28.);
  col*=1.-.153*line(uv.x-.48,.009);
  col*=1.-.17*line(uv.y-.18,.023);
  col*=.92+.135*u+.09*v;
  col+=vec3(.288,.261,.187)*line(uv.y-.91,.019);
  col+=vec3(.134,.118,.089)*line(uv.y-.11,.023);
  // The return is in the shadow of the painted wing. Keep the amber
  // bulb behind the optical flutes even at glancing camera angles.
  col*=.46+.54*smoothstep(.002,.092,edge);
  col*=1.-.33*smoothstep(.76,1.,uv.x)-.19*smoothstep(.89,1.,uv.y);
  col+=vec3(.086,.073,.046)*line(uv.x-.045,.005);
  col+=.13*line(edge-.027,.006);
 }
 // Winter grime at the bottom of the glass, salt specks and a dry seam.
 float salt=(1.-smoothstep(.0,.136,uv.y))*(.21+.53*patina);
 col=mix(col,vec3(.39,.38,.34),salt*.43);
 col+=vec3(.17,.178,.192)*line(edge-.037,.004)*patina;
 float gloss=exp(-abs(R.y-.24-.13*R.x)*13.);
 col+=vec3(.17,.208,.27)*gloss+vec3(.13,.16,.2)*pow(1.-incidence,2.);
 col+=vec3(1.,.74,.44)*pow(max(0.,dot(R,normalize(vec3(.18,.43,.915)))),124.)*.64;
 col*=.971+.058*patina;
 if(broken>.5)col=shatter(col,coord*vec2(5.7,4.1)+kind);
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
export function createFront({mesh,box,cyl,tube,loft,rounded,glow,std,flat,bright,alloy,mould,rubber,shadowTrim,shield,badgeGeometry,R,day}){
 const gpu=R.isWebGLRenderer, powerBeam={value:0},pi=Math.PI
 // A round sealed-beam unit. Project each curved lens onto its own
 // reflector plane before batching, so both lens shapes use the same ribs.
 const round=gpu?new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{day,powerBeam,
  kind:{value:1.25},early:{value:1},turnSignal:{value:0}},side:T.DoubleSide}):flat(0xffdcab)
 const driving=gpu?new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{day,powerBeam,
  kind:{value:1},early:{value:1},turnSignal:{value:0}},side:T.DoubleSide}):flat(0x92979c)
 round.userData.shared=driving.userData.shared=true
 function addRound(body,[x,y,z],aux){
  if(gpu)for(const lens of body.children){
   if(lens.material!==round&&lens.material!==driving&&lens.material!==rectangular)continue
   const g=lens.geometry,p=new T.Vector3(),{position,uv}=g.attributes
   lens.updateMatrix()
   const bounds=new T.Box3()
   for(let i=0;i<position.count;i++)bounds.expandByPoint(p.fromBufferAttribute(position,i).applyMatrix4(lens.matrix))
   for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i).applyMatrix4(lens.matrix)
    bounds.getParameter(p,p);uv.setXY(i,1-p.x,p.y)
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
 const insert=(kind,old,id=0)=>gpu?new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{day,kind:{value:kind},early:{value:old?1:0},powerBeam,turnSignal:turns[id]},side:T.DoubleSide}):flat([0xffe6be,0x939493,0xef7918,0xcacdd3][kind])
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
   const gl=mesh(body,badgeGeometry('GL',.067,.029),old?silver:chrome,-gw*.32,.598,-2.4595)
   gl.rotation.y=pi
   rounded(body,-gw*.32,.598,-2.457,.077,.037,.006,shadowTrim,.003)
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
   box(body,x,cy,-2.456,old?.0031:.0021,hh-.004,.003,old?alloy:graphite)
   if(gpu)box(body,x-.0027,cy+.001,-2.457,old?.00113:.00083,hh-.008,.002,old?silver:alloy)
  }
  for(let s of [-1,1]){
   rounded(body,s*(gw*.5+.011),cy,-2.445,.012,hh+.024,.022,silver,.005)
   rounded(body,0,cy+s*(hh*.5+.011),-2.445,gw+.026,.011,.021,silver,.005)
  }
  rounded(body,0,.51,-2.396,gw+.058,.035,.038,old?alloy:mould,.006)
  let ang=-Math.atan2(hh-.012,gw-.016),span=Math.hypot(gw-.016,hh-.012)
  rounded(body,0,cy,-2.46,span,.028,.008,smoked,.003).rotation.z=ang
  rounded(body,0,cy,-2.466,span,.022,.009,silver,.003).rotation.z=ang
  rounded(body,0,cy+.007,-2.471,span-.005,.003,.004,silver,.001).rotation.z=ang
  // Square iron mark. The ring and arrow stand proud of the enamel.
  let badge=old?.084:.079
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
   const {lx,mid,bottom,face,section}=lensesAtWing({body,loft,old,fw,s,gw,main,amber,white,gpu,powerBeam,blink:turns[id],
    paint,gap:shadowTrim,rubber,mould,bright,alloy,chrome,graphite})
   const hotSpot=lensFlare(body,s*lx,mid,-2.511,.93,.42,0xffdeb7,.244)
   if(s>0)body.userData.rear.head=hotSpot.position
   hot.push([hotSpot,false])
   if(gpu){
    const mount=section(old?.776:.774,.001)[2]
    const bolt=cyl(body,...mount,.0045,.004,alloy,9)
    bolt.rotation.x=pi*.5
    cyl(body,mount[0],mount[1],mount[2]-.002,.0017,.002,mould,6).rotation.x=.5*pi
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
   repeaters.push([lensFlare(body,s*.797,old?.59:.583,-2.467,.406,.297,0xff7211,0,s*.47,-1),s])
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
