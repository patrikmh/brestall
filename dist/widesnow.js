import * as T from './three.module.js'
import {halls,trucks,zones,jetties,tip,stage} from './ammern.js'
import {field} from './site.js'
import {ploughBank} from './lakesnow.js'

// The snow on a lake that is several kilometres long. The lattice of 25 cm that
// winter.js keeps for a whole place only covers what lies round the car here.
// It is used round and round: when the car moves on, the strip that is left
// behind is written over with what comes into reach ahead. How the wind has
// laid the snow follows from the place alone, so it is the same on the way back.
const {min,max,abs,hypot,floor,ceil,round}=Math
const sat=x=>max(0,min(1,x)),ease=x=>{x=sat(x);return x*x*(3-2*x)},cm=.0028
export function wideSnow(noise,seedNoise,plan){
 const W=field.w*4,M=W-1,BLOCK=4,HALF=W/8/BLOCK,ALL=HALF*2,depth=new Uint8Array(W*W),unpacked=new Uint8Array(W*W)
 const texture=new T.DataTexture(depth,W,W,T.RedFormat);texture.magFilter=texture.minFilter=T.LinearFilter;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.unpackAlignment=1
 const units=h=>round(h/cm),{shore,ground,lane,across,packed,read}=plan
 // Metres of snow that nobody has touched, see lakesnow.js. sh: metres out from
 // the shore.
 function wild(x,z,sh=read(shore,x,z)){
  if(sh<-26)return .44
  const broad=noise(x,z,2.3)
  if(sh<0)return .30+.22*broad+.07*noise(x,z,9)
  const u=.963*x+.27*z,v=.963*z-.27*x,gust=noise(u*.42+9,v,5.2),bed=.56*noise(x+40,z-17,1.55)+.44*gust
  const drift=noise(u*.14,v+2.7*(gust-.5),17),lee=1-sat(sh/11)
  // On so much open ice the snow gathers in long fields, kilometres apart.
  const sweep=noise(u*.21+70,v*.55,.52),cover=ease((bed+.30*(sweep-.5)+.21*(drift-.5)-.47+.25*lee)/.17)
  return max(cover*(.03+.07*broad+.05*ease((drift-.44)/.28)),.24*lee*lee*(.5+broad))
 }
 const near=(map,x,z)=>{const i=max(0,min(plan.W-1,round((x-plan.x0)/plan.cell))),j=max(0,min(plan.H-1,round((z-plan.z0)/plan.cell)));return map[(j*plan.W+i)]}
 const way=(x,z,c)=>{const i=max(0,min(plan.W-1,round((x-plan.x0)/plan.cell))),j=max(0,min(plan.H-1,round((z-plan.z0)/plan.cell)));return lane[(j*plan.W+i)*4+c]}
 // Beside and on the few roads every square counts.
 function lay(x,z,d,rest,wind){
  let deep=0;const dry=near(shore,x,z)<0,i=round(x*4),j=round(z*4)
  if(d<.4){
   const s=sat((seedNoise(i,j)-100)/39);deep=s*s*(4+15*noise(x,z,14)+8*noise(x-6,z,6))
   if(dry)deep=11+deep*.5
   else{
    const u=.963*x+.27*z,v=.963*z-.27*x,gust=noise(u*.5,v,2.6),ribbon=noise(u*.16,v+2.7*(gust-.5),24),film=read(packed,x,z)*way(x,z,0)/255
    deep=max(deep*.6+film*(7+10*noise(x,z,9)),ease((gust+.36*(ribbon-.5)-.665)/.14)*(12+19*ribbon),ease((d+2.6)/2.3)*ease((ribbon-.49)/.19)*(20-12*wind))
   }
  }
  if(d>-1.3){
   const ridge=d<3.4?ploughBank(d,noise(x,z,2.3),noise(x,z,17),noise(x,z,36),noise(x,z,76),!dry,wind):0,open=ease((d-.22)/1.52)*rest*(1+(dry?.12:.36)*(seedNoise(i,j)/128-1))
   deep=max(deep,units(max(open,ridge)))
  }
  return min(250,deep)
 }
 const laid=[]
 // Write a rectangle of whole metres.
 function fill(x0,z0,w,h){
  const n=w+1,rest=new Float32Array(n*(h+1)),dist=new Float32Array(n*(h+1)),wet=new Float32Array(n*(h+1))
  for(let b=0,k=0;b<=h;b++)for(let a=0;a<=w;a++,k++){const x=x0+a,z=z0+b,sh=wet[k]=read(shore,x,z);rest[k]=wild(x,z,sh);dist[k]=read(ground,x,z)}
  for(let b=0;b<h;b++)for(let a=0;a<w;a++){
   const k=b*n+a,n00=rest[k],n10=rest[k+1],n01=rest[k+n],n11=rest[k+n+1],g00=dist[k],g10=dist[k+1],g01=dist[k+n],g11=dist[k+n+1],x=x0+a,z=z0+b,free=min(g00,g10,g01,g11)>3.8,grit=wet[k]>0?.36:.12,wind=.963*(g10-g00+g11-g01)*.5+.27*(g01-g00+g11-g10)*.5
   if(free&&n00+n10+n01+n11<.004){for(let q=0;q<4;q++){const c=((z*4+q)&M)*W;for(let p=0;p<4;p++)depth[c+((x*4+p)&M)]=0}continue}
   for(let q=0;q<4;q++){
    const e=q/4,c=((z*4+q)&M)*W
    for(let p=0;p<4;p++){
     const f=p/4,y=(n00*(1-f)+n10*f)*(1-e)+(n01*(1-f)+n11*f)*e
     depth[c+((x*4+p)&M)]=free?y<.004?0:max(0,min(250,units(y*(1+grit*(seedNoise(x*4+p,z*4+q)/128-1))))):lay(x+f,z+e,(g00*(1-f)+g10*f)*(1-e)+(g01*(1-f)+g11*f)*e,y,max(-1,min(1,wind)))
    }
   }
  }
  tidy(x0,z0,x0+w,z0+h)
  for(let j=z0*4;j<(z0+h)*4;j++){const c=(j&M)*W;for(let i=x0*4;i<(x0+w)*4;i++){const k=c+(i&M);unpacked[k]=depth[k]}}
  for(const l of laid)over(l,x0,z0,x0+w,z0+h)
 }
 // Every square of the lattice within both of two rectangles.
 function each(a0,b0,a1,b1,x0,z0,x1,z1,visit){
  for(let j=max(ceil(b0*4),z0*4);j<=min(floor(b1*4),z1*4-1);j++)for(let i=max(ceil(a0*4),x0*4);i<=min(floor(a1*4),x1*4-1);i++)visit((j&M)*W+(i&M),i/4,j/4)
 }
 const bare=[...Object.values(halls).filter(([x])=>x<8000).map(([x,z,w,h])=>[x,z,w+.2,h+.2]),...trucks.map(([x,z,l])=>[x,z,1.2,l-.4]),...jetties.map(j=>{const [a,b]=j,[c,d]=tip(j);return [(a+c)/2,(b+d)/2,max(.5,abs(c-a)/2),max(.5,abs(d-b)/2)]})]
 function tidy(x0,z0,x1,z1){
  for(const [x,z,u,v] of bare)each(x-u-1,z-v-1,x+u+1,z+v+1,x0,z0,x1,z1,(k,a,b)=>{depth[k]*=sat(max(abs(a-x)-u,abs(b-z)-v)/.9+.12)})
  // Where the title is played some snow has to lie, for the wheels to throw.
  each(stage[0]-20,stage[1]-20,stage[0]+20,stage[1]+20,x0,z0,x1,z1,(k,x,z)=>{const d=abs(hypot(x-stage[0],z-stage[1])-11.6);if(d<5)depth[k]=max(depth[k],min(26,sat((5-d)/3)*(8+26*noise(x,z,4)*noise(x+9,z,14)*1.6)))})
  // The car has swept the ice under it clean where it starts.
  for(const {at:[x,z,yaw]} of zones){const u=Math.sin(yaw),v=Math.cos(yaw);each(x-11,z-11,x+11,z+11,x0,z0,x1,z1,(k,a,b)=>{
   const dx=a-x,dz=b-z,side=abs(dx*v-dz*u),along=abs(dx*u+dz*v);if(side>4||along>9)return
   depth[k]*=max(ease((side-1.9)/1.4),ease((along-1.9)/(3+2.5*ease((.51-abs(side-.81))/.42))))
  })}
 }
 function over([x,z,reach,fn],x0,z0,x1,z1){each(x-reach,z-reach,x+reach,z+reach,x0,z0,x1,z1,(k,a,b)=>{depth[k]=unpacked[k]=max(0,min(250,units(fn(a,b,unpacked[k]*cm,noise(a,b,17)))))})}

 // ── The window ──
 let bx=0,bz=0,whole=true;const strips=[]
 const at=v=>floor(v/BLOCK)-HALF
 function renew(x,z){bx=at(x);bz=at(z);fill(bx*BLOCK,bz*BLOCK,ALL*BLOCK,ALL*BLOCK);strips.length=0;whole=true}
 // A few metres at a time, so that no picture has to wait. Whoever turns up
 // somewhere else gets all of it anew.
 function follow(x,z){
  const tx=at(x),tz=at(z);if(abs(tx-bx)>HALF*.7||abs(tz-bz)>HALF*.7){renew(x,z);return true}
  for(let turn=0;turn<2;turn++){
   if(tx!==bx){const s=tx>bx?1:-1,col=s>0?bx+ALL:bx-1;bx+=s;fill(col*BLOCK,bz*BLOCK,BLOCK,ALL*BLOCK);strips.push([col*BLOCK*4,bz*BLOCK*4,BLOCK*4,W])}
   if(tz!==bz){const s=tz>bz?1:-1,row=s>0?bz+ALL:bz-1;bz+=s;fill(bx*BLOCK,row*BLOCK,ALL*BLOCK,BLOCK);strips.push([bx*BLOCK*4,row*BLOCK*4,W,BLOCK*4])}
  }
  return false
 }
 const inside=(x,z)=>x>=bx*BLOCK+.5&&x<(bx+ALL)*BLOCK-.5&&z>=bz*BLOCK+.5&&z<(bz+ALL)*BLOCK-.5
 function sample(x,z){
  if(!inside(x,z))return wild(x,z)
  const u=x*4,v=z*4,i=floor(u),j=floor(v),a=(j&M)*W,b=((j+1)&M)*W,p=i&M,q=(i+1)&M,f=u-i,g=v-j
  return cm*((depth[a+p]*(1-f)+depth[a+q]*f)*(1-g)+(depth[b+p]*(1-f)+depth[b+q]*f)*g)
 }
 let left=1e9,right=-1e9,top=1e9,bottom=-1e9
 const mark=(i,j)=>{left=min(i,left);right=max(i,right);top=min(j,top);bottom=max(j,bottom)}
 function berm(i,j,more){
  if(more<=0)return
  const k=(j&M)*W+(i&M),old=depth[k],h=min(248,unpacked[k]+21,old+more);if(h<=old)return
  depth[k]=h;mark(i,j)
 }
 function crush(x,z,dx=0,dz=0,bias=0){
  if(!inside(x,z))return
  const u=x*4,v=z*4,a=round(u),b=round(v);let shifted=0
  for(let j=b-1;j<=b+1;j++)for(let i=a-1;i<=a+1;i++){
   const k=(j&M)*W+(i&M),r2=(i-u)**2+(j-v)**2;if(depth[k]===0||r2>1.5)continue
   const remain=unpacked[k]*(.108+.108*sat(unpacked[k]/145)),t=.69*sat(1-r2/1.49),compacted=round(depth[k]+(remain-depth[k])*t)
   if(compacted<depth[k]){shifted+=depth[k]-compacted;depth[k]=compacted;mark(i,j)}
  }
  if(shifted>4&&(dx||dz)){const h=shifted*.112;berm(round(u+1.63*dx),round(v+1.63*dz),round(h*(1+bias)));berm(round(u-1.63*dx),round(v-1.63*dz),round(h*(1-bias)))}
 }
 function flush(renderer){
  if(right>=left){strips.push([left,top,right-left+1,bottom-top+1]);left=top=1e9;right=bottom=-1e9}
  if(whole){whole=false;strips.length=0;texture.needsUpdate=true;return}
  if(!strips.length)return
  const record=renderer?.properties?.get(texture)
  if(!record?.__webglTexture||record.__version!==texture.version){texture.needsUpdate=true;strips.length=0;return}
  const gl=renderer.getContext();renderer.state.bindTexture(gl.TEXTURE_2D,record.__webglTexture)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_ROW_LENGTH,W)
  // What crosses the seam of the map goes up in two pieces, or in four.
  for(const [x,y,w,h] of strips)for(let j=0;j<h;){const v=(y+j)&M,n=min(h-j,W-v);for(let i=0;i<w;){const u=(x+i)&M,m=min(w-i,W-u);gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,u);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,v);gl.texSubImage2D(gl.TEXTURE_2D,0,u,v,m,n,gl.RED,gl.UNSIGNED_BYTE,depth);i+=m}j+=n}
  gl.pixelStorei(gl.UNPACK_ROW_LENGTH,0);gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,0);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0);strips.length=0
 }
 function reset(){depth.set(unpacked);strips.length=0;left=top=1e9;right=bottom=-1e9;whole=true}
 function layAt(x,z,reach,fn){const l=[x,z,reach,fn];laid.push(l);over(l,bx*BLOCK,bz*BLOCK,(bx+ALL)*BLOCK,(bz+ALL)*BLOCK);whole=true}
 // A rough picture of all of it, for what lies beyond the window. The second
 // channel of the kind of ground is free here, as no big road comes near.
 for(let j=0,k=0;j<plan.H;j++)for(let i=0;i<plan.W;i++,k++)plan.kind[k*4+1]=min(250,units(wild(plan.x0+i*plan.cell,plan.z0+j*plan.cell,shore[k])*ease((ground[k]-.2)/3)))
 renew(...zones[0].at)
 return {sample,crush,texture,reset,flush,lay:layAt,follow,depth}
}
