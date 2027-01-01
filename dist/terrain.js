import * as T from './three.module.js'
import {pass} from './film.js'
import {noiseGLSL} from './snowtex.js'
import {skogen,atLake} from './bana.js'
import {letGo} from './release.js'
import {site,cell,siteGLSL,heaps,masts,flagpoles,doorways,halls,hedges} from './site.js'
import {lakeSurface,landTexture} from './lakeland.js'

// The snow that the car cannot drive over: the bank where the track ends, heaps
// that the plough has pushed together, collars around masts and drifts along
// the walls. It is drawn once into a height map of the whole site.
const {min,max,hypot,abs,exp}=Math
// How a car cuts through a heap: a trench as wide as the car with a flat bottom
// and sides as steep as packed snow will stand. Along the sides some of it is
// pushed up. The car lies along a line from one end to the other. The same sum
// is worked out here and on the GPU.
export const FLOOR=.05,SLOPE=1.5
export function cut(px,pz,{ax,az,bx,bz,r,lip}){
 const ex=bx-ax,ez=bz-az,t=((px-ax)*ex+(pz-az)*ez)/(ex*ex+ez*ez||1),q=max(0,min(1,t)),d=hypot(px-ax-ex*q,pz-az-ez*q)
 return {low:FLOOR+SLOPE*max(0,d-r),high:t>0&&t<1?lip*exp(-(((d-r-.5)/.36)**2)):0}
}
const list=(rows,n)=>`vec${n}[${rows.length}](${rows.map(r=>`vec${n}(${r.map(v=>v.toFixed(2)).join()})`).join()})`
const shape=`${noiseGLSL}${siteGLSL}uniform sampler2D plan;
// Only broad shapes are drawn here, since a texel is a foot wide. The blocks in
// the snow are added by the ground itself, close to the camera.
float heap(vec2 p,vec2 c,vec2 r,float h){
 vec2 q=(p-c)/r;float d=length(q)+.34*(noise(p*.42+c)-.5)+.17*(noise(p*1.05+c.yx)-.5);
 return h*pow(max(0.,1.-d*d),.74);
}
${atLake?lakeSurface:`vec2 surface(vec2 p){
 vec4 map=texture2D(plan,planUV(p));
 float e=map.y,h=0.,dirt=0.;
 float slow=noise(p*.031),mid=noise(p*.17),edge=fbm(p*.7,ivec2(0),2)-.5;
 // The bank at the end of the track. It is lower across the fields.
 float road=1.-smoothstep(-1.,7.,map.x),d=-e+1.5*(mid-.5)+1.1*edge;
 float tall=mix(.55+.75*slow+.3*mid,1.25+.9*slow+.35*mid,road);
 ${skogen?'tall*=.52;':''}
 float inner=smoothstep(-.1,1.9,d),bank=inner*(1.-smoothstep(3.,7.4,d));
 h=bank*tall+.13*edge*smoothstep(0.,.3,bank);
 dirt=smoothstep(0.,.7,4.*inner*(1.-inner))*(.15+.75*road);
 h=max(h,smoothstep(1.,6.,d)*(.26+.16*slow+.09*edge));
${skogen?' // Between the roads the ground rises among the trees.\n h=max(h*.74,smoothstep(3.,21.,d)*(.5+2.3*slow*slow+.4*mid)+.10*edge*step(1.,d));':''}
 // Heaps from the plough, each with a flat side where the blade stopped.
 vec4 H[${heaps.length}]=${list(heaps.map(([x,z,w,k])=>[x,z,w,k]),4)};
 float top[${heaps.length}]=float[${heaps.length}](${heaps.map(q=>q[4].toFixed(2)).join()});
 for(int i=0;i<${heaps.length};i++){
  vec2 q=p-H[i].xy;
  if(dot(q,q)>200.)continue;
  float s=heap(p,H[i].xy,H[i].zw*1.06,top[i]);
  s=max(s,heap(p,H[i].xy+H[i].zw*vec2(.5,-.4),H[i].zw*.62,top[i]*.74));
  h=max(h,s*(.95+.2*edge));dirt=max(dirt,smoothstep(.03,.3,s)*(.72+.4*mid)*(1.-smoothstep(.45,1.,s/top[i]+.5*edge)*.62));
 }
 vec2 M[${masts.length}]=${list(masts,2)};
 for(int i=0;i<${masts.length};i++){
  vec2 q=p-M[i];float r=length(q);
  if(r<2.){float turn=atan(q.y,q.x);h=max(h,(.15+.3*noise(vec2(turn*1.9+9.,M[i].x+M[i].y)))*(1.-smoothstep(.86,1.42,r+.35*edge)));}
 }
 vec2 F[${flagpoles.length}]=${list(flagpoles,2)};
 for(int i=0;i<${flagpoles.length};i++)h=max(h,.2*(1.-smoothstep(.12,.95,length((p-F[i])*vec2(.8,1.))+.4*edge)));
 // Wind leaves drifts along the walls, and a hollow right against them.
 vec4 B[${Object.keys(halls).length}]=${list(Object.values(halls).map(([x,z,w,k])=>[x,z,w,k]),4)};
 for(int i=0;i<${Object.keys(halls).length};i++){
  vec2 q=abs(p-B[i].xy)-B[i].zw;float r=length(max(q,vec2(0.)))+min(0.,max(q.x,q.y));
  if(r<-.4||r>2.4||(p.y>B[i].y+B[i].w-1.&&i==0))continue;
  h=max(h,(.16+.3*noise(p*.24))*exp(-pow((r-.62)/.5,2.))*(1.-.75*(1.-smoothstep(-1.4,.2,map.x))));
 }
 vec3 G[${hedges.length}]=${list(hedges,3)};
 for(int i=0;i<${hedges.length};i++){
  float r=length(vec2(p.x-G[i].x,max(0.,abs(p.y-.5*(G[i].y+G[i].z))-.5*(G[i].z-G[i].y))));
  h=max(h,.3*(1.-smoothstep(.3,1.5,r+.5*edge)));
 }
 // Heaps beside the doors, where somebody has worked with a shovel.
 vec2 D=vec2(${doorways.map(v=>v.toFixed(1)).join()});
 for(int i=0;i<2;i++){
  float x=i<1?D.x:D.y;
  h=max(h,max(heap(p,vec2(x-6.6,-71.4),vec2(1.9,1.),.72),heap(p,vec2(x+6.8,-71.5),vec2(1.6,.95),.58)));
 }
 return vec2(h,dirt);
}`}`

