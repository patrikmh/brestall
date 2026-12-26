import * as T from './three.module.js'
import {paint,paints as P} from './yardkit.js'
import {snowRadiance} from './snowlight.js'
import {atDepot} from './bana.js'
import {trials,poles} from './trials.js'
import {alley,skittles} from './snowmen.js'

// What can be seen of the four challenges: signs, poles that give way when the
// car hits them, and lines sprayed on the snow.
const {PI,abs,sin,cos,min,max,hypot,ceil,atan2}=Math
const red=0xd8261c,blue=0x1f57c4,orange=0xf0681a,yellow=0xffb21e

const slab=(c,...a)=>{c.beginPath();if(c.roundRect)c.roundRect(...a);else c.rect(...a.slice(0,4));c.fill()}
// Black pictograms on yellow, drawn in a square of 100 units.
const icon=draw=>(c,W,H)=>{
 c.save();c.clearRect(0,0,W,H);c.scale(W/100,H/100)
 c.fillStyle='#15181c';slab(c,0,0,100,100,13);c.fillStyle='#ffc23c';slab(c,3.5,3.5,93,93,10.5)
 c.fillStyle=c.strokeStyle='#15181c';c.lineCap=c.lineJoin='round';draw(c);c.restore()
}
// The car from above, nose up.
function body(c,x,y,turn,k=1){
 c.save();c.translate(x,y);c.rotate(turn);c.scale(k,k)
 slab(c,-7.6,-16,15.2,32,4.6);c.fillStyle='#ffc23c';slab(c,-5.4,-7.6,10.8,5,1.4);slab(c,-5,8,10,3.2,1);c.restore()
}
function arrow(c,pts,head=9){
 const [[a,b],[x,y]]=pts.slice(-2),l=hypot(x-a,y-b)||1,u=(x-a)/l,v=(y-b)/l
 c.lineWidth=5.4;c.beginPath();pts.slice(0,-1).forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.lineTo(x-u*head*.7,y-v*head*.7);c.stroke()
 c.beginPath();c.moveTo(x,y);c.lineTo(x-u*head*1.5-v*head*.86,y-v*head*1.5+u*head*.86);c.lineTo(x-u*head*1.5+v*head*.86,y-v*head*1.5-u*head*.86);c.fill()
}
const arc=(x,y,r,a,b,n=26)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*PI/180;return [x+r*cos(t),y+r*sin(t)]})
const pictures={
 // All the way round, and the flag that it ends at.
 rundan:icon(c=>{arrow(c,arc(50,54,31,-62,235),9);c.lineWidth=4;c.beginPath();c.moveTo(44,70);c.lineTo(44,34);c.stroke();for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((i+j)%2===0)c.fillRect(45+i*6,34+j*6,6,6);c.strokeStyle='#15181c';c.lineWidth=1.6;c.strokeRect(45,34,24,18)}),
 stolpen:icon(c=>{c.beginPath();c.arc(50,50,7,0,7);c.fill();arrow(c,arc(50,50,32,40,-218));body(c,77,64,-.28,.92)}),
 portar:icon(c=>{for(const [x,y] of [[30,76],[58,50],[30,24]])for(const s of [0,1]){c.beginPath();c.arc(x+s*22-4,y,4.4,0,7);c.fill()}arrow(c,[[52,92],[44,84],[38,76],[42,66],[58,56],[65,48],[60,39],[44,31],[37,24],[39,13],[43,6.5]],8)}),
 rutan:icon(c=>{c.lineWidth=5;c.setLineDash([9,8]);c.strokeRect(32,12,30,46);c.setLineDash([]);body(c,47,35,PI,1.05);arrow(c,[...arc(66,66,22,98,20,10),...arc(66,66,22,10,-42,10)],8)}),
 vallen:icon(c=>{c.lineWidth=9;c.setLineDash([12,4]);c.beginPath();c.arc(12,96,80,-1.5,-.02);c.stroke();c.setLineDash([]);body(c,58,56,.1,.95);arrow(c,arc(12,96,50,-84,-14),8)}),
 // Three snowmen as skittles and what comes rolling towards them.
 kaglor:icon(c=>{for(const [x,y,k] of [[33,33,.8],[67,33,.8],[50,47,1]]){for(const [v,r] of [[0,12],[-16,8]]){c.beginPath();c.arc(x,y+v*k,r*k,0,7);c.fill()}c.fillStyle='#ffc23c';slab(c,x-7*k,y-11.4*k,14*k,2.6*k,1);c.fillStyle='#15181c'}body(c,50,82,PI/2,.86);c.lineWidth=3;for(const s of [-1,1]){c.beginPath();c.moveTo(50+s*30,92);c.lineTo(50+s*30,58);c.stroke()}})
}
const word=(text)=>(c,W,H)=>{
 c.fillStyle='#15181c';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.textAlign='center';c.font='800 '+H*.6+'px Arial';c.fillText(text,W/2,H*.71,W-H*.6)
}

