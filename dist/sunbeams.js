import * as T from './three.module.js'

// Where the sun gets in between the trees it lights up the frost in the air.
// Every beam is one soft strip that lies along the light and turns its flat
// side to the eye. They stand still, so they cost no work between pictures.
export function sunbeams({scene,uniforms,lines,at,coarse}){
 let seed=7741;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const germ=[],step=coarse?30:17
 for(const {line,kind} of lines){
  if(kind==='trail')continue
  let left=step*rand()
  for(let i=1;i<line.length;i++){
   const [a,b,w]=line[i-1],[c,d]=line[i],l=Math.hypot(c-a,d-b)
   for(;left<l;left+=step*(.4+1.2*rand())){
    const t=left/l,o=(rand()<.5?-1:1)*(w*.5*rand()+3.2*rand()),x=a+(c-a)*t+(d-b)/l*o,z=b+(d-b)*t-(c-a)/l*o
    germ.push(x,at(x,z),z,rand())
   }
   left-=l
  }
 }
 if(!germ.length)return null
 const g=new T.InstancedBufferGeometry,plane=new T.PlaneGeometry(1,1);g.index=plane.index;g.setAttribute('position',plane.attributes.position)
 g.setAttribute('germ',new T.InstancedBufferAttribute(new Float32Array(germ),4));g.instanceCount=germ.length/4
 const {keyDir,keyTint,cloudCover,storm,seconds}=uniforms,m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{keyDir,keyTint,cloudCover,storm,seconds},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:`attribute vec4 germ;uniform vec3 keyDir,keyTint;uniform float cloudCover,storm;varying vec2 at;varying vec3 glow;varying float own;
  void main(){
   at=position.xy*2.;own=germ.w;
   float high=clamp(keyDir.y,.06,1.),far=min(26.,9./high),wide=.5+1.9*germ.w*germ.w;
   vec3 foot=germ.xyz,mid=foot+keyDir*far*.5,eye=mid-cameraPosition;float d=length(germ.xz-cameraPosition.xz);
   // Seen against the light they are many times brighter.
   float ahead=max(0.,dot(normalize(eye),keyDir)),show=(.10+1.5*ahead*ahead*ahead)*smoothstep(.02,.12,keyDir.y)*(1.-.85*cloudCover)*(1.-storm)*smoothstep(3.,14.,d)*(1.-smoothstep(58.,96.,d));
   glow=keyTint*show*(.12+.15*fract(germ.w*7.3));
   vec3 side=normalize(cross(keyDir,eye)),p=mid+keyDir*position.y*far+side*position.x*wide*2.;
   gl_Position=show>.004?projectionMatrix*viewMatrix*vec4(p,1.):vec4(0.,0.,2.,1.);
  }`,
  fragmentShader:`varying vec2 at;varying vec3 glow;varying float own;uniform float seconds;
  void main(){
   float x=at.x,edge=(1.-x*x);edge*=edge;
   float streak=.72+.28*sin(x*9.+own*40.)*sin(x*23.+own*17.+seconds*.05);
   float along=smoothstep(-1.,-.55,at.y)*(1.-smoothstep(.1,1.,at.y));
   gl_FragColor=vec4(glow*edge*streak*along,1.);
  }`}))
 m.frustumCulled=false;m.matrixAutoUpdate=false;m.userData.noBatch=true;m.layers.set(1);m.renderOrder=3;scene.add(m)
 return m
}
