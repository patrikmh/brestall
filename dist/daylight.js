import * as T from './three.module.js'
import {pass} from './film.js'

// One description of the sky feeds everything: the dome itself, the light that
// falls on snow and buildings, and the haze that distant things fade into.
const {sin,cos,PI,max,min,hypot}=Math
const cl=(x,a,b)=>max(a,min(b,x)),smooth=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)}

const heavens=`
uniform sampler2D clouds;uniform float day,night,storm,cloudCover,cloudTurn;uniform vec3 horizon,raySun,aurora;
uint scatter(uint n){n^=n>>16;n*=2654435769u;n^=n>>15;n*=2246822519u;return n^(n>>13);}
float roll(float i,float salt){return float(scatter(uint(int(i))+uint(int(salt))*7919u)&65535u)/65535.;}
// The height of a rank of trees along the horizon: pointed spruces with round
// crowns between them. Every tree is worked out where it is seen, so the
// skyline is as sharp in a zoomed picture as in a wide one.
float rank(float turn,float n,float salt,float low,float tall){
 float top=0.;
 for(int k=0;k<2;k++){
  float x=turn*n+float(k)*.5,i=mod(floor(x),n)+float(k)*n,f=fract(x)-.5+(roll(i,salt+5.)-.5)*.3,a=abs(f),r=roll(i,salt);
  float jag=.055*abs(fract(a*17.+r*3.)-.5);
  float shape=roll(i,salt+3.)<.64?1.-a*1.65-jag:sqrt(max(0.,1.-f*f*4.2))*(.86-jag);
  top=max(top,(low+tall*r*r)*shape);
 }
 return top;
}
vec3 skyline(vec3 c,vec3 n,float fine,out float hidden){
 float turn=fract(atan(n.x,-n.z)/6.283185),y=n.y,wave=turn*6.283185;
 vec3 wood=mix(mix(vec3(.082,.098,.150),vec3(.034,.044,.072),night),vec3(.30,.35,.385),day),far=c;
 float thick=.55*storm+.08*cloudCover;
 float open=.5+.5*sin(wave*5.+1.3)*sin(wave*2.+.4),swell=.5+.5*sin(wave*7.+2.1);
 // The further away, the more of the air's own colour.
 float back=smoothstep(-fine,fine,rank(turn,1180.,11.,.0085+.004*swell,.007)-y),mid=smoothstep(-fine,fine,rank(turn,640.,23.,.007+.006*swell,.013)*(1.-smoothstep(.72,.95,open)*.75)-y),near=smoothstep(-fine,fine,rank(turn,330.,31.,.006+.007*(1.-swell),.021)*smoothstep(.30,.52,open)-y);
 hidden=max(back,max(mid,near));
 c=mix(c,mix(wood,far,min(.99,.80+thick)),back);
 // A whitewashed church with a spire, lit from below after dark.
 float s=(turn-.8962)*6.283185,wall=step(abs(s),.0046)*step(y,.030),spire=step(abs(s),.0046*(1.-(y-.030)/.021))*step(.030,y)*step(y,.051),nave=step(abs(s-.0125),.0085)*step(y,.0125+.006*(1.-abs(s-.0125)/.0085));
 c=mix(c,mix(mix(vec3(.80,.66,.47)*(1.1-14.*max(0.,y-.004)),far,.30),vec3(.80,.82,.84),day),max(wall,nave)*(.9-thick));
 c=mix(c,mix(wood*.9,far,.4),spire*(.95-thick));
 c=mix(c,mix(wood,far,min(.985,.62+thick)),mid);
 // Farms and street lamps, closest together towards the village in the north.
 float village=smoothstep(.62,1.,cos(wave)),dark=1.-day;
 if(dark>.02&&y<.03)for(int k=0;k<2;k++){
  float m=k==0?310.:760.,x=turn*m,i=floor(x),f=(fract(x)-.5+(roll(i,41.)-.5)*.6)/m*6.283185,share=k==0?.055+.16*village:.30*village;
  if(roll(i,37.+float(k))>share)continue;
  float h=.0022+.0056*roll(i,43.)*(1.+village),d=length(vec2(f,y-h)),size=max(.00065,fine*1.1),tone=roll(i,47.);
  vec3 lamp=tone<.6?vec3(1.,.66,.32):tone<.9?vec3(.92,.95,1.):vec3(.45,.95,.72);
  c+=lamp*dark*(1.15*(1.-smoothstep(size*.5,size*1.5,d))*min(1.,.00065/size*1.6)+.17*exp(-d*d*56000.)+.05*exp(-d*260.));
 }
 return mix(c,mix(wood,far,min(.97,.42+thick)),near);
}
// Northern lights. Each curtain is a winding wall that stands on a line high up
// over the north, so its foot rises and falls with how far away the line runs.
// Where the line turns towards the viewer one looks along the wall, and it
// shines the brightest. aurora is the time, the strength and how lively it is.
float comb(float x,float salt){float i=floor(x),f=fract(x);f*=f*(3.-2.*f);return mix(roll(i,salt),roll(i+1.,salt),f);}
vec3 curtains(vec3 n){
 float a=atan(n.x,-n.z),up=n.y/max(.05,length(n.xz)),t=aurora.x;vec3 sum=vec3(0.);
 if(up<.02||abs(a)>2.4)return sum;
 for(int k=0;k<3;k++){
  // They lean a little, as the field lines do.
  float f=float(k),b=(a+(.10+.07*f)*up)*(1.+.24*f)+f*2.1+.7,u=b*2.1+t*.023,v=b*4.7-t*.051+1.5*sin(b*2.3+t*.031),q=b*13.3+t*.12+f+1.1*sin(b*6.1-t*.07);
  float far=(8.0+3.3*f)*(1.+.25*sin(u)+.19*sin(v)+.065*sin(q)),bend=.52*cos(u)+.89*cos(v)+.86*cos(q);
  float h=up*far-1.;if(h<-.14||h>8.)continue;
  // Rays wander along the curtain. They stand in bunches, some far taller than
  // others, and between them the curtain is smooth.
  float s=b*(29.+7.*f)+1.6*sin(v),wide=comb(b*5.3+t*.045,13.+f),bunch=comb(b*11.-t*.08,17.+f),ray=comb(s+t*(.35+.5*aurora.z),3.+f)*.62+comb(s*2.7-t*.9,7.+f)*.38;
  ray=mix(.46,ray*ray*1.9,smoothstep(.25,.75,bunch));
  float share=smoothstep(.12,.88,wide),tall=mix(3.1,.75,min(1.,.25*ray+.85*share*bunch));
  float lit=smoothstep(-.12,.05+.16*(1.-bunch),h)*exp(-max(0.,h)*tall)*(.20+ray)*(.75+.42*abs(bend))*(.10+1.15*share)/(1.+.6*f);
  // Oxygen shines green, higher up the air is thin and turns violet, and
  // when it is at its liveliest the foot gets a pink hem.
  vec3 tone=mix(vec3(.17,1.,.36),vec3(.06,.64,.50),smoothstep(.2,1.1,h));tone=mix(tone,vec3(.34,.17,.58),smoothstep(.7,2.7,h));
  sum+=lit*(tone+vec3(1.,.16,.52)*.75*aurora.z*exp(-abs(h-.02)*13.));
 }
 // The whole northern sky glows a little. Nothing is left of it in the south.
 return (sum*exp(-a*a*.34)+vec3(.05,.42,.19)*.13*exp(-a*a*.5)*exp(-abs(up-.15)*6.))*(1.-smoothstep(1.3,2.4,abs(a)));
}
// Stars, moon, sun and northern lights are left out when the sky is measured as
// a light source.
vec3 heaven(vec3 n,float discs){
 float h=max(0.,n.y),fine=max(.00012,fwidth(n.y)*.75);
 // The two ends of the cloud picture meet in the south. The step in the angle
 // there must not count as a slope, or a blurred line shows in the sky.
 vec2 at=vec2(.5+atan(n.x,-n.z)/6.283185,.5+asin(h)/3.141593),along=dFdx(at),down=dFdy(at);
 along.x-=floor(along.x+.5);down.x-=floor(down.x+.5);
 at.x+=cloudTurn;vec3 skyCol=textureGrad(clouds,at,along,down).rgb;
 vec3 tint=mix(vec3(.43,.56,.77),vec3(.11,.18,.34),smoothstep(.0,.54,h));
 vec3 c=mix(vec3(.34,.45,.61),tint*skyCol*1.08+vec3(.02,.04,.076),smoothstep(-.05,.05,n.y));
 // Thin winter air. Deep blue overhead, milky towards the horizon.
 vec3 skyDay=mix(vec3(.79,.871,.93),vec3(.196,.455,.77),pow(smoothstep(.0,.72,h),.82));
 float over=smoothstep(.35,.91,skyCol.g)*cloudCover;
 float wisp=smoothstep(.62,.97,skyCol.r)*(1.-cloudCover)*.34*smoothstep(.02,.2,h);
 skyDay=mix(skyDay,vec3(.54,.622,.71)+skyCol*.284,over);
 skyDay=mix(skyDay,vec3(.93,.955,.98),wisp);
 vec3 skyNight=mix(vec3(.095,.154,.247),vec3(.018,.035,.092),smoothstep(.0,.44,h));
 skyNight+=vec3(.069,.075,.096)*(skyCol.g-.41)*cloudCover;
 float disc=max(0.,dot(n,raySun));
 float halo=pow(disc,8.)*(1.-cloudCover*.76);
 float above=smoothstep(-.004,.03,n.y);
 // Below the horizon lie white fields.
 c=mix(c,mix(vec3(.70,.755,.80),skyDay,above),day);
 c=mix(c,mix(vec3(.085,.125,.195),skyNight,above),night);
 c+=halo*above*mix(vec3(.53,.225,.058),vec3(.24,.194,.113),day)*(1.-night);
 // City glow catches the underside of low stratus. Stars fade with cloud and light.
 float scatter=exp(-abs(h-.087)*8.7)*above;
 float amber=pow(max(0.,dot(n,normalize(vec3(-.212,.09,-.958)))),5.);
 c+=vec3(.184,.072,.022)*(1.-day)*scatter*(.247+amber)*(.46+skyCol.r*.72);
 c+=vec3(.104,.052,.023)*above*halo*(1.-night)*smoothstep(.18,.68,skyCol.r);
 c+=above*day*(skyCol-.51)*.101;
 // The last daylight is a narrow warm horizon under the snow clouds.
 float duskSky=above*(1.-night)*(1.-day)*(1.-storm*.83);
 float gap=exp(-abs(h-.081)*10.4);
 float warm=pow(max(0.,dot(n,normalize(vec3(-.72,.091,-.74)))),3.);
 c+=duskSky*gap*vec3(.284,.098,.029)*(.21+.79*warm);
 c+=vec3(.093,.037,.008)*night*cloudCover*scatter*(.54+.46*amber);
 c*=1.-duskSky*vec3(.136,.071,.003)*smoothstep(.028,.39,h);
 c=mix(c,horizon*(.88+.12*skyCol),storm*.58);
 float hidden=0.;if(n.y<.06&&discs>0.)c=skyline(c,n,fine,hidden);
 vec3 light=sRGBTransferEOTF(vec4(max(c,vec3(0.)),1.)).rgb;
 // Brightness that a photograph cannot hold.
 light*=1.+duskSky*warm*gap*.75;
 if(discs>0.){
  float clear=1.-cloudCover;
  // The sun turns red and dim on its way down through the haze.
  float height=smoothstep(.03,.26,raySun.y);
  light+=(1.-hidden)*(1.-night)*clear*(1.-storm)*mix(vec3(1.,.36,.12),vec3(1.),height)*(vec3(26.,17.5,10.2)*(.16+.84*height)*smoothstep(.99985,.99994,disc)+vec3(1.02,.74,.45)*pow(disc,900.)+vec3(.23,.15,.077)*pow(disc,90.));
  float moon=max(0.,dot(n,normalize(vec3(-.32,.37,-.69))));
  light+=night*clear*(vec3(2.1,2.5,2.9)*smoothstep(.99989,.99995,moon)+vec3(.021,.027,.037)*pow(moon,87.)+vec3(.05,.062,.08)*pow(moon,1500.));
  vec2 stars=vec2((.123+atan(n.x,-n.z)/6.283185)*567.,asin(clamp(n.y,-.999,.999))/3.141593*281.);
  vec2 seed=fract(floor(stars)*vec2(.3287,.27655));
  float weight=fract((seed.x+seed.y*9.5)*(seed.y+seed.x*29.84));
  float pin=1.-smoothstep(.0,.106+min(.082,fwidth(stars.y)*.36),length(fract(stars)-.5));
  light+=vec3(.36,.45,.58)*pin*smoothstep(.986,1.,weight)*night*clear*smoothstep(.088,.217,h);
  if(aurora.y>.003)light+=(1.-hidden)*(1.-over)*aurora.y*curtains(n);
 }
 return light;
}`