// Called while the rest of the place is being built, so that the signs end up
// in the same meshes and on the same printed sheet as all others.
export function courses({kit,at}){
 const names={}
 const signs=[...trials.flatMap(t=>t.signs.map(s=>({at:s,id:t.id,name:t.name}))),...!atDepot?[]:[{at:[alley.x+alley.start+5,alley.z+6.6,PI/2-.25],id:'kaglor',name:'Kägelbanan'}]]
 for(const {at:[x,z,turn],id,name} of signs){
  const place=kit.at(x,at(x,z)*.3,z,turn),black=paint(0x15181c,.5),size=1.12
  place.at(0,0,0).fine().cap(0,.02,0,.4,.36,.11,{nx:4,nz:4})
  place.loose({kind:'sign',mass:18,hold:2.4,metal:1,boxes:[[0,1.5,-.04,.036,1.55,.036],[0,2.5,0,size/2,size/2,.018],[0,1.76,0,size/2,.145,.018]]},g=>{
  g.cyl(0,1.5,-.04,.036,3.1,P.zinc,{n:8})
  g.box(0,2.5,0,size,size,.03,black,{r:.01}).box(0,1.76,0,size,.29,.03,black,{r:.01})
  g.cap(0,3.05,0,size*.94,.06,.07,{nx:6,nz:2,over:.02})
  for(const [z0,ry] of [[.019,0],[-.019,PI]]){
   g.print(0,2.5,z0,size-.02,size-.02,256,pictures[id],{ry,glow:.07,night:.3})
   g.print(0,1.76,z0,size-.02,.27,320,names[id]??=word(name.toUpperCase()),{ry,glow:.05,night:.25})
  }
  g.at(0,0,0).fine().cyl(0,.9,-.04,.039,.14,P.reflex,{n:8})
  })
 }
 // Slalom poles: a plastic pipe with a flag, on a spring in the snow.
 const pole=kit.prototype(p=>{
  p.cyl(0,.86,0,.034,1.92,paint(0xffffff,.45,0,'plastic'),{n:8});p.cyl(0,1.3,0,.037,.13,P.reflex,{n:8}).cyl(0,.9,0,.037,.13,P.reflex,{n:8})
  p.box(.2,1.66,0,.37,.26,.006,paint(0xffffff,.8,0,'cloth'),{r:0})
 })
 const rows=poles.map(p=>[p.x,at(p.x,p.z)*.4,p.z,p.trial==='rutan'?trials[0].box.way:p.trial==='rundan'?atan2(trials[0].laps[p.gate].u,trials[0].laps[p.gate].v):0]),tones=poles.map(p=>({rutan:orange,vallen:yellow,rundan:p.gate?yellow:orange})[p.trial]??(p.gate%2?blue:red))
 const mesh=kit.repeat(pole,rows,{tones,cast:false})
 return {mesh,rows}
}
// The poles bend away from the car and swing back when it has passed.
export function springPoles({mesh,rows}){
 const state=rows.map(()=>({lean:0,speed:0,u:0,v:1})),M=new T.Matrix4,q=new T.Quaternion,turn=new T.Quaternion,axis=new T.Vector3,up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1),at=new T.Vector3
 let hits=0
 function update(dt,car){
  hits=0;let moved=false
  const c=cos(car.yaw),s=sin(car.yaw)
  rows.forEach(([px,,pz],i)=>{
   const o=state[i],dx=px-car.x,dz=pz-car.z
   if(!o.lean&&!o.speed&&abs(dx)+abs(dz)>7)return
   const a=dx*c-dz*s,b=dx*s+dz*c,side=.93-abs(a),end=2.38-abs(b)
   if(side>0&&end>0){
    // Bent out by whichever side of the car it touches, and along with it.
    if(o.lean<.2){
     const l=max(.1,car.speed),w=side<end||car.speed<.3?.8:0;o.u=car.vx/l+w*c*Math.sign(a);o.v=car.vz/l-w*s*Math.sign(a)
     const n=hypot(o.u,o.v)||1;o.u/=n;o.v/=n;if(!o.touch)hits++
    }
    o.touch=true
    // A moving car knocks it flat. A car that has stopped on it holds it down
    // as far as it stands in over the pole.
    o.lean=max(o.lean,min(car.speed>.6?1.42:Math.atan2(min(side,end)+.25,.55),o.lean+dt*(4+car.speed*1.1)));o.speed=0
   }else if(o.lean||o.speed){
    o.touch=false;o.speed+=dt*(-88*o.lean-4.4*o.speed);o.lean+=dt*o.speed
    if(abs(o.lean)<.004&&abs(o.speed)<.04)o.lean=o.speed=0
   }else return
   moved=true
   const [x,y,z,heading]=rows[i]
   M.compose(at.set(x,y,z),turn.setFromAxisAngle(axis.set(o.v,0,-o.u),o.lean).multiply(q.setFromAxisAngle(up,heading)),one)
   mesh.setMatrixAt(i,M)
  })
  if(moved)mesh.instanceMatrix.needsUpdate=true
  return hits
 }
 return update
}

