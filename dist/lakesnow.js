import {halls,trucks,zones,jetties,tip,site,cell,stage} from './ammern.js'

// How the snow lies on Ämmern, on the lattice that winter.js keeps. The wind
// has the whole lake to itself: it packs the snow in long drifts and sweeps
// the ice bare between them. On land it has stayed where it fell.
const {min,max,abs,hypot,floor}=Math
const sat=x=>max(0,min(1,x)),ease=x=>{x=sat(x);return x*x*(3-2*x)}

// The loose part of the plough bank, in metres. A blade leaves a short cut,
// a broken crest, then a second, lower roll where pieces tumble off the back.
// On exposed ice the lee side trails off further in the direction of the wind.
// The forest uses the same profile, without the crosswind or the extra load.
export function ploughBank(d,load,roll,block,crumb,ice=false,wind=0){
 const push=ease((roll-.25)/.48),clod=ease((block+.35*(crumb-.5)-.38)/.26)
 const crest=.4+.65*(load-.5)+.39*(roll-.5)+.26*(block-.5)
 const t=d-crest+.12*(clod-.5),face=ease((t+.98)/.87)
 const tail=1-ease((t+.16)/(1.46+.33*push+(ice?.38+.36*wind:0)))
 const height=.169+.14*load+.15*push+.10*clod+.115*(crumb-.5)+(ice?.067:0)
 // Chunks break loose at intervals, exposing a steeper face with a
 // broader fan of debris below it. Keep the last of it inside the apron.
 const split=ease((crumb+.42*(block-.5)-.50)/.22)
 const ledge=1-abs(t+.36+.14*(roll-.5))/.34
 const back=1-abs(t-1.08-.32*(block-.5))/(.65+.19*push)
 const spill=1-abs(t+.93+.33*(crumb-.5))/(.36+.18*split)
 return max(height*face*tail+split*(.09*ease(ledge)-.029*ease(back)),
  (.10+.18*clod+.09*push)*ease(back),
  (.019+.076*clod+.098*split)*ease(spill)*ease((d+1.3)/.45))
}

