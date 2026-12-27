import * as T from './three.module.js'
import {pass} from './film.js'
import {airDepth,overlay} from './air.js'
import {snowRadiance,cloudLight,crumbVertex,crumbFragment} from './snowlight.js'
import {masts,site} from './site.js'
import {atLake,skogen,atDepot} from './bana.js'

const {min,max,cos,sin,sqrt,abs,hypot,exp}=Math
const lerp=(x,y,t)=>x+(y-x)*t

// Read the incoming snow, before the tyre compacts it. The grit belongs
// only on a scraped gravel lane, never in the forest's icy patches or yards.
// On Ämmern the same small particles are chips of ice, clear of the shore.
export function throwsChips(plan,footing,x,z,metres){
 if(atLake)return metres<.018&&plan.ice(x,z)>.65
 if(!skogen||metres>=.024||footing.at(x,z)<.36||plan.paved(x,z)>-.48)return false
 const k=Math.round((z-site.z0)*2)*plan.W+Math.round((x-site.x0)*2)
 return plan.kind[k*4]>127
}

// Snow smoke and exhaust. The clouds come from a flow simulation, see
// native/powder: two that billow and two that shoot out from the left, sixteen
// pictures each from a dense lump to thin threads. For every point the pictures
// hold how much light gets through from six sides, so the same cloud can be lit
// by the sky, the sun, the masts and the lamps of the car, each from its own
// direction.
//
// A cloud is written once, when it is born. Where it has got to and how far it
// has dissolved is worked out on the graphics card from its age.
const CLOUD=12
export function makePowder({R,air,coarse,light,ground,loader}){
 const quad=new T.PlaneGeometry(1,1)
 // One file holds three pictures above each other. Two textures come out of it.
 const make=()=>new T.WebGLRenderTarget(1024,1024,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:1}),A=make(),B=make()
 for(const t of [A,B]){R.setRenderTarget(t);const c=R.getClearAlpha();R.setClearAlpha(0);R.clear();R.setClearAlpha(c)}R.setRenderTarget(null)
 loader.load(new URL('./art/powder.webp',import.meta.url).href,sheet=>{
  sheet.colorSpace=T.NoColorSpace;sheet.generateMipmaps=false;sheet.minFilter=T.LinearFilter
  const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{sheet:{value:sheet},part:{value:0}},vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 vUV;uniform sampler2D sheet;uniform float part;
   void main(){vec2 at=vec2(vUV.x,clamp(vUV.y,.0005,.9995)/3.);gl_FragColor=vec4(texture2D(sheet,at+vec2(0.,(2.-part)/3.)).rgb,texture2D(sheet,at).g);}`})
  pass(R,m,A);m.uniforms.part.value=1;pass(R,m,B);m.dispose();sheet.dispose()
 })
 // Mirrored clouds and jets travelling left have reversed triangle winding.
 const material=new T.ShaderMaterial({...overlay,side:T.DoubleSide,forceSinglePass:true,
  uniforms:{...light,...ground,sceneDepth:air.depth,threads:air.threads,subject:air.subject,lightA:{value:A.texture},lightB:{value:B.texture}},
  vertexShader:snowRadiance+cloudLight+`uniform sampler2D field,relief;attribute vec4 born,sent,made;
   varying vec4 tile,info,sun,lamps,beams,lampWay,beamWay,skyA,skyB,skyC;varying vec3 skyD,skyE,skyF,sunWay;
   vec2 cell(float n){return vec2(mod(n,8.),7.-floor(n/8.));}
   void main(){
    float age=seconds-born.w,t=age/sent.w,soot=step(23.5,made.z),fire=step(15.5,made.z)*(1.-soot),vapour=step(7.5,made.z)*(1.-fire),kind=mod(made.z,${atDepot?'8.':'4.'}),shoots=step(1.5,kind)*(1.-vapour),own=made.w;
    if(age<0.||t<0.||t>=1.){gl_Position=vec4(0.,2.,0.,1.);return;}
    // The air slows it down, then the wind takes over.
    float k=mix(2.5,2.16,vapour)-.76*soot,e=(1.-exp(-k*age))/k;
    vec3 wind=vec3(.61+storm*3.63,0.,.21-storm),p=born.xyz+(wind*(age-e)+sent.xyz*e)*mix(1.,.34,shoots*(1.-fire));
    p.y=born.y+sent.y*e*mix(1.,.4,shoots)+(mix(-.16,.47,vapour)+.52*soot)*(age-e);
    p.xz+=(1.-shoots)*min(1.,age)*.26*vec2(sin(age*2.7+own*40.)+.5*sin(p.y*3.+own*9.),cos(age*2.2-own*31.));
    float floor_=.714*textureLod(field,fieldUV(p.xz),0.).r+textureLod(relief,siteUV(p.xz),0.).x;p.y=max(p.y,.05)+floor_;
    vec3 middle=(viewMatrix*vec4(p,1.)).xyz;
    // A thin puff is an old one from the start, and lies flat on the ground.
    float thin=clamp(.70-made.y,.11,.58)*(1.-shoots)*(1.-vapour)*(1.-fire);
    // Billows turn slowly. Jets lie along their own way through the picture.
    float grown=mix(.36+.42*sqrt(t),.16+.40*pow(t,.75-.2*soot),vapour),turn=own*6.283+(own-.5)*age*.9,side=fract(own*7.3)<.5?-1.:1.,half_=made.x*mix(grown,.3,shoots);
    vec2 u=vec2(cos(turn),sin(turn)),v=vec2(-u.y,u.x)*side,corner=(u*position.x+v*position.y)*2.*half_*vec2(1.+.55*thin,1.-.6*thin);
    if(shoots>.5){
     vec3 go=(viewMatrix*vec4(fire>.5?vec3(-forward.x,.05,-forward.y):sent.xyz,0.)).xyz;float seen=length(go.xy)/max(.01,length(go));
     u=seen>.05?normalize(go.xy):vec2(0.,1.);side=u.x<0.?-1.:1.;v=vec2(-u.y,u.x)*side;
     corner=u*(position.x+.44)*made.x*mix(.55,1.,seen)+v*position.y*made.x*.92;
    }
    // Snow that is on its way somewhere is drawn out along the way, so that one
    // cloud runs into the next. As it slows down it rounds off.
    else{vec2 go=(viewMatrix*vec4(sent.xyz*exp(-k*age)+.6*wind,0.)).xy;float fast=length(go);go/=max(.01,fast);corner+=go*dot(corner,go)*min(1.15+.5*vapour,.17*fast);}
    vec3 at=middle+vec3(corner,0.);
    gl_Position=projectionMatrix*vec4(at,1.);
    float f=vapour>.5?5.+10.*sqrt(t):fire>.5?1.+9.*t:15.*mix(max(thin,shoots*.16),1.,t),n=floor(f),row=(vapour>.5?mod(kind,2.):kind)*16.;vec2 uv=position.xy*.985+.5;
    tile=vec4(cell(row+n)+uv,cell(row+min(15.,n+1.))+uv)*.125;
    vec3 way,keyLight,mastLight,carLight,lampsFrom,beamsFrom,q=p+(vec4(corner,0.,0.)*viewMatrix).xyz;
    vec4 near=yardAt(q);lightsAt(q,near,keyLight,mastLight,lampsFrom,carLight,beamsFrom);
    // The sky is brighter where the sun has gone down, so it is looked up in
    // the same six directions as the pictures hold.
    vec3 U=(vec4(u,0.,0.)*viewMatrix).xyz,V=(vec4(v,0.,0.)*viewMatrix).xyz,W=(vec4(0.,0.,1.,0.)*viewMatrix).xyz;
    skyA.rgb=airAround(U,q,near);skyB.rgb=airAround(-U,q,near);skyC.rgb=airAround(V,q,near);skyD=airAround(-V,q,near);skyE=airAround(W,q,near);skyF=airAround(-W,q,near);
    #define LOCAL(d) (way=(viewMatrix*vec4(d,0.)).xyz,vec3(dot(way.xy,u),dot(way.xy,v),way.z))
    sunWay=LOCAL(keyDir);
    // With the way to the masts goes how much the cloud gives way for the car,
    // and with the way to the lamps of the car how far away the car is.
    lampWay=vec4(LOCAL(lampsFrom),fire>.5?0.:vapour>.5?.55+.17*soot:.88);
    beamWay=vec4(LOCAL(beamsFrom),-(viewMatrix*vec4(center.x,.874${atLake?'+lie.z':''},center.y,1.)).z);
    // Close to the ground there is more snow smoke above, and less light.
    float open=mix(.60+.26*day,1.12,smoothstep(0.,2.,q.y-floor_))*(.94+.12*fract(own*17.));
    skyA.rgb*=open;skyB.rgb*=open;skyC.rgb*=open;skyD*=open;skyE*=open;skyF*=open;
    // With the sun goes how hot a flame is, with the masts the height over the
    // ground, where a cloud gets a soft foot.
    sun=vec4(keyLight*open,fire*pow(1.-t,1.4));lamps=vec4(mastLight*open,(q.y-floor_)/max(.10,made.x*.09)+.25);
    // With the lamps of the car goes how crumbly the cloud is. Young snow smoke
    // is full of grains, later only the finest dust is left.
    // Below zero means that it is soot.
    beams=vec4(carLight,soot>.5?-1.:(1.-vapour)*(1.-fire)*(1.-t)*(1.-t)*smoothstep(.05,.45,made.y));${atDepot?'':`
    // The thin veil at a hard contact keeps its material as it drifts.
    if(made.z>=4.&&made.z<6.){
     vec3 tint=${skogen?'vec3(.39,.30,.22)':'vec3(.77,.90,1.)'};
     skyA.rgb*=tint;skyB.rgb*=tint;skyC.rgb*=tint;skyD*=tint;skyE*=tint;skyF*=tint;
     sun.rgb*=tint;lamps.rgb*=tint;beams.rgb*=tint;
    }`}
    // Where in the threads this spot lies, in metres, so that they are as fine
    // in a large cloud as in a small one. Jets draw them out along their way.
    // It rides along with three of the colours: fifteen is all a phone has to
    // promise. The third says how much they have eaten of the cloud.
    vec2 thread=position.xy*made.x*(shoots>.5?vec2(.30,.92):vec2(1.7*grown))+vec2(own*37.,own*61.)-vec2(age*.5*shoots,0.);
    skyA.w=thread.x;skyB.w=thread.y;skyC.w=mix(mix(.62,.34,shoots),1.,t)*(1.-fire)*(1.-.52*vapour);
    float fade=smoothstep(0.,.05,t)*(vapour>.5?1.-smoothstep(.2,1.,t):fire>.5?1.-smoothstep(.72,1.,t):(1.-smoothstep(.68,1.,t))*(1.-.62*t))*smoothstep(.9,4.6,-at.z);
    info=vec4(f-n,made.y*fade,-at.z,max(.10,half_*.32));
   }`,
  fragmentShader:`${airDepth}uniform sampler2D lightA,lightB,threads;uniform vec4 subject;
   varying vec4 tile,info,sun,lamps,beams,lampWay,beamWay,skyA,skyB,skyC;varying vec3 skyD,skyE,skyF,sunWay;
   // Light from any direction, put together from the six that are stored. Snow
   // swallows next to nothing, so even the far side of a cloud is never dark.
   float six(vec3 d,vec3 a,vec3 b){vec3 w=d*d;return dot(w,mix(b,a,step(0.,d)));}
   void main(){
    // Folds and threads that are finer than the stored picture. They push it out
    // of its round shape, and eat into the cloud from its edges, more the older
    // it is.
    vec3 fine=vec3(skyA.w,skyB.w,skyC.w);vec2 fold=vec2(texture2D(threads,fine.xy*.31).r,texture2D(threads,fine.xy*.83+.37).r),push=(fold-.55)*.016*fine.z;
    vec4 a=mix(texture2D(lightA,tile.xy+push),texture2D(lightA,tile.zw+push),info.x);
    vec3 b=mix(texture2D(lightB,tile.xy+push).rgb,texture2D(lightB,tile.zw+push).rgb,info.x);
    // It bulges towards the viewer in the middle and fades where it meets the
    // ground, a wall or the car.
    float soot=step(beams.w,-.5),crumbs=max(0.,beams.w),room=sceneZ()-info.z+info.w*(.8*a.a-.1),soft=clamp(room/info.w,0.,1.)*clamp(lamps.w,0.,1.),cover,heat=sun.w;
    // The driver must be able to see the car, so what lies in front of it is
    // thinned out. subject is the frame around the car in the picture.
    vec2 off=(gl_FragCoord.xy*2./vec2(textureSize(sceneDepth,0))-subject.xy)/(subject.zw+.012);off*=off;
    // As it thins out the light goes right through.
    float mean=.45+.55*dot(a.rgb+b,vec3(.16667)),through=.42*fine.z*fine.z;
    vec3 p=mix(.40+.68*a.rgb,vec3(.78),through),n=mix(.40+.68*b,vec3(.78),through),c=(skyA.rgb*p.r+skyB.rgb*n.r+skyC.rgb*p.g+skyD*n.g+skyE*p.b+skyF*n.b)*.225;
    c+=sun.rgb*six(sunWay,p*p,n*n)*(.60+.80*pow(max(0.,-sunWay.z),4.))+lamps.rgb*(1.55*six(lampWay.xyz,p*p,n*n)+.34*mean)+beams.rgb*(.85*six(beamWay.xyz,p,n)+.25*mean);
    // Light that bounces about between the grains loses some of its colour, and
    // comes out a little bluer, as from the snow on the ground.
    c=mix(c,vec3(dot(c,vec3(.24,.69,.07))),.22)*vec3(.96,1.,1.046);
    // Powder makes the young snow smoke uneven.
    float dust=texture2D(threads,fine.xy*1.25,.7).g-.5,torn=(1.-(.62*fold.x+.38*fold.y))*1.4*fine.z,thick=clamp((a.a-torn*(1.-a.a)*.9)/(1.-.35*fine.z),0.,1.);thick*=.35+thick*(1.3-.65*thick);
    cover=min(1.,thick*info.y*soft*(1.+(.35+crumbs)*dust*1.15))*(1.-lampWay.w*(1.-smoothstep(.45,1.7,dot(off,off)))*smoothstep(-.5,.9,beamWay.w-info.z));
    c*=1.+(fold.x-.55)*.30*fine.z+(.25+crumbs)*dust*.34;
    // Soot swallows nearly all light, and most of it where it is dense. What is
    // left shows the folds.
    c*=mix(vec3(1.),vec3(.118,.108,.097)*(1.3-.8*a.a)*(.42+1.15*fold.x),soot);
    // Burning petrol: white where it is dense and young, then orange, then soot.
    if(heat>0.){float hot=heat*a.a*a.a*clamp(1.75-1.5*mean,.25,1.);gl_FragColor=vec4(vec3(17.,8.,3.)*pow(vec3(hot),vec3(1.25,1.9,3.))*info.y*soft,cover*.30*(1.-heat));return;}
    gl_FragColor=vec4(c*cover,cover);
   }`})
 let now=0,shot=0
 function shelf(most,order){
  const store=new T.InstancedInterleavedBuffer(new Float32Array(most*CLOUD),CLOUD,1).setUsage(T.DynamicDrawUsage),data=store.array,geo=new T.InstancedBufferGeometry()
  geo.index=quad.index;geo.setAttribute('position',quad.attributes.position)
  // Place and time of birth. Speed and length of life. Size, strength, picture
  // (0 and 1 billow, 2 and 3 shoot, 4 and 5 drift just above gravel or ice,
  // 8 more for vapour, 16 more for fire, 24 more for soot) and a number of its own.
  for(const [i,name] of ['born','sent','made'].entries())geo.setAttribute(name,new T.InterleavedBufferAttribute(store,4,i*4))
  geo.instanceCount=most
  const batch=new T.Mesh(geo,material);batch.frustumCulled=false;batch.renderOrder=order;air.scene.add(batch)
  let head=0,fresh=0,until=-1
  // Only what has been born since the last picture is sent over.
  store.onUpload(()=>{fresh=0})
  function clear(){data.fill(-1e6);head=0;fresh=most;until=-1;batch.visible=false}
  clear()
  return {clear,
   // Old clouds lie nearest to the camera behind the car, so new ones are filled
   // in from the end and drawn first.
   add(x,y,z,vx,vy,vz,life,strength,size,kind){
    head=(head+most-1)%most;const i=head*CLOUD;fresh=min(most,fresh+1);until=max(until,now+life)
    data[i]=x;data[i+1]=y;data[i+2]=z;data[i+3]=now;data[i+4]=vx;data[i+5]=vy;data[i+6]=vz;data[i+7]=life
    data[i+8]=size;data[i+9]=strength;data[i+10]=kind;data[i+11]=(shot*.618034)%1
   },
   send(){
    batch.visible=until>now
    if(!fresh)return
    store.clearUpdateRanges();const n=min(fresh,most-head);store.addUpdateRange(head*CLOUD,n*CLOUD);if(fresh>n)store.addUpdateRange(0,(fresh-n)*CLOUD)
    store.needsUpdate=true
   }
  }
 }
 // Soot is drawn after all the white, or a diesel that slides would hide its
 // own smoke behind the snow that the wheels throw up.
 const white=shelf(coarse?560:900,2),black=shelf(coarse?170:260,2.5),both=[white,black]
 return {
  spawn(vapour,x,y,z,vx,vy,vz,life,strength,size,kind=shot&1){
   shot++;(vapour&&kind>15?black:white).add(x,y,z,vx,vy,vz,life,strength,size,kind+(vapour?8:0))
  },
  update(time){now=time;for(const s of both)s.send()},
  clear(){for(const s of both)s.clear()}
 }
}

// The same for the processor, which draws plain round clouds.
export function makeMist(light){
 const count=310;let seed=910,random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 const pool=Array.from({length:count},()=>({position:new T.Vector3(),v:new T.Vector3(),life:0}))
 let head=0
 function spawn(steam,x,y,z,vx,vy,vz,lifetime,strength,span,kind=0){
  const p=pool[head++%count]
  p.position.set(x,y,z);p.v.set(vx,vy,vz);p.life=p.total=lifetime;p.steam=steam;p.soot=steam&&kind>15;p.chips=!steam&&(kind===4||kind===5);p.base=strength;p.size=span;p.angle=random()*6.28
 }
 function update(dt,x,z,sn,cs,brake){
  for(const p of pool){
   if(p.life<=0||(p.life-=dt)<=0)continue
   const steam=p.steam,t=1-p.life/p.total,age=t*p.total,r=p.position,v=p.v,drag=exp(-dt*(steam?2.16:2.55)),wind=light.storm.value,swirl=steam?.45:1.55
   const WX=.61+wind*3.63+swirl*sin(age*4.26+p.angle),WZ=.21-wind+swirl*cos(age*3.15-p.angle)
   v.x=WX+(v.x-WX)*drag;v.z=WZ+(v.z-WZ)*drag
   v.y=steam?lerp(v.y,.416+.19*t,1-drag):v.y*drag+(.41*sin(age*7+p.angle)-.4)*dt
   r.addScaledVector(v,dt);r.y=max(.077,r.y)
   p.radius=p.size*(steam?.075+.82*t**.7:.15+1.0*sqrt(t))
   p.alpha=p.base*(1-t)**(steam?1.82:1.4)*min(1,.32+age*18)
   const fx=(r.x-x)*cs-(r.z-z)*sn,fz=(r.x-x)*sn+(r.z-z)*cs,warm=masts.some(([a,b])=>hypot(r.x-a,r.z-b)<13),tail=fz>2&&fz<4.2&&abs(fx)<1.64&&r.y<1.4
   p.shade=p.soot?'#1b1916':tail&&brake?'#ff5a37':tail&&light.back.value?'#fffbd8':p.chips?(skogen?'#92816e':'#aed3e9'):warm?'#ffd3a0':fz< -2&&abs(fx)<2.1?'#fff3c9':'#c6daed'
  }
 }
 return {pool,spawn,update,clear(){for(const p of pool)p.life=0;head=0}}
}

// Lumps that have come to rest beside the tracks. They stay until newer ones
// need their places. Each knows when it lands and is not seen before that.
export function makeCrumbs({scene,light,focal,most}){
 const store=new T.InterleavedBuffer(new Float32Array(most*4).fill(1e9),4).setUsage(T.DynamicDrawUsage),data=store.array,geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.InterleavedBufferAttribute(store,3,0));geo.setAttribute('lands',new T.InterleavedBufferAttribute(store,1,3))
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...light,focalPx:focal},vertexShader:snowRadiance+crumbVertex,fragmentShader:crumbFragment})
 const points=new T.Points(geo,material);points.layers.set(1);points.frustumCulled=false;points.renderOrder=2;points.visible=false;geo.setDrawRange(0,0);scene.add(points)
 let head=0,full=0
 return {
  drop(x,y,z,when){
   const i=head*4;data[i]=x;data[i+1]=y;data[i+2]=z;data[i+3]=when
   store.addUpdateRange(i,4);store.needsUpdate=true
   head=(head+1)%most;full=max(full,head||most);geo.setDrawRange(0,full);points.visible=true
  },
  clear(){head=full=0;geo.setDrawRange(0,0);points.visible=false}
 }
}