// Lines sprayed on the snow. They follow the snow as it is pressed down.
export function sprayedLines({scene,light,field,relief,coarse,paint:other=null}){
 const place=[],tint=[],uv=[],index=[],step=coarse?.5:.35
 const shades={red:[.80,.10,.05],blue:[.05,.17,.62],orange:[.92,.26,.04]}
 function line(points,width,shade){
  let s=0
  points.forEach(([x,z],i)=>{
   const [a,b]=points[max(0,i-1)],[c,d]=points[min(points.length-1,i+1)],l=hypot(c-a,d-b)||1,nx=-(d-b)/l,nz=(c-a)/l,n=place.length/3
   if(i)s+=hypot(x-points[i-1][0],z-points[i-1][1])
   for(const k of [-1,1]){place.push(x+nx*k*width/2,0,z+nz*k*width/2);tint.push(...shades[shade]);uv.push(s,k)}
   if(i)index.push(n-2,n,n-1,n-1,n,n+1)
  })
 }
 const between=(a,b)=>{const n=max(1,ceil(hypot(b[0]-a[0],b[1]-a[1])/step));return Array.from({length:n+1},(_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n])}
 if(other)other(line,between)
 else for(const t of trials){
  // The line where the lap begins and ends.
  if(t.laps){const g=t.laps[0],on=(a,b)=>[g.x-g.v*a+g.u*b,g.z+g.u*a+g.v*b],w=g.wide/2-.2;for(const b of [-.3,.3])line(between(on(-w,b),on(w,b)),.24,'red')}
  if(t.post)for(let i=0;i<24;i++){const r=t.post.reach,a=i/24*2*PI,b=a+2*PI/24*.62;line(Array.from({length:9},(_,k)=>{const q=a+(b-a)*k/8;return [t.post.x+r*sin(q),t.post.z+r*cos(q)]}),.17,'orange')}
  if(t.gates)t.gates.forEach((g,i)=>line(between([g.x-g.wide/2+.2,g.z],[g.x+g.wide/2-.2,g.z]),.15,i%2?'blue':'red'))
  if(t.box){
   const b=t.box,c=cos(b.way),s=sin(b.way),at=(u,v)=>[b.x+u*c+v*s,b.z-u*s+v*c],w=b.wide/2,l=b.long/2
   for(const [p,q] of [[[-w,-l],[w,-l]],[[w,-l],[w,l]],[[w,l],[-w,l]],[[-w,l],[-w,-l]]])line(between(at(...p),at(...q)),.15,'orange')
   for(const k of [-1,1])for(let i=-4;i<4;i++)line(between(at(i*1.5+.2,k*b.run),at(i*1.5+1.1,k*b.run)),.16,'orange')
  }
 }
 // The skittle alley: a lane, a line where the throw begins and a ring for
 // every skittle.
 if(atDepot){
  const {x,z,start,side}=alley,end=x-9.4
  for(const s of [-1,1])line(between([x+start,z+s*side],[end,z+s*side]),.17,'blue')
  line(between([x+start,z-side],[x+start,z+side]),.24,'red')
  for(let i=0;i<4;i++)for(const s of [-1,1])line(between([x+start-6-i*4.6,z+s*1.1],[x+start-7.2-i*4.6,z]),.16,'orange')
  for(const [a,b] of skittles)line(Array.from({length:13},(_,k)=>[a+.62*sin(k*PI/6),b+.62*cos(k*PI/6)]),.10,'red')
 }
 const geo=new T.BufferGeometry
 geo.setAttribute('position',new T.Float32BufferAttribute(place,3));geo.setAttribute('shade',new T.Float32BufferAttribute(tint,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index)
 const mat=new T.ShaderMaterial({uniforms:{...light,field:{value:field},relief:{value:relief}},transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,
  vertexShader:`${snowRadiance}
   uniform sampler2D field,relief;attribute vec3 shade;varying vec3 tone;varying vec4 run;varying vec2 ground;
   void main(){
    vec3 p=position;p.y=.714*textureLod(field,fieldUV(p.xz),0.).r+textureLod(relief,siteUV(p.xz),0.).x+.028;
    vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
    tone=shade*scatterAt(p,.2);run=vec4(uv,-mv.z,0.);ground=p.xz;
   }`,
  fragmentShader:`varying vec3 tone;varying vec4 run;varying vec2 ground;
   float dice(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
   float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(dice(i),dice(i+vec2(1.,0.)),f.x),mix(dice(i+vec2(0.,1.)),dice(i+1.),f.x),f.y);}
   void main(){
    // Spray that has sunk into the snow: dense in the middle, specks outside.
    float d=abs(run.y),near=1.-smoothstep(5.,22.,run.z);
    float speck=mix(.55,soft(ground*70.),near),cloud=soft(ground*9.);
    float a=(1.-smoothstep(.35,1.,d+.5*(speck-.5)+.25*(cloud-.5)))*(.62+.3*cloud)*(1.-smoothstep(70.,110.,run.z));
    if(a<.01)discard;
    gl_FragColor=vec4(tone,a);
   }`})
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=1;mesh.layers.set(1);mesh.userData.noBatch=true;scene.add(mesh)
 return mesh
}