// The colour of the air in any direction, blurred to its first two harmonics.
// The fog of every material reads this instead of a single flat colour, so a
// wall to the west fades into the afterglow and one to the east into blue.
export const hazeGLSL=`
uniform vec3 hazeRing[5];
vec3 hazeAt(vec3 d){
 vec2 u=d.xz/max(.001,length(d.xz));
 return max(vec3(0.),hazeRing[0]+hazeRing[1]*u.x+hazeRing[2]*u.y+hazeRing[3]*(u.x*u.x-u.y*u.y)+hazeRing[4]*2.*u.x*u.y);
}`
export const skyLightGLSL=`
uniform vec3 skySH[9];
// Light from the whole sky on a surface with this normal, as the radiance of
// a white diffuse surface.
vec3 skyLight(vec3 n){
 return max(vec3(0.),skySH[0]+skySH[1]*n.y+skySH[2]*n.z+skySH[3]*n.x+skySH[4]*n.x*n.y+skySH[5]*n.y*n.z
  +skySH[6]*(3.*n.z*n.z-1.)+skySH[7]*n.x*n.z+skySH[8]*(n.x*n.x-n.y*n.y));
}`
export const keyGLSL=`
uniform highp sampler2DShadow yardSun;uniform highp mat4 yardSunView;uniform vec4 yardSunInfo;
uniform vec3 keyDir,keyTint;
// Shadow of the sun or the moon from buildings, masts and carts.
float yardShade(vec3 w,vec3 n){
 if(yardSunInfo.w<.5)return 1.;
 vec4 h=yardSunView*vec4(w+n*yardSunInfo.z,1.);
 vec3 s=h.xyz/h.w;
 if(max(abs(s.x-.5),abs(s.y-.5))>=.5||s.z>=1.)return 1.;
 vec2 t=yardSunInfo.xy;
 #ifdef COARSE_LIGHT
 return .5*(texture(yardSun,s+vec3(-t.x,t.y,0.)*.6)+texture(yardSun,s+vec3(t.x,-t.y,0.)*.6));
 #else
 return .25*(texture(yardSun,s+vec3(-.7,-.7,0.)*vec3(t,1.))+texture(yardSun,s+vec3(.7,-.7,0.)*vec3(t,1.))
  +texture(yardSun,s+vec3(-.7,.7,0.)*vec3(t,1.))+texture(yardSun,s+vec3(.7,.7,0.)*vec3(t,1.)));
 #endif
}`

