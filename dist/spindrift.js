import {atDepot} from './bana.js'
import * as T from './three.module.js'
import {snowRadiance} from './snowlight.js'
import {airDepth,overlay} from './air.js'

// Snow that the wind lifts: long, low ribbons that chase each other over the
// ground around the car, gusts that blow off roofs and banks, and warm air
// from the fans on the roof. One instanced draw without any work per frame.
export function windSheets({scene,depth},light,firn,field,coarse){
 const seeds=[]
 let state=3451
 const random=()=>(state=(1664525*state+1013904223)>>>0)/4294967296
 // x, z, phase and kind: 0–1 ribbon, 1–2 heat, 2–3 gust off the roof, 3–4 a
 // curtain of snow that a storm drags through the air.
 if(atDepot)for(const [x,z] of [[-8,-82],[-5,-82],[14,-81.4],[30.5,-81],[33.4,-81],[46,-81.6],[48.6,-81.6],[66,-84]])for(let k=0;k<7;k++)seeds.push(x,z,(k+random()*.81)/7,1+random()*.99)
 if(atDepot)for(let i=0;i<(coarse?16:30);i++)seeds.push(-15+88*random(),-75.6,random(),2+random()*.99)
 for(let i=0;i<(coarse?90:170);i++)seeds.push(random()*130,random()*130,random(),random()*.96)
 for(let i=0;i<(coarse?22:40);i++)seeds.push(random()*90,random()*90,random(),3+random()*.96)
 const plane=new T.PlaneGeometry(1,1),geo=new T.InstancedBufferGeometry()
 geo.index=plane.index;geo.setAttribute('position',plane.attributes.position)
 geo.setAttribute('germ',new T.InstancedBufferAttribute(new Float32Array(seeds),4))
 geo.instanceCount=seeds.length/4
 const mat=new T.ShaderMaterial({
  ...overlay,uniforms:{...light,noiseMap:{value:firn},field:{value:field},sceneDepth:depth},
  vertexShader:`${snowRadiance}
   uniform sampler2D field;uniform float cloudCover;
   attribute vec4 germ;
   varying vec4 mist;
   varying vec2 uv0,flow,reach;varying float veil;
   void main(){
    float kind=floor(germ.w),r=fract(germ.w),heat=step(.5,kind)*step(kind,1.5),roof=step(1.5,kind),curtain=step(2.5,kind);
    float gust=.5+.5*sin(seconds*.37+germ.x*.05)*sin(seconds*.23+germ.y*.04+r*3.);
    float t=fract(germ.z+seconds*(heat>.5?.134+r*.027:curtain>.5?.17+.08*r:roof>.5?.21+.1*r:.095+storm*.12)),wind=.81+2.6*storm;
    vec2 p=germ.xy,size;float y,alpha;
    if(heat>.5){
     p.x+=t*(.48+r*.24)+t*t*(wind*9.+r*5.)+.63*t*sin(t*8.+r*9.);
     p.y+=t*(3.*r-1.6)+.4*sin(t*7.);
     y=9.4+5.73*t+(r-.5)*t;
     size=vec2(1.14+t*(4.81+r*3.25),1.31+4.*t);
     alpha=.2*(1.-t)*(1.-t*.62);
    }else if(curtain>.5){
     p=cameraPosition.xz-45.+mod(p+vec2(5.8,-1.5)*storm*seconds*(.8+.4*r)-cameraPosition.xz+45.,90.);
     y=1.6+3.2*r;size=vec2(15.+13.*r,6.+4.*r);
     // Gone before it leaves the square on one side and comes back on the other.
     alpha=.34*max(0.,storm*1.3-.3)*(.35+.65*gust)*(1.-smoothstep(31.,44.,max(abs(p.x-cameraPosition.x),abs(p.y-cameraPosition.z))));
    }else if(roof>.5){
     // A veil slides over the edge and falls while it spreads.
     p.x+=t*(3.+6.*wind*.4);p.y+=t*(2.6+2.*r);
     y=8.5+.5*t-6.8*t*t;size=vec2(2.6+4.*t+2.*r,.7+3.4*t);
     alpha=(.05+.34*storm)*smoothstep(.55,.95,gust+storm*.3)*(1.-t*.6);
    }else{
     ${atDepot?`
     p=cameraPosition.xz-65.+mod(p+vec2(seconds*(2.2+5.*storm),seconds*.4)-cameraPosition.xz+65.,130.);
     y=.07+.714*texture2D(field,fieldUV(p)).r+t*.2*(1.+storm);
     size=vec2(6.5+r*9.,.26+.42*r+.5*storm);
     alpha=(.05+.23*storm)*(.35+.65*gust);`:`
     // Keep some of the ribbons close enough to see the snow lift off a bank.
     // The same wind drives the thin streaks on the ground in air.js.
     const vec2 way=vec2(.963,.27);
     float span=gl_InstanceID%2==0?32.5:65.;
     p=cameraPosition.xz-span+mod(p+way*seconds*(2.6+6.*storm)*(.89+.22*r)-cameraPosition.xz+span,2.*span);
     // A short trail of powder hangs in the lee of the crest, then settles.
     float h=.714*texture2D(field,fieldUV(p)).r;
     float up=.714*texture2D(field,fieldUV(p-.65*way)).r;
     float tail=.714*texture2D(field,fieldUV(p-1.42*way)).r;
     float carried=max(h,max(.86*up,.58*tail)),lee=smoothstep(.03,.24,carried-h);
     float loose=smoothstep(.015,.16,carried),openSky=texture2D(yardMap,siteUV(p)).a;
     float across=abs(dot(way,vec2(viewMatrix[0].x,viewMatrix[2].x)));
     y=carried+.055+t*(.09+.13*storm+.09*lee);
     size=vec2((4.8+r*6.)*(.44+.56*across),.21+.23*r+.23*storm+.18*lee);
     alpha=(.052+.22*storm)*(.35+.65*gust)*(.32*storm+.65*loose+.64*lee)*(.42+.58*openSky);
     alpha*=1.-smoothstep(.74*span,span,length(p-cameraPosition.xz));`}
    }
    vec4 mv=viewMatrix*vec4(p.x,y,p.y,1.);
    float d=-mv.z,close=curtain>.5?smoothstep(5.,16.,d):smoothstep(3.,13.,d);
    float fade=smoothstep(.0,.115,t)*(1.-smoothstep(.64,1.,t));
    float far=1.-smoothstep(kind>.5?110.:46.,kind>.5?190.:66.,length(cameraPosition.xz-p));
    mist=vec4(scatterAt(vec3(p.x,y,p.y),.5)*.95,alpha*fade*close*far);
    mv.xy+=position.xy*size;reach=vec2(-mv.z,size.y*(curtain>.5?.7:.45));veil=curtain;
    gl_Position=projectionMatrix*mv;
    if(mist.a<.0005)gl_Position=vec4(0.,2.,0.,1.);
    uv0=position.xy;flow=curtain>.5?vec2(r*7.-seconds*.16,germ.z*5.+seconds*.05):vec2(r+t*.135,germ.z-t*.156);
   }`,
  fragmentShader:`${airDepth}
   uniform sampler2D noiseMap;
   varying vec2 uv0,flow,reach;varying float veil;
   varying vec4 mist;
   void main(){
    // Curtains are combed by the wind, along the way the flakes fall.
    vec2 q=veil>.5?vec2(uv0.x*.5+uv0.y*.3,(uv0.y-uv0.x*.42)*1.5):uv0;
    float v=texture2D(noiseMap,flow+q*.329).b;
    float w=texture2D(noiseMap,flow*.738+q*.115).b;
    float shape=max(0.,1.-4.*dot(uv0,uv0));
    float a=mist.a*shape*shape*smoothstep(.165,.686,.41*v+.59*w)*clamp((sceneZ()-reach.x)/reach.y+.5,0.,1.);
    gl_FragColor=vec4(mist.rgb*a,a);
   }`
 })
 const clouds=new T.Mesh(geo,mat)
 clouds.frustumCulled=false;clouds.renderOrder=1
 scene.add(clouds)
}