export function lakeSnow({depth,plan,noise,seedNoise,roundDepth,W,H,X0,Z0}){
 const {ground,shore,lane,across,packed}=plan,w=plan.W,h=plan.H,wild=new Float32Array(w*h)
 // What nobody has touched changes slowly, so a value per metre will do.
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k++){
  const x=X0+i,z=Z0+j,sh=shore[k]
  if(sh<-26){wild[k]=.44;continue}
  const broad=noise(x,z,2.3)
  if(sh<0){wild[k]=.30+.22*broad+.07*noise(x,z,9);continue}
  const u=.963*x+.27*z,v=.963*z-.27*x
  // Long ripples of snow die away in patches. Use the same wind vector as
  // the crust in snowfield.js and warp the finer ridges round the broad ones.
  const gust=noise(u*.42+9,v,5.2),field=.56*noise(x+40,z-17,1.55)+.44*gust
  const drift=noise(u*.14,v+2.7*(gust-.5),17)
  const lee=1-sat(sh/11)
  const cover=ease((field+.21*(drift-.5)-.45+.25*lee)/.17)
  // Nobody clears a way here, so the drifts are low enough to drive through.
  // Deep snow only lies in the lee of the shore.
  wild[k]=max(cover*(.03+.07*broad+.05*ease((drift-.44)/.28)),.24*lee*lee*(.5+broad))
 }
 // Close to where the plough has been every cell counts. It leaves a thin and
 // uneven layer, thinnest where everybody drives, and a bank along each side.
 function lay(i,j,x,z,d,k,rest,wind){
  let deep=0
  const dry=shore[k]<0
  if(d<.4){
   const s=sat((seedNoise(i,j)-100)/39)
   deep=s*s*(4+15*noise(x,z,14)+8*noise(x-6,z,6))
   // Small roads on land are packed snow. Road 134 has been scraped and sanded.
   if(dry)deep=lane[k*4+1]?deep*.5:11+deep*.5
   else{
    // Sample the metre grid continuously so the film never shows its squares.
    const half=lane[k*4+3]/16||6,line=lane[k*4]?1-ease((abs(plan.read(across,x,z))/half-.42)/.5):.35,film=plan.read(packed,x,z)*lane[k*4]/255
    deep=deep*(.62-.44*line)+film*(7+10*noise(x,z,9)+4*noise(x,z,31)-3*line)
    // Tongues of drift snow that have crept across since the plough went by.
    const u=.963*x+.27*z,v=.963*z-.27*x,gust=noise(u*.5,v,2.6)
    const ribbon=noise(u*.16,v+2.7*(gust-.5),24)
    const crept=ease((gust+.36*(ribbon-.5)-.665)/.14)
    const apron=ease((d+2.6)/2.3)*ease((ribbon-.49)/.19)
    deep=max(deep,crept*(12+19*ribbon),apron*(20-12*wind))
    // Break the thin film into feathered streaks, keeping swept ice clear.
    if(deep>0&&deep<20){
     const wisp=noise(.19*u,v+.9*(gust-.5),72)
     deep=max(0,deep+22*(wisp-.49)*ease(deep/7)*ease((20-deep)/4))
    }
   }
  }
  if(d>-1.3){
   const ridge=d<3.4?ploughBank(d,noise(x,z,2.3),noise(x,z,17),noise(x,z,36),noise(x,z,76),!dry,wind):0
   const open=ease((d-.22)/1.52)*rest*(1+(dry?.12:.36)*(seedNoise(i,j)/128-1))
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
   // Project the wind onto the outward normal of the cleared strip.
   const wind=max(-1,min(1,.963*((g10-g00)*(1-e)+(g11-g01)*e)+.27*((g01-g00)*(1-f)+(g11-g10)*f)))
   depth[c+q*W+p]=lay(a*4+p,b*4+q,x+f,z+e,d,k+(f>.5?1:0)+(e>.5?w:0),(n00*(1-f)+n10*f)*(1-e)+(n01*(1-f)+n11*f)*e,wind)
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
 // The cars in the starting grid have swept the ice clean under them. Taper
 // the bare spots into two long tyre paths in the direction of each start.
 for(const [index,{at:[x,z,yaw]}] of zones.entries()){
  const u=Math.sin(yaw),v=Math.cos(yaw)
  for(let j=max(0,floor((z-11-Z0)*4));j<min(H,(z+11-Z0)*4);j++)for(let i=max(0,floor((x-11-X0)*4));i<min(W,(x+11-X0)*4);i++){
   const dx=X0+i*.25-x,dz=Z0+j*.25-z,side=abs(dx*v-dz*u),along=abs(dx*u+dz*v)
   if(side>4||along>9)continue
   const worn=noise(dx*v-dz*u+index*9,(dx*u+dz*v)*.36,44)
   const tyres=ease((.51-abs(side-.81))/.42)
   const sides=ease((side-1.9)/(.68+1.35*worn))
   const ends=ease((along-1.9)/(1.1+3.3*worn+2.5*tyres))
   const verge=ease((plan.paved(x+dx,z+dz)+1.2)/.82)
   depth[j*W+i]*=max(sides,ends,verge)
  }
 }
}

// What there is to hold on to, on the scale of footing.js and once for every
// metre. The ice is slippery all over. Where the wind has packed a
// thin layer of snow onto it the studs find a hold, and it is worst where it
// lies bare.
export function lakeFooting(plan,wave){
 const {W,H,shore,lane,packed}=plan,map=new Float32Array(W*H)
 for(let j=0,k=0;j<H;j++)for(let i=0;i<W;i++,k++){
  const x=site.x0+i*cell,z=site.z0+j*cell,rough=wave(x*.07,z*.07)+.5*wave(x*.23+9,z*.23)
  if(shore[k]<0){map[k]=lane[k*4+1]?.66*lane[k*4+1]/255:lane[k*4+2]?(.10+.12*rough)*lane[k*4+2]/255:0;continue}
  // The wind has packed the snow hard in places, and there the studs hold.
  let f=-.44+.32*rough+.30*packed[k]
  if(lane[k*4+1]||lane[k*4+2])f=max(f,-.10+.08*rough)
  map[k]=max(-1,f)
 }
 return map
}
