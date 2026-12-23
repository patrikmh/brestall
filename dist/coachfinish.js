// Local-space winter finishing. The scalar carried by each paint/glass
// program is stored per car and reset on a fresh spawn.
export const winterUniforms=`
 uniform sampler2D crustMap;
 uniform float stationWagon,earlyCar;
 uniform vec4 residue;
`

export const enamel=`
 // Damp salt in suspension is thrown rearward from each of the two arches.
 // It sticks to the base of the tailgate and the steps in the side pressing.
 vec2 steelUV=vec2(localPos.x+.79*along,h+.197*along);
 vec3 grains=texture2D(crustMap,steelUV*vec2(.811,1.037)).rgb;
 float saltGrain=grains.b-.452;
 float hLateral=abs(localPos.x);
 float outboard=smoothstep(.45,.827,hLateral);
 float depositLoad=mix(residue.x,residue.y,step(.0,localPos.x));
 float rearFan=isRear*(.184+.81*outboard);
 float lowerFilm=(1.-smoothstep(.283,.788+.113*rearFan+.069*saltGrain,h));
 float saltFanLive=(.135+depositLoad*.71)*lowerFilm*(.52+.33*dirt+.42*rearFan+.55*saltGrain);
 float runnel=smoothstep(.41,.72,texture2D(crustMap,vec2(steelUV.x*2.35,h*.31)).b);
 float streakSalt=smoothstep(.41,.719,grains.b+runnel*.18);
 float tailGrime=clamp(saltFanLive+lowerFilm*(.079-runnel*.135)+streakSalt*rearFan*.074,0.,.77);
 vec3 bakeColor=mix(vec3(.104,.097,.093),vec3(.417,.415,.438),streakSalt);
 outgoingLight=mix(outgoingLight,bakeColor*winterLight,tailGrime);
 // Ambient occlusion along rubber trim, the tailgate handle and the
 // recessed number plate. The two tiny plate lamps wash the painted lip.
 float tailMask=smoothstep(2.218,2.305,along);
 float panelDrop=mix(mix(.063,.041,1.-stationWagon),mix(.023,.012,1.-stationWagon),earlyCar);
 float plateY=mix(mix(.634,.626,earlyCar),mix(.713,.727,earlyCar),stationWagon)-panelDrop;
 vec2 deltaPlate=vec2(hLateral,h-plateY);
 vec2 recess=abs(deltaPlate)-vec2(.268,.063);
 float pocket=length(max(recess,vec2(0.)));
 float heel=exp(-abs(h-.483+panelDrop)*35.);
 float belt=exp(-abs(h-.918+panelDrop)*48.);
 vec2 apertureDelta=abs(deltaPlate+vec2(.0,.009))-vec2(mix(.323,.299,earlyCar),.068);
 float borderDistance=length(max(apertureDelta,0.))+min(0.,max(apertureDelta.x,apertureDelta.y))-.047;
 float fold=exp(-abs(borderDistance)*73.)*tailMask*stationWagon;
 float underHandle=exp(-abs(h+panelDrop-mix(.807,.562,earlyCar))*76.)*(1.-smoothstep(.128,.232,hLateral));
 outgoingLight*=1.-fold*.222-tailMask*underHandle*stationWagon*.45;
 float aperture=exp(-pocket*46.);
 outgoingLight*=1.-tailMask*(.45*aperture+.29*heel+.29*belt);
 outgoingLight*=1.-sideCurve*(.155*belt+.22*exp(-abs(h-.516)*79.));
 float plateSpot=exp(-15.*abs(hLateral-.124)-21.*abs(deltaPlate.y+.043));
 outgoingLight+=tailMask*vec3(.108,.065,.022)*plateSpot*(1.-noon*.91);
 // Light from each real lamp is confined to the return immediately
 // next to that lamp and the top of the bumper, never the entire hatch.
 float recessX=mix(mix(.721,.427,earlyCar),.795,stationWagon);
 float brakeHeight=mix(mix(.585,.682,earlyCar),.581,stationWagon);
 vec2 brakePoint=vec2(hLateral-recessX,h+panelDrop-brakeHeight);
 float aureole=exp(-13.6*length(brakePoint));
 float positionLamp=exp(-12.4*length(vec2(hLateral-mix(mix(.643,.501,earlyCar),.78,stationWagon),h+panelDrop-.575)));
 outgoingLight+=(1.-.84*noon)*tailMask*(vec3(.199,.003,.001)*positionLamp+
       vec3(.576,.008,.001)*aureole*residue.z+vec3(.56,.468,.321)*residue.w*exp(-13.*length(vec2(hLateral-mix(mix(.515,.59,earlyCar),.792,stationWagon),h+panelDrop-mix(.692,.743,stationWagon)))));
 // A thin polished layer reflects the sky. Preserve the underlying
 // pigment on the shadowed hatch between the lamps.
 float wet=clamp(1.-tailGrime-.66*dull,0.,1.);
 float nUp=inverseTransformDirection(normal,viewMatrix).y;
 float tintValue=max(max(diffuse.r,diffuse.g),diffuse.b);
 float chroma=tintValue-min(min(diffuse.r,diffuse.g),diffuse.b);
 vec3 coat=diffuse*(.092+.197*chroma)*winterLight;
 outgoingLight+=coat*wet*(.21+.79*smoothstep(.385,.89,h))*(1.-.83*max(nUp,0.));
 outgoingLight+=vec3(.051,.064,.082)*wet*winterLight*exp(-abs(refl.y-.083)*20.)*(.46+.47*sheen.r);
 outgoingLight+=diffuse*wet*blink*.089;
 // Frost clings to gutters, the base of the backlight and lid shoulders.
 float rearSeam=abs(along-mix(1.625,2.331,stationWagon));
 float sill=exp(-rearSeam*22.)*smoothstep(.858,.938,h)*(1.-smoothstep(.96,1.036,h));
 float lineIce=sill+smoothstep(1.321,1.389,h)*smoothstep(.43,.71,hLateral)
    +smoothstep(1.36,1.417,h)*smoothstep(.0,.147,along-mix(1.018,1.984,stationWagon));
 float dusting=smoothstep(.451,.747,grains.b+.21*grainS+.13*speckle)*clamp(lineIce,0.,1.);
 outgoingLight=mix(outgoingLight,vec3(.56,.662,.782)*winterLight*(.86+.44*saltGrain),.86*dusting);
`

