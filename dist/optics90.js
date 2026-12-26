import * as T from './three.module.js'
import {lampGLSL,lampVertex as vertexShader,lensPlaces} from './lampglass.js'

// Glass face, viewed from the front. U grows from the grille to the wing.
// The P80 has two reflectors behind one cover. The 900's smaller pair of
// chambers are modelled separately and need independent beam responses.
function glass(kind,high){
 const twin=kind==='H1',main=kind==='H4',side=kind==='park',round=kind==='round'||kind==='projector'||kind==='mainRound'
 const clear=kind==='clear',signal=clear||kind==='amber',led=kind==='led'||kind==='ledHigh'
 const width=twin?384:main?256:144,height=twin||main?160:round?144:96
 const pixels=new Uint8ClampedArray(width*height*4)
 const {sin,cos,hypot,exp,min,max,abs}=Math
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  const u=(i+.5)/width,v=1-(j+.5)/height,inner=twin&&u<.44
  const w=twin?(inner?u/.44:(u-.44)/.56):u
  const x=2*w-1,y=2*v-1,rad=hypot(x,y)
  const rim=round?1-rad:min(1-abs(x),1-abs(y))
  // Alternating pressed flutes, finer outside the central spreader.
  const band=abs(y)>.59||abs(x)>.69
  const a=6.283185*(w*(side?17:main?24:round?10:16)*(band?1.5:1)+.09*y)
  const ribs=sin(a)*13+sin(2*a)*6+cos(a*.5)*4+cos((band?112:76)*y)*4
  const bowl=rad+.025*sin(a)
  let silver=149+23*y+20*cos(bowl*8)+ribs+39*exp(-abs(y-.62+.17*x*x)*28)
  silver+=27*exp(-abs(y+.54-.24*x*x)*15)-54*exp(-abs(bowl-.27)*17)
  if(side||signal)silver=177+24*sin(81*y)+.53*ribs+17*cos(8*y)
  if(kind==='fog')silver=111+22*sin(104*w)+14*sin(201*w)+21*y+34*exp(-rad*1.6)
  if(round)silver*=kind==='round'?.58:.88
  const drive=inner||kind==='spot'||kind==='mainRound',dipped=main||kind==='projector'||(twin&&!inner)
  const watts=drive?Number(high):dipped?(main&&high?1:.84):side?.26:0
  const core=exp(-((x+.022*sin(a))**2*2.7+(y+.035)**2*3.4))
  const light=watts*(28+core*114+55*exp(-bowl*3))
  const lip=rim<.022?.45:rim<.048?1.14:rim<.076?.78:1
  const k=4*(i+j*width)
  pixels[k]=(silver-9+light*1.22)*lip
  pixels[k+1]=(silver+light*.88)*lip
  pixels[k+2]=(silver+10+light*.49)*lip
  if(led){
   const lit=kind==='ledHigh'?+high:.85+.15*high
   const intensity=69+107*lit+49*lit*core+22*cos(y*5)+11*sin(u*118)
   pixels[k]=intensity*lip
   pixels[k+1]=(intensity+5)*lip
   pixels[k+2]=(intensity+11)*lip
  }
  if(signal){
   // A clear P80 lens shows the bulb and reflector, while the 900
   // indicator is amber across the entire lower chamber.
   const glow=exp(-((u-.17)**2*24+y*y*2.7))
   const amber=clear&&!high?.09+.18*glow:1
   const lit=high?74+glow*133:0
   pixels[k]=(silver+amber*36+lit)*lip
   pixels[k+1]=(silver*(1-amber*.56)+lit*.86)*lip
   pixels[k+2]=((silver+8)*(1-amber*.94)+lit*.29)*lip
  }
  pixels[k+3]=255
 }
 return {width,height,data:pixels}
}

// The bulbs of each lamp: how strong they are with the lights on, and how much
// the high beam adds. The P80 has one bowl for each beam behind its glass.
export const circuits={H1:[[0,1],[.84,0]],H4:[[.84,.8]],spot:[[0,1]],fog:[[0,0]],round:[[0,0]],park:[[.09,0]],amber:[[0,1]],clear:[[0,1]]}
export const divide=.44
const kinds=[...Object.keys(circuits),'led','ledHigh']
// The projectors reuse the round dish shader with independent filaments.
const extra={led:[[.8,.25]],ledHigh:[[0,1]],projector:[[.87,0]],mainRound:[[0,1]]}

