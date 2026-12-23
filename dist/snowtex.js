import * as T from './three.module.js'
import {pass} from './film.js'

// Surfaces that repeat are drawn once on the graphics card when the game
// starts, so nothing has to be downloaded for them. Each texture stores two
// slopes, a height and a mask, all from the same pattern.
export const noiseGLSL=`
float hash(ivec2 i){uvec2 q=uvec2(i)*uvec2(1597334677u,3812015801u);uint n=(q.x^q.y)*1597334677u;n^=n>>15;return float((n*2246822519u)>>8)/16777216.;}
vec2 hash2(ivec2 i){return vec2(hash(i),hash(i+ivec2(3719,-1187)));}
ivec2 wrapped(ivec2 i,ivec2 n){return n.x>0?ivec2(i.x-n.x*int(floor(float(i.x)/float(n.x))),i.y-n.y*int(floor(float(i.y)/float(n.y)))):i;}
// Smooth noise. With a period it repeats without a seam.
float noise(vec2 p,ivec2 n){
 ivec2 i=ivec2(floor(p));vec2 f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(hash(wrapped(i,n)),hash(wrapped(i+ivec2(1,0),n)),f.x),mix(hash(wrapped(i+ivec2(0,1),n)),hash(wrapped(i+ivec2(1,1),n)),f.x),f.y);
}
float noise(vec2 p){return noise(p,ivec2(0));}
float fbm(vec2 p,ivec2 n,int octaves){
 float a=.5,s=0.,w=0.;
 for(int i=0;i<octaves;i++){s+=a*noise(p+float(i)*vec2(17.,43.)*(n.x>0?0.:1.),n);w+=a;a*=.5;p*=2.;n*=2;}
 return s/w;
}
// Distance to the nearest and second nearest point, and the nearest cell.
vec4 cells(vec2 p,ivec2 n,float loose){
 ivec2 i=ivec2(floor(p));vec2 f=fract(p);float a=9.,b=9.;vec2 id=vec2(0.);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
  ivec2 c=wrapped(i+ivec2(x,y),n);
  vec2 d=vec2(float(x),float(y))+.5+(hash2(c)-.5)*loose-f;float r=dot(d,d);
  if(r<a){b=a;a=r;id=hash2(c+ivec2(91,37));}else if(r<b)b=r;
 }
 return vec4(sqrt(a),sqrt(b),id);
}`
const vertexShader='varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}'

function bake(R,size,height,span,strength,coarse){
 const raw=new T.WebGLRenderTarget(size,size,{type:T.HalfFloatType,depthBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping})
 const out=new T.WebGLRenderTarget(size,size,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:coarse?4:8})
 const flat={depthTest:false,depthWrite:false,vertexShader}
 const draw=new T.ShaderMaterial({...flat,fragmentShader:`varying vec2 vUV;${noiseGLSL}
  ${height}
  void main(){gl_FragColor=surface(vUV);}`})
 const slope=new T.ShaderMaterial({...flat,uniforms:{raw:{value:raw.texture}},fragmentShader:`varying vec2 vUV;uniform sampler2D raw;
  void main(){
   float e=${(1/size).toFixed(8)},k=${(size/span/2*strength).toFixed(5)};
   vec4 c=texture2D(raw,vUV);
   vec2 s=k*vec2(texture2D(raw,vUV+vec2(e,0.)).r-texture2D(raw,vUV-vec2(e,0.)).r,texture2D(raw,vUV+vec2(0.,e)).r-texture2D(raw,vUV-vec2(0.,e)).r);
   gl_FragColor=vec4(clamp(.5+.5*s,0.,1.),c.g,c.b);
  }`})
 pass(R,draw,raw);pass(R,slope,out)
 raw.dispose();draw.dispose();slope.dispose()
 return out.texture
}

// Every height is in metres. The slopes are stored as .5 + .5 × slope × gain.
export function snowTextures(R,coarse){
 const size=coarse?512:1024
 return {
  // Twelve metres of wind-packed snow. The wind blows along the first axis,
  // cuts sharp tongues into the crust and leaves ripples in the loose snow.
  drift:bake(R,size,`vec4 surface(vec2 u){
   float broad=fbm(u*5.,ivec2(5),4),bend=noise(u*vec2(7.,9.),ivec2(7,9))-.5;
   vec2 q=u+vec2(.012,.028)*bend+vec2(0.,.013)*(noise(u*21.,ivec2(21))-.5);
   float tongue=noise(q*vec2(13.,61.),ivec2(13,61)),fine=noise(q*vec2(31.,143.),ivec2(31,143));
   float crust=1.-abs(2.*tongue-1.);crust=smoothstep(.52,.98,crust)*smoothstep(.36,.6,broad+.24*bend);
   float ripple=sin(6.283185*(u.x*74.+3.1*noise(u*vec2(9.,17.),ivec2(9,17))+1.2*bend));
   float loose=(1.-smoothstep(.4,.58,broad))*smoothstep(.3,.62,noise(u*11.+.5,ivec2(11)));
   float lump=fbm(u*37.,ivec2(37),3);
   vec4 k=cells(u*88.,ivec2(88),.9);
   float crumb=step(.8,k.z)*(1.-smoothstep(.06,.42,k.x));
   float calm=smoothstep(.28,.62,noise(u*3.+.7,ivec2(3)));
   float h=.11*broad+(.027*crust+.009*(fine-.5)*crust)*calm+.0023*ripple*loose*(1.-calm)+.019*lump*(.55+.45*calm)+.012*crumb*(.4+k.w);
   return vec4(h,clamp(.5+(h-.088)*7.5,0.,1.),clamp(crust*.7+.5*(fine-.3)*crust,0.,1.),1.);
  }`,12,1.35,coarse),
  // Eighty centimetres of grains, clumps and the crushed stone that is
  // spread on icy car parks.
  grain:bake(R,size,`vec4 surface(vec2 u){
   vec4 a=cells(u*52.,ivec2(52),1.),b=cells(u*137.,ivec2(137),1.);
   float clump=fbm(u*17.,ivec2(17),3),fine=noise(u*233.,ivec2(233));
   // Powder with a few crumbs on it. Too many would look like plaster.
   float h=.0030*sqrt(max(0.,1.-a.x*a.x/(.05+.16*a.w)))*step(.72,a.z)+.0012*sqrt(max(0.,1.-b.x*b.x/(.06+.14*b.w)))*step(.5,b.z)+.0088*clump+.0021*fine;
   vec4 g=cells(u*23.+.3,ivec2(23),1.);
   float stone=step(.83,g.z)*(1.-smoothstep(.04+.10*g.w*g.w,.07+.12*g.w*g.w,g.x*(1.+.35*sin(5.*atan(u.y-.5,u.x-.5)+g.w*9.))));
   return vec4(h+.0035*stone,clamp(h*62.+.04,0.,1.),stone,1.);
  }`,.8,.92,coarse),
  // Two metres of worked metal and stone: zinc flakes, run marks, stains.
  wear:bake(R,size,`vec4 surface(vec2 u){
   vec4 z=cells(u*46.,ivec2(46),1.);
   float run=noise(u*vec2(67.,3.),ivec2(67,3))*.6+.4*noise(u*vec2(181.,5.),ivec2(181,5));
   float stain=fbm(u*7.,ivec2(7),5),pore=cells(u*71.,ivec2(71),1.).x;
   float h=.0016*stain+.0007*smoothstep(.0,.32,pore)+.0004*noise(u*211.,ivec2(211));
   return vec4(h,z.z*.55+.45*z.w,run*.55+.45*stain,1.);
  }`,2,6,coarse)
 }
}
