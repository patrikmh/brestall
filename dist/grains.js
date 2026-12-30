import * as T from './three.module.js'
import {depthGLSL} from './air.js'
import {gradeGLSL} from './film.js'
import {snowRadiance,chunkGLSL} from './snowlight.js'
import {skogen,atDepot} from './bana.js'

// Things in front of the finished picture: falling flakes, loose grains that
// rush past and the crumbs and lumps that the tyres throw. They are drawn last,
// straight on the screen, so they stay sharp whatever happens to the picture
// behind them. Each one is stretched along the way it has moved while the
// shutter was open, seen from a camera that moves as well.
const above=`
uniform vec4 glide;uniform float focal,shutterTime,softness,cabin;uniform vec2 screen;${depthGLSL}${gradeGLSL}
varying vec4 tone,shape;
// Puts a point on the screen. Gives back false when nothing can be seen of it.
bool put(vec3 p,vec3 speed,float width,float least,out float wide,out float away){
 vec4 a=projectionMatrix*viewMatrix*vec4(p,1.);away=a.w;wide=0.;
 gl_Position=vec4(0.,2.,0.,1.);gl_PointSize=1.;tone=shape=vec4(0.);
 // Seen from the driver's seat it never snows inside the glass.
 if(a.w<mix(.3,1.05,cabin)||any(greaterThan(abs(a.xy),vec2(a.w*1.08))))return false;
 // Where it was a moment ago, for a camera that has also turned since then.
 vec3 q=p-(speed-glide.xyz)*shutterTime-cameraPosition;float turn=glide.w*shutterTime,c=cos(turn),s=sin(turn);
 vec4 b=projectionMatrix*viewMatrix*vec4(cameraPosition+vec3(q.x*c+q.z*s,q.y,q.z*c-q.x*s),1.);
 vec2 way=b.w>.2?(a.xy/a.w-b.xy/b.w)*.5*screen:vec2(0.);
 // Behind something?
 float scene=metres(textureLod(sceneDepth,a.xy/a.w*.5+.5,0.).x);
 if(scene<a.w-.12)return false;
 // Very close things are out of focus.
 float size=width*focal/a.w,blur=5.*max(0.,.9/a.w-.32)*screen.y/700.;
 wide=max(least,size)+blur;float len=length(way);way*=min(1.,64./max(1.,len));len=min(len,64.);
 gl_Position=a;gl_PointSize=min(120.,wide+len+1.);
 shape=vec4(way.x,-way.y,gl_PointSize,wide);
 // The same light spread over a larger spot is fainter.
 tone.a=min(1.,size*size/(wide*wide))*mix(1.,wide/(wide+len),.72);
 return true;
}`
const spot=`
varying vec4 tone,shape;
// Distance from the way that the grain has moved, 1 at its edge. ends fades
// out towards the two ends of that way.
float edge(out vec2 q,out float ends){vec2 c=(gl_PointCoord-.5)*shape.z;float k=clamp(dot(c,shape.xy)/max(.0001,dot(shape.xy,shape.xy)),-.5,.5);ends=1.-3.2*k*k*min(1.,length(shape.xy)/shape.w);q=(c-shape.xy*k)/(shape.w*.5);return length(q);}`

// What all of them need to know about the camera.
export function createAbove({R,cam,depth,rig}){
 const scene=new T.Scene(),before=new T.Vector3(),look=new T.Vector3();let heading=null
 const uniforms={sceneDepth:depth,glide:{value:new T.Vector4()},focal:{value:700},shutterTime:{value:.018},screen:{value:new T.Vector2(1,1)},softness:rig.U.softness,cabin:rig.U.cabin}
 function render(dt){
  cam.getWorldDirection(look);const turn=Math.atan2(-look.x,-look.z),g=uniforms.glide.value,far=before.distanceTo(cam.position)
  if(heading===null||dt<.001||far>4)g.set(0,0,0,0)
  else{let w=turn-heading;w-=2*Math.PI*Math.round(w/(2*Math.PI));g.set((cam.position.x-before.x)/dt,(cam.position.y-before.y)/dt,(cam.position.z-before.z)/dt,Math.max(-4,Math.min(4,w/dt)))}
  before.copy(cam.position);heading=turn
  R.getDrawingBufferSize(uniforms.screen.value);uniforms.focal.value=.5*uniforms.screen.value.y*cam.projectionMatrix.elements[5]
  uniforms.shutterTime.value=.007+.009*rig.stretch
  const auto=R.autoClear;R.autoClear=false;R.setRenderTarget(null);R.render(scene,cam);R.autoClear=auto
 }
 // Everything is built while the menu shows.
 const prepare=()=>{R.setRenderTarget(null);return R.compileAsync(scene,cam)}
 return {scene,uniforms,render,prepare}
}

// Where and when a crumb comes down. ground gives the height at a place. The
// motion is the one that the shader below draws: small grains are soon carried
// by the wind, lumps fly on.
const rest={x:0,y:0,z:0,time:0}
export function landing(x,y,z,vx,vy,vz,own,storm,ground){
 const k=.34+1.6*(1-own),wind=.74+storm*3.23
 let t=(vy+Math.sqrt(vy*vy+19.6*Math.max(.02,y-ground(x,z))))/9.81
 for(let n=0;n<3;n++){
  const e=(1-Math.exp(-k*t))/k,q=Math.exp(-.27*t),s=(1-q)/.27
  rest.x=x+wind*(t-e)+vx*e;rest.z=z-storm*(t-e)+vz*e;rest.y=ground(rest.x,rest.z)+.012
  t=Math.max(.02,t+(y+vy*s-36.333*(t-s)-rest.y)/Math.max(.5,36.333-(vy+36.333)*q))
 }
 rest.time=t;return rest
}

