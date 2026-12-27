// The forest has no car park. Reuse the three channels for old parking
// manoeuvres for aggregate instead. The alpha channel still carries the
// weather map. Only this first shader runs at load time.
export const crushedStoneGLSL=`
vec3 aggregate(vec2 uv){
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
  vec2 q=(d*rot)/vec2(.19+.32*r.x,.12+.25*r.y);
  vec2 bevel=vec2(.76,.67*sign(q.y+.00001));
  float split=dot(q,bevel)+.12-.29*r.y;
  float edge=max(max(abs(q.x),abs(q.y)),split);
  float radius=mix(length(q),edge,.64);
  if(radius>=best)continue;
  best=radius;mineral=r;
  vec2 face=edge==split?bevel:(abs(q.x)>abs(q.y)?vec2(sign(q.x),0.):vec2(0.,sign(q.y)));
  slope=rot*(.15*(r-.5)-mix(.14,.66,smoothstep(.42,.93,best))*mix(q,face,.71));
 }
 float body=1.-smoothstep(.76,1.04,best);
 float contact=(1.-body)*(1.-smoothstep(.99,1.26,best));
 float chip=hash(ivec2(floor(uv*879.)))-.5;
 float value=mix(.445+.24*chip,.13+.78*mineral.y+.10*chip,body)-.19*contact;
 return vec3(.5+.5*body*slope,clamp(value,0.,1.));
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
 // On the outside of each rut the tyres push gravel into damp snow.
 // Short windblown patches interrupt the long, darker wheel paths.
 float shoulder=bed*(1.-smoothstep(.055,.175,abs(abs(plan.z)-1.12+.31*scraped+.18*streak)));
 float spit=smoothstep(.53,.71,.24*drift.b+.33*cross_.b+.25*grain.b+.17+scraped*.62+fine*.45+streak*.56);
 float dusting=spit*sweep*middle*(1.-cut.r);
 s=max(s*(1.-exposed*(1.-.77*cut.g)),dusting*(.17+.24*trackWear+.28*shoulder));
 trackWear*=1.-.64*spit;
 bare=max(bare,exposed);
 vec2 rockSlope=vec2(0.);
 float gravel=0.;
`

export const rockColourGLSL=`
  // Fine material wears flat first. Both scales are filtered with their own
  // gradients. At grazing angles a hundred little faces become one matt bed.
  mat2 turn=mat2(.8,.6,-.6,.8);
  vec3 smallRock=textureGrad(traffic,p/2.36,slant.xy/2.36,slant.zw/2.36).rgb;
  vec3 largeRock=textureGrad(traffic,turn*p/5.15+.27,turn*slant.xy/5.15,turn*slant.zw/5.15).rgb;
  float looseRock=min(1.,(1.-.65*trackWear)*(.31+.63*spread)+.42*shoulder);
  float pebble=clamp(.31+.52*looseRock+.56*(cross_.b-.5),.10,.94);
  float tone=mix(smallRock.b,largeRock.b,pebble);
  float flecks=(tone-.45)*middle;
  float sand=textureGrad(mixed,p/4.3,slant.xy/4.3,slant.zw/4.3).g;
  float fines=clamp(.44+1.25*fine+.85*scraped+.78*(sand-.40)+.35*(wide-.5),0.,1.);
  vec3 road=mix(vec3(.092,.066,.048),vec3(.243,.200,.153),fines);
  road=mix(road,vec3(.184,.172,.158),clamp(.14+.42*looseRock+flecks*.73,0.,.78));
  road*=1.+.42*trackWear*(.28+spit);
  road*=max(.21,1.+2.95*flecks+.75*(sand-.4)+.65*streak+.30*(grain.b-.45)*close);
  rockSlope=2.*mix(smallRock.rg-.5,(largeRock.rg-.5)*turn,pebble)*middle*(.60+.49*looseRock);
  gravel=clamp(max(bare,thaw*bed)*(1.-clear_),0.,1.);
`

// A plough leaves a compact cut at the foot and irregular lumps near its
// lip. Use the live depth field rather than the height of the hills. This
// falls away with the snow as the car shaves it off.
export const ploughGLSL=`
 float toe=smoothstep(-1.08,-.24,plan.x)*(1.-smoothstep(.35,2.1,plan.x));
 float ridge=toe*smoothstep(.065,.255,depth);
 float broken=max(land.w,ridge*.82);
 bank=max(bank,ridge);
`

// Interpolate the four R8 samples at float precision. Some devices round
// filtered R8 back to whole bytes. On bare ice that is a visible 2.8 mm
// step through a veil only a few millimetres thick.
export const iceDepthGLSL=`
float iceDepth(vec2 uv){
 ivec2 last=textureSize(depthField,0)-1;
 vec2 p=clamp(uv*vec2(last+1)-.5,vec2(0.),vec2(last));
 ivec2 a=ivec2(p),b=min(a+1,last);
 vec2 f=fract(p);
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
 float windSkin=(1.-packedSnow)*(1.-cut.r)*middle;
 snow*=1.+windSkin*(.105*(drift.a-.29)+.075*(cross_.b-.5));
 snow*=1.+wallSnow*(.115*clod+.075*cap)-vec3(.194,.111,.024)*crease;
`
