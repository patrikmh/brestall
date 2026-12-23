// Streaks on the bumper follow the horizontal top of the moulding.
export const slush=`
 vec3 roadGrain=texture2D(snowDirt,panelUV*1.327).rgb;
 float fractured=smoothstep(.396,.784,roadGrain.b+.176*grain+.147*runoff);
 float bumper=smoothstep(2.221,2.407,abs(exposed.z))*(1.-smoothstep(.472,.511,exposed.y));
 float ledge=smoothstep(.34,.83,upFace)*smoothstep(.401,.467,exposed.y)*bumper;
 float pickedUp=fractured*clamp(ledge*1.42+.115*bumper*runoff+.091*splash,0.,1.);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.536,.628,.741),.82*pickedUp);
 roughnessFactor=mix(roughnessFactor,.88,pickedUp);
`

// Wheel geometry is merged in hub space. Snow in the grooves turns with the
// tread, while the load of the car stays at the bottom: the tread is pressed
// flat against the road there and the sidewall bulges above it.
export function wheelPatina(material,pickup,texture,rolling,day){
 // Only compile the polished cover pass for chromed vintage parts.
 const polished=pickup.hub>0&&material.metalness>.55
 material.customProgramCacheKey=()=>polished?'winter-cap':'winter-wheel'
 material.onBeforeCompile=shader=>{
  if(polished)shader.uniforms.capRadius={value:pickup.hub}
  shader.uniforms.packedIce=pickup;shader.uniforms.rimeMap={value:texture}
  shader.uniforms.rollingRadius={value:rolling};shader.uniforms.noon=day
  shader.vertexShader='varying vec3 hub;uniform float rollingRadius;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   hub=position;
   vec3 upright=vec3(modelMatrix[0].y,modelMatrix[1].y,modelMatrix[2].y);
   float clearance=dot(upright,transformed)+rollingRadius;
   float carcass=smoothstep(.205,.235,length(position.yz));
   transformed+=upright*max(0.,-clearance)/dot(upright,upright)*carcass;
   transformed.x+=sign(position.x)*.0062*carcass*(1.-smoothstep(.255,.318,length(position.yz)))*(1.-smoothstep(.0,.125,clearance));
  `)
  shader.fragmentShader='varying vec3 hub;uniform float packedIce,noon;uniform sampler2D rimeMap;\n'+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   float radius=length(hub.yz);
   vec2 radial=hub.yz/max(.001,radius);
   float turn=atan(radial.y,radial.x)*.3183;
   vec3 grains=texture2D(rimeMap,(hub.yz+vec2(hub.x,-hub.x)*.69)*2.21).rgb;
   vec3 lace=texture2D(rimeMap,vec2(turn*1.9,hub.x*3.1+radius*2.3)).rgb;
   float tread=smoothstep(.301,.307,radius+.36*hub.x*hub.x);
   float floorOfGroove=tread*(1.-smoothstep(.3195,.3235,radius+.36*hub.x*hub.x));
   float rubberWall=smoothstep(.2,.206,radius);
   float barrel=1.-rubberWall;
   // Sipes: thin zigzag cuts across every block.
   float blade=abs(fract(turn*150.+.32*sin(hub.x*520.)+abs(hub.x)*36.)-.5);
   float pixel=fwidth(turn*150.);
   diffuseColor.rgb*=1.-.55*tread*(1.-floorOfGroove)*(1.-smoothstep(.05,.09+pixel,blade))*(1.-smoothstep(.25,.7,pixel));
   // Packed snow in the grooves, a grey bloom on the wall, salt on the rim.
   float grooveSnow=floorOfGroove*smoothstep(.62-.3*packedIce,.82-.26*packedIce,.35+.6*lace.b+.1*grains.g);
   float bloom=rubberWall*(1.-tread)*(.09+.2*packedIce)*smoothstep(.3,.72,grains.b);
   float scuffed=tread*(1.-floorOfGroove)*(.05+.3*packedIce)*smoothstep(.42,.75,grains.b);
   float lip=exp(-abs(radius-.197)*170.)*smoothstep(.4,.7,grains.b)*(.22+.4*packedIce);
   float salt=barrel*(.05+.12*packedIce)*smoothstep(.32,.72,grains.b);
   float dust=clamp(bloom+scuffed+lip+salt,0.,.8);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.37,.385),dust);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7,.77,.85),grooveSnow*.92);
   diffuseColor.rgb*=1.+.24*(grains.g-.5);
   roughnessFactor=clamp(mix(roughnessFactor+.16*(grains.r-.5),.93,max(dust,grooveSnow)),.1,.97);
  `).replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-max(dust,grooveSnow);')
   .replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\nradiance*=mix(1.7,1.12,noon);')
  if(polished){
   shader.fragmentShader='uniform float capRadius;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   // Reflections stick to the horizon as the embossed hub rotates.
   vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float lipMask=smoothstep(.192,.199,radius);
   float cap=(1.-smoothstep(capRadius-.002,capRadius+.002,radius))*smoothstep(.119,.135,abs(hub.x));
   float enamel=1.-smoothstep(.15,.43,abs(diffuseColor.r-diffuseColor.b));
   float hedge=.036*sin(23.*r.z+5.*r.x)+.022*cos(63.*r.x-4.*r.z);
   float road=1.-smoothstep(-.39,-.089,r.y+hedge);
   float skyline=smoothstep(.005,.237,r.y-.036*r.x-hedge);
   float gleam=exp(-19.*abs(r.y-.23+.076*r.x));
   vec3 winter=vec3(.29,.335,.415)*road+vec3(.46,.547,.687)*skyline+vec3(.34,.31,.217)*gleam;
   winter*=.96+.12*sin(10.*r.x+1.6*r.z);
   float stamp=smoothstep(.38,.724,diffuseColor.r);
   winter*=.19+.81*stamp;
   vec3 echo=outgoingLight*(.28+.28*skyline)+winter*(.88*noon+.088);
   outgoingLight=mix(outgoingLight,echo,max(cap,lipMask*.5)*enamel*(1.-dust));
   #include <opaque_fragment>`)
  }
 }
}
