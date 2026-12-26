// The car against deep snow: the mountains that the plough has left, the bank
// round the track and the drifts along the walls. It drives in, throws the snow
// about, leaves a trench behind and is stopped when there is too much of it.
// Only numbers here. The snow itself is cut in terrain.js.
const {abs,cos,exp,hypot,max,min,sin}=Math
// What a metre of snow in front of the car takes of its speed, every second,
// and how much more at speed, when the snow has to be thrown aside.
export const DRAG=6.2,THROW=.36
// Snow this deep the wheels just roll through.
const SHALLOW=.13,STEP=.3

// Places round the edge of a car that is w wide and l long to each side.
export function rim(form){const {w,l,mid}=form;return [[-w,-l],[0,-l],[w,-l],[-w,-l/2],[w,-l/2],[-w,0],[w,0],[-w,l/2],[w,l/2],[-w,l],[0,l],[w,l]].map(([u,v])=>[u,v+mid])}
// height(x,z): how deep the snow lies above the ground. free(x,z): how far it is
// to the end of the track. carve: cuts a trench, gives back how much was taken.
// thrown is told where snow flies, how much and which way.
export function createDrifts({height,carve,free=()=>9,thrown=()=>{}}){
 let last=null,boxes=[],heavy=0,moved=0
 const line=(car,form,lip)=>{const s=sin(car.yaw),c=cos(car.yaw),r=form.w+.16,a=form.mid-form.l+r-.12,b=form.mid+form.l-r+.12;return {ax:car.x+s*a,az:car.z+c*a,bx:car.x+s*b,bz:car.z+c*b,r,lip}}
 function dig(car,form,lip){
  const gone=carve(line(car,form,lip));moved+=gone;last=[car.x,car.z,car.yaw]
  const b=boxes.at(-1),r=7;if(b&&abs((b.x0+b.x1)/2-car.x)<9&&abs((b.z0+b.z1)/2-car.z)<9){b.x0=min(b.x0,car.x-r);b.x1=max(b.x1,car.x+r);b.z0=min(b.z0,car.z-r);b.z1=max(b.z1,car.z+r)}else boxes.push({x0:car.x-r,x1:car.x+r,z0:car.z-r,z1:car.z+r})
  return gone
 }
 // Changes the speed of the car and says how hard it was held back.
 function step(dt,car,form){
  const v=hypot(car.vx,car.vz);heavy=0;if(v<.05)return 0
  const dx=car.vx/v,dz=car.vz/v,s=sin(car.yaw),c=cos(car.yaw);let sum=0,n=0,turn=0,near=0
  for(const [a,b] of rim(form)){
   const rx=a*c+b*s,rz=b*c-a*s,out=(rx*dx+rz*dz)/hypot(rx,rz);if(out<.45)continue
   n++;const x=car.x+rx,z=car.z+rz;near=max(near,height(x+dx*.1,z+dz*.1))
   // At the very end of the track the bank is a wall, and other sums apply.
   if(free(x,z)<.4)continue
   const h=max(0,height(x+dx*1.15,z+dz*1.15)*.75+height(x+dx*.5,z+dz*.5)*.25-SHALLOW);sum+=h;turn+=h*(-dx*(rz+c*form.offset)+dz*(rx+s*form.offset))
  }
  if(!n)return 0
  const deep=sum/n
  if(deep>0){
   const pull=min(v,deep*(DRAG+THROW*v)*dt),k=1-pull/v;car.vx*=k;car.vz*=k;heavy=pull/dt
   // More snow on one side turns the car that way.
   car.omega+=max(-2.4*dt,min(2.4*dt,turn/n*DRAG*dt/form.turn*.5))
  }
  if(near>.2||height(car.x,car.z)>.2){
   if(!last||hypot(last[0]-car.x,last[1]-car.z)>STEP||abs(last[2]-car.yaw)>.14){const gone=dig(car,form,min(.34,near*.5));if(gone>.05)thrown({gone,deep:max(near,deep),v,dx,dz})}
  }else last=null
  return heavy
 }
 // A blow against the bank at the end of the track leaves a dent in it.
 function ram(car,form,v){if(v<1.6)return;const d=min(1.15,v*.085),k=hypot(car.vx,car.vz)||1;const gone=dig({...car,x:car.x+car.vx/k*d,z:car.z+car.vz/k*d},form,0);if(gone>.05)thrown({gone,deep:.8,v,dx:car.vx/k,dz:car.vz/k});last=[car.x,car.z,car.yaw]}
 // The ground whose light has changed since last time.
 function scars(){const b=boxes;boxes=[];return b}
 return {step,ram,scars,get heavy(){return heavy},get moved(){return moved},get news(){return boxes.length>0},reset(){boxes=[];last=null;moved=heavy=0}}
}
