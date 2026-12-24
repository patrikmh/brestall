import * as T from './three.module.js'
import {dentShift,shatterGLSL} from './occlusion.js'

// Glass face, viewed from the front. U grows from the grille to the wing.
// The P80 has two reflectors behind one cover. The 900's smaller pair of
// chambers are modelled separately and need independent beam responses.
function glass(kind,high){
 const twin=kind==='H1',main=kind==='H4',side=kind==='park',round=kind==='round'
 const clear=kind==='clear',signal=clear||kind==='amber'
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
  if(kind==='fog')silver=174+26*sin(104*w)+14*sin(201*w)+17*y
  if(round)silver*=.58
  const drive=inner||kind==='spot',dipped=main||(twin&&!inner)
  const watts=drive?Number(high):dipped?(main&&high?1:.84):side?.26:0
  const core=exp(-((x+.022*sin(a))**2*2.7+(y+.035)**2*3.4))
  const light=watts*(28+core*114+55*exp(-bowl*3))
  const lip=rim<.022?.45:rim<.048?1.14:rim<.076?.78:1
  const k=4*(i+j*width)
  pixels[k]=(silver-9+light*1.22)*lip
  pixels[k+1]=(silver+light*.88)*lip
  pixels[k+2]=(silver+10+light*.49)*lip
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

const vertexShader=`${dentShift}
 varying vec2 st;varying float broken;
 varying vec3 eye,axis;
 void main(){
  st=uv;broken=1.-shift.w;
  vec4 p=modelViewMatrix*vec4(position,1.);
  eye=-p.xyz;
  axis=normalMatrix*normal;
  gl_Position=projectionMatrix*p;
 }`
const fragmentShader=`
 varying vec2 st;varying float broken;
 ${shatterGLSL}
 varying vec3 eye,axis;
 uniform sampler2D low,high;
 uniform float beam,day,pane;
 void main(){
  vec3 c=mix(texture2D(low,st).rgb,texture2D(high,st).rgb,broken>.5?0.:beam);
  if(broken>.5)c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.35)*.6; // No light behind the glass.
  vec3 view=normalize(eye),n=normalize(axis);
  float edge=pow(1.-clamp(abs(dot(n,view)),0.,1.),3.);
  float sky=exp(-abs(reflect(-view,n).y-.18+(.65-st.y)*.52)*24.);
  float warm=smoothstep(.03,.39,c.r-c.b);
  c*=mix(.53+.40*day,1.35+beam*.45,warm);
  c+=vec3(.69,.82,1.)*(.09*edge+.17*sky)*(.46+.54*day);
  if(broken>.5)c=shatter(c,st*vec2(5.7,4.1)+pane);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`

function texture({data,width,height}){
 const map=new T.DataTexture(new Uint8Array(data.buffer),width,height)
 map.colorSpace=T.SRGBColorSpace
 map.flipY=map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}

export function createNinetiesOptics({gpu,day,powerBeam}){
 const units=new Map(),lenses=new Map(),turns=[{value:0},{value:0}]
 function lamp(kind,side=-1){
  const key=kind+side,beam=turns[side]??powerBeam
  if(units.has(key))return units.get(key)
  const low=glass(kind,false),lit=side>=0||['spot','H1','H4'].includes(kind)?glass(kind,true):low
  let material
  if(gpu){
   const cold=texture(low)
   material=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,
    uniforms:{day,beam,pane:{value:units.size*3.7},low:{value:cold},high:{value:lit===low?cold:texture(lit)}}})
  }else{
   material=new T.MeshBasicMaterial({side:T.DoubleSide})
   lenses.set(material,()=>beam.value>.5?lit:low)
  }
  // Only these light the road, so only they can leave it dark.
  material.userData.road=kind==='H1'||kind==='H4'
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
 function fit(body,kit){
  const faces=new Set([kit.headlamp,kit.driving,kit.fog].filter(Boolean))
  for(const lens of body.children){
   const m=lens.material
   if(!m||(!faces.has(m)&&m!==kit.parking&&!kit.signals.includes(m)))continue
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
   if(!gpu){
    const g=lens.geometry
    if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
    lens.userData.lens=lenses.get(m)
   }
  }
 }
 function update(flash){
  turns[0].value=Number(flash===-1)
  turns[1].value=Number(flash===1)
 }
 return {get,fit,update}
}
