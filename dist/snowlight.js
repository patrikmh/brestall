import {skyLightGLSL} from './daylight.js'
import {siteGLSL,lampSites} from './site.js'
import {atLake} from './bana.js'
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
// The same light for something thick, kept apart by where it comes from, so
// that a cloud can be bright on one side and dark on the other.
export const cloudLight=`
 uniform sampler2D sunMask;
 // near is what the map of the yard says about the ground below.
 vec4 yardAt(vec3 p){vec4 near=textureLod(yardMap,siteUV(p.xz),1.);near.rgb*=near.rgb*2.;return near;}
 // The sky, the lit snow and the windows of the shop, as seen in one direction.
 vec3 airAround(vec3 way,vec3 p,vec4 near){
  vec3 shops=shopTint*near.g+coldTint*near.b,sky=skyLight(vec3(0.,1.,0.));
  vec3 up=skyLight(way)*skyGain*(.35+.65*near.a),down=(lampTint*near.r+shops+sky*skyGain*near.a)*.70;
  return mix(up,down,(1.-smoothstep(-.8,.1,way.y)))+shops*exp(-p.y*.22)*(.35+.65*max(0.,-way.z));
 }
 void lightsAt(vec3 p,vec4 near,out vec3 sun,out vec3 lamps,out vec3 lampWay,out vec3 beams,out vec3 beamWay){
  float lit=textureLod(sunMask,siteUV(p.xz),0.).r;sun=keyTint*lit*lit;
  float e=0.;vec3 way=vec3(0.,.001,0.);
  for(int i=0;i<${lampSites.length};i++){
   vec3 d=lampSites[i].xyz-p;float q=dot(d,d);
   if(q>1500.||d.y<.2)continue;
   d/=sqrt(q);float w=lampSites[i].w*min(5.,lampSites[i].y*lampSites[i].y/(q+2.))*smoothstep(.16,.62,d.y)*(1.-smoothstep(900.,1500.,q));
   e+=w;way+=d*w;
  }
  lamps=lampTint*max(e*.95,near.r);lampWay=normalize(way);
  vec3 facing=normalize(vec3(-forward.x,.35,-forward.y));
  beams=headlamps(p,facing,.55,day)*(.9+.7*power)+taillamps(p,vec3(0.,1.,0.),day)*2.1;
  if(flame.w>0.){vec3 d=p-flame.xyz;beams+=vec3(1.9,.58,.14)*flame.w*exp(-dot(d,d)*2.);}
  beamWay=normalize(vec3(center.x,.72${atLake?'+lie.z':''},center.y)-p);
 }
`
// Lumps lie still in the snow with a lit side and one in the shade.
const chunk=`
 // Broken blocks with five to seven sides, each with its own light. p is the
 // place in the point, from -1 to 1 with y up.
 vec4 brokenBlock(vec2 p,vec3 form,vec3 colour,float still){
  float turn=atan(p.y,p.x)+form.x,sides=5.+floor(mod(form.y,3.)),part=6.283185/sides,face=floor(turn/part),q=turn-(face+.5)*part;
  float d=length(p)/(.80*cos(part*.5)/cos(q)*(1.+.13*cos(turn*2.+form.y*1.7)+.05*sin(turn*3.+form.y)));
  if(d>1.||still>.5&&p.y<-.42)return vec4(0.);
  float edge=(face+.5)*part-form.x,flat_=smoothstep(.34,.52,d+.12*sin(face*2.7+form.y));
  vec3 n=normalize(mix(vec3(.25*sin(form.y*5.),.3,1.),vec3(cos(edge),sin(edge),.42),flat_)+.22*vec3(sin(p.y*9.+form.y*7.),sin(p.x*8.+form.y*3.),0.));
  float light=clamp(.56+.44*n.y+.16*n.x*form.z,0.,1.);
  return vec4(colour*mix(vec3(.60,.67,.80),vec3(1.20,1.18,1.14),light),1.-smoothstep(.80,1.,d));
 }`
export const crumbVertex=`
 attribute float lands;uniform float focalPx;varying float strength;varying vec3 tone,form;
 void main(){
  float own=fract(float(gl_VertexID)*.618034);
  vec4 mv=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;
  if(seconds<lands||-mv.z<.5){gl_Position=vec4(0.,2.,0.,1.);gl_PointSize=1.;return;}
  float size=(.018+.030*own+.05*pow(own,9.))*focalPx/max(.1,-mv.z);
  gl_PointSize=clamp(size,1.5,34.);
  strength=smoothstep(.72,1.54,-mv.z)*min(1.,size*size*.45+.06);
  float phase=own*741.;form=vec3(phase,own*517.,sin(phase*.7));tone=scatterAt(position,.16);
 }
`
export const crumbFragment=`
 varying float strength;varying vec3 tone,form;${chunk}
 void main(){vec4 c=brokenBlock(vec2(gl_PointCoord.x*2.-1.,1.-gl_PointCoord.y*2.),form,tone,1.);if(c.a<.01)discard;gl_FragColor=vec4(c.rgb,c.a*strength);}
`
export const chunkGLSL=chunk