// On the graphics card there is a real bowl behind the glass, see lampglass.js.
// The pictures above are for the processor.
const fragmentShader=lampGLSL+`
uniform float kind,beam,day,pane;uniform vec4 watts;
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
 Lamp l=lampAt(eye,N,uv);
 vec3 light=nearbyLight((vec4(N,0.)*viewMatrix).xyz);
 // No light behind a broken glass.
 vec4 power=broken>.5?vec4(0.):watts;
 float edge=min(min(uv.y,uv.x),min(1.-uv.y,1.-uv.x)),rim=edge*2.;
 if(kind>7.5){
  // Narrow LED chambers use a cold source and a linear diffuser.
  float strength=power.x+power.y*beam;
  float diffuser=.5+.5*cos(uv.x*128.);
  vec3 cool=vec3(.91,.961,1.);
  col=light*(.115+.12*diffuser)+cool*strength*(1.9+.6*diffuser+1.3*(1.-p.y*p.y));
  col*=.46+.54*smoothstep(0.,.09,rim);
 }else if(kind<4.5){
  bool twin=kind<.5,circle=kind>3.5,inner=twin&&uv.x<${divide};
  vec4 cell=twin?(inner?vec4(0.,0.,${divide},1.):vec4(${divide},0.,1.,1.)):vec4(0.,0.,1.,1.);
  vec2 rib,bend;float field=step(.3,uv.y)+step(.7,uv.y);
  if(twin){rib=vec2(uv.x*52.+field*.2,uv.y*9.);bend=inner?vec2(.12,.03):vec2(field>.5&&field<1.5?.22:.34,.05);}
  else if(kind<1.5){rib=vec2(uv.x*38.+field*.2,uv.y*18.);bend=vec2(field>.5&&field<1.5?.2:.36,.07);}
  else if(kind<2.5){rib=vec2(uv.x*21.,uv.y*6.);bend=vec2(.17,.05);}
  else if(kind<3.5){rib=vec2(uv.x*27.,uv.y*5.);bend=vec2(.42,.04);}
  else{rib=vec2(uv.x*13.,uv.y*3.);bend=vec2(.16,.03);rim=1.-length(p);}
  vec2 w=inner||!twin?power.xy:power.zw;
  col=reflectorLamp(l,V,uv,cell,circle,rib,bend,w.x*(.94-.62*day)+w.y*beam*2.4,mix(vec3(1.,.70,.37),vec3(1.,.80,.53),beam));
  // The wall between the bowls, borders in the glass and its ground lip.
  if(twin)col*=1.-.72*line(uv.x-${divide},.006);
  if(kind<1.5)col*=1.-.26*min(1.,line(uv.y-.3,.005)+line(uv.y-.7,.005));
  col*=.42+.58*smoothstep(.0,circle?.16:.1,rim);
 }else{
  bool amber=kind>5.5&&kind<6.5;
  vec3 tint=amber?vec3(.95,.215,.004):vec3(.74,.80,.83),shine=kind<5.5?vec3(1.,.80,.53):vec3(1.,.235,.004);
  col=pressedLens(l,V,uv,vec2(kind<5.5?.4:.3,.5),uv*vec2(34.,15.),tint,shine,power.x*(1.-.7*day)+power.y*beam*4.6);
  col*=.38+.62*smoothstep(.0,.075,edge);
 }
 col+=light*(.14*line(rim-.05,.012)+.08*line(rim-.018,.01));
 float grain=fract(sin(dot(floor(uv*431.),vec2(38.26,13.07)))*625.72),salt=(1.-smoothstep(.0,.15,uv.y))*(.2+.5*grain);
 col=mix(lampSkin(col,V,N,salt),light*vec3(.5,.5,.48),salt*.6);
 if(broken>.5)col=shatter(col,coord*vec2(5.7,4.1)+pane);
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`

