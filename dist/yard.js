import * as T from './three.module.js'

// World-space occlusion and diffuse light spilled by fixed fittings.
// Red is the lost skylight, green is tungsten, blue is cold fluorescent.
// Draw once at load, then sample a single, mip-filtered texel per fragment.
export function bakeYard(canvas,obstacles,coarse){
 const h=coarse?1024:1536
 const atlas=canvas(h,h,(c,w,h)=>{
  c.fillStyle='#000';c.fillRect(0,0,w,h)
  c.setTransform(w/224,0,0,-h/256,w*.5,h*.6875)
  c.globalCompositeOperation='lighter'
  function pool(x,z,r,d,col,intensity,heading=0){
   c.save();c.translate(x,z);c.rotate(heading);c.scale(r,d)
   const g=c.createRadialGradient(0,0,0,0,0,1)
   g.addColorStop(0,col+'ff');g.addColorStop(.24,col+'b1')
   g.addColorStop(.6,col+'3b');g.addColorStop(1,col+'00')
   c.fillStyle=g;c.globalAlpha=intensity;c.fillRect(-1,-1,2,2);c.restore()
  }
  function contact(x,z,rx,rz,a){
   c.fillStyle='#ff0000'
   for(let j=1;j<=9;j++){
    const r=j*.098
    c.globalAlpha=a*(10-j)/45
    c.fillRect(x-rx-r,z-rz-r,(rx+r)*2,(rz+r)*2)
   }
  }
  for(const [x,z,r,d] of obstacles){
   if(r<.22||d<.22)continue
   const vehicle=d>=2&&r<1.6
   if(vehicle){
    contact(x,z,r*.77,d*.84,.55)
    for(const s of [-1,1])for(const k of [-1,1]){
     pool(x+.78*s*r,z+.61*k*d,.44,.67,'#ff0000',.79)
    }
   }else if(r>1.3||z>119){
    contact(x,z,r*.9,d*.9,.27)
   }
   if(d<1.8&&r>2.5&&z<100){
    pool(x,z+1,4.7,3.8,'#00ff00',.49)
    for(const s of [-1,1])for(const k of [-1,1])pool(x+2.56*s,z+1.3*k,.52,.65,'#ff0000',.64)
   }
  }
  contact(-19,-76,61,1.97,.78)
  for(const x of [-64,30]){
   pool(x,-71.5,9,10,'#00ff00',.86)
   pool(x,-69.4,4,7,'#00ff00',.41)
   for(let i of [-2.7,-1.7,1.7,2.7])pool(x+i,-70.87,.31,.68,'#ff0000',.79)
  }
  for(let i=-5;i<=5;i++){
   const a=-19+i*12
   pool(a,-73,6.4,7.7,'#00ff00',.35)
   if(i<-1)pool(a,-71.5,8,7.4,'#00ff00',.48)
  }
  for(let x=-58;x<=-34;x+=6)contact(x,-72.98,.094,.133,.69)
  pool(-45,-65,22,10,'#00ff00',.22)
  for(const sign of [-1,1]){
   for(let x of [-8,-3.45,0,3.45,8]){
    pool(x,129+sign*3.35,4.1,5.6,'#0000ff',.61)
   }
   pool(6.6*sign,129,6.2,8,'#0000ff',.35)
   for(let v=-1;v<=1;v+=2)pool(6.6*sign+v*2.03,129,.51,.9,'#ff0000',.71)
   for(let k=-68;k<=68;k+=12)pool(sign*91,k,11,5,'#00ff00',.38)
  }
  contact(-19.2,122.7,1,.46,.88)
  pool(-19.2,122.7,4.6,4.7,'#0000ff',.6)
  pool(12,138,7.2,6,'#00ff00',.6)
  for(let x=-64;x<95;x+=14)pool(x,151,6,13,'#00ff00',.21)
 })
 atlas.colorSpace=T.NoColorSpace
 return atlas
}

export const yardGLSL=`
 vec3 irradiance=texture2D(yardMap,(p+vec2(112.,80.))/vec2(224.,256.)).rgb;
 float pooled=clamp(.65+.26*s+.33*normal.y+.31*crumbs,.31,1.24);
 float lampFalloff=(1.-day*.84)*pooled;
 c+=vec3(.338,.194,.069)*irradiance.g*lampFalloff;
 c+=vec3(.138,.242,.281)*irradiance.b*lampFalloff;
 c*=1.-.77*irradiance.r;
 if(p.y>104.){
  // Faded pads, expansion joints, melted grit at the pump islands.
  vec2 station=abs(p-vec2(0.,129.));
  float deck=1.-smoothstep(.0,.31,max(station.x-10.87,station.y-5.73));
  vec2 joint=abs(fract((p-vec2(0.,129.))/vec2(3.55,2.87)+.5)-.5);
  float seal=1.-smoothstep(.003,.011+fwidth(p.x)*.18,min(joint.x,joint.y));
  float stripe=1.-smoothstep(.061,.098+fwidth(p.x),abs(station.x-4.064));
  c+=vec3(.053,.081,.094)*deck*(.39+aggregate);
  c*=1.-deck*seal*.28;
  c+=deck*vec3(.18,.12,.021)*stripe*smoothstep(.22,.6,aggregate+crumbs*.32);
  float glow=exp(-length(vec2(p.x+19.2,p.y-122.7))*.79);
  c+=vec3(.004,.183,.126)*glow*(1.-day);
 }
`

