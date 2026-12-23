import * as T from './three.module.js'
import {mergeGeometries} from './geometry.js'
import {corner,insert,flankWidth,softwarePane} from './corners.js'

// One draw for the two complete assemblies, with independent circuits.
// The same physical glass carries both the reflection and the light
// transmitted from the recessed bulb. Only the filament switches on/off.
const vertexShader=`
 attribute vec2 circuit;
 varying vec2 coord,mode;
 varying vec3 eye,face;
 void main(){
  coord=uv;mode=circuit;
  vec4 v=modelViewMatrix*vec4(position,1.);
  eye=-v.xyz;face=normalMatrix*normal;
  gl_Position=projectionMatrix*v;
 }
`
const fragmentShader=`
 uniform float day,stopLamp,reverseLamp,signalSide,estate,early;
 varying vec2 coord,mode;
 varying vec3 eye,face;
 float line(float x,float w){
   float k=.0006+fwidth(x)*.63;
   return 1.-smoothstep(w-k,w+k,abs(x));
 }
 void main(){
  vec3 N=normalize(face),V=normalize(eye);
  float incidence=max(0.,dot(N,V));
  vec3 R=(vec4(reflect(-V,N),0.)*viewMatrix).xyz;
  // 0 position light, 1 brake, 2 reverse, 3 indicator, 4 unlit red.
  float code=mode.x;
  bool tail=code<.5,stop=abs(code-1.)<.1,clear=abs(code-2.)<.1,amber=abs(code-3.)<.1;
  bool wraps=estate>.5||tail||amber;
  float u=coord.x,v=coord.y;
  float cx=wraps?mix(.276,.31,estate):.5;
  float cy=tail&&estate>.5?.613:.5;
  vec2 p=vec2((u-cx)*(wraps?3.62:2.22),2.*(v-cy));
  float side=wraps?smoothstep(.42,.91,u):0.;
  float edge=min(min(u,1.-u)*(wraps?2.45:1.28),min(v,1.-v));
  float window=1.-smoothstep(.0,.11,edge);
  vec2 pitch=coord*vec2(wraps?43.:21.,clear?13.:17.);
  vec2 aa=1.-smoothstep(vec2(.28),vec2(.94),fwidth(pitch));
  vec2 ribs=cos(6.283185*pitch)*aa;
  float dimple=ribs.x*ribs.y;
  float emboss=.54*ribs.x+.19*ribs.y+.27*dimple;
  float bounce=fract(52.982*fract(dot(floor(coord*vec2(613.,231.)),vec2(.06711,.005837))));
  vec2 q=p+vec2(.098*R.x*mode.y,.13*R.y)+ribs*.036;
  float radius=length(q);
  float bowl=exp(-2.6*dot(q,q));
  float prism=(.47+.37*ribs.x+.12*ribs.y+.09*dimple);
  float flute=.5+.5*cos(31.*u+R.x*2.+3.*ribs.x);
  float stray=exp(-19.*abs(p.x-.41*R.x+.14))*(.67+.26*ribs.y);
  float bandsY=cos((v+.04*R.y)*13.)*.13+.11*cos(17.*u+R.x);
  float bands=1.-.23*line(v-.125,.009)-.25*line(v-.9,.011);
  float rim=(.32+.68*smoothstep(.009,.079,edge))*(1.-.21*side*side);
  vec3 dye=clear?vec3(.344,.398,.413):amber?vec3(.659,.118,.0017):vec3(.178,.0018,.0051);
  if(code>3.5)dye*=.81;
  float para=.21+.66*bowl+.21*flute+.31*stray+bandsY+.042*dimple;
  vec3 color=dye*(.33+.79*day)*(.37+.64*para+.15*emboss);
  color*=bands*(.81+.23*emboss+.19*prism-.064*side+.072*bounce);
  if(clear)color+=vec3(.16,.18,.184)*(.39+.61*day)*(.64+.49*emboss+.23*prism);
  float watts=tail?.83+stopLamp*.64:stop?stopLamp*4.85:clear?reverseLamp*4.9:amber&&signalSide*mode.y>.5?4.6:0.;
  vec3 tint=clear?vec3(1.,.823,.543):amber?vec3(1.,.233,.0022):vec3(1.,.005,.0013);
  float filament=exp(-31.*dot(q,q));
  float cluster=exp(-4.2*dot(q,q))*(.48+.38*prism+.34*emboss)+.37*exp(-abs(q.y)*4.3-abs(q.x)*1.6);
  float power=(.105+.105*prism+.093*emboss+.86*cluster+.072*bounce)*(.98-.62*side);
  color+=tint*power*watts;
  color+=mix(tint,vec3(1.,.77,.47),amber||clear?.76:.27)*filament*(.65+.65*prism+.42*emboss)*watts;
  if(tail&&estate>.5){
   float cut=mix(.306,.221,early);
   float ref=1.-smoothstep(cut-.011,cut+.011,v);
   color=mix(color,vec3(.216,.0007,.003)*(.72+.18*dimple+.47*day),ref);
   color*=1.-.68*line(v-cut,.014);
  }
  color*=rim;
  // The ridges are behind the polished outer skin. Its reflected sky
  // and narrow horizon continue across every cell, even when unlit.
  float sky=smoothstep(.01,.29,R.y);
  float horizon=exp(-abs(R.y-.102-.017*ribs.x)*24.);
  float edgeLight=exp(-abs(R.y-.36)*38.);
  float glint=pow(max(0.,dot(R,normalize(vec3(.48,.35,.8)))),164.);
  float shine=(.37+.63*day)*(.044*sky+.027*horizon+.095*edgeLight+.18*pow(1.-incidence,4.)+.36*glint);
  color+=vec3(.62,.74,.94)*shine*(.68+.21*window+.12*bounce);
  color+=vec3(.087,.071,.061)*line(v-.959,.008)*(.63+day);
  color+=vec3(.059,.071,.095)*line(v-.933,.012)*(.46+.7*flute);
  color+=vec3(.10,.091,.088)*(line(u-.027,.004)+line(u-.98,.005))*(.31+.53*day);
  color+=vec3(.13,.135,.147)*pow(max(0.,dot(R,normalize(vec3(-.69,.13,.71)))),82.)*(.46+.33*day);
  // A thin lip, cooler than the reflector. Individual red lens
  // prisms merge into a legible filament when viewed from behind.
  float opticBand=exp(-abs(v-.727)*18.)*(.42+.58*flute);
  float lowerEdge=exp(-abs(v-.079)*36.);
  vec3 flare=vec3(1.,.112,.024)*float(tail)+vec3(1.,.29,.041)*float(amber)+
               vec3(1.,.934,.729)*float(clear)+vec3(1.,.047,.011)*float(stop);
  color+=flare*watts*(.097*opticBand+.033*lowerEdge+.26*exp(-dot(q,q)*8.))*(1.-.83*side);
  color+=vec3(.039,.045,.054)*window*flute*rim;
  color+=dye*(.059+.091*day)*(.54+prism)*rim;
  color*=.76+.24*smoothstep(.0,.024,edge);
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`
export function tailAssembly(opts){
 const {body,loft,mesh,indicators,old,wagon,day,gpu,paint,gap,rubber,mould,alloy,bright,red,brakeChamber,backChamber,unlitRed,glow,tails,stops,backs}=opts
 const sections=[]
 const bus={day,stopLamp:{value:0},reverseLamp:{value:0},signalSide:{value:0},estate:{value:+wagon},early:{value:+old}}
 const glass=gpu?new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:bus}):null
 body.userData.rear.bus=bus
 const div=wagon?(old?[.505,.615,.705,.78,.896]:[.501,.617,.698,.775,.895]):(old?[.52,.622,.725]:[.535,.646,.747])
 const lo=div[0],hi=div.at(-1),x0=old?.318:.304
 for(const s of [-1,1]){
  const panel=corner({...opts,s,x0,lo,hi})
  const {strip,rim,pane,section,flip}=panel
  const materials=[red,brakeChamber,backChamber,indicators[s===-1?0:1],unlitRed]
  function glassCell(row,role,col=0,last=0){
   const notch=wagon?.0016:row===0?.0022:.0054
   const bottom=div[row]+(row?notch:.0015),top=div[row+1]-(row===div.length-2?.0015:wagon?.0016:.0054)
   const part=pane(bottom,top,glass||materials[role],col,last)
   if(!gpu){
    const on=[()=>bus.stopLamp.value,()=>bus.stopLamp.value,()=>bus.reverseLamp.value,()=>bus.signalSide.value===s,null]
    softwarePane(part,['tail','stop','back','amber','red'][role],wagon||role===0||role===3,on[role])
    return
   }
   const g=part.geometry,n=g.attributes.position.count,channel=new Float32Array(n*2)
   for(let j=0;j<n;j++){channel[2*j]=role;channel[2*j+1]=s}
   g.setAttribute('circuit',new T.BufferAttribute(channel,2))
   sections.push(g);part.removeFromParent()
  }
  if(wagon){
   ;[0,3,2,1].forEach((role,i)=>glassCell(i,role))
   for(let i=1;i<4;i++)rim(div[i]-.0015,div[i]+.0015,-.0017,mould)
  }else{
   ;[[4,1,0],[4,2,3]].forEach((roles,j)=>roles.forEach((role,i)=>glassCell(j,role,i,i<2?i+1:0)))
   const y=div[1]
   strip([[y-.0054,-.002],[y-.0036,.0001],[y+.0028,.0002],[y+.0054,-.002]],old?alloy:rubber)
  }
  strip([[lo-.005,-.004],[lo-.002,-.0005],[lo+.002,-.0015]],rubber)
  strip([[hi-.002,-.0015],[hi+.002,-.0005],[hi+.005,-.004]],gap)
  // Flanged opening below the lamp. The lip sits on the bumper rail.
  const skirt=[[.465,-.02],[.477,-.004],[.483,.001],[lo-.009,.003],[lo-.005,.002],[lo-.004,-.008]]
  if(lo<.51)skirt.splice(2,1)
  // Use one surface across the corner, including the return. The lid
  // seam is inboard of the lamp radius, in a different place on each car.
  function band(profile,upper){
   return profile.map(([y,d])=>{
    const line=section(y,d)
    const blend=upper?Math.max(0,Math.min(1,(y-.9)/.028)):0
    for(let k=0;k<line.length;k++)line[k][0]-=s*.018*blend*k/(line.length-1)
    const last=line.at(-1)
    for(const a of [.08,.17,.41,.76,1]){
     const z=last[2]*(1-a)+2.178*a
     const dx=flankWidth(old,z,y)-(.039*blend*blend)
     line.push([last[0]*(1-a)+s*dx*a,y,z])
    }
    return line
   })
  }
  if(wagon){
   const high=[[hi+.004,-.003],[hi+.006,.0005],[hi+.009,.001],[.913,-.004],[.922,-.023],[.93,-.033]]
   insert(body,loft,band(high,true),paint,flip)
  }else{
   // A rolled rear quarter from the top of the lamp right to the
   // shut line. Reuse the lid vertices along both edges of the joint.
   const lid=opts.deckEdge.map(([x,y,z])=>[s*x,y,z])
   const [x0,,z0]=lid[5],start=section(hi+.004).slice(3)
   const top=[...lid.slice(0,6)].reverse()
   function along(z){
    const i=top.findIndex(p=>p[2]<=z)
    if(i<=0)return top[i===0?0:5]
    const [x,y,a]=top[i-1],[,h,b]=top[i]
    return [x,y+(h-y)*(a-z)/(a-b),z]
   }
   const end=start.at(-1)[2],targets=[end,2.213,2.178,2.134,1.984,lid[1][2],lid[0][2]]
   const upper=[lid[5],...start.slice(0,8).map((_,i)=>along(z0-(z0-end)*(.08+.74*i/7))),...targets.map(along)]
   const belt=[[hi+.004,-.005],[hi+.006,.0006],[hi+.014,.002],[.793,.0002],[.844,-.001]]
   const rows=belt.map(([y,d])=>{
    const line=section(y,d).slice(3)
    const low=[x0,y,2.354+d]
    line.unshift(low)
    for(const z of targets.slice(1))line.push([s*(flankWidth(old,z,y)-.0007),y,z])
    return line
   })
   const base=rows.at(-1)
   for(const [j,rad,t] of [[7,.083,.46],[6,.32,.78],[5,.64,.946],[5,.865,.991],[5,1,1]]){
    const layer=base.map(([x,y,z],k)=>{
     const [a,b,c]=upper[k]
     return [x+(a-x)*rad,y+(b-y)*t,z+(c-z)*rad]
    })
    if(j!==5)layer[0]=lid[j]
    else if(rad<1)layer[0]=lid[6].map((v,i)=>v+(lid[5][i]-v)*((rad-.32)/.68))
    rows.push(layer)
   }
   insert(body,loft,rows,paint,flip)
  }
  const lower=band(skirt,false)
  insert(body,loft,lower,paint,flip)
  // The late 240 belt moulding sweeps over the outer chamber.
  if(old&&!wagon){
   const bead=([y,d])=>{
    const row=section(y,d)
    row.splice(0,3,[s*.776,y,2.369+d])
    row.push([s*(flankWidth(old,2.274,y)+d+.004),y,2.274])
    return row
   }
   insert(body,loft,[[.751,0],[.754,.009],[.768,.01],[.776,.004]].map(bead),mould,flip)
   insert(body,loft,[[.766,.01],[.77,.011],[.775,.007]].map(bead),bright,flip)
  }
  const pos=s*(wagon?.794:.723)
  tails.push(glow(body,pos,wagon?.575:(lo+div[1])/2,2.395,.475,.345,0xff1302,.38))
  stops.push(glow(body,wagon?pos:s*.523,wagon?.836:(lo+div[1])/2,2.397,wagon?.60:.715,.5,0xff1402,0))
  backs.push(glow(body,wagon?pos:s*.52,wagon?.75:(div[1]+hi)/2,2.397,.66,.51,0xfff6d4,0))
 }
 if(gpu)mesh(body,mergeGeometries(sections),glass)
}