export const windowFinish=`
 // Model the edges in the coordinates of the pressed glass. Only the
 // wagons have the arc from the tailgate wiper. On the 244 and 744
 // condensation melts next to each of the thirteen heater wires.
 float lx=localPos.x;
 float edgeBase=.916-mix(mix(.041,.063,stationWagon),mix(.012,.023,stationWagon),earlyCar);
 float screenY=clamp((h-edgeBase)/.472,0.,1.);
 float across=abs(lx);
 float estate=stationWagon;
 float rearPane=smoothstep(1.035,1.208,localPos.z)*(1.-smoothstep(.717,.852,across));
 float extentX=.807-.106*screenY-earlyCar*.042-stationWagon*.021;
 float marginX=extentX-across;
 float marginY=min(h-edgeBase-.018*earlyCar,1.345-h-.018*earlyCar);
 float edgeDist=mix(marginY,min(marginX,marginY),rearPane);
 vec2 filmUV=vec2(lx+.846*localPos.z,h*1.1-.213*localPos.z);
 vec3 lace=texture2D(crustMap,filmUV*.93).rgb;
 float lost=smoothstep(.28,.61,lace.b+.091*dirt+.093*crystal);
 float condensation=clamp(.65+.57*lace.b-.42*micro,0.,1.);
 float heater=(h-edgeBase-.018*earlyCar)*14./(.465-.069*earlyCar);
 float warmth=.5+.5*cos(6.283185*heater);
 float heatBand=rearPane*defog*(1.-smoothstep(.22,.91,fwidth(heater)))*warmth;
 vec2 blade=vec2(lx-.014*earlyCar,(h-edgeBase-mix(.034,.009,earlyCar))*1.047);
 float span=length(blade);
 float windowSweep=(1.-smoothstep(.562,.584,span))*smoothstep(-.008,.033,blade.y)*estate*rearPane;
 float melt=smoothstep(.007,.094,edgeDist+.052*(lace.b-.49)-.047*drip);
 float scrape=1.-smoothstep(.002,.016,abs(span-.574));
 float border=clamp((1.-melt)*(.32+.68*lost)+.13*scrape*rearPane*estate,0.,1.);
 float dirtFilm=(.018+border*.182+micro*.068)*condensation*(1.-.83*windowSweep)*(1.-.69*heatBand);
 // A very fine haze in the wiped area. The rear surface picks up the
 // cool sky with a warm reflection at the actual position of a floodlight.
 float summit=clamp(refl.y*2.76+.47,0.,1.);
 vec3 skySpec=mix(buildings*buildings*.73,sheen*sheen,summit);
 float flare=.034+.093*pow(1.-polar,2.);
 outgoingLight+=skySpec*vec3(.36,.615,.79)*winterLight*(.101+flare);
 outgoingLight+=blink*vec3(.761,.467,.19)*(.52+.48*lost)*(1.-.54*border);
 outgoingLight=mix(outgoingLight,vec3(.414,.558,.69)*winterLight,dirtFilm);
 outgoingLight+=vec3(.038,.054,.072)*crystal*border;
 float fogLine=.5+.5*sheen.r;
 float reflectTint=1.-smoothstep(.068,.27,abs(refl.y-.145));
 outgoingLight*=vec3(.619,.719,.764)*(.852+fogLine*.2);
 outgoingLight+=vec3(.031,.057,.086)*winterLight*reflectTint*pow(1.-polar,1.45);
 outgoingLight+=vec3(.248,.003,.001)*rearPane*residue.z*exp(-abs(lx)*8.-abs(h-mix(.979,edgeBase+.083,estate))*31.);
 diffuseColor.a=clamp(diffuseColor.a+.096+.023*rearPane+.225*border+.061*lost-.089*windowSweep,.45,.92);
`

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


