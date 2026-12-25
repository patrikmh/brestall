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
  // Never darker than the ground below, or snow would look like smoke in the
  // half-light between two lamp posts.
  light+=lampTint*max(lampsAt(p)*.86,near.r*.95)+(shopTint*near.g+coldTint*near.b)*exp(-p.y*.22);
  vec3 facing=normalize(vec3(-forward.x,.35,-forward.y));
  light+=headlamps(p,facing,.55,day)*(.62+.5*power)+taillamps(p,vec3(0.,1.,0.),day)*1.5;
  light+=blaze(p,vec3(0.,1.,0.))*1.6;
  if(flame.w>0.){vec3 d=p-flame.xyz;light+=vec3(2.6,.72,.16)*flame.w*exp(-dot(d,d)*2.59);}
  // Light that bounces about between the grains loses some of its colour.
  return mix(light,vec3(dot(light,vec3(.24,.69,.07))),.22)*mix(1.04,.84,dust);
 }
`
// Dust, crumbs and lumps. The seed decides which: the largest are lumps that
// can be told apart, with a lit side and one in the shade.
export const grainsVertex=`
 attribute float seed;uniform float focalPx;varying float strength,lump,rest;varying vec3 colorGrain;varying vec3 form;
 void main(){
  float still=floor(seed),s=seed-still;rest=still;
  vec4 mv=viewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mv;
  float chunk=smoothstep(.932,1.,s);lump=step(.62,s);
  float size=(.010+.026*s*s+chunk*.054)*focalPx/max(.1,-mv.z);
  gl_PointSize=clamp(size,1.5,30.);
  strength=step(.001,position.y)*smoothstep(.72,1.54,-mv.z)*min(1.,size*size*.45+.06)*(lump>.5?1.:.35+.5*s);
  float phase=s*741.+seconds*(5.+s*5.)*(1.-still);
  form=vec3(phase,s*517.,sin(phase*.7));
  colorGrain=scatterAt(position,.16);
 }
`
export const grainsFragment=`
 varying float strength,lump,rest;varying vec3 colorGrain,form;
 void main(){
  vec2 p=gl_PointCoord*2.-1.;p.y=-p.y;float d=length(p);
  if(lump<.5){float a=1.-smoothstep(.05,1.,d);gl_FragColor=vec4(colorGrain*1.05,a*strength);return;}
  // Broken blocks with five to seven sides, each with its own light.
  float turn=atan(p.y,p.x)+form.x,sides=5.+floor(mod(form.y,3.)),part=6.283185/sides,face=floor(turn/part),q=turn-(face+.5)*part;
  float r=.80*cos(part*.5)/cos(q)*(1.+.13*cos(turn*2.+form.y*1.7)+.05*sin(turn*3.+form.y));
  d/=r;if(d>1.||rest>.5&&p.y<-.42)discard;
  float edge=(face+.5)*part-form.x,flat_=smoothstep(.34,.52,d+.12*sin(face*2.7+form.y));
  vec3 n=normalize(mix(vec3(.25*sin(form.y*5.),.3,1.),vec3(cos(edge),sin(edge),.42),flat_)+.22*vec3(sin(p.y*9.+form.y*7.),sin(p.x*8.+form.y*3.),0.));
  float light=clamp(.56+.44*n.y+.16*n.x*form.z,0.,1.);
  gl_FragColor=vec4(colorGrain*mix(vec3(.30,.38,.54),vec3(1.10,1.08,1.05),light),(1.-smoothstep(.80,1.,d))*strength);
 }
`
