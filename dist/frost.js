import {folkrace} from './bana.js'
import {field} from './site.js'
// The forest has no car park. Reuse the three channels for old parking
// manoeuvres for aggregate instead. The alpha channel still carries the
// weather map. The height channel replaces asphalt green on the forest
// map. Both the rock and ice tile generators run only at load time.
export const crushedStoneGLSL=`
vec4 aggregate(vec2 uv){
 // A scatter of fractured stones, from dark slate to pale feldspar.
 // The bevel and the shallow contact shadow share the very same outline.
 const int count=91;
 vec2 p=uv*float(count),f=fract(p);
 ivec2 tile=ivec2(floor(p));
 float best=2.;
 vec2 slope=vec2(0.),mineral=vec2(0.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
  ivec2 id=wrapped(tile+ivec2(i,j),ivec2(count));
  vec2 d=f-vec2(float(i),float(j))-.5-(hash2(id)-.5)*.95;
  if(dot(d,d)>.51)continue;
  vec2 r=hash2(id+ivec2(17,111)),v=hash2(id+ivec2(37,71));
  vec2 axis=v-.5;axis*=inversesqrt(max(.00001,dot(axis,axis)));
  mat2 rot=mat2(axis,vec2(-axis.y,axis.x));
  // Finer and coarser pockets, not one identically sized pebble in
  // every cell. Size and colour use independent mineral properties.
  vec2 shape=hash2(id+ivec2(-83,33));
  float pocket=noise((vec2(id)+.5)*(8./float(count)),ivec2(8));
  if(shape.x<.49-.55*pocket)continue;
  vec2 q=(d*rot)/(vec2(.145+.405*r.x,.095+.285*shape.y)*(.74+.54*pocket));
  vec2 bevel=vec2(.76,.67*sign(q.y+.00001));
  float split=dot(q,bevel)+.37-.58*shape.x;
  float edge=max(max(abs(q.x),abs(q.y)),split);
  float radius=mix(length(q),edge,.78+.19*shape.y);
  if(radius>=best)continue;
  best=radius;mineral=r;
  vec2 face=edge==split?bevel:(abs(q.x)>abs(q.y)?vec2(sign(q.x),0.):vec2(0.,sign(q.y)));
  slope=rot*(.15*(r-.5)-mix(.14,.66,smoothstep(.42,.93,best))*mix(q,face,.71));
 }
 float body=1.-smoothstep(.81,1.04,best);
 float contact=(1.-body)*(1.-smoothstep(.99,1.26,best));
 float chip=hash(ivec2(floor(uv*879.)))-.5;
 float value=mix(.438+.32*chip,.115+.74*mineral.y+.105*chip,body)-.19*contact;
 float top=body*(.48+.38*mineral.x+.14*mineral.y)*(1.-.42*min(best,1.));
 return vec4(.5+.5*body*slope,clamp(value,0.,1.),top);
}`

// The bend is in road coordinates. The stones are in world coordinates,
// so that there are no seams at junctions or at the start of the lap.
export const gravelGLSL=`
 // Worn wheel paths, a narrow band of thrown gravel, and the finer,
 // damp substrate left in the tracks. Leave pooled black ice visible.
 float bed=lanes*(1.-smoothstep(-.71,.02,plan.x));
 float thaw=smoothstep(-.18,.54,plan.y);
 float trackWear=wetness*1.25;
 float sweep=bed*thaw*(1.-smoothstep(.035,.117,low))*(1.-loose);
 float spread=smoothstep(.20,.68,.38+scraped*.75+streak*.65+fine*.52+.15*(drift.b-.5));
 float exposed=sweep*(.25+.52*spread+.23*trackWear);
${folkrace?` // Heat after heat on the same line. It wanders a little between the edges,
 // and has been polished down to dark gravel. What the tyres throw out lies
 // as a loose string of stones on both sides of it.
 float wander=abs(plan.z+1.15*sin(plan.w*.0207)+.55*sin(plan.w*.0531+1.3))+.75*(drift.b-.5)+.5*streak;
 float raced=bed*(1.-smoothstep(1.5,3.9,wander))*(1.-soft);
 float marbles=bed*smoothstep(2.9,3.7,wander)*(1.-smoothstep(4.0,5.0,wander))*(1.-soft);
 exposed=max(exposed,raced*(.70+.30*spread));
 trackWear=max(trackWear,raced*(.35+.55*smoothstep(.38,.62,wide+.5*streak)));
