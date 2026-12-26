// A small engine for loose things: rigid bodies that fall, tumble, slide on the
// snow, are pushed by the car and come to rest. Each one is a handful of points
// that can touch something, with a mass and a size that say how it turns. Only
// numbers in and numbers out, so that it can be tested without a picture.
const {abs,cos,hypot,max,min,sin,sqrt}=Math
const G=9.81,STEP=1/120

// How tall the car is along its length, from the nose to the tail, so that
// things ride up the bonnet and over the roof. long: an estate.
export function outline(z,long){
 if(z<-1.9)return .80
 if(z<-.95)return .80+.13*(z+1.9)/.95
 if(z<-.35)return .93+.45*(z+.95)/.6
 if(long)return z<2.05?1.42:1.42-.5*(z-2.05)/.37
 return z<.95?1.40:z<1.5?1.40-.40*(z-.95)/.55:1.0
}
// What a body looks like to the engine. boxes: middle and half size of each
// part. What it weighs is spread evenly over them unless middle says where the
// weight lies. grip and bounce are against the snow.
export function shape({mass,boxes,middle=null,grip=.32,slick=.35,bounce=.18,drag=.05,round=null,step=.5}){
 let v=0,c=[0,0,0];const size=b=>max(1e-6,b[3]*b[4]*b[5])
 for(const b of boxes){const w=size(b);v+=w;for(let k=0;k<3;k++)c[k]+=b[k]*w}
 c=middle??c.map(q=>q/v)
 const spin=[0,0,0]
 for(const b of boxes){
  const m=mass*size(b)/v,d=[0,1,2].map(k=>b[k]-c[k]),h=[3,4,5].map(k=>max(.02,b[k]))
  for(let k=0;k<3;k++){const i=(k+1)%3,j=(k+2)%3;spin[k]+=m*((h[i]*h[i]+h[j]*h[j])/3+d[i]*d[i]+d[j]*d[j])}
 }
 // Corners, and more points along whatever is long or wide, or a pole would
 // slip through the car between its two ends.
 const points=[];let far=0
 for(const b of boxes){
  const long=[0,1,2].reduce((a,k)=>b[3+k]>b[3+a]?k:a,0),n=max(1,Math.ceil(b[3+long]*2/step)),thin=[0,1,2].filter(k=>k!==long),slim=thin.every(k=>b[3+k]<.05)
  const across=h=>slim?[0]:h<.6?[-1,1]:Array.from({length:Math.ceil(h*2/.8)+1},(_,i,q=Math.ceil(h*2/.8))=>i/q*2-1)
  for(let i=0;i<=n;i++)for(const s of across(b[3+thin[0]]))for(const t of across(b[3+thin[1]])){
   const p=[0,0,0];p[long]=b[long]-b[3+long]+2*b[3+long]*i/n;p[thin[0]]=b[thin[0]]+s*b[3+thin[0]];p[thin[1]]=b[thin[1]]+t*b[3+thin[1]]
   const q=p.map((x,k)=>x-c[k]);points.push(q);far=max(far,hypot(...q))
  }
 }
 return {mass,middle:c,light:spin.map(i=>1/i),points,grip,slick,bounce,drag,round:round??min(.6,far*.6),far,boxes}
}
export function turnOf(yaw){return [0,sin(yaw/2),0,cos(yaw/2)]}

