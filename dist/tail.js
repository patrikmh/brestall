import * as T from './three.module.js'
import {mergeGeometries} from './geometry.js'
import {corner,insert,flankWidth,softwarePane} from './corners.js'
import {lampGLSL} from './lampglass.js'
import {dentShift} from './occlusion.js'

// Volvo 240 Swedish handbook TP 2730 pp. 62–63, Volvo 740 1989
// pp. 75–76. Row order is bottom to top. Columns run from the plate
// to the wing. Fog lamps remain unpowered in this lighting mode.
const combined=0,brake=1,reverse=2,signal=3,dark=4,running=5
export const rearLayouts={
 244:[[running,running,dark],[brake,reverse,signal]],
 245:[[combined],[signal],[reverse],[dark]],
 744:[[dark,running,combined],[dark,reverse,signal]],
 745:[[combined],[signal],[reverse],[dark]]
}

// One draw for the two complete assemblies, with independent circuits.
// The same physical glass carries both the reflection and the light
// transmitted from the recessed bulb. Only the filament switches on/off.
const vertexShader=`${dentShift}
 attribute vec2 circuit;
 varying float broken;varying vec2 coord,mode;
 varying vec3 eye,face;
 void main(){
  coord=uv;mode=circuit;broken=1.-shift.w;
  vec4 v=modelViewMatrix*vec4(position,1.);
  eye=-v.xyz;face=normalMatrix*normal;
  gl_Position=projectionMatrix*v;
 }
`
const fragmentShader=lampGLSL+`
 uniform float day,stopLamp,reverseLamp,signalSide,estate,early;
 varying vec2 coord,mode;
 varying vec3 eye,face;
 float line(float x,float w){
   float k=.0006+fwidth(x)*.63;
   return 1.-smoothstep(w-k,w+k,abs(x));
 }
 void main(){
  vec3 N=normalize(face),V=normalize(eye);
  if(dot(N,V)<0.)N=-N;
  // Combined 21/5 W, brake, reverse, turn, dark reflector/fog, 5 W only.
  float code=mode.x;
  bool tail=code<.5,positionOnly=code>4.5,stop=abs(code-1.)<.1,clear=abs(code-2.)<.1,amber=abs(code-3.)<.1;
  bool wraps=estate>.5||tail||amber||(early>.5&&abs(code-4.)<.1);
  float u=coord.x,v=coord.y;
  vec2 bulb=vec2(wraps?mix(mix(.293,.243,early),.313,estate):.5,tail&&estate>.5?.627:.5);
  float edge=min(min(u,1.-u)*(wraps?2.45:1.28),min(v,1.-v));
  vec2 rib=coord*vec2(wraps?43.:21.,clear?13.:17.);
  Lamp l=lampAt(eye,N,coord);
  vec3 tint=clear?vec3(.80,.86,.88):amber?vec3(.96,.25,.004):vec3(.66,.012,.005);
  float watts=tail?.66+stopLamp*4.13:positionOnly?.558:stop?stopLamp*4.7:clear?reverseLamp*4.9:amber?4.6*max(0.,signalSide*mode.y):0.;
  // Daylight washes out the running filament. Keep the extra stop,
  // reverse and indicator currents independent of that bias.
  if(tail)watts-=.42*day*estate;
  if(broken>.5)watts=0.;
  vec3 color=pressedLens(l,V,coord,bulb,rib,tint,tint,watts);
  // Reflectors for the headlamps of others. They have no bulb. Small cube
  // corners send the light back where it came from and look dark otherwise.
  float passive=code>3.5&&!positionOnly?1.:0.;
  if(tail&&estate>.5){
   float cut=mix(.348,.217,early);
   passive=1.-smoothstep(cut-.011,cut+.011,v);
   color*=1.-.68*line(v-cut,.014);
  }
  if(passive>0.){
   vec2 cell=coord*l.size/.0032,k=fract(vec2(cell.x+.5*floor(cell.y),cell.y))-.5;
   float fine=1.-smoothstep(.3,.9,fwidth(cell.x)+fwidth(cell.y));
   float corner=mix(.5,.5+.9*k.x*sign(k.y)+.35*k.y,fine);
   vec3 around=nearbyLight((vec4(N,0.)*viewMatrix).xyz);
   color=mix(color,tint*(around*(.3+.8*corner)+.05*watts),passive);
  }
  // The moulded edge round each cell is thicker and lets less light out.
  color*=(.30+.70*smoothstep(.0,.075,edge));
  color+=tint*nearbyLight((vec4(N,0.)*viewMatrix).xyz)*.3*line(edge-.03,.007);
  float grain=fract(52.982*fract(dot(floor(coord*vec2(613.,231.)),vec2(.06711,.005837))));
  float salt=(1.-smoothstep(.0,.13,v))*(.14+.36*grain);
  color=lampSkin(color,V,N,salt);
  color=mix(color,nearbyLight((vec4(N,0.)*viewMatrix).xyz)*vec3(.5,.5,.48),salt*.5);
  if(broken>.5)color=shatter(color,coord*vec2(4.6,2.8)+code*3.3);
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`
export function tailAssembly(opts){
 const {body,loft,mesh,indicators,old,wagon,day,gpu,around,paint,gap,rubber,mould,alloy,bright,red,brakeChamber,backChamber,unlitRed,glow,tails,stops,backs}=opts
 const model=(old?240:740)+(wagon?5:4),layout=rearLayouts[model]
 const sections=[]
 const bus={day,stopLamp:{value:0},reverseLamp:{value:0},signalSide:{value:0},estate:{value:+wagon},early:{value:+old}}
 const glass=gpu?new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:Object.assign(bus,around?.uniforms)}):null
 body.userData.rear.bus=bus
 const div=wagon?(old?[.517,.618,.699,.766,.867]:[.516,.639,.721,.788,.888]):(old?[.518,.625,.738]:[.53,.639,.747])
 const lo=div[0],hi=div.at(-1),x0=old?.342:.304
 for(const s of [-1,1]){
  const panel=corner({...opts,s,x0,lo,hi})
  const {strip,rim,pane,section,flip}=panel
  const centres=[]
  const materials=[red,brakeChamber,backChamber,indicators[s===-1?0:1],unlitRed,red]
  function glassCell(row,role,col=0,last=0){
   const notch=wagon?.0016:row===0?.0022:.0054
   const bottom=div[row]+(row?notch:.0015),top=div[row+1]-(row===div.length-2?.0015:wagon?.0016:.0054)
   const part=pane(bottom,top,glass||materials[role],col,last)
   // Place the luminous centre on the front-facing part of the glass,
   // excluding the wrap down the side and the estate's lower reflector.
   const y=bottom+(top-bottom)*(wagon&&role===combined?(old?.61:.67):.5)
   const line=section(y),a=line[col],b=line[col+1]
   centres[role]??=[]
   centres[role].push([(a[0]+b[0])*.5,y,(a[2]+b[2])*.5+.036])
   if(!gpu){
    const on=[()=>bus.stopLamp.value,()=>bus.stopLamp.value,()=>bus.reverseLamp.value,()=>bus.signalSide.value===s,null,null]
    softwarePane(part,['tail','stop','back','amber','red','running'][role],wagon||col===2,on[role])
    return
   }
   const g=part.geometry,n=g.attributes.position.count,channel=new Float32Array(n*2)
   for(let j=0;j<n;j++){channel[2*j]=role;channel[2*j+1]=s}
   g.setAttribute('circuit',new T.BufferAttribute(channel,2))
   sections.push(g);part.removeFromParent()
  }
  layout.forEach((roles,j)=>roles.forEach((role,i)=>glassCell(j,role,i,i+1<roles.length?i+1:0)))
  if(wagon){
   for(let i=1;i<4;i++)rim(div[i]-.0015,div[i]+.0015,-.0017,mould)
  }else{
   const y=div[1]
   for(const j of [1,2]){
    const seal=[lo+.002,y-.006,y+.006,hi-.002].map(h=>{
     const [x,,z]=section(h)[j]
     return [[x-s*.0025,h,z-.0026],[x,h,z-.0004],[x+s*.0025,h,z-.0026]]
    })
    insert(body,loft,seal,rubber,flip)
   }
   strip([[y-.0054,-.002],[y-.0036,.0011],[y+.0028,.0012],[y+.0054,-.002]],old?bright:rubber)
   if(gpu&&old)strip([[y,.0015],[y+.0016,.0015],[y+.003,.0008]],bright)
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
  const run=centres[running]||[],both=centres[combined]||[]
  const lit=[...run,...both]
  const position=lit[0].map((_,k)=>lit.reduce((total,p)=>total+p[k],0)/lit.length)
  body.userData.rear.turns.push(glow(body,...centres[signal][0],.43,.324,0xff7306,0))
  tails.push(glow(body,...position,.475,.345,0xff1302,.38))
  stops.push(glow(body,...(centres[brake]||both)[0],wagon?.49:.533,.41,0xff1402,0))
  backs.push(glow(body,...centres[reverse][0],.66,.51,0xfff6d4,0))
 }
 if(gpu)mesh(body,mergeGeometries(sections),glass)
}