`:''} // On the outside of each rut the tyres push gravel into damp snow.
 // Short windblown patches interrupt the long, darker wheel paths.
 // Follow the same signed centre as the snow displacement, also on the
 // left-hand side of a bend. One shoulder is often much looser than the other.
 float lateral=abs(plan.z-rutCentre);
 float shoulder=bed*(1.-smoothstep(.055,.175,abs(lateral-1.12+.31*scraped+.18*streak)));
 float spit=smoothstep(.53,.71,.24*drift.b+.33*cross_.b+.25*grain.b+.17+scraped*.62+fine*.45+streak*.56);
 float dusting=spit*sweep*middle*(1.-cut.r);
 // A film of packed snow survives between the twin ruts. Crumbs of grit
 // sit along its ragged edges. The effect disappears under a fresh tyre.
 float spine=bed*middle*(1.-smoothstep(.18,.48,lateral+.12*scraped+.06*streak));
 float fringe=spine*(1.-cut.r)*smoothstep(.002,.026,depth)*(1.-soft);
 // A tyre rolls across the old tracks too. The background layer must not
 // paint a fresh white shoulder across the exposed gravel behind the car.
 s*=1.-.72*cut.r*sweep;
 s*=1.-.62*loose*thaw*bed*(1.-soft);
 s=max(s*(1.-exposed*(1.-.77*cut.g)),dusting*(.17+.24*trackWear+.28*shoulder));
 trackWear*=1.-.64*spit;
 s=max(s,fringe*(.54+.40*spread));
 bare=max(bare,exposed);
 vec2 rockSlope=vec2(0.);
 float gravel=0.;
`

export const rockColourGLSL=`
  // Fine material wears flat first. Both scales are filtered with their own
  // gradients. At grazing angles a hundred little faces become one matt bed.
  mat2 turn=mat2(.8,.6,-.6,.8);
  vec3 smallRock=textureGrad(traffic,p/2.36,slant.xy/2.36,slant.zw/2.36).rgb;
  vec2 bedUV=turn*p/5.15+.27,bedDx=turn*slant.xy/5.15,bedDy=turn*slant.zw/5.15;
  // The stones project a few millimetres above the sand. Use the same
  // bevels in the height and slope maps. Stop before grazing angles alias.
  float reliefFade=1.-smoothstep(.007,.027,pixel);
  float chipHeight=textureGrad(mixed,bedUV,bedDx,bedDy).g;
  vec2 parallax=(turn*V.xz)/max(.37,V.y)*(chipHeight-.19)*(.007/5.15)*reliefFade;
  vec3 largeRock=textureGrad(traffic,bedUV+parallax,bedDx,bedDy).rgb;
  float looseRock=min(1.,${folkrace?'.62*marbles+':''}(1.-.65*trackWear)*(.31+.63*spread)+.42*shoulder+.22*fringe);
  float pebble=clamp(.23+.53*looseRock+.67*(cross_.b-.5)+.34*(wide-.5),.09,.92);
  float tone=mix(smallRock.b,largeRock.b,pebble);
  float flecks=(tone-.429)*middle;
  float sand=.40+.48*(grain.b-.47)*middle+.32*(cross_.b-.5)+.22*(chipHeight-.17)*reliefFade;
  float fines=clamp(.44+1.25*fine+.85*scraped+.78*(sand-.40)+.35*(wide-.5),0.,1.);
  vec3 road=mix(vec3(.092,.066,.048),vec3(.243,.200,.153),fines);
  road=mix(road,vec3(.184,.172,.158),clamp(.14+.42*looseRock+flecks*.73,0.,.78));
  road*=1.+.42*trackWear*(.28+spit);
  road*=max(.21,1.+3.23*flecks+.75*(sand-.4)+.65*streak+.30*(grain.b-.45)*close);
  // Dark wet fines in a fresh track, pebbles pushed to its sides.
  float pressedRock=cut.r*(1.-soft)*bed*thaw;
  float edgeRock=loose*(1.-soft)*bed*thaw;
  float quartz=smoothstep(.60,.88,largeRock.b)*reliefFade*smoothstep(.18,.63,spread+.45*(drift.b-.5));
  road=mix(road,vec3(.31,.255,.211)*(.82+.53*tone),quartz*(.29+.48*looseRock));
${folkrace?'  road*=1.-.30*raced*(.7+.6*smoothstep(.3,.7,wide));\n':''}  road*=1.-pressedRock*(.40-.26*pattern)+edgeRock*(.12+.43*flecks);
  // Where wheels constantly pass, a wet, fine bed sits a little lower
  // than the stones. Short scraped streaks run around each bend.
  float wetBed=trackWear*thaw*(1.-soft)*(1.-.74*looseRock);
  float sandRim=smoothstep(.35,.68,chipHeight+.31*streak+.29*scraped)*reliefFade;
  road*=1.-wetBed*(.29-.6*streak)+(.23*shoulder-.19*wetBed)*sandRim;
  road=mix(road,road.bgr*vec3(.77,.85,.85),.18*wetBed);
  rockSlope=2.*mix(smallRock.rg-.5,(largeRock.rg-.5)*turn,pebble)*middle*(.60+.49*looseRock-.37*pressedRock+.22*edgeRock);
  gravel=clamp(max(bare,thaw*bed)*(1.-clear_),0.,1.);
`

