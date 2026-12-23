// Each airborne sample uses world position and a common light field. Intensity
// is evaluated once per flake, grain or billboard vertex, not per pixel.
export const snowRadiance=`
 uniform vec2 center,forward;uniform vec4 flame;
 uniform float day,night,storm,stop,back,signalDir,power,seconds;
 float oval(vec2 d){return exp(-dot(d,d));}
 vec3 scatterAt(vec3 p,float dust){
  vec2 q=p.xz-center;
  float ahead=dot(q,forward);
  float side=dot(q,vec2(-forward.y,forward.x));
  float reach=max(0.,ahead-2.37);
  float h=p.y-.675;
  vec3 ice=mix(vec3(.32,.43,.637),vec3(.105,.175,.279),night);
  ice=mix(ice,vec3(.842,.919,1.),day);
  // Two headlamp cones, narrower long-throw centres and warm lateral falloff.
  float lobes=oval(vec2((abs(side)-.61)/(.356+reach*.289),(h+reach*(.079-.069*power))/(.21+reach*.127)));
  lobes*=smoothstep(2.31,3.54,ahead)*exp(-reach*(.108-.072*power));
  float retro=pow(max(0.,dot(normalize(cameraPosition-p),normalize(vec3(-q.x,-h,-q.y)+.001))),8.);
  ice+=vec3(1.,.809,.541)*lobes*(1.4+3.26*power)*(.94+.67*retro);
  float tail=oval(vec2((abs(side)-.764)/(.36+max(0.,-ahead-2.)*.46),(h+.045)/.837));
  tail*=smoothstep(2.02,2.52,-ahead)*exp(-max(0.,-ahead-2.52)*.61);
  ice+=tail*(vec3(.795,.033,.011)*(.71+stop*2.35)+vec3(1.,.942,.816)*back*1.86);
  ice+=tail*step(.01,signalDir*side)*vec3(1.46,.461,.016);
  vec2 pole=vec2(58.*clamp(round(p.x/58.),-1.,1.),p.z>0.?34.:-34.);
  float sodium=oval((pole-p.xz)/max(4.4,12.95-p.y*.46));
  sodium+=oval(vec2((abs(p.x)-51.53)/7.,(p.z-88.)/7.6));
  float frontage=exp(-abs(p.z+72.)*.26)*(.37+.17*cos(p.x*2.094));
  vec2 roof=abs(p.xz-vec2(0.,129.));
  float pump=oval(max(roof-vec2(8.7,3.21),vec2(0.))*.28);
  float price=oval((p.xz-vec2(-19.2,122.7))*.43);
  vec3 bounce=vec3(1.108,.589,.215)*sodium+vec3(.872,.463,.177)*frontage;
  bounce+=vec3(.38,.85,1.19)*pump+vec3(.11,.62,.48)*price;
  ice=ice*(1.-sodium*.245*(1.-day))+(1.-day*.84)*bounce;
  if(flame.w>0.){
   vec3 d=p-flame.xyz;
   ice+=vec3(2.61,.723,.158)*flame.w*exp(-dot(d,d)*2.59);
  }
  return ice*mix(1.39,.894,dust);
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
  gl_PointSize=clamp((.015+crystal*.039+chunk*.07)*focalPx/max(.1,-mv.z),1.,15.);
  strength=step(.01,position.y)*smoothstep(.72,1.54,-mv.z)*(.43+.48*seed);
  float phase=seed*741.+seconds*(9.+seed*6.);
  sweep=vec2(cos(phase),sin(phase));
  colorGrain=scatterAt(position,.16)*(.772+.19*seed+.81*pow(abs(sweep.y),34.));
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
  float sun=.916-.82*uv.y+.193*step(.05,uv.x)
            +.33*smoothstep(.144,.333,d)*max(0.,-sweep.x);
  sun+=.163*step(.018,uv.y*.73-uv.x)*step(.083,uv.y);
  gl_FragColor=vec4(colorGrain*sun,mask*strength);
 }
`