// Wheel geometry is merged in hub space. Snow in the grooves turns with
// the tread while contact shadow and wheel-arch occlusion stay vertical.
export function wheelPatina(material, pickup, texture){
 material.customProgramCacheKey=()=>'winter-wheel'
 material.onBeforeCompile=shader=>{
  shader.uniforms.packedIce=pickup
  shader.uniforms.rimeMap={value:texture}
  const link='varying vec3 hub;varying float wheelY;\n'
  shader.vertexShader=link+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   hub=position;
   wheelY=dot(vec3(modelMatrix[0].y,modelMatrix[1].y,modelMatrix[2].y),position);
  `)
  shader.fragmentShader=link+'uniform float packedIce;uniform sampler2D rimeMap;\n'+
   shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   float radius=length(hub.yz);
   vec2 radial=hub.yz/max(.001,radius);
   vec3 grains=texture2D(rimeMap,(hub.yz+vec2(hub.x,-hub.x)*.69)*2.21).rgb;
   float belt=smoothstep(.262,.312,radius);
   float lip=exp(-abs(radius-.192)*197.);
   float barrel=1.-smoothstep(.187,.211,radius);
   float edgeSalt=grains.b+.265*abs(dot(grains.rg-.5,radial))+.051*grains.g;
   float specks=smoothstep(.633-.16*packedIce,.83-.114*packedIce,edgeSalt);
   float flake=specks*(belt*(.52+.46*packedIce)+.18*lip+.147*packedIce);
   float brine=(1.-barrel)*smoothstep(.12,.75,grains.b)*(.029+.054*packedIce);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.561,.638,.701),min(.91,flake+brine));
   diffuseColor.rgb*=1.+.312*(grains.g-.5);
   roughnessFactor=clamp(roughnessFactor+.177*grains.r-.132+flake*.16,.101,.95);
  `).replace('#include <opaque_fragment>',`
   float rimLight=smoothstep(.002,.25,diffuseColor.g);
   outgoingLight+=vec3(.047,.054,.064)*rimLight*(.73+.34*lip+.31*grains.g);
   outgoingLight*=.255+.745*smoothstep(-.315,-.195,wheelY);
   outgoingLight*=1.-.571*smoothstep(.105,.322,wheelY);
   #include <opaque_fragment>
  `)
 }
}
