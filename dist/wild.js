import * as T from './three.module.js'
import {inflate} from './inflate.js'
import {siteGLSL} from './site.js'
import {hazeGLSL,skyLightGLSL,keyGLSL} from './daylight.js'
import {carLightGLSL} from './snowfield.js'

// Animals and people. Their bodies are carved in advance by native/wild and lie
// packed in art/wild.bin. Here they get bones, a coat that takes the light of
// the yard, and a soft shadow below them.
const loaded=globalThis.document?fetch(new URL('./art/wild.bin',import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&read(new Uint8Array(b))).catch(e=>{console.warn('The animals could not be loaded',e);return null}):null
export const cast=()=>loaded

export function read(packed){
 const b=inflate(packed),start=4+(b[0]|b[1]<<8|b[2]<<16|b[3]<<24),models=JSON.parse(new TextDecoder().decode(b.subarray(4,start)))
 const wide=(at,n,scale)=>{const o=new Float32Array(n);let q=0;for(let i=0;i<n;i++){const v=b[start+at+i]|b[start+at+n+i]<<8;q+=v&1?-(v+1>>1):v>>1;o[i]=q*scale}return o},slim=(at,n)=>b.subarray(start+at,start+at+n)
 for(const m of models)m.levels=m.levels.map(l=>{
  const {n}=l,p=l.p.map(at=>wide(at,n,2e-4)),q=l.q.map(at=>slim(at,n)),c=l.c.map(at=>slim(at,n)),place=new Float32Array(n*3),face=new Int8Array(n*4),coat=new Uint8Array(n*4),limb=new Uint8Array(n*4),s=slim(l.s,n),a=slim(l.a,n),w=slim(l.w,n),[b0,b1]=l.b.map(at=>slim(at,n)),index=new Uint16Array(l.i)
  for(let i=0;i<n;i++){for(let k=0;k<3;k++){place[i*3+k]=p[k][i];face[i*4+k]=q[k][i]<<24>>24;coat[i*4+k]=c[k][i]}coat[i*4+3]=s[i];limb.set([b0[i],b1[i],w[i],a[i]],i*4)}
  for(let i=0,top=-1;i<l.i;i++){const d=b[start+l.f+i]|b[start+l.f+l.i+i]<<8;if(!d)top++;index[i]=d?top+1-d:top}
  return {n,place,face,coat,limb,index}
 })
 return Object.fromEntries(models.map(m=>[m.name,m]))
}
const shapes=new Map
function shape(l){
 if(!shapes.has(l)){
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(l.place,3));g.setAttribute('normal',new T.BufferAttribute(l.face,4,true));g.setAttribute('coat',new T.BufferAttribute(l.coat,4,true));g.setAttribute('limb',new T.BufferAttribute(l.limb,4));g.setIndex(new T.BufferAttribute(l.index,1));
  // Room for every pose, so that nobody disappears at the edge of the picture.
  g.computeBoundingSphere();g.boundingSphere.radius*=1.45;shapes.set(l,g)
 }
 return shapes.get(l)
}
// streak: hairs per metre. frosted: how much snow lies on the back. bare: how
// far forwards it does, since a warm nose stays clean.
function hide({bones,uniforms,own,coarse}){
 return new T.ShaderMaterial({uniforms:{...uniforms,...own},defines:coarse?{COARSE_LIGHT:1}:{},
  vertexShader:`attribute vec4 coat,limb;uniform mat4 joints[${bones}];varying vec3 at,n,rest,restN;varying vec4 fur;varying float open;
  void main(){
   float k=limb.z/255.;mat4 m=joints[int(limb.x+.5)]*k+joints[int(limb.y+.5)]*(1.-k);
   vec4 q=modelMatrix*(m*vec4(position,1.));at=q.xyz;n=mat3(modelMatrix)*(mat3(m)*normal);rest=position;restN=normal;fur=vec4(coat.rgb*coat.rgb,coat.a);open=limb.w/255.;
   gl_Position=projectionMatrix*viewMatrix*q;
  }`,
  fragmentShader:`varying vec3 at,n,rest,restN;varying vec4 fur;varying float open;
  uniform sampler2D yardMap;uniform float day,skyGain,fogDensity,streak,frosted,bare,glowing;uniform vec3 lampTint,shopTint,coldTint;
  ${siteGLSL}${hazeGLSL}${skyLightGLSL}${keyGLSL}${carLightGLSL}
  float dot_(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
  float soft(vec3 p){vec3 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(mix(dot_(i),dot_(i+vec3(1.,0.,0.)),f.x),mix(dot_(i+vec3(0.,1.,0.)),dot_(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(dot_(i+vec3(0.,0.,1.)),dot_(i+vec3(1.,0.,1.)),f.x),mix(dot_(i+vec3(0.,1.,1.)),dot_(i+1.),f.x),f.y),f.z);}
  void main(){
   vec3 N=normalize(n),V=normalize(cameraPosition-at),c=fur.rgb;float hair=fur.a,pixel=length(fwidth(rest)),fine=1.-smoothstep(.25/streak,1.1/streak,pixel);
   bool lamp=hair>.33&&hair<.37&&c.r>.9,eye=hair<.01;
   // Hairs lie downwards and backwards, so they are long in that direction.
   vec3 grain=vec3(rest.x,rest.y*.24+rest.z*.10,rest.z*.62-rest.y*.22);
   float h=soft(grain*streak),tuft=soft(grain*streak*.17+7.);
   if(!lamp&&!eye){
    c*=mix(1.,.62+.76*h,hair*fine*.8)*mix(1.,.78+.44*tuft,hair*.7);
    N=normalize(N+(vec3(h,soft(grain*streak+19.),soft(grain*streak+41.))-.5)*.55*hair*fine+(vec3(tuft,soft(grain*streak*.17+29.),tuft)-.5)*.30*hair);
    float lie=smoothstep(.55,.92,restN.y+.25*(tuft-.5))*smoothstep(.62-.5*frosted,.80-.35*frosted,tuft*.6+h*.25+.2*open)*frosted*(1.-.72*smoothstep(bare,bare+.12,rest.z));
    c=mix(c,vec3(.78,.82,.87),lie);
   }
   vec4 ground=texture2D(yardMap,siteUV(at.xz));ground.rgb*=ground.rgb*2.;
   float seen=open*mix(ground.a,1.,.45),face=dot(N,keyDir),wrap=.10+.13*hair;
   vec3 spill=lampTint*ground.r+shopTint*ground.g+coldTint*ground.b;
   vec3 l=skyLight(N)*skyGain*seen+keyTint*max(0.,(face+wrap)/(1.+wrap))*yardShade(at,N)*(.35+.65*open)+spill*(.42+.40*N.y)*(.4+.6*open)*.9+headlamps(at,N,.10+.25*hair,day)*(.55+.45*open)*(1.+.8*hair)+taillamps(at,N,day)+blaze(at,N);
   vec3 col=c*l;
   // The tips of the coat catch the light behind the animal.
   float rim=pow(1.-clamp(dot(normalize(n),V),0.,1.),3.);
   col+=(skyLight(-V*vec3(1.,.2,1.)+vec3(0.,.4,0.))*skyGain*.16+keyTint*pow(max(0.,dot(-V,keyDir)),3.)*.55)*rim*hair*open*(.10+c*2.2);
   if(eye){
    vec3 r=reflect(-V,N);col=skyLight(r)*skyGain*(.05+.30*rim)+vec3(.010,.008,.006);
    // Eyes send the headlamps straight back to the driver.
    vec3 toCar=normalize(vec3(pos.x,.75,pos.y)-at);vec2 off=at.xz-pos;float away=length(off);
    col+=vec3(1.1,1.5,.95)*smoothstep(.93,.998,dot(toCar,V))*smoothstep(.30,.75,dot(N,toCar))*smoothstep(.55,.9,dot(off/max(.01,away),dir))*(1.4+5.4*mainBeam)*(1.-.92*day)/(1.+away*away*.0009);
   }
   if(lamp)col=vec3(7.,3.6,1.1)*glowing;
   vec3 ray=at-cameraPosition;float f=length(ray)*fogDensity;
   gl_FragColor=vec4(mix(col,hazeAt(ray),1.-exp(-f*f)),1.);
  }`})
}
let blob=null
// One creature. pose(bone,x,y,z) turns a joint; lift moves the whole body.
export function puppet({model,scene,uniforms,coarse,scale=1,streak=70,frosted=.4,bare=9,shadow=[1.2,2.4],canvas}){
 const id=Object.fromEntries(model.bones.map(([n],i)=>[n,i])),count=model.bones.length,joints=Array.from({length:count},()=>new T.Matrix4),turn=Array.from({length:count},()=>new T.Euler(0,0,0,'YXZ')),lift=new T.Vector3
 const own={joints:{value:joints},streak:{value:streak},frosted:{value:frosted},bare:{value:bare},glowing:{value:1}},material=hide({bones:count,uniforms,own,coarse}),root=new T.Group,meshes=model.levels.map((l,i)=>{const m=new T.Mesh(shape(l),material);m.userData.noBatch=true;m.visible=!i;root.add(m);return m})
 root.scale.setScalar(scale);root.rotation.order='YXZ';scene.add(root)
 blob??=canvas(64,64,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);for(const [t,v] of [[0,.85],[.35,.62],[.7,.2],[1,0]])g.addColorStop(t,`rgba(255,255,255,${v})`);c.fillStyle=g;c.fillRect(0,0,w,h)})
 const under=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:blob,color:0x070d18,transparent:true,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}))
 under.scale.set(shadow[0],1,shadow[1]);under.position.y=.025;under.userData.noBatch=true;under.layers.set(1);root.add(under)
 const R=new T.Matrix4,P=new T.Matrix4
 function settle(){
  model.bones.forEach(([,parent,[x,y,z]],i)=>{
   const m=joints[i].makeTranslation(x+(i?0:lift.x),y+(i?0:lift.y),z+(i?0:lift.z)).multiply(R.makeRotationFromEuler(turn[i])).multiply(P.makeTranslation(-x,-y,-z));if(parent>=0)m.premultiply(joints[parent])
  })
 }
 settle()
 return {root,id,turn,lift,own,under,meshes,settle,at(name){return turn[id[name]]},
  // Where a point on a bone is in the world.
  where(name,p,out=new T.Vector3){return out.set(...p).applyMatrix4(joints[id[name]]).multiplyScalar(scale).applyEuler(root.rotation).add(root.position)},
  show(d){const far=d>(coarse?22:38);meshes[0].visible=!far;meshes[1].visible=far}}
}
