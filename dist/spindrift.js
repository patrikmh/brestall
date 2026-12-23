import * as T from './three.module.js'
import {snowRadiance} from './snowlight.js'

// Snow that the wind lifts: long, low ribbons that chase each other over the
// ground around the car, gusts that blow off roofs and banks, and warm air
// from the fans on the roof. One instanced draw without any work per frame.
export function windSheets(scene,light,firn,field,coarse){
 const seeds=[]
 let state=3451
 const random=()=>(state=(1664525*state+1013904223)>>>0)/4294967296
 // x, z, phase and kind: 0–1 ribbon, 1–2 heat, 2–3 gust off the roof.
 for(const [x,z] of [[-8,-82],[-5,-82],[14,-81.4],[30.5,-81],[33.4,-81],[46,-81.6],[48.6,-81.6],[66,-84]])for(let k=0;k<7;k++)seeds.push(x,z,(k+random()*.81)/7,1+random()*.99)
 for(let i=0;i<(coarse?16:30);i++)seeds.push(-15+88*random(),-75.6,random(),2+random()*.99)
 for(let i=0;i<(coarse?90:170);i++)seeds.push(random()*130,random()*130,random(),random()*.96)
 const plane=new T.PlaneGeometry(1,1),geo=new T.InstancedBufferGeometry()
 geo.index=plane.index;geo.setAttribute('position',plane.attributes.position)
 geo.setAttribute('germ',new T.InstancedBufferAttribute(new Float32Array(seeds),4))
 geo.instanceCount=seeds.length/4
 const mat=new T.ShaderMaterial({
  uniforms:{...light,noiseMap:{value:firn},field:{value:field}},
  transparent:true,depthTest:true,depthWrite:false,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:`${snowRadiance}
   uniform sampler2D field;uniform float cloudCover;
   attribute vec4 germ;
   varying vec4 mist;
   varying vec2 uv0,flow;
   void main(){
    float kind=floor(germ.w),r=fract(germ.w),heat=step(.5,kind)*step(kind,1.5),roof=step(1.5,kind);
    float gust=.5+.5*sin(seconds*.37+germ.x*.05)*sin(seconds*.23+germ.y*.04+r*3.);
    float t=fract(germ.z+seconds*(heat>.5?.134+r*.027:roof>.5?.21+.1*r:.095+storm*.12)),wind=.81+2.6*storm;
    vec2 p=germ.xy,size;float y,alpha;
    if(heat>.5){
     p.x+=t*(.48+r*.24)+t*t*(wind*9.+r*5.)+.63*t*sin(t*8.+r*9.);
     p.y+=t*(3.*r-1.6)+.4*sin(t*7.);
     y=9.4+5.73*t+(r-.5)*t;
     size=vec2(1.14+t*(4.81+r*3.25),1.31+4.*t);
     alpha=.2*(1.-t)*(1.-t*.62);
    }else if(roof>.5){
     // A veil slides over the edge and falls while it spreads.
     p.x+=t*(3.+6.*wind*.4);p.y+=t*(2.6+2.*r);
     y=8.5+.5*t-6.8*t*t;size=vec2(2.6+4.*t+2.*r,.7+3.4*t);
     alpha=(.05+.34*storm)*smoothstep(.55,.95,gust+storm*.3)*(1.-t*.6);
    }else{
     // The ribbons live in a square that is always centred on the camera.
     p=cameraPosition.xz-65.+mod(p+vec2((seconds*(2.2+5.*storm)+t*0.),seconds*.4)-cameraPosition.xz+65.,130.);
     y=.07+.714*texture2D(field,fieldUV(p)).r+t*.2*(1.+storm);
     size=vec2(6.5+r*9.,.26+.42*r+.5*storm);
     alpha=(.05+.23*storm)*(.35+.65*gust);
    }
    vec4 mv=viewMatrix*vec4(p.x,y,p.y,1.);
    float d=-mv.z,close=smoothstep(3.,13.,d);
    float fade=smoothstep(.0,.115,t)*(1.-smoothstep(.64,1.,t));
    float far=1.-smoothstep(kind>.5?110.:46.,kind>.5?190.:66.,length(cameraPosition.xz-p));
    mist=vec4(scatterAt(vec3(p.x,y,p.y),.5)*.95,alpha*fade*close*far);
    mv.xy+=position.xy*size;
    gl_Position=projectionMatrix*mv;
    if(mist.a<.0005)gl_Position=vec4(0.,2.,0.,1.);
    uv0=position.xy;flow=vec2(r+t*.135,germ.z-t*.156);
   }`,
  fragmentShader:`
   uniform sampler2D noiseMap;
   varying vec2 uv0,flow;
   varying vec4 mist;
   void main(){
    float v=texture2D(noiseMap,flow+uv0*.329).b;
    float w=texture2D(noiseMap,flow*.738+uv0*.115).b;
    float shape=max(0.,1.-4.*dot(uv0,uv0));
    float a=mist.a*shape*shape*smoothstep(.165,.686,.41*v+.59*w);
    gl_FragColor=vec4(mist.rgb*a,a);
   }`
 })
 const clouds=new T.Mesh(geo,mat)
 clouds.frustumCulled=false;clouds.layers.set(1);clouds.renderOrder=3;clouds.userData.noBatch=true
 scene.add(clouds)
}