// The plan as textures. First distances: to ploughed ground, to the end of the
// track, or on the lake to the shore, across the nearest road and along it. Then the kind of road, as
// weights for street, main road and trail, and half its width.
export function planTextures(plan){
 const {W,H,ground,edge,shore=edge,across,along,kind}=plan,data=new Uint16Array(W*H*4)
 const half=T.DataUtils.toHalfFloat
 for(let k=0;k<W*H;k++){data[k*4]=half(ground[k]);data[k*4+1]=half(shore[k]);data[k*4+2]=half(across[k]);data[k*4+3]=half(along[k])}
 const make=(d,type)=>Object.assign(new T.DataTexture(d,W,H,T.RGBAFormat,type),{minFilter:T.LinearFilter,magFilter:T.LinearFilter,needsUpdate:true})
 const map=make(data,T.HalfFloatType)
 return {map,kind:make(kind,T.UnsignedByteType),
  // The distance to the end of the track is only needed for the banks. Once they
  // are drawn its place is taken by what lies on the ground, see footing.js.
  lay(footing){for(let k=0;k<W*H;k++)data[k*4+1]=half(footing.map[k]);map.needsUpdate=true;letGo(map)}}
}

export function makeTerrain(R,coarse,plan,survey){
 const W=cell>1?site.w/3:coarse||atLake?site.w*2:site.w*3,H=W*site.h/site.w,step=max(1,cell),dx=site.w/W,dz=site.h/H
 const flat={depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}'}
 // Only the height and the dirt, so two channels are enough.
 const raw=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,format:T.RGFormat,depthBuffer:false})
 const out=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:coarse?2:4})
 const draw=new T.ShaderMaterial({...flat,uniforms:{plan:{value:plan}},fragmentShader:`varying vec2 vUV;${shape}
  void main(){gl_FragColor=vec4(surface(vUV*SITE.zw+SITE.xy),0.,1.);}`})
 // Hills have their own slopes, since steps in the height would show.
 const land=atLake?letGo(landTexture(survey)):null
 const slope=new T.ShaderMaterial({...flat,uniforms:{raw:{value:raw.texture},land:{value:land}},fragmentShader:`varying vec2 vUV;uniform sampler2D raw${atLake?',land':''};
  void main(){
   vec2 e=vec2(${(1/W).toFixed(8)},${(1/H).toFixed(8)});vec4 c=texture2D(raw,vUV);
   gl_FragColor=vec4(c.r,(texture2D(raw,vUV+vec2(e.x,0.)).r-texture2D(raw,vUV-vec2(e.x,0.)).r)/${(2*dx).toFixed(6)},
    (texture2D(raw,vUV+vec2(0.,e.y)).r-texture2D(raw,vUV-vec2(0.,e.y)).r)/${(2*dz).toFixed(6)},c.g);${atLake?'\n   gl_FragColor.xyz+=texture2D(land,vUV+vec2('+(.5*step/site.w).toFixed(8)+','+(.5*step/site.h).toFixed(8)+')).xyz;':''}
  }`})
 pass(R,draw,raw);pass(R,slope,out)
 // Heights for the few things that are placed on the banks from JavaScript.
 const w=site.w/step,h=site.h/step,small=new T.WebGLRenderTarget(w,h,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const read=new T.ShaderMaterial({...flat,uniforms:{raw:{value:raw.texture}},fragmentShader:'varying vec2 vUV;uniform sampler2D raw;void main(){float h=clamp(texture2D(raw,vUV).r/4.,0.,.9999)*255.;gl_FragColor=vec4(floor(h)/255.,fract(h),0.,1.);}'})
 pass(R,read,small)
 const bytes=new Uint8Array(w*h*4)
 R.readRenderTargetPixels(small,0,0,w,h,bytes)
 small.dispose();draw.dispose();read.dispose()
 const grid=new Float32Array(w*h);for(let k=0;k<w*h;k++)grid[k]=4*(bytes[k*4]+bytes[k*4+1]/255)/255
 const at=(i,j)=>{return grid[max(0,min(h-1,j))*w+max(0,min(w-1,i))]}
 function height(x,z){
  const u=(x-site.x0)/step-.5,v=(z-site.z0)/step-.5,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j
  return (at(i,j)*(1-f)+at(i+1,j)*f)*(1-g)+(at(i,j+1)*(1-f)+at(i+1,j+1)*f)*g
 }
 return {texture:out.texture,height,...carver({R,raw,out,slope,grid,W,H,w,h,step})}
}