// A plough leaves a compact cut at the foot and irregular lumps near its
// lip. Use the live depth field rather than the height of the hills. This
// falls away with the snow as the car shaves it off.
export const ploughGLSL=`
 float toe=smoothstep(-1.08,-.24,plan.x)*(1.-smoothstep(.35,2.1,plan.x));
 float ridge=toe*smoothstep(.065,.255,depth);
 float fragmentZone=smoothstep(-1.5,-.51,plan.x)*(1.-smoothstep(-.25,.25,plan.x));
 float rubble=fragmentZone*smoothstep(.012,.065,depth)*(1.-smoothstep(.085,.18,depth));
 float broken=max(land.w,max(ridge,.58*rubble));
 bank=max(bank,ridge);
`

// Interpolate the four R8 samples at float precision. Some devices round
// filtered R8 back to whole bytes. On bare ice that is a visible 2.8 mm
// step through a veil only a few millimetres thick.
export const iceDepthGLSL=`
float iceDepth(vec2 uv){
 ivec2 last=textureSize(depthField,0)-1;
 ${field.round?`// The map goes round and round, see widesnow.js.
 vec2 p=uv*vec2(last+1)-.5,f=fract(p);
 ivec2 a=ivec2(floor(p))&last,b=(a+1)&last;`:`vec2 p=clamp(uv*vec2(last+1)-.5,vec2(0.),vec2(last));
 ivec2 a=ivec2(p),b=min(a+1,last);
 vec2 f=fract(p);`}
 return mix(mix(texelFetch(depthField,a,0).r,texelFetch(depthField,ivec2(b.x,a.y),0).r,f.x),
            mix(texelFetch(depthField,ivec2(a.x,b.y),0).r,texelFetch(depthField,b,0).r,f.x),f.y);
}`
export const lakePowderGLSL=`
 // A veil of spindrift leaves translucent feathers on the ice at the edge
 // of a patch. Direction agrees with the wind that formed the large dunes.
 vec4 blown=texture2D(driftMap,q*vec2(.038,.186)+.31);
 float feather=smoothstep(.33,.66,blown.b+.20*drift.a+.14*(grain.b-.5));
 float veil=max(0.,low+smoothstep(.0,.008,low)*(.015*(grain.b-.45)*close+.025*(blown.b-.5)+.011*(drift.b-.5)));
 float scud=smoothstep(.002,.021,veil)*(1.-smoothstep(.026,.078,veil));
 float lip=smoothstep(.012,.065,veil);
 s=mix(s,clamp(max(lip,smoothstep(.005,.051,veil)*.78)+scud*(.6*feather-.13)+.18*lip,0.,1.),frozen);
`