// Crumbs and lumps from the tyres. Written once with place, speed and the
// moment they land. The graphics card works out where they are.
export function makeGrains({above:{scene,uniforms},light,most}){
 const store=new T.InterleavedBuffer(new Float32Array(most*8),8).setUsage(T.DynamicDrawUsage),data=store.array,geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.InterleavedBufferAttribute(store,3,0));geo.setAttribute('birth',new T.InterleavedBufferAttribute(store,1,3));geo.setAttribute('sent',new T.InterleavedBufferAttribute(store,4,4))
 // Gravel has a few larger, matt fragments. The smaller ice chips catch
 // light as they turn. Keep the snow-only shader for the car park.
 const chipSize=atDepot?'':skogen?
  '   if(sent.w<0.){lump=step(.78,own);size=.009+.017*own*own;}\n':
  '   if(sent.w<0.){lump=0.;size=.005+.009*own;}\n'
 const chipLight=atDepot?'':skogen?
  '   if(sent.w<0.){c*=mix(vec3(.093,.071,.055),vec3(.52,.46,.39),fract(own*17.));flash*=.15;}\n':
  '   if(sent.w<0.){c*=vec3(.79,.92,1.);flash*=1.24;}\n'
 const points=new T.Points(geo,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{...light,...uniforms},
  vertexShader:snowRadiance+above+`attribute float birth;attribute vec4 sent;varying vec3 form;varying float lump;
  void main(){
   float age=seconds-birth,own=fract(float(gl_VertexID)*.618034);
   if(age<0.||age>${atDepot?'sent.w':'abs(sent.w)'}){gl_Position=vec4(0.,2.,0.,1.);gl_PointSize=1.;return;}
   // Small grains are soon carried by the wind, lumps fly on.
   float k=.34+1.6*(1.-own),slow=exp(-k*age),e=(1.-slow)/k,sink=exp(-.27*age);
   vec3 wind=vec3(.74+storm*3.23,0.,-storm),p=position+wind*(age-e)+sent.xyz*e,v=wind+(sent.xyz-wind)*slow;
   p.y=position.y+sent.y*(1.-sink)/.27-36.333*(age-(1.-sink)/.27);v.y=(sent.y+36.333)*sink-36.333;
   lump=step(.66,own);float large=max(0.,own-.66)/.34,size=mix(.007+.016*own,.015+.028*large*large+.045*pow(large,9.),lump),wide,away;
${chipSize}   if(!put(p,v,size,1.15,wide,away))return;
   float phase=own*741.+age*(4.+own*9.);form=vec3(phase,own*517.,sin(phase*.7));
   vec3 c=scatterAt(p,.10);
   // Facets that catch a lamp or the sun for a moment.
   float flash=pow(.5+.5*sin(phase*2.3),18.)*(1.-lump);
${chipLight}   tone=vec4(c*(1.1+1.6*flash),tone.a*smoothstep(.6,1.6,away)*(lump>.5?1.:.8));
   if(lump<.5||wide<5.)tone.rgb=grade(tone.rgb,gl_Position.xy/gl_Position.w*.5+.5);
  }`,
  fragmentShader:`uniform float day,softness;uniform vec2 screen;${gradeGLSL}${spot}${chunkGLSL}varying vec3 form;varying float lump;
  void main(){
   vec2 q;float ends,d=edge(q,ends);
   if(lump>.5&&shape.w>=5.){vec4 c=brokenBlock(vec2(q.x,-q.y),form,tone.rgb,0.);if(c.a<.01)discard;gl_FragColor=vec4(grade(c.rgb,gl_FragCoord.xy/screen),c.a*tone.a*ends);return;}
   gl_FragColor=vec4(tone.rgb,tone.a*ends*(1.-smoothstep(.15,1.,d)));
  }`}))
 points.frustumCulled=false;points.renderOrder=1;points.visible=false;scene.add(points)
 let head=0,fresh=0,until=-1,now=0
 // Only what has been thrown up since the last picture is sent over.
 store.onUpload(()=>{fresh=0})
 return {
  own:()=>head*.618034%1,
  spawn(x,y,z,vx,vy,vz,life,chip=false){
   // The sign marks a small chip. Keep eight floats per point, including
   // its lifetime, and the same expiry time for the whole batch.
   const i=head*8;data[i]=x;data[i+1]=y;data[i+2]=z;data[i+3]=now;data[i+4]=vx;data[i+5]=vy;data[i+6]=vz;data[i+7]=chip?-life:life
   head=(head+1)%most;fresh=Math.min(most,fresh+1);until=Math.max(until,now+life)
  },
  update(time){
   now=time;points.visible=until>now
   if(!fresh)return
   store.clearUpdateRanges();const from=(head-fresh+most)%most,n=Math.min(fresh,most-from);store.addUpdateRange(from*8,n*8);if(fresh>n)store.addUpdateRange(0,(fresh-n)*8)
   store.needsUpdate=true
  },
  clear(){data.fill(0);for(let i=0;i<most;i++)data[i*8+3]=1e9;head=0;fresh=most;until=-1;points.visible=false}
 }
}
export {above as aboveGLSL,spot as spotGLSL}
