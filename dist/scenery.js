import * as T from './three.module.js'
import {createKit,paint,paints as P} from './yardkit.js'
import {createRooms} from './rooms.js'
import {storefront} from './storefront.js'
import {props} from './props.js'
import {fuelstation} from './fuelstation.js'
import {surroundings} from './surroundings.js'
import {outskirts} from './outskirts.js'
import {courses} from './courses.js'
import {forest} from './forest.js'
import {scarArt} from './ruin.js'
import {CAST} from './yardlight.js'
import {hazeGLSL,skyLightGLSL,keyGLSL} from './daylight.js'
import {carLightGLSL} from './snowfield.js'
import {parts} from './parts.js'
import {skogen,atLake,atDepot,vidd,folkrace} from './bana.js'
import {clutter} from './clutter.js'
import {halls,site,poles} from './site.js'
import {lakeside} from './lakeside.js'
import {roxenside} from './roxenside.js'
import {audience} from './arena.js'

// Puts the whole place together and keeps the moving bits moving.
const {PI,hypot,max}=Math
export function buildWorld({R,scene,coarse,climate,uniforms,textures,plan,at,trees,surface}){
 const kit=createKit({scene,uniforms,textures,coarse,anisotropy:coarse?4:8}),rooms=createRooms({scene,uniforms,textures,coarse})
 if(atDepot)storefront({kit,rooms,coarse})
 const {cloth,swap,cart,far}=props({kit,rooms,scene,coarse,at})
 if(atDepot)fuelstation({kit,rooms,coarse,at})
 if(!atLake)surroundings({kit,rooms,coarse,at,plan})
 outskirts({kit,coarse,at,plan})
 const shore=atLake?lakeside({kit,rooms,coarse,at,plan}):null,course=shore?.course??courses({kit,at})
 if(vidd)roxenside({kit,coarse,at})
 if(poles.length)power(kit,coarse)
 clutter({kit,coarse,at,plan})
 const racing={list:[]},crowd=folkrace?audience({kit,racers:()=>racing.list}):null
 kit.scars=scarArt(kit)
 kit.flush();rooms.flush()
 // A few Christmas trees are left in front of the shop.
 const sale=!atDepot?[]:[[47.0,-73.5,1.7,0],[47.7,-73.2,1.45,0],[48.45,-73.45,1.9,0],[49.1,-73.05,1.35,0],[51.6,-73.3,1.75,0],[52.3,-73.1,1.5,0]].map(t=>[...t,false,.2])
 const woods=forest({R,scene,uniforms,trees:[...trees,...sale],at,coarse})
 if(atDepot)machinery()
 if(atDepot)flags()
 // Poles and wires that follow the big road.
 function power(kit){
  const xs=poles.map(p=>p[0]),z=poles[0][1]
  const wire=paint(0x101216,.7)
  for(let i=1;i<xs.length;i++)kit.at((xs[i-1]+xs[i])/2,0,z).pliant({id:'wire',n:i,x0:xs[i-1],x1:xs[i]},g=>{const l=(xs[i]-xs[i-1])/2;for(const s of [-.72,0,.72]){const y=.35*(s===0);g.tube([[-l,9.95+y,s],[-l/2,9.38+y,s],[0,9.18+y,s],[l/2,9.38+y,s],[l,9.95+y,s]],.014,wire,{n:4,step:coarse?1:2})}})
  for(const x of xs){
   kit.at(x,0,z).pliant({id:'power'},g=>{g.cyl(0,4.9,0,.15,10.4,P.wood,{r2:.1,n:9});g.box(0,9.6,0,.1,.12,1.9,P.wood);g.cap(0,9.66,0,.1,1.85,.07,{nx:2,nz:9,over:.02})
   for(const s of [-.72,0,.72]){g.cyl(0,9.76+.35*(s===0),s,.035,.2,P.white,{n:8});g.cyl(0,9.72+.35*(s===0),s,.055,.03,P.white,{n:10})}
   for(const s of [-1,1])g.bar([0,8.9,0],[0,9.55,s*.6],.02,P.zinc,5)
   })
  }
 }
 // Fans, ducts and wall lamps are scanned models that share one texture.
 function machinery(){
  const atlas=surface('industrial');scene.userData.atlas=atlas;atlas.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshStandardMaterial({color:0xaab6c8,roughness:.64,metalness:.26,map:atlas,side:T.DoubleSide})
  mat.onBeforeCompile=s=>{
   s.vertexShader='attribute vec3 tex;varying vec3 st;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nst=tex;')
   s.fragmentShader='varying vec3 st;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    float cell=floor(st.z+.5);
    vec2 lookup=(vec2(mod(cell,4.),floor(cell*.25))+.004+.992*fract(st.xy))*.25;
    diffuseColor*=texture2D(map,vec2(lookup.x,1.-lookup.y));
    if(cell>9.5) diffuseColor.rgb=vec3(1.,.8,.4);
   `).replace('#include <opaque_fragment>',`
    if(st.z>9.5)outgoingLight=vec3(4.4,2.4,.9);
    #include <opaque_fragment>`)
  }
  const draws={},place=(name,x,y,z,scale,rot=0)=>{(draws[name]??=[]).push(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),rot),new T.Vector3().setScalar(scale)))}
  for(const [x,z] of [[-8,-82],[-5,-82],[14,-81.4],[30.5,-81],[33.4,-81],[46,-81.6],[48.6,-81.6],[66,-84],[12,-120],[50,-110],[-6,-150],[30,-166]]){place('fan',x,8.42,z,1.68);place('duct',x-.7,8.3,z-1.3,1,PI/2)}
  const decode=(t,Type)=>new Type(Uint8Array.from(atob(t),v=>v.charCodeAt(0)).buffer)
  for(const [name,list] of Object.entries(draws)){
   const [buf,idx]=parts[name],data=decode(buf,Int16Array),g=new T.BufferGeometry
   for(const [field,offset,s] of [['position',0,2048],['normal',3,32767],['tex',6,1024]]){const out=new Float32Array(data.length/3);for(let i=0;i<out.length;i++)out[i]=data[Math.floor(i/3)*9+i%3+offset]/s;g.setAttribute(field,new T.BufferAttribute(out,3))}
   g.setIndex(new T.BufferAttribute(decode(idx,Uint16Array),1))
   const m=new T.InstancedMesh(g,mat,list.length);list.forEach((v,i)=>m.setMatrixAt(i,v));m.userData.noBatch=true;m.layers.set(1);m.layers.enable(CAST);scene.add(m)
  }
 }
 // Cloth in the wind. The free edge travels further than the one at the pole.
 function flags(){
  const m=new T.Mesh(cloth,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...uniforms,printMap:{value:kit.sheetMap}},
   vertexShader:`attribute vec4 spot,art;attribute vec2 lean;uniform float seconds,storm;varying vec3 w,n;varying vec2 cut;varying vec4 page;varying float fold;
   vec3 ripple(vec2 p,float t){
    float a=(p.x+.73)/1.46,b=(1.85-p.y)/3.7,g=.55+storm*1.5+.25*sin(t*.31);
    float z=a*(.17*sin(3.4*a-t*(2.1+storm*2.)+b*2.6)+.07*sin(7.*a+b*5.-t*3.7)+.03*sin(b*19.-t*5.))*g+.16*a*b*g;
    return vec3(p.x-.05*a*g*(1.+cos(3.4*a-t*2.1+b*2.6)),p.y+.03*a*sin(t*1.9+b*3.),z);
   }
   void main(){
    float t=seconds+spot.w;vec2 e=vec2(.04,0.);vec3 p=ripple(position.xy,t),u=ripple(position.xy+e,t)-p,v=ripple(position.xy+e.yx,t)-p;
    vec3 q=vec3(p.x+.80,p.y+8.42,p.z),m=normalize(cross(u,v));float c=cos(-.5),s=sin(-.5);
    w=spot.xyz+vec3(c*q.x+s*q.z,q.y,-s*q.x+c*q.z);n=vec3(c*m.x+s*m.z,m.y,-s*m.x+c*m.z);fold=p.z;
    float a=length(lean);if(a>.0001){vec3 k=vec3(lean.y,0.,-lean.x)/a,r=w-spot.xyz;w=spot.xyz+r*cos(a)+cross(k,r)*sin(a)+k*dot(k,r)*(1.-cos(a));n=n*cos(a)+cross(k,n)*sin(a)+k*dot(k,n)*(1.-cos(a));}
    cut=uv;page=art;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
   }`,
   fragmentShader:`varying vec3 w,n;varying vec2 cut;varying vec4 page;varying float fold;uniform sampler2D printMap;uniform float day,skyGain,fogDensity;uniform vec3 lampTint;
   ${hazeGLSL}${skyLightGLSL}${keyGLSL}${carLightGLSL}
   void main(){
    // Printed on both sides, so the name can be read from either.
    vec2 ink=mix(page.xw,page.zy,vec2(gl_FrontFacing?cut.x:1.-cut.x,cut.y));
    vec3 c=texture2D(printMap,ink).rgb,m=normalize(n)*(gl_FrontFacing?1.:-1.);float k=dot(m,keyDir);
    // Thin nylon lets some of the light through from behind.
    vec3 l=(skyLight(m)*.72+skyLight(-m)*.34)*skyGain+keyTint*(max(0.,k)+max(0.,-k)*.42)*yardShade(w,m)+lampTint*.16*(1.-.4*max(0.,m.y))+headlamps(w,m,.4,day);
    c*=l;vec3 r=w-cameraPosition;float f=length(r)*fogDensity;gl_FragColor=vec4(mix(c,hazeAt(r),1.-exp(-f*f)),1.);
   }`}))
  m.frustumCulled=false;m.userData.noBatch=true;m.matrixAutoUpdate=false;scene.add(m)
 }
 const middle=(halls.depot??halls.church??Object.values(halls)[0]).slice(0,2)
 function update(cam){
  kit.update(cam);woods.update(cam)
  for(const s of swap){const d=hypot(cam.position.x-s.x,cam.position.z-s.z),on=d<(s.wide??(coarse?15:26))*max(1,.8/Math.tan(cam.fov*PI/360));for(const m of s.near)m.visible=on;s.rough.visible=!on}
 }
 // While shadows are traced nothing may be hidden.
 function show(on){kit.show(on);if(on)for(const s of swap){for(const m of s.near)m.visible=true;s.rough.visible=false}}
 return {crowd,racing,kit,update,show,middle,course,woods,cart,far,cloth,rooms,breathe:shore?.breathe}
}