export const snowFaceGLSL=`
 // Even under cloud, a ridge has a cool, dense foot and a loose white cap.
 // Keep a quiet patch between the coarse plough faces and the thin skin.
 float wallSnow=ridge*(1.-cut.r)*(1.-.78*loose);
 float clod=smoothstep(.26,.55,slabs+.13*(cross_.b-.45));
 float cap=smoothstep(.21,.56,depth+.07*(drift.b-.5));
 float crease=(1.-clod)*wallSnow*(1.-.65*cap);
 // A blade shears the side of the bank into compact horizontal
 // layers. Let them follow the cut, disappearing on a rounded top.
 float cutFace=wallSnow*(1.-smoothstep(-.13,.46,plan.x))*(1.-smoothstep(.035,.19,pixel));
 float strata=depth+.058*(drift.b-.46)+.027*(cross_.b-.5)+.011*(grain.b-.5);
 float ledge=strata-(.157+.068*clod);
 float shelf=cutFace*(1.-smoothstep(.007,.032,abs(ledge)));
 float ravel=smoothstep(.155,.31,slabs+.08*(grain.b-.42))*rubble*(1.-cut.r)*middle;
 float windSkin=(1.-packedSnow)*(1.-cut.r)*middle;
 // Drag marks left by a blade on the compressed face and softened
 // by snow sliding down it. Fade the narrow bands at grazing angles.
 float compact=cutFace*(1.-cap)*(1.-smoothstep(.008,.04,pixel));
 float blade=compact*(1.-smoothstep(.003,.011,abs(ledge+.066+.032*(grain.b-.5))));
 float hollow=clamp(.65-clod+.42*(.5-cross_.b),0.,1.)*wallSnow;
 snow*=1.-vec3(.19,.125,.061)*hollow-vec3(.14,.08,.04)*blade;
 snow*=1.+windSkin*(.105*(drift.a-.29)+.075*(cross_.b-.5));
 snow*=1.+wallSnow*(.15*clod+.095*cap)-vec3(.23,.142,.058)*crease;
 snow*=1.+.21*ravel+shelf*mix(-.24,.14,smoothstep(-.012,.013,ledge));
 s=max(s,ravel*.94);
`

// The lake has no parking marks to store. Bake a periodic brittle fracture
// network and small lenses of trapped air in those channels instead. The
// lighting pass can then use filtered lines even on oblique views of ice.
export const iceSheetGLSL=`
vec3 sheet(vec2 uv){
 vec2 warp=vec2(noise(uv*16.,ivec2(16)),noise(uv*11.+7.,ivec2(11)))-.5;
 vec2 bend=vec2(noise(uv*4.+.7,ivec2(4)),noise(uv*3.,ivec2(3)))-.5;
 vec4 plates=cells((uv+.008*warp+.026*bend)*5.,ivec2(5),.95);
 float seam=plates.y-plates.x;
 float band=1.-smoothstep(.002,.021,seam);
 float split=1.-smoothstep(.0008,.006,seam);
 // A speck and its dull centre share the same curved rim.
 vec4 air=cells(uv*65.,ivec2(65),.98);
 float r=air.x/(.06+.27*air.z*air.z);
 float lens=(1.-smoothstep(.77,1.06,r))*(.21+.79*smoothstep(.36,.86,r))*(.43+.56*air.w);
 float stress=smoothstep(.22,.62,.48+.68*bend.x+.36*warp.y);
 return vec3(split*(.14+.86*stress),band*stress,lens);
}`