export function createNinetiesOptics({gpu,day,powerBeam,around}){
 const units=new Map(),lenses=new Map(),turns=[{value:0},{value:0}]
 function lamp(kind,side=-1){
  const key=kind+side,beam=turns[side]??powerBeam
  if(units.has(key))return units.get(key)
  let material
  if(gpu){
   const bulbs=extra[kind]??circuits[kind]
   const shape=kind==='projector'||kind==='mainRound'?'round':kind
   material=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,
    uniforms:{...around?.uniforms,day,beam,pane:{value:units.size*3.7},kind:{value:kinds.indexOf(shape)},watts:{value:new T.Vector4(...bulbs[0],...bulbs.at(-1))}}})
  }else{
   const low=glass(kind,false),lit=side>=0||['spot','H1','H4','led','ledHigh','mainRound'].includes(kind)?glass(kind,true):low
   material=new T.MeshBasicMaterial({side:T.DoubleSide})
   lenses.set(material,()=>beam.value>.5?lit:low)
  }
  // Only these light the road, so only they can leave it dark.
  material.userData.road=kind==='H1'||kind==='H4'||kind==='led'||kind==='projector'
  material.userData.shared=true
  units.set(key,material)
  return material
 }
 function get(fwd){
  const kind=fwd?'clear':'amber'
  const signals=[lamp(kind,0),lamp(kind,1)]
  return fwd?{signals,headlamp:lamp('H1'),driving:lamp('round')}:
   {signals,headlamp:lamp('H4'),driving:lamp('spot'),fog:lamp('fog'),parking:lamp('park')}
 }
 // The new shells provide UVs in the local frame of the actual opening.
 // For a shared H4 bulb the road and main beams use the same reflector.
 function winter(model){
  const type=model===960||model===1300?'clear':'amber'
  const kit={signals:[lamp(type,0),lamp(type,1)],mapped:true,fog:lamp('fog')}
  if(model===2026)return {...kit,led:true,headlamp:lamp('led'),driving:lamp('ledHigh')}
  if(model===1036)return {...kit,headlamp:lamp('projector'),driving:lamp('mainRound')}
  const twin=model===960||model===1300||model===1201
  return {...kit,headlamp:lamp('H4'),driving:lamp(twin?'spot':'H4')}
 }
 function fit(body,kit){
  const faces=new Set([kit.headlamp,kit.driving,kit.fog].filter(Boolean))
  for(const lens of body.children){
   const m=lens.material
   if(!m||(!faces.has(m)&&m!==kit.parking&&!kit.signals.includes(m)))continue
   // The pattern in a swept lens needs even steps along its curved face. It
   // starts at the grille on both sides of the car.
   if(kit.led&&faces.has(m)){
    // The swept Tesla lights are built with their rows across the narrow
    // dimension. Project the UVs along the full length of the light guide.
    lensPlaces(lens,false)
    const {uv}=lens.geometry.attributes
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),uv.getX(i))
   }
   if(!kit.mapped&&gpu&&lens.geometry.userData.grid&&!faces.has(m)){
    lensPlaces(lens,false)
    const {position:p,uv}=lens.geometry.attributes,n=lens.geometry.userData.grid[1]
    if(Math.abs(p.getX(0))>Math.abs(p.getX(n-1)))for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i))
   }
   // Swept lamps already follow their curved face in UV space. Only the
   // rectangular reflectors need a projection. Never mutate a cached box.
   if(kit.parking&&faces.has(m)){
    const g=lens.geometry=lens.geometry.clone()
    const {position,uv}=g.attributes,p=new T.Vector3(),bounds=new T.Box3()
    lens.updateMatrix()
    for(let i=0;i<position.count;i++)bounds.expandByPoint(p.fromBufferAttribute(position,i).applyMatrix4(lens.matrix))
    for(let i=0;i<position.count;i++){
     p.fromBufferAttribute(position,i).applyMatrix4(lens.matrix)
     bounds.getParameter(p,p)
     uv.setXY(i,lens.position.x<0?1-p.x:p.x,p.y)
    }
   }
   if(!gpu&&lenses.has(m)){
    const g=lens.geometry
    if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
    lens.userData.lens=lenses.get(m)
   }
  }
 }
 function update(flash){
  turns[0].value=Math.max(0,-flash)
  turns[1].value=Math.max(0,flash)
 }
 return {get,winter,fit,update}
}