// ground(x,z): the height of the snow. walls(x,z): what stands near a place, as
// middle and half size.
export function createBodies({ground,walls=()=>[]}){
 const live=[]
 // place: x, y, z of the middle of its weight. q: how it is turned.
 function add(form,{x,y,z,q=[0,0,0,1],vx=0,vy=0,vz=0,wx=0,wy=0,wz=0,...rest}){
  const b={form,x,y,z,q:[...q],vx,vy,vz,wx,wy,wz,r:new Float64Array(9),calm:0,age:0,asleep:false,knock:0,thud:0,...rest}
  frame(b);live.push(b);return b
 }
 function frame(b){
  const [x,y,z,w]=b.q,r=b.r
  r[0]=1-2*(y*y+z*z);r[1]=2*(x*y-z*w);r[2]=2*(x*z+y*w)
  r[3]=2*(x*y+z*w);r[4]=1-2*(x*x+z*z);r[5]=2*(y*z-x*w)
  r[6]=2*(x*z-y*w);r[7]=2*(y*z+x*w);r[8]=1-2*(x*x+y*y)
 }
 // What a push at r does to how it turns: the inverse of its inertia.
 const T=[0,0,0]
 function ease(b,x,y,z){
  const r=b.r,l=b.form.light,a=(r[0]*x+r[3]*y+r[6]*z)*l[0],c=(r[1]*x+r[4]*y+r[7]*z)*l[1],d=(r[2]*x+r[5]*y+r[8]*z)*l[2]
  T[0]=r[0]*a+r[1]*c+r[2]*d;T[1]=r[3]*a+r[4]*c+r[5]*d;T[2]=r[6]*a+r[7]*c+r[8]*d
 }
 function give(b,x,y,z,px,py,pz){
  const m=1/b.form.mass;b.vx+=px*m;b.vy+=py*m;b.vz+=pz*m
  ease(b,y*pz-z*py,z*px-x*pz,x*py-y*px);b.wx+=T[0];b.wy+=T[1];b.wz+=T[2]
 }
 const lazy=(b,x,y,z,nx,ny,nz)=>{ease(b,y*nz-z*ny,z*nx-x*nz,x*ny-y*nx);return 1/b.form.mass+(T[1]*z-T[2]*y)*nx+(T[2]*x-T[0]*z)*ny+(T[0]*y-T[1]*x)*nz}
 // One point of a body meets something that moves with ux, uy, uz there.
 // heavy is one over what the other side weighs at that place.
 function meet(b,x,y,z,nx,ny,nz,ux,uy,uz,bounce,grip,heavy=0){
  let a=b.vx+b.wy*z-b.wz*y-ux,c=b.vy+b.wz*x-b.wx*z-uy,d=b.vz+b.wx*y-b.wy*x-uz
  const into=a*nx+c*ny+d*nz;if(into>=0)return null
  const push=-(1+(into<-.9?bounce:0))*into/(lazy(b,x,y,z,nx,ny,nz)+heavy)
  a-=into*nx;c-=into*ny;d-=into*nz;const slip=hypot(a,c,d);let px=nx*push,py=ny*push,pz=nz*push
  if(slip>1e-5){a/=slip;c/=slip;d/=slip;const rub=min(grip*push,slip/(lazy(b,x,y,z,a,c,d)+heavy));px-=a*rub;py-=c*rub;pz-=d*rub}
  give(b,x,y,z,px,py,pz);meet.x=px;meet.y=py;meet.z=pz;return -into
 }
 function against(b,car){
  const f=b.form,s=sin(car.yaw),c=cos(car.yaw),far=f.far+2.7
  if(abs(b.x-car.x)>far||abs(b.z-car.z)>far)return
  let deep=0,ox=0,oy=0,oz=0
  for(const p of f.points){
   const r=b.r,x=r[0]*p[0]+r[1]*p[1]+r[2]*p[2],y=r[3]*p[0]+r[4]*p[1]+r[5]*p[2],z=r[6]*p[0]+r[7]*p[1]+r[8]*p[2]
   const dx=b.x+x-car.x,dz=b.z+z-car.z,h=b.y+y-car.low,u=dx*c-dz*s,v=dx*s+dz*c
   if(h<.15||abs(u)>=car.w||abs(v)>=car.l)continue
   const top=outline(v,car.long)-h;if(top<=0)continue
   // Out through the nearest side of the car.
   const side=car.w-abs(u),end=car.l-abs(v);let nu=0,ny=0,nv=0,d
   if(top<side&&top<end){d=top;const lean=(outline(v+.12,car.long)-outline(v-.12,car.long))/.24,l=hypot(1,lean);ny=1/l;nv=-lean/l}
   else if(side<end){d=side;nu=u<0?-1:1}
   else{d=end;nv=v<0?-.96:.98;ny=v<0?.28:.2}
   const nx=nu*c+nv*s,nz=nv*c-nu*s,cx=b.x+x-car.cx,cz=b.z+z-car.cz
   const arm=nx*cz-nz*cx,hit=meet(b,x,y,z,nx,ny,nz,car.vx+car.omega*cz,0,car.vz-car.omega*cx,.22,b.form.slick,1/car.mass+arm*arm/(car.mass*car.turn))
   if(hit){
    car.jx-=meet.x;car.jz-=meet.z;car.jt-=meet.x*cz-meet.z*cx
    if(hit>b.knock){b.knock=hit;b.at=[u,h,v];b.way=[nu,nv]}
   }
   if(d>deep){deep=d;ox=nx;oy=ny;oz=nz}
  }
  if(deep){const k=min(deep,.25)*.7;b.x+=ox*k;b.y+=oy*k;b.z+=oz*k}
 }
 function land(b){
  let deep=0,count=0,mx=0,mz=0,xx=0,zz=0,xz=0
  for(const p of b.form.points){
   const r=b.r,x=r[0]*p[0]+r[1]*p[1]+r[2]*p[2],y=r[3]*p[0]+r[4]*p[1]+r[5]*p[2],z=r[6]*p[0]+r[7]*p[1]+r[8]*p[2]
   const h=(b.ground??ground)(b.x+x,b.z+z),d=h-(b.y+y);if(d<=-.01)continue
   count++;mx+=x;mz+=z;xx+=x*x;zz+=z*z;xz+=x*z;if(d<=0)continue
   let nx=0,ny=1,nz=0
   if(h>.3&&!b.ground){nx=ground(b.x+x-.3,b.z+z)-ground(b.x+x+.3,b.z+z);nz=ground(b.x+x,b.z+z-.3)-ground(b.x+x,b.z+z+.3);ny=.6;const l=hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l}
   const hit=meet(b,x,y,z,nx,ny,nz,0,0,0,b.form.bounce,b.form.grip);if(hit>b.thud)b.thud=hit
   deep=max(deep,d)
  }
  if(deep){b.y+=min(.2,deep)*.4;b.down=true}
  // It stands firmly when what it stands on is wide in every direction and has
  // the weight above it. A wall on two thin posts does not.
  b.firm=false
  if(count>2){mx/=count;mz/=count;const u=xx/count-mx*mx,v=zz/count-mz*mz,w=xz/count-mx*mz,least=(u+v)/2-sqrt((u-v)**2/4+w*w);b.firm=least>.004&&hypot(mx,mz)<sqrt(least)*1.6+.05}
 }
 // Walls and other bodies are met as balls, which is close enough.
 function block(b){
  const q=b.form.round
  for(const [x,z,w,l,,yaw=0] of walls(b.x,b.z)){
   const c=cos(yaw),s=sin(yaw),X=b.x-x,Z=b.z-z,p=X*c-Z*s,r=X*s+Z*c,u=p-max(-w,min(w,p)),v=r-max(-l,min(l,r)),d=hypot(u,v);if(d>=q||d<1e-4)continue
   const nx=(u*c+v*s)/d,nz=(v*c-u*s)/d;b.x+=nx*(q-d);b.z+=nz*(q-d)
   const into=b.vx*nx+b.vz*nz;if(into<0){b.vx-=1.3*into*nx;b.vz-=1.3*into*nz;b.wy*=.8;b.thud=max(b.thud,-into)}
  }
 }
 // What has stood packed together gets its room little by little.
 const room=b=>min(1,(b.grow??1)+b.age*1.5)
 function crowd(){
  for(let i=0;i<live.length;i++)for(let j=0;j<i;j++){
   const a=live[i],b=live[j];if(a.asleep&&b.asleep)continue
   const dx=a.x-b.x,dy=a.y-b.y,dz=a.z-b.z,q=a.form.round*room(a)+b.form.round*room(b),d2=dx*dx+dy*dy+dz*dz;if(d2>=q*q||d2<1e-6)continue
   const d=sqrt(d2),nx=dx/d,ny=dy/d,nz=dz/d,ma=1/a.form.mass,mb=1/b.form.mass,k=(q-d)*.5/(ma+mb)
   a.x+=nx*k*ma;a.y+=ny*k*ma;a.z+=nz*k*ma;b.x-=nx*k*mb;b.y-=ny*k*mb;b.z-=nz*k*mb
   const into=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny+(a.vz-b.vz)*nz;if(into>=0)continue
   const p=-1.25*into/(ma+mb);a.vx+=nx*p*ma;a.vy+=ny*p*ma;a.vz+=nz*p*ma;b.vx-=nx*p*mb;b.vy-=ny*p*mb;b.vz-=nz*p*mb
   for(const o of [a,b]){if(o.asleep&&-into>.4){o.asleep=false;o.calm=0}o.thud=max(o.thud,-into)}
  }
 }
 const near=(b,car)=>car&&hypot(car.vx,car.vz)>.3&&abs(b.x-car.x)<b.form.far+2.7&&abs(b.z-car.z)<b.form.far+2.7
 // car: middle x, z and height of the ground low, half size w and l, centre of
 // mass cx, cz, speed, mass and turn. What it gets back is left in jx, jz, jt.
 function step(dt,car=null){
  if(car)car.jx=car.jz=car.jt=0
  if(!live.length)return
  const n=max(1,Math.ceil(dt/STEP-.01)),h=dt/n
  for(const b of live){b.knock=b.thud=0;b.age+=dt;if(b.asleep&&near(b,car)){b.asleep=false;b.calm=0}}
  for(let i=0;i<n;i++){
   const cx=car?car.x+car.vx*h*(i+1-n):0,cz=car?car.z+car.vz*h*(i+1-n):0,at=car&&{...car,x:cx,z:cz,cx:car.cx+cx-car.x,cz:car.cz+cz-car.z}
   for(const b of live){
    if(b.asleep)continue
    b.vy-=G*h;const k=max(0,1-b.form.drag*h);b.vx*=k;b.vz*=k
    const w=hypot(b.wx,b.wy,b.wz);if(w>22){const s=22/w;b.wx*=s;b.wy*=s;b.wz*=s}
    b.x+=b.vx*h;b.y+=b.vy*h;b.z+=b.vz*h
    const q=b.q,x=b.wx*h/2,y=b.wy*h/2,z=b.wz*h/2,[a,c,d,e]=q
    q[0]=a+x*e+y*d-z*c;q[1]=c-x*d+y*e+z*a;q[2]=d+x*c-y*a+z*e;q[3]=e-x*a-y*c-z*d
    const l=1/hypot(...q);for(let k=0;k<4;k++)q[k]*=l
    frame(b);b.down=false;land(b)
    if(at){against(b,at)}
    // Close to rest the points take turns to push. Calm that down.
    if(b.down){const slow=b.firm&&hypot(b.vx,b.vy,b.vz)<.6&&hypot(b.wx,b.wy,b.wz)<1.3,s=max(0,1-(slow?7:1.1)*h);b.wx*=s;b.wy*=s;b.wz*=s;if(slow){b.vx*=s;b.vz*=s}}
   }
   if(at){car.jx+=at.jx;car.jz+=at.jz;car.jt+=at.jt}
  }
  for(const b of live){
   if(b.asleep)continue
   block(b)
   b.calm=!near(b,car)&&b.down&&hypot(b.vx,b.vy,b.vz)<.2&&hypot(b.wx,b.wy,b.wz)<.5||b.age>5&&!near(b,car)&&hypot(b.vx,b.vy,b.vz)<.6?b.calm+dt:0
   if(b.calm>.35){b.asleep=true;b.vx=b.vy=b.vz=b.wx=b.wy=b.wz=0}
  }
  crowd()
 }
 function remove(b){const i=live.indexOf(b);if(i>=0)live.splice(i,1)}
 return {live,add,step,remove,clear(){live.length=0}}
}
