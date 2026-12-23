import * as T from './three.module.js'
import {CAST} from './yardlight.js'
import {hazeGLSL,skyLightGLSL,keyGLSL} from './daylight.js'
import {carLightGLSL} from './snowfield.js'
import {site,lampSites} from './site.js'

// Spruces under snow, birches in hoar frost and bushes in the fields. Close by
// they are built from branches. Further off every tree is a flat picture of
// the same model, photographed once when the game starts.
const {sin,cos,PI,max,min,hypot,sqrt,floor}=Math
let k=4177;const rand=()=>((k=(k*9301+49297)%233280)/233280)
// Two pictures on one sheet: a spruce bough under snow and a spray of twigs.
// Red is how pale a spot is, green the snow that lies on top and blue the
// needles below it, so that a bough can be seen from both sides.
export function treeArt(big){
 const art=document.createElement('canvas');art.width=1024*big;art.height=512*big
 const c=art.getContext('2d');c.scale(big,big);c.lineCap='round'
 const line=(x,y,a,l,w,g)=>{c.strokeStyle='rgb('+g+',0,255)';c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(a)*l,y+sin(a)*l);c.stroke()}
 // A twig bends towards the tip of the bough and is set with needles.
 function twig(x,y,a,l,bend,long){
  const path=[];let d=0
  for(;d<l;d+=2.1){
   const t=d/l;path.push([x,y,a,t]);x+=cos(a)*2.1;y+=sin(a)*2.1;a+=bend*2.1/l
   for(const s of [-1,1])if(rand()<.86)line(x,y,a+s*(.42+.6*rand()),long*(.6+.6*rand())*(1-.4*t),1.1+.7*rand(),floor(14+96*rand()**2))
  }
  for(let i=1;i<path.length;i++)line(path[i-1][0],path[i-1][1],path[i-1][2],2.4,2.1,22)
  return path
 }
 const paths=[],n=25;paths.push(twig(256,508,-PI/2-.03,486,.06,10))
 for(let i=0;i<n;i++)for(const s of [-1,1]){
  const t=(i+rand())/n,l=232*min(1,.3+t*3.1)*(1-t)**.7*(.5+.62*rand())+9,a=-PI/2+s*(1.12-.35*t+.3*(rand()-.5)),main=twig(256,508-486*t,a,l,-s*(.32+.3*rand()),9)
  paths.push(main)
  for(let j=7+floor(rand()*5);j<main.length-6;j+=8+floor(rand()*6))for(const q of [-1,1])if(rand()<.8){const [x,y,b,u]=main[j];paths.push(twig(x,y,b+q*(.62+.3*rand()),(1-u)*l*.42*(.6+.6*rand())+7,-q*.3,8))}
 }
 // Snow gathers in cushions. They are added, so needles still show in them.
 c.globalCompositeOperation='lighter'
 const cushion=(x,y,r)=>{for(let i=0;i<6;i++){const a=rand()*7,d=r*.7*sqrt(rand()),q=r*(.3+.45*rand());c.fillStyle='rgba('+floor(35+85*rand())+',235,0,.2)';c.beginPath();c.ellipse(x+cos(a)*d,y+sin(a)*d,q,q*(.6+.4*rand()),a,0,7);c.fill()}}
 for(const [i,path] of paths.entries()){
  if(i&&rand()<.3)continue
  const from=i?.02+.35*rand():.03,to=i?.5+.4*rand():.9,wide=i?6+5*rand():12
  for(let j=floor(path.length*from);j<path.length*to;j+=4){const [x,y,,t]=path[j];if(rand()<.9)cushion(x+4*(rand()-.5),y+4*(rand()-.5),wide*(1-.6*t)*(.55+.7*rand()))}
 }
 c.globalCompositeOperation='source-over'
 // The twigs get a sheet of their own first, so that they can fade out
 // before they reach the edge.
 const own=document.createElement('canvas');own.width=own.height=512*big;const d=own.getContext('2d');d.scale(big,big);d.lineCap='round'
 function spray(x,y,a,l,w){
  if(l<10)return
  const x1=x+cos(a)*l,y1=y+sin(a)*l,g=floor(80+120*rand())
  d.strokeStyle='rgb('+g+','+g+','+g+')';d.lineWidth=w;d.beginPath();d.moveTo(x,y);d.quadraticCurveTo((x+x1)/2+l*.09*(rand()-.5),(y+y1)/2,x1,y1);d.stroke()
  const n=l>50?3:2;for(let i=0;i<n;i++)spray(x+(x1-x)*(.45+.55*(i+1)/n),y+(y1-y)*(.45+.55*(i+1)/n),a+(rand()-.5)*1.15+(i%2?.22:-.22),l*(.57+.2*rand()),max(1.2,w*.66))
 }
 for(let i=0;i<8;i++)spray(256+(i-3.5)*7,508,-PI/2+(i-3.5)*.13+(rand()-.5)*.12,128+30*rand(),4.2)
 const edge=d.createRadialGradient(256,292,150,256,292,236);edge.addColorStop(0,'#fff');edge.addColorStop(1,'#fff0');d.globalCompositeOperation='destination-in';d.fillStyle=edge;d.beginPath();d.rect(0,0,512,300);d.fill()
 // Below the middle only the sides need it.
 c.drawImage(own,512,0,512,512)
 return art
}