export const iceDetailGLSL=`
   // Refract the lower edge through a hand's breadth of ice. Both edges
   // meet when seen from directly above. The underside moves more slowly
   // than a reflection as the camera travels past.
   vec3 ray=refract(-V,vec3(0.,1.,0.),.755);
   vec2 underIce=ray.xz/max(.44,-ray.y);
   vec2 fault=p+.16*(drift.xy-.5)+.026*(grain.xy-.5)+.28*vec2(wide,fine);
   vec2 surface=textureGrad(traffic,fault/29.,slant.xy/29.,slant.zw/29.).rg;
   // A crack is a wall that stands in the ice, seldom quite upright. Follow
   // the sight line down through it a slice at a time. Near slices hide the
   // ones behind, and all of them turn bluer with depth.
   vec2 leaning=(vec2(wide,fine)-.5)*.9+(drift.xy-.5)*.35;
   vec3 wall=vec3(0.);float walled=0.;
   // A blurred copy of the same picture tells whether there is a crack within
   // reach. Most of the lake has none, and needs none of this.
   if(pixel<.22&&textureLod(traffic,(fault+(underIce+leaning)*.18)/29.,TRAFFIC_LOD).g>.0004){
    #ifdef COARSE
    const int SLICES=4;
    #else
    const int SLICES=8;
    #endif
    for(int i=0;i<SLICES;i++){
     float t=(float(i)+.35+.6*grain.b)/float(SLICES),m=.36*t;
     vec2 g=textureGrad(traffic,(fault+(underIce+leaning)*m)/29.,slant.xy/29.,slant.zw/29.).rg;
     // Feathered fractures run off the main one and stop at uneven depths.
     float a=(.62*g.r+.40*g.g*smoothstep(.30,.72,cross_.b+.3*drift.a))*(1.-t)*(1.6/float(SLICES)*4.);
     a=min(.8,a)*(1.-walled);
     wall+=mix(vec3(.60,.76,.80),vec3(.050,.235,.290),sqrt(t))*a;walled+=a;
    }
    float far_=1.-smoothstep(.09,.22,pixel);wall*=far_;walled*=far_;
   }
   vec2 below=textureGrad(traffic,(fault+.108*underIce)/29.,slant.xy/29.,slant.zw/29.).rg;
   mat2 twist=mat2(.8,.6,-.6,.8);
   float minor=textureGrad(traffic,twist*fault/11.2+.22,twist*slant.xy/11.2,twist*slant.zw/11.2).r;
   float life=smoothstep(.26,.64,.36*wide+.55*veins+.42*fine+.14);
   float line=surface.r*(.1+.78*life);
   float deep=(.09*below.g+.46*below.r)*(.12+.88*life);
   float hair=minor*(.18+.82*life)*smoothstep(.36,.74,drift.b+.39*film);
   float cloud=smoothstep(.42,.74,wide*.7+veins*.35+(drift.b-.5)*.2);
   float shoal=smoothstep(.5,.8,film*.72+veins*.69+fine*.34);
   float bubble=0.;
   if(pixel<.064&&shoal>.01){
    float top=textureGrad(traffic,(p+.018*underIce)/6.7,slant.xy/6.7,slant.zw/6.7).b;
    float bottom=textureGrad(traffic,(p+.082*underIce)/3.1+.63,slant.xy/3.1,slant.zw/3.1).b;
    bubble=(.64*top+.44*bottom)*shoal*(1.-smoothstep(.012,.064,pixel));
   }
   // Gas from the bottom froze in as white discs, one below the other. They
   // stand in columns, which come apart as the eye moves to one side.
   float pearls=0.;
   if(pixel<.05){
    float field_=smoothstep(.50,.74,.6*wide+.5*film);
    if(field_>.01){
     // Read a blurred copy, or the discs would be rings. Every column has its
     // own spacing, and the lower discs are smaller and dimmer.
     float gap=.10+.22*smoothstep(.3,.7,cross_.b);
     for(int i=0;i<3;i++){
      float t=float(i)*.5,disc=textureGrad(traffic,(p+(.02+gap*(t+.35*t*t))*underIce)/17.+.37,slant.xy/5.+.0011,slant.zw/5.+.0011).b;
      pearls=max(pearls,smoothstep(.10+.05*t,.34+.10*t,disc)*(.62-.46*t));
     }
     pearls*=field_*(1.-smoothstep(.02,.05,pixel));
    }
   }
   float rim=max(0.,surface.g-surface.r)*middle*life;
   // Light reaches the face of a crack, but the clear ice immediately
   // behind it is in shade. Keep the dark edge below the surface.
   float faultShadow=max(0.,below.g-surface.g)*life*middle;
   float milky=smoothstep(.36,.78,cloud+.21*veins+.54*(drift.b-.5));
`
