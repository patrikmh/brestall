import {halls,trucks,zones,jetties,tip,site,stage} from './ammern.js'

// How the snow lies on Ämmern, on the lattice that winter.js keeps. The wind
// has the whole lake to itself: it packs the snow in long drifts and sweeps
// the ice bare between them. On land it has stayed where it fell.
const {min,max,abs,hypot,floor,round}=Math
const sat=x=>max(0,min(1,x)),ease=x=>{x=sat(x);return x*x*(3-2*x)}
export function lakeSnow({depth,plan,noise,seedNoise,roundDepth,W,H,X0,Z0}){
 const {ground,shore,lane,across,packed}=plan,w=plan.W,h=plan.H,wild=new Float32Array(w*h)
 // What nobody has touched changes slowly, so a value per metre will do.
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k++){
  const x=X0+i,z=Z0+j,sh=shore[k]
  if(sh<-26){wild[k]=.44;continue}
  const broad=noise(x,z,2.3)
  if(sh<0){wild[k]=.30+.22*broad+.07*noise(x,z,9);continue}
  const u=.963*x+.27*z,v=.963*z-.27*x
  const field=.62*noise(x+40,z-17,1.55)+.38*noise(u*.42+9,v,5.2),drift=1-abs(2*noise(u*.3,v,8)-1)
  const lee=1-sat(sh/11)
  wild[k]=max(ease((field-.455+.25*lee)/.16)*(.05+.15*broad+.09*drift**3),.26*lee*lee*(.5+broad))
 }
 // Close to where the plough has been every cell counts. It leaves a thin and
 // uneven layer, thinnest where everybody drives, and a bank along each side.
 function lay(i,j,x,z,d,k,rest){
  let deep=0
  const dry=shore[k]<0,road=lane[k*4+1]+lane[k*4+2]
  if(d<.4){
   const s=sat((seedNoise(i,j)-100)/39)
   deep=s*s*(4+15*noise(x,z,14)+8*noise(x-6,z,6))
   // Small roads on land are packed snow. Road 134 has been scraped and sanded.
   if(dry)deep=lane[k*4+1]?deep*.5:11+deep*.5
   else{
    const half=lane[k*4+3]/16||6,line=lane[k*4]?1-ease((abs(across[k])/half-.42)/.5):.35,film=packed[k]*lane[k*4]/255
    deep=deep*(.62-.44*line)+film*(7+10*noise(x,z,9)+4*noise(x,z,31)-3*line)
    // Tongues of drift snow that have crept across since the plough went by.
    const u=.963*x+.27*z,v=.963*z-.27*x,crept=sat((noise(u*.5,v,2.6)-.705)/.1)
    deep=max(deep,crept*(14+22*noise(x,z,11)))
   }
  }
  if(d>-1.3){
   const lump=noise(x,z,31),rough=noise(x,z,17),broad=noise(x,z,2.3)
   const open=sat((d-.2)/1.6)*rest
   const ridge=d<3.4?sat((d+1.1-.6*rough)/.9)*sat((3.1-d-.7*lump)/1.3)*(.17+.36*rough*rough+.2*lump*rough+.12*broad)*(road?1.15:1):0
   deep=max(deep,roundDepth(max(open,ridge)))
  }
  return min(250,deep)
 }
 for(let b=0;b<h-1;b++)for(let a=0;a<w-1;a++){
  const k=b*w+a,x=X0+a,z=Z0+b,c=b*4*W+a*4
  const n00=wild[k],n10=wild[k+1],n01=wild[k+w],n11=wild[k+w+1],g=min(ground[k],ground[k+1],ground[k+w],ground[k+w+1])
  if(g>3.8){
   // The lattice itself adds the small waves that the wind has made.
   const ice=shore[k]>0?.36:.12
   for(let q=0;q<4;q++)for(let p=0;p<4;p++){
    const f=p/4,e=q/4,y=(n00*(1-f)+n10*f)*(1-e)+(n01*(1-f)+n11*f)*e
    depth[c+q*W+p]=y<.004?0:max(0,min(250,roundDepth(y*(1+ice*(seedNoise(a*4+p,b*4+q)/128-1)))))
   }
   continue
  }
  const g00=ground[k],g10=ground[k+1],g01=ground[k+w],g11=ground[k+w+1]
  for(let q=0;q<4;q++)for(let p=0;p<4;p++){
   const f=p/4,e=q/4,d=(g00*(1-f)+g10*f)*(1-e)+(g01*(1-f)+g11*f)*e
   depth[c+q*W+p]=lay(a*4+p,b*4+q,x+f,z+e,d,k+(f>.5?1:0)+(e>.5?w:0),(n00*(1-f)+n10*f)*(1-e)+(n01*(1-f)+n11*f)*e)
  }
 }
 const clear=(x,z,u,v,rim=.9)=>{for(let j=max(0,floor((z-v-1-Z0)*4));j<=min(H-1,(z+v+1-Z0)*4);j++)for(let i=max(0,floor((x-u-1-X0)*4));i<=min(W-1,(x+u+1-X0)*4);i++)depth[j*W+i]*=sat(max(abs(X0+i*.25-x)-u,abs(Z0+j*.25-z)-v)/rim+.12)}
 for(const [x,z,u,v] of Object.values(halls))if(x<X0+W/4)clear(x,z,u+.2,v+.2)
 for(const [x,z,l] of trucks)clear(x,z,1.2,l-.4)
 for(const j of jetties){const [a,b]=j,[c,d]=tip(j);clear((a+c)/2,(b+d)/2,max(.5,abs(c-a)/2),max(.5,abs(d-b)/2))}
 // Where the title is played some snow has to lie, for the wheels to throw.
 for(let j=floor((stage[1]-20-Z0)*4);j<(stage[1]+20-Z0)*4;j++)for(let i=floor((stage[0]-20-X0)*4);i<(stage[0]+20-X0)*4;i++){
  const x=X0+i*.25,z=Z0+j*.25,d=abs(hypot(x-stage[0],z-stage[1])-11.6),c=j*W+i;if(d<5)depth[c]=max(depth[c],min(26,sat((5-d)/3)*(8+26*noise(x,z,4)*noise(x+9,z,14)*1.6)))
 }
 // The car starts on clear ground.
 for(const {at:[x,z]} of zones)for(let j=floor((z-3.6-Z0)*4);j<(z+3.6-Z0)*4;j++)for(let i=floor((x-3.6-X0)*4);i<(x+3.6-X0)*4;i++)
  depth[j*W+i]*=sat((hypot(X0+i*.25-x,Z0+j*.25-z)-1.9)/1.48)
}

// What there is to hold on to, on the scale of footing.js and once for every
// metre. The ice is slippery all over. The course has been scraped, and where a
// thin layer of snow has been driven into it the studs find a hold. It is worst
// where it lies bare, as in every bend that the wheels have polished.
export function lakeFooting(plan,wave){
 const {W,H,shore,lane,packed}=plan,map=new Float32Array(W*H)
 for(let j=0,k=0;j<H;j++)for(let i=0;i<W;i++,k++){
  const x=site.x0+i,z=site.z0+j,rough=wave(x*.07,z*.07)+.5*wave(x*.23+9,z*.23)
  if(shore[k]<0){map[k]=lane[k*4+1]?.66*lane[k*4+1]/255:lane[k*4+2]?(.10+.12*rough)*lane[k*4+2]/255:0;continue}
  let f=-.46+.34*rough
  if(lane[k*4])f+=(-.20+.25*packed[k]+.08*rough-f)*lane[k*4]/255
  map[k]=max(-1,f)
 }
 return map
}