// Digs in the height map. raw holds the heights, out has their slopes as well,
// and grid is the coarse copy that JavaScript reads.
function carver({R,raw,out,slope,grid,W,H,w,h,step}){
 const u={line:{value:new T.Vector4},info:{value:new T.Vector4}}
 const blade=(high,equation)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendEquation:equation,blendSrc:T.OneFactor,blendDst:T.OneFactor,
  vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 vUV;uniform vec4 line,info;${noiseGLSL}${siteGLSL}
  void main(){
   vec2 p=vUV*SITE.zw+SITE.xy,e=line.zw-line.xy;float t=dot(p-line.xy,e)/max(1e-4,dot(e,e)),d=length(p-line.xy-e*clamp(t,0.,1.)),r=info.x,rough=noise(p*1.9)-.5;
   ${high?'gl_FragColor=vec4(t>0.&&t<1.?info.y*(1.+.8*rough)*exp(-pow((d-r-.5)/.36,2.)):0.,0.,0.,1.);':
    // Freshly cut snow is cleaner than what has stood there since November.
    `gl_FragColor=vec4(${FLOOR}+(${SLOPE}+.9*rough)*max(0.,d-r+.22*rough),.12+.9*smoothstep(0.,1.5,d-r),9.,9.);`}
  }`})
 const lift=blade(true,T.MaxEquation),dig=blade(false,T.MinEquation)
 const copy=new T.ShaderMaterial({uniforms:{from:{value:null}},depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 vUV;uniform sampler2D from;void main(){gl_FragColor=texture2D(from,vUV);}'})
 let kept=null,first=null,used=false
 function part(target,x0,z0,x1,z1,grow,material){
  const i=max(0,Math.floor((x0-site.x0)/site.w*W)-grow),j=max(0,Math.floor((z0-site.z0)/site.h*H)-grow),n=min(W,Math.ceil((x1-site.x0)/site.w*W)+grow)-i,m=min(H,Math.ceil((z1-site.z0)/site.h*H)+grow)-j
  if(n<1||m<1)return
  target.scissor.set(i,j,n,m);target.scissorTest=true;pass(R,material,target,false);target.scissorTest=false;target.scissor.set(0,0,W,H)
 }
 // One cut along the car. It gives back how much snow was in the way.
 function carve(c){
  if(!first){
   first=grid.slice();kept=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,format:T.RGFormat,depthBuffer:false});copy.uniforms.from.value=raw.texture;pass(R,copy,kept)
  }
  used=true
  const far=c.r+2.6,x0=min(c.ax,c.bx)-far,x1=max(c.ax,c.bx)+far,z0=min(c.az,c.bz)-far,z1=max(c.az,c.bz)+far
  u.line.value.set(c.ax,c.az,c.bx,c.bz);u.info.value.set(c.r,c.lip,0,0)
  if(c.lip>.02)part(raw,x0,z0,x1,z1,0,lift)
  part(raw,x0,z0,x1,z1,0,dig);part(out,x0,z0,x1,z1,2,slope)
  let gone=0
  for(let j=max(0,Math.floor((z0-site.z0)/step));j<=min(h-1,(z1-site.z0)/step);j++)for(let i=max(0,Math.floor((x0-site.x0)/step));i<=min(w-1,(x1-site.x0)/step);i++){
   const q=cut(site.x0+(i+.5)*step,site.z0+(j+.5)*step,c),k=j*w+i,was=grid[k];grid[k]=min(max(was,q.high),q.low);gone+=max(0,was-grid[k])
  }
  return gone
 }
 // All the snow is back where the plough left it.
 function heal(){if(!used)return false;used=false;grid.set(first);copy.uniforms.from.value=kept.texture;pass(R,copy,raw);pass(R,slope,out);return true}
 return {carve,heal}
}
