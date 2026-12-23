import * as T from './three.module.js'
import {snowRadiance} from './snowlight.js'
import {aboveGLSL,spotGLSL} from './grains.js'

// Falling snow, and the loose grains that always hang in the air over a snowy
// field. No flake is ever moved by the processor: each has a place in a box
// that travels with the camera, and wind and fall push the whole pattern
// through it. What leaves on one side comes in on the other.
//   0  the snowfall all around      1  flakes close to the lens
//   2  grains just above the ground, which show how fast the car goes
const boxes=[[54,13,54],[11,7,11],[24,3.3,24]]
export function makeSnowfall({above:{scene,uniforms},light,coarse}){
 const counts=coarse?[8600,840,520]:[15000,1700,900],total=counts.reduce((a,b)=>a+b),germ=new Float32Array(total*4),layer=new Float32Array(total)
 let state=4711,n=0;const random=()=>(state=(1664525*state+1013904223)>>>0)/4294967296
 // The order within a layer is random, so a light snowfall is simply the
 // first part of a heavy one.
 counts.forEach((c,k)=>{for(let i=0;i<c;i++,n++){for(let j=0;j<4;j++)germ[n*4+j]=random();layer[n]=k+i/c*.999}})
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(total*3),3));geo.setAttribute('germ',new T.BufferAttribute(germ,4));geo.setAttribute('layer',new T.BufferAttribute(layer,1))
 const own={carried:{value:new T.Vector3()},wind:{value:new T.Vector3()},share:{value:new T.Vector3()},eyes:{value:new T.Vector2()},driven:{value:new T.Vector2()}}
 const points=new T.Points(geo,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{...light,...uniforms,...own},
  vertexShader:snowRadiance+aboveGLSL+`attribute vec4 germ;attribute float layer;uniform vec3 carried,wind,share;uniform vec2 eyes,driven;varying float ragged;
  void main(){
   float kind=floor(layer),rank=fract(layer);
   gl_Position=vec4(0.,2.,0.,1.);gl_PointSize=1.;
   if(rank>=(kind<.5?share.x:kind<1.5?share.y:step(.001,share.z)))return;
   vec3 box=kind<.5?vec3(${boxes[0].map(v=>v.toFixed(1))}):kind<1.5?vec3(${boxes[1].map(v=>v.toFixed(1))}):vec3(${boxes[2].map(v=>v.toFixed(1))});
   vec2 corner=cameraPosition.xz+eyes*(kind<.5?20.:kind<1.5?4.2:8.)-box.xz*.5;
   // Large flakes fall slowly and are carried far. None is like another.
   float light_=.55+.75*germ.w,drop=.62+.8*fract(germ.w*7.31);
   vec3 p;p.xz=corner+mod(germ.xz*box.xz+carried.xz*light_-corner,box.xz);
   p.y=kind>1.5?.06+box.y*germ.y*germ.y:mod(germ.y*box.y-carried.y*drop,box.y);
   vec3 v=wind*vec3(light_,-drop,light_);
   if(kind<1.5){float a=seconds*(1.1+1.3*germ.w)+germ.x*50.,b=seconds*(.9+germ.z)+germ.y*50.,r=.14+.22*germ.w;p.xz+=r*vec2(sin(a),cos(b));v.xz+=r*vec2(cos(a)*(1.1+1.3*germ.w),-sin(b)*(.9+germ.z));}
   else v=vec3(wind.x*light_,0.,wind.z*light_);
   // The car tears the flakes along and leaves a whirl behind it.
   vec2 rel=p.xz-center;float back=-dot(rel,forward),wake=exp(-dot(rel,rel)/11.)*(1.-smoothstep(.4,3.,p.y))*min(1.,length(driven)*.09);
   p.xz+=wake*(rel*.55+driven*.10);p.y+=wake*.5*smoothstep(-1.,3.,back);
   float rim=1.-smoothstep(.40,.5,max(abs(p.x-corner.x-box.x*.5)/box.x,abs(p.z-corner.y-box.z*.5)/box.z)),wide,away;
   float width=kind<.5?.012+.020*germ.w*germ.w:kind<1.5?.015+.017*germ.w:.006+.010*germ.w*germ.w;
   if(!put(p,v,width,1.25,wide,away))return;
   // No snow falls below a roof. The map of the open sky knows where they are.
   float open=textureLod(yardMap,siteUV(p.xz),0.).a,free_=kind>1.5?1.:max(smoothstep(.22,.42,open),step(6.2,p.y));
   vec3 c=scatterAt(p,0.);
   // The beams of the car light up what falls through them.
   float d=dot(rel,forward),side=dot(rel,vec2(-forward.y,forward.x)),reach=max(0.,d-2.37);
   float beam=(1.-smoothstep(.15,.55,abs(abs(side)-.58)/(.96+reach)))*(1.-smoothstep(.06,.27,abs(p.y-.7+reach*(.07-.062*power))/(1.12+reach)))*smoothstep(2.42,3.54,d)*exp(-reach*(.105-.07*power))*(1.-.9*day);
   c+=vec3(1.,.87,.66)*beam*1.5;
   float glimmer=pow(.5+.5*cos(seconds*(3.+germ.w*3.)+germ.z*841.),12.);
   float a=tone.a*free_*rim*(kind>1.5?share.z*(.6+.6*germ.w)*(1.-smoothstep(9.,15.,away)):kind<.5?(.72+.28*germ.w)*smoothstep(1.2,3.2,away):smoothstep(.3,1.,away)*(1.-smoothstep(4.,7.,away))*.85);
   tone=vec4(grade(min(c*(1.06+glimmer*.9),vec3(3.6)),gl_Position.xy/gl_Position.w*.5+.5),min(1.,a*1.25));
   ragged=germ.y*40.;if(tone.a<.006)gl_Position=vec4(0.,2.,0.,1.);
  }`,
  fragmentShader:spotGLSL+`varying float ragged;
  void main(){
   vec2 q;float ends,d=edge(q,ends);
   // Flakes that are large enough to have a shape are tangled clusters.
   if(shape.w>6.){float turn=atan(q.y,q.x);d*=1.+.13*sin(turn*3.+ragged)+.09*sin(turn*5.-ragged*1.7);}
   gl_FragColor=vec4(tone.rgb,tone.a*ends*(1.-smoothstep(0.,1.,d)));
  }`}))
 points.frustumCulled=false;points.renderOrder=2;scene.add(points)
 // How much snow is falling, 0 to 1, how hard it blows, where the camera looks
 // and how strongly the player wants to feel the speed.
 return (dt,{amount,storm,time,view,vx,vz,rush})=>{
  const gust=1+.38*Math.sin(time*.61)*Math.sin(time*.23+1),w=own.wind.value.set((.42+storm*5.4)*gust,1.25+storm*1.1,-storm*1.5*gust);
  own.carried.value.addScaledVector(w,dt)
  const speed=Math.hypot(vx,vz),t=Math.min(1,Math.max(0,(speed-2.5)/8))
  own.share.value.set(amount,amount*(.5+.5*storm),t*(2-t)*Math.min(1.25,rush*1.3)*.9)
  own.eyes.value.set(-Math.sin(view),-Math.cos(view));own.driven.value.set(vx,vz)
  points.visible=amount>0||own.share.value.z>.01
 }
}
