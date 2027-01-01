import * as T from './three.module.js'
import {vidd} from './bana.js'
import {opticsGLSL} from './optics.js'

// The world is drawn in linear light without an upper limit. Lamps, signs and
// glints keep their real brightness until the bloom has spread them, and only
// then is the picture compressed to what the screen can show.
const vertexShader=`varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}`

// Colour buffers that can hold more than one. Phones use the packed format,
// which costs no more bandwidth than eight bits per channel.
export function deepColour(R,coarse){
 const float=R.extensions.has('EXT_color_buffer_float'),half=float||R.extensions.has('EXT_color_buffer_half_float')
 if(!half)return {type:T.UnsignedByteType,colorSpace:T.SRGBColorSpace}
 return coarse&&float?{type:T.HalfFloatType,format:T.RGBFormat,internalFormat:'R11F_G11F_B10F'}:{type:T.HalfFloatType}
}

// From light to what the screen shows. Snow in front of the lens is drawn on
// the finished picture and goes through the same steps.
export const gradeGLSL=`
vec3 grade(vec3 c,vec2 at){
 float lum=dot(c,vec3(.24,.69,.07)),dusk=1.-day;
 c=mix(vec3(lum),c,1.045+.065*dusk);
 float shadow=1.-smoothstep(.007,.382,lum);
 c*=mix(vec3(1.),vec3(.938,.973,1.027),dusk*shadow);
 c+=vec3(.014,.005,.001)*dusk*smoothstep(.367,.82,lum);
 c=mix(c,c*(1.09-.155*shadow),dusk*.59);
 vec3 over=max(c-.66,vec3(0.));
 c=min(c,vec3(.66))+over/(1.+over*1.95);
 c*=vec3(1.012,1.,.994);
 vec2 p=at-.5;
 c*=1.047-(.5+.142*softness)*dot(p,p);
 c=pow(max(c,vec3(0.)),vec3(1.089))+vec3(.0016,.0024,.005);
 return mix(c*12.92,1.055*pow(c,vec3(.41666))-.055,step(vec3(.0031308),c));
}`

// Metres along the view, from what the depth buffer holds. The near and far
// planes are those of the camera in game.js.
// Only Roxen can be seen across for kilometres.
const farPlane=vidd?4200:900
export const metresGLSL=`float metres(float s){return .16*${farPlane}./(${farPlane}.-s*${farPlane-.16});}`

// How far out of focus something at a depth is, from nothing to one. Between
// the first two numbers of the lens everything is sharp. The third says how
// open the aperture is and the last blurs the whole picture alike.
const focusGLSL=`uniform vec4 lens;
float unsharp(float z){return clamp(max(max(1.-lens.y/z,lens.x/z-1.)*lens.z,lens.w),0.,1.);}`

// A full-screen pass. One quad and one scene are shared by all of them.
const stage=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
const quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;stage.add(quad)
export function pass(R,material,target,clear=true,chain=false){
 const auto=R.autoClear
 quad.material=material;R.autoClear=clear
 R.setRenderTarget(target);R.render(stage,lens);if(!chain&&target)R.setRenderTarget(null)
 R.autoClear=auto
}

