import * as T from './three.module.js'
import {aboveGLSL,spotGLSL} from './grains.js'

// Ice crystals that float in the air on a clear, cold day. Each is a small flat
// mirror which turns as it sinks, so it is only seen for the blink when it
// throws the sun into the eye. They are brightest on the side of the sun.
const box=[26,9,26]
export function iceDust({above:{scene,uniforms},light,coarse}){
 const count=coarse?900:1700,germ=new Float32Array(count*4);let state=1907
 const random=()=>(state=(1664525*state+1013904223)>>>0)/4294967296
 for(let i=0;i<germ.length;i++)germ[i]=random()
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3));geo.setAttribute('germ',new T.BufferAttribute(germ,4))
 const own={eyes:{value:new T.Vector2()}}
 const points=new T.Points(geo,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{...light,...uniforms,...own},
  vertexShader:'uniform float day;'+aboveGLSL+`attribute vec4 germ;uniform vec2 eyes;uniform vec3 keyDir,keyTint;uniform float seconds,cloudCover,storm;
  void main(){
   gl_Position=vec4(0.,2.,0.,1.);gl_PointSize=1.;
   float clear=(1.-smoothstep(.1,.5,cloudCover))*(1.-smoothstep(.02,.12,storm));
   // One glimpse now and then, at a time of its own.
   float turn=seconds*(1.6+2.6*germ.w)+germ.y*97.,flash=pow(.5+.5*cos(turn),26.);
   if(clear*flash<.02||keyTint.g<.02)return;
   vec3 box=vec3(${box.map(v=>v.toFixed(1))});vec2 corner=cameraPosition.xz+eyes*10.-box.xz*.5;
   vec3 p;p.xz=corner+mod(germ.xz*box.xz+vec2(.42,.12)*seconds*(.6+.8*germ.w)+.3*vec2(sin(seconds*.5+germ.x*40.),cos(seconds*.4+germ.z*40.))-corner,box.xz);
   p.y=.15+mod(germ.y*box.y-seconds*(.10+.12*germ.w),box.y);
   float wide,away;if(!put(p,vec3(0.),.0035+.004*germ.w,1.,wide,away))return;
   float toSun=max(0.,dot(normalize(p-cameraPosition),keyDir));
   float shine=.16+1.2*pow(toSun,5.)+3.2*pow(toSun,40.);
   float rim=smoothstep(1.2,3.,away)*(1.-smoothstep(11.,17.,away));
   vec3 hue=mix(vec3(1.),.6+.4*cos(6.283*(germ.x*5.+turn*.07+vec3(0.,.33,.67))),.35);
   tone=vec4(grade(min(keyTint*hue*shine*4.,vec3(5.)),gl_Position.xy/gl_Position.w*.5+.5),min(1.,clear*flash*rim*(.35+shine)));
  }`,
  fragmentShader:spotGLSL+`void main(){vec2 q;float ends,d=edge(q,ends);gl_FragColor=vec4(tone.rgb,tone.a*ends*(1.-smoothstep(0.,1.,d)));}`}))
 points.frustumCulled=false;points.renderOrder=2;scene.add(points)
 return view=>{
  points.visible=light.cloudCover.value<.5&&light.keyTint.value.y>.02
  own.eyes.value.set(-Math.sin(view),-Math.cos(view))
 }
}
