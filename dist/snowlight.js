import {skyLightGLSL} from './daylight.js'
import {siteGLSL,lampSites} from './site.js'
import {carLightGLSL} from './snowfield.js'

// Snow in the air is lit by the same sky, lamps and car as snow on the ground.
// The light is worked out once per flake, grain or cloud, not per pixel.
export const snowRadiance=`
 uniform vec2 center,forward;
 uniform float day,night,storm,stop,back,signalDir,power,seconds,skyGain;
 uniform vec4 lampSites[${lampSites.length}];uniform vec3 lampTint,shopTint,coldTint,keyTint,keyDir;uniform sampler2D yardMap;
 ${siteGLSL}${skyLightGLSL}${carLightGLSL}
 // How strongly the lamps shine on something that hangs in the air.
 float lampsAt(vec3 p){
  float e=0.;
  for(int i=0;i<${lampSites.length};i++){
   vec3 d=lampSites[i].xyz-p;float q=dot(d,d);
   if(q>1500.||d.y<.2)continue;
   float c=d.y/sqrt(q);
   e+=lampSites[i].w*min(5.,lampSites[i].y*lampSites[i].y/(q+2.))*smoothstep(.16,.62,c)*(1.-smoothstep(900.,1500.,q));
  }
  return e;
 }
 vec3 scatterAt(vec3 p,float dust){
  vec4 near=texture2D(yardMap,siteUV(p.xz));near.rgb*=near.rgb*2.;
  vec3 light=skyLight(vec3(0.,1.,0.))*skyGain*(.62+.38*near.a);
  // Ice crystals scatter mostly forwards, so the air glows towards the sun.
  float ahead=max(0.,dot(normalize(p-cameraPosition),keyDir));
  light+=keyTint*(.34+1.7*pow(ahead,9.));
  light+=lampTint*lampsAt(p)*.62+(shopTint*near.g+coldTint*near.b)*exp(-p.y*.22);
  vec3 facing=normalize(vec3(-forward.x,.35,-forward.y));
  light+=headlamps(p,facing,.55,day)*(.62+.5*power)+taillamps(p,vec3(0.,1.,0.),day)*1.5;
  if(flame.w>0.){vec3 d=p-flame.xyz;light+=vec3(2.6,.72,.16)*flame.w*exp(-dot(d,d)*2.59);}
  return light*mix(1.04,.84,dust);
 }
`
export const grainsVertex=`
 attribute float seed;uniform float focalPx;varying float strength;varying vec3 colorGrain;
 varying vec2 sweep;
 void main(){
  vec4 mv=viewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mv;
  float crystal=seed*seed;
  float chunk=smoothstep(.932,1.,seed);
  gl_PointSize=clamp((.013+crystal*.034+chunk*.085)*focalPx/max(.1,-mv.z),1.,17.);
  strength=step(.01,position.y)*smoothstep(.72,1.54,-mv.z)*(.5+.5*seed);
  float phase=seed*741.+seconds*(9.+seed*6.);
  sweep=vec2(cos(phase),sin(phase));
  colorGrain=scatterAt(position,.16)*(.8+.2*seed+.95*pow(abs(sweep.y),34.));
 }
`
export const grainsFragment=`
 varying float strength;varying vec3 colorGrain;varying vec2 sweep;
 void main(){
  vec2 p=gl_PointCoord-.5;
  vec2 uv=mat2(sweep.x,sweep.y,-sweep.y,sweep.x)*p;
  float d=length(vec2(uv.x*1.22,uv.y))+.142*abs(uv.x-uv.y);
  d=max(d,max(abs(uv.y+.31*uv.x)*1.22,abs(uv.x-.52*uv.y)*1.26));
  float mask=1.-smoothstep(.239,.51,d);
  // A lit side, a blue side and a bright rim where the lump is thin.
  float sun=.9-.78*p.y+.2*step(.05,uv.x)+.3*smoothstep(.144,.333,d)*max(0.,-sweep.x);
  sun+=.163*step(.018,uv.y*.73-uv.x)*step(.083,uv.y);
  gl_FragColor=vec4(colorGrain*sun*mix(vec3(.86,.94,1.06),vec3(1.),smoothstep(-.3,.25,-p.y)),mask*strength);
 }
`