export function createFilm({R,coarse,rig,climate}){
 const deep=deepColour(R,coarse)
 const movie=new T.WebGLRenderTarget(1,1,{...deep,samples:Math.min(coarse?2:4,R.capabilities.maxSamples)})
 movie.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 movie.depthTexture.minFilter=movie.depthTexture.magFilter=T.NearestFilter
 const levels=coarse?5:6,air={value:null}
 const stack=Array.from({length:levels},()=>new T.WebGLRenderTarget(2,2,{...deep,depthBuffer:false}))
 const shrink=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader,defines:coarse?{}:{WIDE_TAPS:1},
  uniforms:{source:{value:null},texel:{value:new T.Vector2},first:{value:false},air},
  fragmentShader:`varying vec2 vUV;uniform sampler2D source,air;uniform vec2 texel;uniform bool first;
  vec3 at(float x,float y){return min(max(vec3(0.),texture2D(source,vUV+vec2(x,y)*texel).rgb),vec3(90.));}
  // Weight every group by its brightness so single glints do not flicker.
  vec4 fair(vec3 c,float w){if(first)w/=1.+dot(c,vec3(.24,.69,.07));return vec4(c*w,w);}
  void main(){
   #ifdef WIDE_TAPS
   vec3 a=at(-2.,2.),b=at(0.,2.),c=at(2.,2.),d=at(-2.,0.),e=at(0.,0.),f=at(2.,0.),g=at(-2.,-2.),h=at(0.,-2.),i=at(2.,-2.);
   vec3 j=at(-1.,1.),k=at(1.,1.),l=at(-1.,-1.),m=at(1.,-1.);
   vec4 s=fair((j+k+l+m)*.25,.5)+fair((a+b+d+e)*.25,.125)+fair((b+c+e+f)*.25,.125)+fair((d+e+g+h)*.25,.125)+fair((e+f+h+i)*.25,.125);
   #else
   vec4 s=fair(at(-1.,1.),.25)+fair(at(1.,1.),.25)+fair(at(-1.,-1.),.25)+fair(at(1.,-1.),.25);
   #endif
   vec3 light=max(vec3(0.),s.rgb/s.w);
   // Snow smoke hides the lamps behind it and lights up the air itself.
   if(first){vec4 dust=texture2D(air,vUV);light=light*(1.-dust.a)+dust.rgb;}
   gl_FragColor=vec4(light,1.);
  }`})
 const spread=new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,vertexShader,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
  uniforms:{source:{value:null},texel:{value:new T.Vector2},share:{value:.8}},
  fragmentShader:`varying vec2 vUV;uniform sampler2D source;uniform vec2 texel;uniform float share;
  // At a fractional texel f, the old three taps with weights 1:2:1
  // have four contributions (1-f, 2-f, 1+f, f). Pair adjacent texels
  // with the hardware linear sampler. Works at odd mip sizes as well.
  void main(){
   vec2 f=fract(vUV/texel-.5);
   vec2 b=1.+2.*f, a=4.-b;
   vec2 lo=vUV-texel*(f+(1.-f)/a);
   vec2 hi=vUV+texel*(1.-f+f/b);
   vec2 t=b*.25;
   vec3 row0=mix(texture2D(source,lo).rgb,texture2D(source,vec2(hi.x,lo.y)).rgb,t.x);
   vec3 row1=mix(texture2D(source,vec2(lo.x,hi.y)).rgb,texture2D(source,hi).rgb,t.x);
   gl_FragColor=vec4(mix(row0,row1,t.y)*share,0.);
  }`})
 // Lamps and signs behind the car melt into round discs. The samples lie on a
 // spiral that is turned a little for every pixel. What is in focus keeps its
 // light to itself, or the car would get a halo in its own colour.
 const lens={value:new T.Vector4(0,0,0,0)},soft=new T.WebGLRenderTarget(2,2,{...deep,depthBuffer:false})
 const melt=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader,uniforms:{lens,source:{value:stack[0].texture},distZ:{value:movie.depthTexture}},
  fragmentShader:`varying vec2 vUV;uniform sampler2D source;uniform highp sampler2D distZ;${metresGLSL}${focusGLSL}
  float away(vec2 at){return metres(textureLod(distZ,at,0.).x);}
  void main(){
   float z=away(vUV),k=unsharp(z);vec4 sum=vec4(textureLod(source,vUV,0.).rgb,1.);
   if(k>.02){
    vec2 size=vec2(textureSize(source,0)),reach=k*(.013+.017*lens.w)*size.y/size;
    float turn=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    const float n=${coarse?'16.':'28.'};
    for(float i=.5;i<n;i++){
     float a=i*2.399963+turn;vec2 at=vUV+vec2(cos(a),sin(a))*sqrt(i/n)*reach;
     float there=unsharp(away(at)),w=smoothstep(0.,.8,there/k);
     sum+=vec4(textureLod(source,clamp(at,.0005,.9995),0.).rgb*w,w);
    }
   }
   gl_FragColor=vec4(sum.rgb/sum.a,1.);
  }`})
 const share=.86,sum=Array.from({length:levels},(_,i)=>share**i).reduce((a,b)=>a+b)
 const film=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader,defines:coarse?{}:{DEPTH_DETAIL:1},
  uniforms:{...rig.U,...climate,lens,soft:{value:soft.texture},picture:{value:movie.texture},distZ:{value:movie.depthTexture},bloom:{value:stack[0].texture},bloomSum:{value:1/sum},air,grown:{value:1}},
  fragmentShader:`varying vec2 vUV;uniform sampler2D picture,bloom,air,soft;uniform float bloomSum;
  ${metresGLSL}${focusGLSL}
  ${opticsGLSL}${gradeGLSL}
  // The world is drawn with fewer points than the screen has, see resize(). A
  // curve through four points each way keeps the edges, where the plain filter
  // of the card would smear them. Five reads are enough, since the card mixes
  // two points in one. Strong lamps are held back while they are mixed, and the
  // outcome stays within what is there, or dark rings would form around them.
  uniform float grown;
  vec3 held(vec2 at){vec3 c=min(textureLod(picture,at,0.).rgb,vec3(64.));return c/(1.+max(c.r,max(c.g,c.b)));}
  vec3 enlarged(vec2 uv){
   // a: how strongly the curve bends. A half is usual. This makes up for what
   // the browser smears when it fits the canvas to the glass.
   vec2 n=vec2(textureSize(picture,0)),p=uv*n,c=floor(p-.5)+.5,f=p-c;const float a=1.1;
   vec2 w0=-a*f*(1.-f)*(1.-f),w1=1.+f*f*((2.-a)*f-3.+a),w2=f*(a+f*(3.-2.*a+(a-2.)*f)),w3=-a*f*f*(1.-f);
   vec2 w=w1+w2,mid=(c+w2/w)/n,lo=(c-1.)/n,hi=(c+2.)/n;
   vec3 m=held(mid),l=held(vec2(lo.x,mid.y)),r=held(vec2(hi.x,mid.y)),d=held(vec2(mid.x,lo.y)),u=held(vec2(mid.x,hi.y));
   float wl=w0.x*w.y,wr=w3.x*w.y,wd=w.x*w0.y,wu=w.x*w3.y,wm=w.x*w.y;
   vec3 s=(m*wm+l*wl+r*wr+d*wd+u*wu)/(wm+wl+wr+wd+wu);
   vec3 low=min(m,min(min(l,r),min(d,u))),high=max(m,max(max(l,r),max(d,u))),over=(high-low)*.30;
   s=clamp(s,max(vec3(0.),low-over),high+over);
   return s/max(vec3(.02),vec3(1.-max(s.r,max(s.g,s.b))));
  }
  #ifdef DEPTH_DETAIL
  float Z(vec2 co){return metres(texture2D(distZ,co).x);}
  float cavity(){
   vec2 slope=1./vec2(textureSize(distZ,0));
   float z=Z(vUV);
   if(z>85.)return 0.;
   float occ=0.;
   float worldSize=.11+.005*z;
   const vec2 v=vec2(.7071068,.7071068);
   vec2 dir=vec2(.978,.208);
   float stepSize=clamp(.053/(z*slope.y),1.2,12.);
   for(int j=0;j<4;j++){
    vec2 offset=(1.+float(j)*.24)*stepSize*slope*dir;
    vec2 dz=vec2(z-Z(vUV-offset),z-Z(vUV+offset));
    vec2 w=dz*inversesqrt(vec2(worldSize*worldSize*.36)+dz*dz);
    float cutoff=1.-smoothstep(.42*worldSize,4.*worldSize,max(abs(dz.x),abs(dz.y)));
    occ+=max(0.,w.x+w.y-.092)*cutoff;
    dir=vec2(dir.x-dir.y,dir.x+dir.y)*v;
   }
   return min(.425,occ*.121);
  }
  // Along the outline of things the nearest of the four coarse points can lie
  // on the wrong side. Take those that are as far away as this one.
  vec4 airAt(){
   float z=Z(vUV);
   if(fwidth(z)<.03*z)return texture2D(air,vUV);
   ivec2 end=textureSize(air,0)-1;vec2 g=vUV*vec2(end+1)-.5,f=fract(g);ivec2 i=ivec2(floor(g));vec4 sum=vec4(0.);float whole=0.;
   for(int k=0;k<4;k++){
    ivec2 o=ivec2(k&1,k>>1),c=clamp(i+o,ivec2(0),end);vec2 w=mix(1.-f,f,vec2(o));
    float d=metres(texelFetch(distZ,min(c*2+1,textureSize(distZ,0)-1),0).x),share=(w.x*w.y+.02)/(.002+abs(d-z)/z);
    sum+=texelFetch(air,c,0)*share;whole+=share;
   }
   return sum/whole;
  }
  // Restore the edge contrast that the multisample resolve takes away.
  vec3 crisp(vec3 c){
   ivec2 at=ivec2(gl_FragCoord.xy),end=textureSize(picture,0)-1;
   vec3 a=texelFetch(picture,min(at+ivec2(1,0),end),0).rgb,b=texelFetch(picture,max(at-ivec2(1,0),ivec2(0)),0).rgb;
   vec3 d=texelFetch(picture,min(at+ivec2(0,1),end),0).rgb,e=texelFetch(picture,max(at-ivec2(0,1),ivec2(0)),0).rgb;
   vec3 low=min(c,min(min(a,b),min(d,e))),high=max(c,max(max(a,b),max(d,e)));
   vec3 room=sqrt(clamp(min(low,max(vec3(0.),1.6-high))/max(high,vec3(.001)),0.,1.));
   vec3 w=-room*.118;
   return max(vec3(0.),(c+(a+b+d+e)*w)/(1.+4.*w));
  }
  #else
  vec4 airAt(){return texture2D(air,vUV);}
  #endif
  void main(){
   float zBuffer=texture2D(distZ,vUV).r;
   vec3 still=grown>1.01?enlarged(vUV):texture2D(picture,vUV).rgb;
   #ifdef DEPTH_DETAIL
   if(shutter<.001&&grown<=1.01)still=crisp(still);
   #endif
   vec3 c=spinning(movingExposure(still,zBuffer),zBuffer);
   #ifdef DEPTH_DETAIL
   c*=1.-cavity();
   #endif
   // Smoke and light in the air, drawn with a quarter of the pixels.
   vec4 dust=airAt();c=c*(1.-dust.a)+dust.rgb;
   // Light spreads in the lens, and further out in air full of ice crystals.
   vec3 spill=texture2D(bloom,vUV).rgb*bloomSum;
   if(lens.z+lens.w>0.){
    float k=unsharp(metres(zBuffer));
    if(k>.02)c=mix(c,texture2D(soft,vUV).rgb,smoothstep(.02,.3,k));
    c=mix(c,spill,lens.w*.6);
   }
   c=mix(c,spill,.068+.046*min(1.4,airborne)+.02*(1.-day));
   vec3 display=grade(c,vUV);
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
   gl_FragColor=vec4(display+(grain-.5)*.011,1.);
  }`})
 const size=new T.Vector2
 // share: how many points the world is drawn with along each side, as a part of
 // those on the screen.
 let share_=1
 function resize(part=share_){
  share_=part
  R.getDrawingBufferSize(size);size.set(Math.max(2,Math.round(size.x*part)),Math.max(2,Math.round(size.y*part)));film.uniforms.grown.value=1/part
  if(movie.width===size.x&&movie.height===size.y)return
  movie.setSize(size.x,size.y)
  stack.forEach((t,i)=>t.setSize(Math.max(2,size.x>>i+1),Math.max(2,size.y>>i+1)));soft.setSize(stack[0].width,stack[0].height)
 }
 // Develop the picture that has just been drawn into the movie target.
 function develop(){
  let from=movie
  stack.forEach((to,i)=>{
   shrink.uniforms.source.value=from.texture;shrink.uniforms.first.value=i===0
   shrink.uniforms.texel.value.set(1/from.width,1/from.height)
   pass(R,shrink,to,true,true);from=to
  })
  if(lens.value.z+lens.value.w>0)pass(R,melt,soft,true,true)
  for(let i=levels-1;i>0;i--){
   spread.uniforms.source.value=stack[i].texture;spread.uniforms.share.value=share
   spread.uniforms.texel.value.set(1/stack[i].width,1/stack[i].height)
   pass(R,spread,stack[i-1],false,true)
  }
  pass(R,film,null)
 }
 return {movie,resize,develop,get share(){return share_},lens:lens.value,uniforms:film.uniforms}
}
