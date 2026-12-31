import * as T from './three.module.js'
import {paint} from './yardkit.js'

// Splinters: glass from lamps and shelters, chips of plastic and paint, bits of
// wood. They fly, bounce and stay on the snow until newer ones need their place.
const {cos,exp,hypot,max,min,PI,sin}=Math
export const tones={ice:[.55,.76,.84],glass:[.52,.64,.70],lens:[.80,.86,.90],amber:[1,.30,.015],red:[.62,.012,.006],black:[.022,.024,.028],wood:[.30,.17,.08],zinc:[.45,.48,.50],snow:[.9,.93,.97],stone:[.44,.42,.39],lump:[.90,.93,.97],straw:[.62,.42,.13],pane:[.55,.68,.72]}
// Half size across, how thin and how long compared to that.
const forms={ice:[.050,5,1.4],glass:[.034,1,1],lens:[.022,1,1],amber:[.020,1,1.1],red:[.022,1,1.1],black:[.026,1.6,1.7],wood:[.022,1.8,4.2],zinc:[.020,1,1.5],paint:[.012,.5,1.2],stone:[.024,2.6,1.2],lump:[.085,11,1.15],straw:[.010,1.4,9],pane:[.075,.9,1.5]}

export function createShards({kit,at,coarse,near=()=>true}){
 const n=coarse?120:240,plate=new T.BufferGeometry,rim=[.95,.62,1.05,.78,.9],p=[]
 const corner=(i,y)=>{const a=(i%5)*2*PI/5+.3*(i%2),r=rim[i%5];return [r*sin(a),y,r*cos(a)]}
 for(let i=0;i<5;i++){const a=corner(i,.11),b=corner(i+1,.11),c=corner(i,-.11),d=corner(i+1,-.11);p.push(0,.11,0,...a,...b,0,-.11,0,...d,...c,...a,...c,...b,...b,...c,...d)}
 plate.setAttribute('position',new T.Float32BufferAttribute(p,3));plate.computeVertexNormals()
 const mesh=kit.repeat(kit.prototype(k=>k.mesh(plate,paint(0xffffff,.13,.05,'plastic'))),Array.from({length:n},()=>[0,-40,0]),{cast:false})
 const gone=new T.Matrix4().makeScale(0,0,0),M=new T.Matrix4,q=new T.Quaternion,d=new T.Quaternion,v=new T.Vector3,s=new T.Vector3,up=new T.Vector3(0,1,0)
 mesh.frustumCulled=false;mesh.visible=false;for(let i=0;i<n;i++)mesh.setMatrixAt(i,gone)
 const bits=Array.from({length:n},()=>({live:false,flying:false,turn:new T.Quaternion,axis:new T.Vector3})),tint=mesh.geometry.attributes.instTint,lamp=mesh.geometry.attributes.instLamp,sum=[0,0,0]
 let next=0,busy=false,used=false
 function put(i,b){mesh.setMatrixAt(i,M.compose(v.set(b.x,b.y,b.z),b.turn,s.set(b.w,b.h,b.l)))}
 // tone: one of the kinds above, or a colour of the paint.
 function fling(tone,x,y,z,vx,vy,vz){
  const form=forms[tone]??forms.paint,colour=tones[tone]??tone,i=next;next=(next+1)%n
  const b=bits[i],size=form[0]*(.45+1.1*Math.random()**1.6)
  Object.assign(b,{live:true,flying:true,x,y,z,vx,vy,vz,w:size,h:.05*form[1]*max(size,.02)+.0012,l:size*form[2],spin:4+18*Math.random(),age:0})
  b.axis.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize();b.turn.setFromAxisAngle(b.axis,Math.random()*6)
  for(let k=0;k<3;k++)tint.array[i*4+k]=min(255,colour[k]*255*(.8+.35*Math.random()))
  kit.lampAt(x,y+.4,z,0,.72,0,kit.lights.filter(([a,,c,w])=>w>0&&Math.abs(a-x)<48&&Math.abs(c-z)<48),sum)
  for(let k=0;k<3;k++)lamp.array[i*4+k]=min(255,Math.sqrt(sum[k]*1.1/2.5)*255)
  tint.needsUpdate=lamp.needsUpdate=true;busy=used=true;mesh.visible=true
 }
 function update(dt){
  if(!busy)return
  busy=false
  for(let i=0;i<n;i++){
   const b=bits[i];if(!b.flying)continue
   busy=true;b.age+=dt;b.vy-=9.81*dt;const drag=1-min(.5,dt*.7);b.vx*=drag;b.vz*=drag
   b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.turn.premultiply(d.setFromAxisAngle(b.axis,b.spin*dt))
   const floor=at(b.x,b.z)+b.h+.004
   if(b.y<floor){
    b.y=floor;b.vx*=.55;b.vz*=.55;b.spin*=.5
    if(b.vy<-1.5)b.vy*=-.25
    else{b.vy=0;const slow=exp(-dt*9);b.vx*=slow;b.vz*=slow;q.setFromAxisAngle(up,i*2.4);b.turn.slerp(q,min(1,dt*16));if(hypot(b.vx,b.vz)<.08||b.age>6){b.flying=false;b.turn.copy(q)}}
   }
   put(i,b)
  }
  mesh.instanceMatrix.needsUpdate=true
 }
 function clear(){if(!used)return;used=busy=false;for(let i=0;i<n;i++){bits[i].live=bits[i].flying=false;mesh.setMatrixAt(i,gone)}mesh.instanceMatrix.needsUpdate=true;mesh.visible=false}
 return {fling,update,clear,mesh}
}