// Three planes behind the glazed wall. Parallax is analytical, limited to
// the existing shop-front mesh, with a separate cold reflection on top.
export const shopGLSL=`
 vec2 inside=glassP-vec2(sight.x,sight.y)*3.65/max(.38,sight.z);
 vec2 closeP=glassP-vec2(sight.x,sight.y)*1.13/max(.38,sight.z);
 vec2 wetCoord=vec2(facade.x*.35,facade.y*.18);
 vec3 stain=texture2D(frosted,wetCoord).rgb;
 float paneId=floor((glassP.x+79.)/3.);
 float security=step(.49,fract(sin(29.54+paneId*714.9)*246.71));
 float shelf=abs(fract((inside.y+.08)*2.42)-.5);
 float bays=fract((inside.x+1.4)*.31);
 float dx=abs(fract(inside.x*.64)-.5);
 float rack=smoothstep(.042,.136,bays)*(1.-smoothstep(.85,.96,bays));
 float shelves=(1.-smoothstep(.018,.064+fwidth(shelf),shelf))*rack*(1.-smoothstep(1.71,2.3,inside.y));
 float ceiling=1.-smoothstep(.029,.063+fwidth(height),abs(inside.y-2.52));
 float rackEnd=1.-smoothstep(.018,.047+fwidth(dx),dx);
 float tube=ceiling*smoothstep(.046,.179,bays);
 float hold=(.74+.26*sign(cos(inside.x*.45)));
 float counter=(.078+.107*hold)*(1.-.73*rackEnd);
 float parcel=texture2D(frosted,vec2(inside.x*.085,inside.y*.194)).b;
 float lampRow=1.-smoothstep(.0,.128+fwidth(height),abs(closeP.y-3.18));
 float lampBay=abs(mod(closeP.x+2.5,4.5)-2.25);
 vec3 stock=vec3(.495,.258,.081)*(counter*(.65+.51*parcel)-.042*shelves);
 stock+=vec3(.083,.071,.04)*(1.-smoothstep(.0,.14,shelf))*(1.-rackEnd);
 stock+=vec3(.86,.541,.221)*tube+vec3(.688,.483,.247)*lampRow*(1.-smoothstep(1.,1.43,lampBay));
 vec3 lobby=stock*(.177+.68*security+.17*hold);
 float zones=(1.-smoothstep(10.,15.,abs(glassP.x+45.)));
 vec3 frostedGlass=glazing*(lobby*(1.-.77*retailDay)*(.62+.53*zones));
 float mullion=abs(mod(glassP.x+80.5,1.5)-.75);
 float shadow=smoothstep(.03,.132+fwidth(mullion),mullion);
 float films=1.-smoothstep(.294,.86,stain.b+.168*stain.r);
 float ribs=cos(244.*height)*(1.-smoothstep(.012,.036,fwidth(height)));
 float tin=smoothstep(3.46,4.1,height);
 float wetWall=texture2D(frosted,vec2(facade.x*.19,height*.033)).b;
 diffuseColor.rgb+=frostedGlass*shadow;
 diffuseColor.rgb*=.91+.09*shadow+.061*ribs*tin+.123*(wetWall-.43);
 diffuseColor.rgb+=vec3(.038,.048,.067)*glazing*films*(1.-smoothstep(.43,1.11,height));
 float left=mod(facade.x+5.,12.)-6.;
 float cone=max(0.,7.74-height);
 float lamp=exp(-left*left/(.13+cone*cone*.366)-cone*.414)*smoothstep(.03,.161,cone);
 diffuseColor.rgb+=vec3(.51,.28,.112)*lamp*(1.-retailDay*.87)*(.93+.17*wetWall);
 vec2 source=vec2(min(abs(glassP.x-30.),abs(glassP.x+64.)),height-3.41);
 diffuseColor.rgb+=vec3(.26,.097,.012)*exp(-length(source*vec2(.33,.56)))*(1.-retailDay);
 // The passing car projects a pair of white pools on the glass
 // and two much shorter pools when reversing towards it.
 vec2 delta=vec2(glassP.x,-74.79)-vehicle;
 float longitudinal=dot(delta,heading);
 float span=abs(dot(delta,vec2(heading.y,-heading.x)));
 float forwardRun=max(0.,longitudinal-2.3);
 vec2 beamCoord=vec2((span-.625)/(.43+.167*forwardRun),
  (height-.67+forwardRun*(.066-.056*fullBeam))/(.21+.066*forwardRun));
 float pass=smoothstep(.0,1.9,forwardRun)*exp(-forwardRun*.076-dot(beamCoord,beamCoord));
 float stopGlow=exp(-abs(span-.68)*.99-abs(height-.58)*1.49+min(.0,longitudinal+2.4)*.36)*step(longitudinal,-2.36);
 diffuseColor.rgb+=glazing*(vec3(.754,.642,.411)*pass*(.65+fullBeam)+vec3(.193,.005,.001)*stopGlow*(.56+stopNow));
`