// Every fogged material gets the coloured haze. The arrays are shared by
// reference, so one update reaches all of them.
const ring=Array.from({length:5},()=>new T.Vector3(.1,.13,.2))
const sh=Array.from({length:9},()=>new T.Vector3),measured=Array.from({length:9},()=>new T.Vector3)
function patchFog(){
 const chunk=T.ShaderChunk
 if(chunk.fog_pars_fragment.includes('hazeRing'))return
 chunk.fog_pars_vertex=`#ifdef USE_FOG
 varying vec3 vHazeRay;
#endif`
 chunk.fog_vertex=`#ifdef USE_FOG
 vHazeRay=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;
#endif`
 chunk.fog_pars_fragment=`#ifdef USE_FOG
 uniform vec3 fogColor;varying vec3 vHazeRay;uniform float fogDensity;
 ${hazeGLSL}
#endif`
 chunk.fog_fragment=`#ifdef USE_FOG
 float hazeWay=length(vHazeRay)*fogDensity;
 gl_FragColor.rgb=mix(gl_FragColor.rgb,hazeAt(vHazeRay),1.-exp(-hazeWay*hazeWay));
#endif`
 for(const lib of Object.values(T.ShaderLib))if(lib.uniforms?.fogDensity)lib.uniforms.hazeRing={value:ring}
}