export function forest({R,scene,uniforms,trees,at,coarse}){
 const sheet=new T.CanvasTexture(treeArt(coarse?1:2));Object.assign(sheet,{colorSpace:T.NoColorSpace,premultiplyAlpha:true,anisotropy:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 // part: 0 bark, 1 needles, 2 twigs, 3 birch bark, 4 lying snow
 function model(build){
  const p=[],n=[],u=[],q=[],f=[]
  const vert=(x,y,z,nx,ny,nz,a,b,part)=>{p.push(x,y,z);n.push(nx,ny,nz);u.push(a,b);q.push(part);return p.length/3-1}
  const stem=(a,b,r0,r1,part,m=5)=>{
   const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A).normalize(),s=new T.Vector3(d.z,.1,-d.x).cross(d).normalize(),t=d.clone().cross(s),start=p.length/3
   for(let i=0;i<=m;i++){const w=i/m*2*PI,x=s.clone().multiplyScalar(cos(w)).addScaledVector(t,sin(w));vert(...A.clone().addScaledVector(x,r0).toArray(),...x.toArray(),i/m,a[1],part);vert(...B.clone().addScaledVector(x,r1).toArray(),...x.toArray(),i/m,b[1],part);if(i){const o=start+i*2;f.push(o-2,o,o-1,o-1,o,o+1)}}
  }
  // A card that grows from a and bends down on its way to b.
  const card=(a,b,w,sag,part,rows=2,roll=0)=>{
   const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),s=new T.Vector3(-d.z,0,d.x).normalize(),up=s.clone().cross(d).normalize();s.applyAxisAngle(d.clone().normalize(),roll);up.applyAxisAngle(d.clone().normalize(),roll)
   const start=p.length/3,o=part===1?0:.5
   for(let j=0;j<=rows;j++){const t=j/rows,m=A.clone().addScaledVector(d,t);m.y-=sag*t*t;for(const k of [-1,1]){const e=m.clone().addScaledVector(s,k*w/2);vert(e.x,e.y-(part===1?.12*w:0),e.z,up.x+d.x*.25,up.y,up.z+d.z*.25,o+.25+k*.243,.985-.97*t,part)}if(j){const i=start+j*2;f.push(i-2,i-1,i,i-1,i+1,i)}}
  }
  build({stem,card,vert,f})
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('part',new T.Float32BufferAttribute(q,1));g.setIndex(f);return g
 }
 // Boughs wind up the stem. The low ones hang under their load, the young
 // ones at the top still point at the sky.
 const spruce=v=>model(({stem,card})=>{
  stem([0,-.03,0],[0,.97,0],.016,.002,0,6)
  const n=coarse?84:148
  for(let i=0;i<n;i++){
   const t=i/(n-1),y=.05+.9*t**.95,a=i*2.39996+v+.6*(rand()-.5),r=(.225*(1-t)**.78+.014)*(.62+.56*rand()),lift=-.42+1.2*t**1.6+.22*(rand()-.5)
   card([0,y,0],[cos(a)*r,y+r*lift*.62,sin(a)*r],r*(.56+.2*rand())+.012,r*(.26+.2*rand())*(1-t*.7),1,2,.5*(rand()-.5))
  }
  for(let j=0;j<4;j++){const a=j*PI/2+.4;card([0,.93,0],[cos(a)*.012,1.03,sin(a)*.012],.045,0,1,1,j)}
 })
 const birch=v=>model(({stem,card})=>{
  const lean=.03*(rand()-.5);let x=0,z=0,y=-.02,r=.0135
  const pts=[];for(let i=0;i<=5;i++){pts.push([x,y,z,r]);x+=lean+.018*(rand()-.5);z+=.018*(rand()-.5);y+=i<5?.175:.1;r*=.74}
  for(let i=0;i<5;i++)stem(pts[i].slice(0,3),pts[i+1].slice(0,3),pts[i][3],pts[i+1][3],3,i<2?7:5)
  const m=coarse?13:20
  for(let i=0;i<m;i++){
   const t=.28+.66*i/m,q=t*5*1.02,a=min(4,floor(q)),w=q-a,A=pts[a],B=pts[a+1]??A,o=[0,1,2].map(k=>A[k]+(B[k]-A[k])*w),turn=i*2.4+v,l=.23*(1.05-t)**.6*(.7+.6*rand()),up=.55+.5*t
   const e=[o[0]+cos(turn)*l*.8,o[1]+l*up,o[2]+sin(turn)*l*.8];stem(o,e,.0042*(1.2-t),.0014,3,4)
   for(let j=0;j<3;j++){const h=.35+.32*j,s=[0,1,2].map(k=>o[k]+(e[k]-o[k])*h),b=turn+(j-1)*.8+.5*(rand()-.5),n=l*(.95+.4*rand());card(s,[s[0]+cos(b)*n*.72,s[1]+n*(.75-.3*rand()),s[2]+sin(b)*n*.72],n*1.05,n*.18,2,1,rand()*3)}
  }
 })
 const bush=v=>model(({stem,card})=>{for(let i=0;i<9;i++){const a=i*2.4+v,l=.75+.35*rand(),t=.35+.5*rand();card([.08*cos(a),-.05,.08*sin(a)],[cos(a)*l*t,l*.9,sin(a)*l*t],l*.9,l*.12,2,1,rand()*3)}})
 const kinds=[spruce(0),spruce(3),birch(0),birch(2),bush(0),bush(5)]
 const lit=`uniform sampler2D sheet;uniform float day,skyGain,fogDensity;uniform vec3 lampTint;
 ${hazeGLSL}${skyLightGLSL}${keyGLSL}${carLightGLSL}
 vec3 shine(vec3 albedo,vec3 n,vec3 w,float open,float lamp,float thin){
  float shade=yardShade(w,vec3(0.,1.,0.)),face=dot(n,keyDir);
  vec3 l=skyLight(n)*skyGain*open+keyTint*(max(0.,face*.8+.2)+thin*max(0.,-face)*.35)*shade+lampTint*lamp*(.62+.38*max(0.,n.y))+headlamps(w,n,.35,day);
  return albedo*l;
 }
 vec3 misted(vec3 c,vec3 w){vec3 r=w-cameraPosition;float f=length(r)*fogDensity;return mix(c,hazeAt(r),1.-exp(-f*f));}`
 // Colour of each part. Boughs carry their snow on top and are dark below.
 const skin=`
 vec4 bark(float part,vec2 uv,vec3 n,vec3 w,bool top,float seed){
  float a=1.;vec3 c;
  if(part<.5){c=vec3(.052,.036,.026)*(.6+.8*fract(sin(dot(floor(vec2(uv.x*9.,uv.y*160.)),vec2(12.9,78.2)))*437.5));}
  else if(part<1.5){
   // Green needles with paler tips. From below the snow only shines through.
   vec4 t=texture2D(sheet,uv);float full=max(.05,t.a),pale=t.r/full,white=t.g/full;
   vec3 green=mix(vec3(.007,.018,.012),vec3(.050,.092,.046),min(1.,pale*2.2));
   float load=smoothstep(.16,.66,white+.16*sin(w.x*2.3+w.y*1.7)*sin(w.z*2.1-w.y*1.1));
   if(top){a=t.a;c=mix(green,vec3(.75,.80,.86)*(.50+.62*pale),load);}
   else{a=t.b;c=mix(green*.9,vec3(.15,.18,.22),white*.22);}
  }
  else if(part<2.5){vec4 t=texture2D(sheet,uv);a=t.a;c=mix(vec3(.10,.072,.066),vec3(.56,.60,.66),t.r/max(.05,t.a)*.92);}
  else{float ring=fract(sin(floor(uv.y*130.+seed)*91.7)*431.3),low=1.-smoothstep(.02,.2,uv.y);c=mix(vec3(.60,.59,.56),vec3(.05,.045,.045),clamp(step(.72,ring)*step(.35,fract(uv.x*2.+ring*7.))+low*.75,0.,1.));c=mix(c,vec3(.75,.79,.84),smoothstep(.2,.8,-n.x*.8-n.z*.3)*.5);}
  return vec4(c,a);
 }`
 const shared={...uniforms,sheet:{value:sheet}}
 const near=new T.ShaderMaterial({uniforms:shared,side:T.DoubleSide,alphaToCoverage:true,
  vertexShader:`attribute float part;attribute vec4 instInfo;varying vec3 w,n;varying vec2 uv_;varying float part_,lamp,seed,hollow;uniform float seconds,storm;
  void main(){
   vec3 p=position;
   #ifdef USE_INSTANCING
   mat4 m=modelMatrix*instanceMatrix;lamp=instInfo.x;seed=instInfo.y;
   #else
   mat4 m=modelMatrix;lamp=0.;seed=3.;
   #endif
   vec4 q=m*vec4(p,1.);float sway=(.012+.05*storm)*p.y*p.y*length(m[1].xyz)*.12;
   q.x+=sway*sin(seconds*(1.1+.2*seed)+seed+q.x*.2)+sway*1.6*storm;q.z+=sway*.6*sin(seconds*1.7+seed*2.+q.z*.3);
   w=q.xyz;n=normalize(mat3(m)*normal);uv_=uv;part_=part;hollow=clamp(length(p.xz)*4.+.25,0.,1.);
   gl_Position=projectionMatrix*viewMatrix*q;
  }`,
  fragmentShader:`varying vec3 w,n;varying vec2 uv_;varying float part_,lamp,seed,hollow;
  #ifdef PLAIN
  uniform sampler2D sheet;
  #else
  ${lit}
  #endif
  ${skin}
  void main(){
   vec3 m=normalize(n)*(gl_FrontFacing?1.:-1.);bool top=m.y>0.;
   vec4 c=bark(floor(part_+.5),uv_,m,w,top,seed);
   if(part_>.5&&part_<2.5)c.a=clamp((c.a-.36)/max(fwidth(c.a),.06)+.5,0.,1.);
   if(c.a<.08)discard;
   #ifdef PLAIN
   gl_FragColor=vec4(sqrt(c.rgb),1.);
   #else
   m=normalize(m+vec3(0.,.35,0.));
   gl_FragColor=vec4(misted(shine(c.rgb,m,w,.35+.65*hollow,lamp,part_>.5&&part_<2.5?1.:0.),w),c.a);
   #endif
  }`})
 // Photograph every model from the side, without light.
 const cell=coarse?[192,384]:[256,512],shots=new T.WebGLRenderTarget(cell[0]*kinds.length,cell[1],{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:4,samples:4})
 {
  const cam=new T.OrthographicCamera(-.275,.275,1.06,-.04,.1,10),studio=new T.Scene;cam.position.z=5
  const old=R.getClearColor(new T.Color),alpha=R.getClearAlpha();R.setClearColor(0x101010,0)
  const plain=near.clone();plain.defines={PLAIN:1};plain.uniforms={sheet:shared.sheet,seconds:{value:0},storm:{value:0}}
  R.setRenderTarget(shots);R.clear();const auto=R.autoClear;R.autoClear=false
  kinds.forEach((g,i)=>{const m=new T.Mesh(g,plain);if(i>3)m.scale.setScalar(.62);studio.clear();studio.add(m);shots.viewport.set(i*cell[0],0,...cell);shots.scissor.set(i*cell[0],0,...cell);shots.scissorTest=true;R.setRenderTarget(shots);R.render(studio,cam)})
  shots.scissorTest=false;shots.viewport.set(0,0,shots.width,shots.height)
  R.autoClear=auto;R.setClearColor(old,alpha);R.setRenderTarget(null);plain.dispose()
 }
 // Trees beyond the site fill the skyline.
 const all=trees.map(([x,z,h,type],i)=>({x,z,y:at(x,z)*.6-.05,h,kind:type*2+i%2}))
 const cx=site.x0+site.w/2,cz=site.z0+site.h/2
 for(let i=0,n=coarse?520:1150;i<n;i++){
  const a=i*2.399963,r=1+.75*rand()**1.4,x=cx+cos(a)*(site.w/2+14)*r*1.12,z=cz+sin(a)*(site.h/2+14)*r*1.08,h=9+10*rand()
  // Leave the big roads open.
  if(Math.abs(z-139)<16||Math.abs(x-(277+z*.05))<18||Math.abs(x+z*.0-cx)<site.w/2-2&&Math.abs(z-cz)<site.h/2-2)continue
  all.push({x,z,y:.2,h,kind:(rand()<.58?0:2)+i%2})
 }
 const lampAt=(x,z)=>{let e=0;for(const [a,h,b,w] of lampSites){const d2=(a-x)**2+(b-z)**2+(h-3)**2;if(d2<2200)e+=w*min(1.6,h*h/d2)*.55*(1-d2/2200)}return e}
 const N=all.length,spot=new Float32Array(N*4),info=new Float32Array(N*4)
 all.forEach((t,i)=>{t.lamp=lampAt(t.x,t.z);t.turn=rand()*7;spot.set([t.x,t.y,t.z,t.h],i*4);info.set([t.lamp,t.kind,rand(),t.kind>3?.62:1],i*4)})
 const reach=coarse?38:64
 const flat=new T.InstancedBufferGeometry,quad=new T.PlaneGeometry(1,1);flat.index=quad.index;flat.setAttribute('position',quad.attributes.position);flat.setAttribute('uv',quad.attributes.uv)
 flat.setAttribute('spot',new T.InstancedBufferAttribute(spot,4));flat.setAttribute('info',new T.InstancedBufferAttribute(info,4));flat.instanceCount=N
 const cards=new T.Mesh(flat,new T.ShaderMaterial({uniforms:{...shared,shots:{value:shots.texture},reach:{value:reach}},alphaToCoverage:true,
  vertexShader:`attribute vec4 spot,info;varying vec3 w,side;varying vec2 uv_;varying float lamp,across;uniform float reach;
  void main(){
   vec2 q=cameraPosition.xz-spot.xz;float d=length(q);vec2 f=q/max(d,.01);side=vec3(f.y,0.,-f.x);
   float k=spot.w/info.w;vec3 p=spot.xyz+side*(position.x*.55*k*(info.z>.5?1.:-1.))+vec3(0.,(position.y+.5)*1.1*k-.04*k,0.);
   if(d<reach-1.5)p.y=-90.;
   w=p;across=position.x*2.;lamp=info.x;uv_=vec2((uv.x+info.y)/${kinds.length}.,uv.y);
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,
  fragmentShader:`varying vec3 w,side;varying vec2 uv_;varying float lamp,across;uniform sampler2D shots;${lit}
  void main(){
   vec4 t=texture2D(shots,uv_);t.rgb/=max(t.a,.12);t.a=clamp((t.a-.34)/max(fwidth(t.a),.05)+.5,0.,1.);if(t.a<.08)discard;
   vec3 v=normalize(cameraPosition-w),n=normalize(side*across*.8+v*.55+vec3(0.,.45,0.));
   gl_FragColor=vec4(misted(shine(t.rgb*t.rgb,n,w,.72,lamp,.6),w),t.a);
  }`}))
 cards.frustumCulled=false;cards.userData.noBatch=true;cards.matrixAutoUpdate=false;scene.add(cards)
 // The closest trees. The lists are filled again as the car moves.
 const crew=kinds.map((g,kind)=>{
  const mine=all.filter(t=>t.kind===kind),m=new T.InstancedMesh(g,near,Math.min(mine.length,coarse?40:90)),d=new Float32Array(m.instanceMatrix.count*4)
  g.setAttribute('instInfo',new T.InstancedBufferAttribute(d,4).setUsage(T.DynamicDrawUsage));m.count=0;m.frustumCulled=false;m.userData.noBatch=true;m.matrixAutoUpdate=false;scene.add(m);return {m,mine,d}
 })
 const M=new T.Matrix4,Q=new T.Quaternion,P=new T.Vector3,S=new T.Vector3,Y=new T.Vector3(0,1,0)
 let ox=1e9,oz=1e9
 function update(cam){
  const {x,z}=cam.position;if(hypot(x-ox,z-oz)<1.2)return
  ox=x;oz=z
  for(const {m,mine,d} of crew){
   let n=0
   for(const t of mine)if(n<m.instanceMatrix.count&&hypot(t.x-x,t.z-z)<reach){d.set([t.lamp,t.turn,0,0],n*4);m.setMatrixAt(n++,M.compose(P.set(t.x,t.y,t.z),Q.setFromAxisAngle(Y,t.turn),S.setScalar(t.h)))}
   m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true;m.geometry.attributes.instInfo.needsUpdate=true
  }
 }
 // Simple shapes stand in for the crowns when shadows are traced.
 const solid=new T.MeshBasicMaterial,groups=[[new T.ConeGeometry(.19,.86,7).translate(0,.55,0),t=>t.kind<2],[new T.CylinderGeometry(.006,.014,.62,5).translate(0,.3,0),t=>t.kind>1&&t.kind<4],[new T.IcosahedronGeometry(.17,0).scale(1,1.5,1).translate(0,.7,0),t=>t.kind>1&&t.kind<4&&t.h>8]]
 for(const [g,test] of groups){
  const mine=all.filter(t=>test(t)&&Math.abs(t.x-cx)<site.w/2&&Math.abs(t.z-cz)<site.h/2),m=new T.InstancedMesh(g,solid,mine.length)
  mine.forEach((t,i)=>m.setMatrixAt(i,M.compose(P.set(t.x,t.y,t.z),Q.setFromAxisAngle(Y,t.turn),S.setScalar(t.h))))
  m.layers.set(CAST);m.userData.noBatch=true;m.matrixAutoUpdate=false;scene.add(m)
 }
 return {update}
}