// Loose grains hang in the air over the snow. Standing still they are hardly
// seen. At speed they become short streaks that rush past the camera, longest
// at the edges of the picture and thickest just above the ground. They stay
// where they are in the world, so what they show is how fast the car moves.
export function rushingGrains(scene,light,coarse){
 const count=coarse?360:540,seeds=new Float32Array(count*4)
 let state=7717
 const random=()=>(state=(1664525*state+1013904223)>>>0)/4294967296
 for(let i=0;i<seeds.length;i++)seeds[i]=random()
 const plane=new T.PlaneGeometry(1,1),geo=new T.InstancedBufferGeometry()
 geo.index=plane.index;geo.setAttribute('position',plane.attributes.position)
 geo.setAttribute('germ',new T.InstancedBufferAttribute(seeds,4));geo.instanceCount=count
 const rush={value:new T.Vector4()},eyes={value:new T.Vector2()}
 const mat=new T.ShaderMaterial({
  uniforms:{...light,rush,eyes},transparent:true,depthWrite:false,
  vertexShader:`${snowRadiance}
   uniform vec4 rush;uniform vec2 eyes;attribute vec4 germ;varying vec4 tone;varying vec2 along;
   void main(){
    // The box is 24 metres wide and lies mostly ahead of the camera.
    vec2 middle=cameraPosition.xz+eyes*8.;
    vec3 p=vec3(middle.x,.06+3.3*germ.y*germ.y,middle.y);
    p.xz+=mod(germ.xz*24.+vec2(seconds*(.5+storm*3.),seconds*.21*germ.w)-middle,24.)-12.;
    float edge=1.-smoothstep(8.,12.,max(abs(p.x-middle.x),abs(p.z-middle.y)));
    // From where the grain was a moment ago to where it is now, as seen by
    // a camera that travels with the car.
    vec4 a=viewMatrix*vec4(p,1.),b=viewMatrix*vec4(p-vec3(rush.x,0.,rush.y)*rush.z*(.6+.8*germ.w),1.);
    a.z=min(a.z,-.35);b.z=min(b.z,-.35);
    vec4 from=projectionMatrix*a,to=projectionMatrix*b;
    float wide=projectionMatrix[1][1]/projectionMatrix[0][0];
    vec2 s=(to.xy/to.w-from.xy/from.w)*vec2(wide,1.);float len=length(s);
    vec2 dir=len>.00001?s/len:vec2(0.,1.),side=vec2(-dir.y,dir.x);
    vec4 at=mix(from,to,position.y+.5);
    float size=max(.0016,(.004+.0085*germ.w*germ.w)*projectionMatrix[1][1]/at.w);
    at.xy+=(side*position.x*size*2.+dir*position.y*size*2.)/vec2(wide,1.)*at.w;
    gl_Position=at;along=position.xy*2.;
    float close=smoothstep(.7,2.2,-a.z)*(1.-smoothstep(9.,17.,-a.z));
    // The same light spread over a longer streak makes it fainter.
    float faint=mix(1.,size*2./(size*2.+len),.55);
    tone=vec4(min(vec3(2.6),scatterAt(p,.1)*1.25),min(1.,rush.w*edge*close*faint*(.8+.9*germ.w)));
    if(tone.a<.004)gl_Position=vec4(0.,2.,0.,1.);
   }`,
  fragmentShader:`varying vec4 tone;varying vec2 along;
   void main(){float a=(1.-along.x*along.x)*(1.-along.y*along.y*along.y*along.y);gl_FragColor=vec4(tone.rgb,tone.a*a);}`
 })
 const mesh=new T.Mesh(geo,mat)
 mesh.frustumCulled=false;mesh.layers.set(1);mesh.renderOrder=4;mesh.userData.noBatch=true;mesh.visible=false
 scene.add(mesh)
 // Velocity over the ground, how the camera is turned and how strongly the
 // player wants to feel the speed (0 switches the streaks off). They are drawn
 // unseen in the menu, so that nothing has to be prepared at the first start.
 let first=3
 return (vx,vz,view,stretch)=>{
  const speed=Math.hypot(vx,vz),t=Math.min(1,Math.max(0,(speed-2.5)/8))
  rush.value.set(vx,vz,.026,t*(2-t)*Math.min(1.25,stretch*1.3)*.8)
  eyes.value.set(-Math.sin(view),-Math.cos(view))
  mesh.visible=rush.value.w>.01||first-->0
 }
}