export function createDaylight({R,scene,climate,clouds,coarse}){
 patchFog()
 // cloudTurn: how far the clouds have drifted, in turns around the horizon.
 const look={...climate,clouds:{value:clouds},cloudTurn:{value:0},aurora:{value:new T.Vector3}}
 const sky=new T.Mesh(new T.SphereGeometry(260,40,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:look,
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=(projectionMatrix*modelViewMatrix*vec4(v,1.)).xyww;}',
  fragmentShader:`varying vec3 v;${heavens}
  void main(){gl_FragColor=vec4(heaven(normalize(v),1.),1.);}`}))
 scene.add(sky)
 // Six small faces for the light and one strip around the horizon for haze.
 const N=16,atlas=new T.WebGLRenderTarget(N*6,N+2,{depthBuffer:false,magFilter:T.NearestFilter,minFilter:T.NearestFilter})
 const measure=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:look,
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`${heavens}
  void main(){
   vec2 p=gl_FragCoord.xy;vec3 d;
   if(p.y>${N}.){float a=p.x/${N*6}.*6.283185;d=vec3(cos(a),p.y>${N+1}.?.11:.05,sin(a));}
   else{
    float face=floor(p.x/${N}.);vec2 q=fract(p/${N}.)*2.-1.;
    d=face<1.?vec3(1.,q.y,-q.x):face<2.?vec3(-1.,q.y,q.x):face<3.?vec3(q.x,1.,-q.y):face<4.?vec3(q.x,-1.,q.y):face<5.?vec3(q.x,q.y,1.):vec3(-q.x,q.y,-1.);
   }
   float grain=fract(52.982*fract(dot(p,vec2(.06711,.005837))))-.5;
   gl_FragColor=vec4(sqrt(clamp(heaven(normalize(d),0.),0.,4.)*.25)+grain*.0035,1.);
  }`})
 const bytes=new Uint8Array(N*6*(N+2)*4)
 const uniforms={skySH:{value:sh},hazeRing:{value:ring},keyDir:{value:new T.Vector3(0,1,0)},keyTint:{value:new T.Vector3},
  skyGain:{value:1},yardSun:{value:null},yardSunView:{value:new T.Matrix4},yardSunInfo:{value:new T.Vector4}}
 const mean=new T.Vector3
 // Project the measured sky on nine harmonics, already convolved with the
 // cosine lobe. The lower half is the light that comes back from the snow.
 function gather(bounce){
  pass(R,measure,atlas)
  R.readRenderTargetPixels(atlas,0,0,N*6,N+2,bytes)
  const raw=Array.from({length:9},()=>[0,0,0]),up=[0,0,0],samples=[]
  const value=(i,k)=>(bytes[i*4+k]/255)**2*4
  for(let f=0;f<6;f++)for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const u=(i+.5)/N*2-1,v=(j+.5)/N*2-1,d=f===0?[1,v,-u]:f===1?[-1,v,u]:f===2?[u,1,-v]:f===3?[u,-1,v]:f===4?[u,v,1]:[-u,v,-1]
   const l=hypot(...d),solid=4/(N*N*l**3),at=j*N*6+f*N+i
   samples.push([d.map(x=>x/l),solid,[0,1,2].map(k=>value(at,k))])
  }
  for(const [d,solid,c] of samples)if(d[1]>0)for(let k=0;k<3;k++)up[k]+=c[k]*solid*d[1]/PI
  for(const [d,solid,c] of samples){
   const [x,y,z]=d,basis=[.282095,.488603*y,.488603*z,.488603*x,1.092548*x*y,1.092548*y*z,.315392*(3*z*z-1),1.092548*x*z,.546274*(x*x-y*y)]
   for(let k=0;k<3;k++){
    const light=y>0?c[k]:up[k]*bounce
    for(let b=0;b<9;b++)raw[b][k]+=light*solid*basis[b]
   }
  }
  const kernel=[1,2/3,2/3,2/3,.25,.25,.25,.25,.25],norm=[.282095,.488603,.488603,.488603,1.092548,1.092548,.315392,1.092548,.546274]
  // The eye adapts to blue light, so snow in the shade of a clear day still
  // reads as white. When the sun has gone the blue is what makes it cold.
  const {day,night}=climate,blue=1-day.value,rich=.7+.3*blue,tint=[1.05-.17*blue,1+.045*blue,.93+.14*blue]
  const adapt=c=>{const grey=.24*c[0]+.69*c[1]+.07*c[2];return c.map((x,k)=>Math.max(0,grey+(x-grey)*rich)*tint[k])}
  // Low light from the side brings out every ripple, so what the first bands
  // cannot hold of the afterglow is given back to the terms that lean.
  const low=1+.95*(1-day.value)*(1-night.value)*(1-.6*climate.storm.value)+.25*night.value
  raw.forEach((c,b)=>sh[b].copy(measured[b].set(...adapt(c)).multiplyScalar(kernel[b]*norm[b]*(b>1&&b<6?low:1))))
  mean.set(...adapt(up))
  const fit=Array.from({length:5},()=>[0,0,0]),n=N*6
  for(let i=0;i<n;i++){
   const a=(i+.5)/n*2*PI,x=cos(a),z=sin(a),w=[1,2*x,2*z,2*(x*x-z*z),4*x*z]
   for(let k=0;k<3;k++){
    const c=.42*value(N*n+i,k)+.58*value((N+1)*n+i,k)
    for(let b=0;b<5;b++)fit[b][k]+=c*w[b]/n
   }
  }
  fit.forEach((c,b)=>ring[b].set(...c))
 }
 // Where the light comes from at a given hour, and how strong it is.
 const key={level:0,colour:new T.Color,soft:0}
 function change(hour){
  const {day,night,storm,cloudCover}=Object.fromEntries(['day','night','storm','cloudCover'].map(k=>[k,climate[k].value]))
  const height=.38*sin((hour-7.5)*PI/9),clear=(1-cloudCover)*(1-storm)
  const sun=smooth(-.012,.13,height)*(hour>7&&hour<17?1:0),low=smooth(.03,.3,height)
  if(night>.5){
   const moon=.05*clear*smooth(.5,1,night)
   uniforms.keyDir.value.set(-.32,.37,-.69).normalize()
   uniforms.keyTint.value.set(.52,.7,1).multiplyScalar(moon)
   key.level=moon
  }else{
   uniforms.keyDir.value.copy(climate.raySun.value)
   const strength=1.32*sun*(clear*.96+.04*(1-storm))
   uniforms.keyTint.value.set(1,.47+.46*low,.2+.62*low).multiplyScalar(strength)
   key.level=strength
  }
  key.colour.setRGB(...uniforms.keyTint.value.toArray())
  // Under a thick cover the sun lights the cloud, which lights the ground.
  uniforms.skyGain.value=1.22+2.2*(1-day)*(1-night)+3.*night+day*cloudCover*.42
  return key
 }
 // Northern lights come and go on clear nights. They are measured with nothing
 // else in the sky, so the light they throw on the snow is added here.
 const glow=new T.Vector3(.10,.60,.30)
 function shimmer(time){
  const {night,cloudCover,storm}=climate,a=look.aurora.value,strength=(night.value*(1-cloudCover.value))**2*(1-storm.value)
  if(strength<.003){if(a.y){a.y=0;sh.forEach((v,b)=>v.copy(measured[b]))}return}
  const calm=.62+.24*sin(time*.071+1)+.14*sin(time*.19),lively=smooth(.72,.98,calm)
  a.set(time,strength*(.34+.74*calm),lively)
  // From the north and from above.
  const level=.011*a.y*(1+.12*lively*sin(time*2.3))
  sh.forEach((v,b)=>v.copy(measured[b]))
  sh[0].addScaledVector(glow,level);sh[1].addScaledVector(glow,level*.62);sh[2].addScaledVector(glow,-level*.55)
 }
 return {sky,uniforms,look,change,gather,shimmer,mean,key,coarse}
}
