// The engine from recordings, one ignition after the other. native/sound has
// put a mark on every ignition in some long pulls and lifts of the throttle.
// The crank of the simulation decides how fast the marks go by, so the pitch is
// always exact, and a new piece is picked where the recording had about the
// same revs. Two pieces meet with their ignitions on top of each other and with
// the same cylinder in turn, and that is why the joint is not heard.
const {abs,cos,exp,floor,log,max,min,PI,sin}=Math

// ── In the page ──
// The table holds the marks as steps in base64. steps: sixteenths of a sample.
function marksOf([first,turn,text],scale,shift){
 const raw=atob(text),n=raw.length/2,marks=new Float64Array(n+1);let at=first*16
 marks[0]=first*scale+shift
 for(let i=0;i<n;i++){at+=raw.charCodeAt(2*i)|raw.charCodeAt(2*i+1)<<8;marks[i+1]=at/16*scale+shift}
 return {turn,marks}
}
const even=(a,n)=>a.map((_,i)=>{let s=0,w=0;for(let k=-n;k<=n;k++){const j=abs(i+k),v=j>=a.length?2*a.length-2-j:j,g=n+1-abs(k);s+=a[v]*g;w+=g}return s/w})
// pace: the logarithm of ignitions per second. slope: how that changes from one
// ignition to the next. scale and shift: what the browser did to the file.
export function unpack(row,rate,scale=1,shift=0){
 const {turn,marks}=marksOf(row,scale,shift),n=marks.length
 const pace=even(Float32Array.from(marks,(m,i)=>{const a=max(0,i-1),b=min(n-1,i+1);return log(rate*(b-a)/(marks[b]-marks[a]))}),7)
 const wide=even(pace,12),slope=wide.map((_,i)=>{const a=max(0,i-1),b=min(n-1,i+1);return (wide[b]-wide[a])/(b-a)})
 return {turn,marks,pace,slope}
}

// ── In the audio thread ──
// How far from the revs of the game a piece may drift, as a logarithm. Nothing
// happens to the pitch, only the colour of the sound follows along a little.
const near=.24,limit=.11,fade=2.6
const low=log(16),high=log(400),cell=.01,cells=Math.ceil((high-low)/cell)
// Marks too close to an end of the piece are of no use.
const head=4,tail=12
// The two sides of a joint. Between a straight line, which keeps the note at
// the same strength, and a circle, which keeps the noise.
const ramp=Float32Array.from({length:66},(_,i)=>sin(min(1,i/64)*PI/2)**1.4)
export class Cycles{
 constructor(bank,parts,seed=1){
  this.data=bank.data;this.unit=bank.unit;this.parts=parts;this.cylinders=bank.cylinders;this.seed=seed
  // For any revs the nearest ones that there is a recording of.
  const has=new Uint8Array(cells),most=parts.reduce((s,p)=>s+p.pace.length,0);this.home=new Float32Array(cells)
  for(const {pace} of parts)for(let k=head;k<pace.length-tail;k++)has[max(0,min(cells-1,(pace[k]-low)/cell|0))]=1
  for(let i=0;i<cells;i++){let d=0;while(d<cells&&!has[i-d]&&!has[i+d])d++;this.home[i]=low+cell*((has[i-d]?i-d:i+d)+.5)}
  this.whom=new Int32Array(most);this.when=new Int32Array(most);this.worth=new Float32Array(most)
  this.reset()
 }
 rand(){this.seed=(Math.imul(this.seed,1664525)+1013904223)|0;return .5+this.seed/4294967296}
 // a and b: the piece that is heard and the one that takes over.
 reset(){this.a=this.b=-1;this.shiftA=this.shiftB=this.since=this.wait=this.trend=this.last=this.joints=this.seen=this.side=0;this.room=limit;this.recent=[]}
 // Between two recordings it holds on to the one it has, so that it does not
 // go back and forth in the middle.
 aim(now){
  const home=this.home[max(0,min(cells-1,(now-low)/cell|0))]
  if(abs(home-now)<.16){this.side=0;return now}
  if(!this.side||abs(this.side-now)>abs(home-now)+.06)this.side=home
  return this.side
 }
 pick(phase,goal){
  const whole=floor(phase),count=this.cylinders,here=this.a<0?goal:this.parts[this.a].pace[max(0,min(this.parts[this.a].pace.length-1,phase+this.shiftA|0))];let n=0,top=0
  // The second time any cylinder will do.
  for(let any=0;any<2&&!n;any++)for(let p=0;p<this.parts.length;p++){
   const {turn,pace,slope}=this.parts[p],end=pace.length-tail,step=any?1:count
   let k=head;if(!any)while((k+turn-whole)%count)k++
   for(;k<end;k+=step){
    const d=pace[k]-goal,off=abs(d);if(off>near)continue
    // How many ignitions until it has drifted too far from the crank, how much
    // the colour changes at the joint, and how wrong it is to begin with.
    const s=slope[k]-this.trend,room=max(limit,off+.03),l=(s>0?room-d:room+d)/max(abs(s),2e-4)
    let worth=max(.01,min(l,end-k+4,120))*exp(-6*abs(pace[k]-here)-7*max(0,off-.07))
    for(const r of this.recent)if(r[0]===p&&abs(k-r[1])<24)worth*=.35
    this.whom[n]=p;this.when[n]=k;this.worth[n++]=worth;if(worth>top)top=worth
   }
  }
  // One of the good ones, and seldom the same as just now.
  let sum=0;for(let i=0;i<n;i++)if(this.worth[i]>=.6*top)sum+=this.worth[i]
  let r=this.rand()*sum,at=0;for(let i=0;i<n;i++)if(this.worth[i]>=.6*top){at=i;if((r-=this.worth[i])<=0)break}
  const found=[this.whom[at],this.when[at]];this.room=max(limit,abs(this.parts[found[0]].pace[found[1]]-goal)+.03);this.recent.push(found);if(this.recent.length>3)this.recent.shift()
  return found
 }
 think(phase,hz,dt){
  const now=log(max(8,hz)),goal=this.aim(now)
  // How the revs change from one ignition to the next, over some hundredths of
  // a second. The game only says so once in a picture.
  if(this.last)this.trend+=.022*(max(-.05,min(.05,(now-this.last)/(48*hz*dt)))-this.trend)
  this.last=now
  if(this.a<0){const [p,k]=this.pick(phase,goal);this.a=p;this.shiftA=k-floor(phase);this.since=phase;return}
  if(this.b>=0||phase-this.since<fade)return
  const {pace}=this.parts[this.a],k=phase+this.shiftA
  if(k>=0&&k<pace.length-6-fade&&abs(pace[k|0]-goal)<this.room)return
  const [p,j]=this.pick(phase,goal);this.b=p;this.shiftB=j-floor(phase);this.since=phase;this.joints++
 }
 read(which,shift,phase){
  const m=this.parts[which].marks,k=max(0,min(m.length-1.001,phase+shift)),i=k|0,at=m[i]+(m[i+1]-m[i])*(k-i),j=at|0,u=at-j,d=this.data
  const y0=d[j-1],y1=d[j],y2=d[j+1],y3=d[j+2]
  return (((.5*(y3-y0)+1.5*(y1-y2))*u+y0-2.5*y1+2*y2-.5*y3)*u*u+.5*(y2-y0)*u+y1)*this.unit
 }
 // phase: ignitions since the start. hz: how many there are in a second, even.
 step(phase,hz,dt){
  // Begin anew after a pause, instead of where it was.
  if(abs(phase-this.seen)>1.5){this.a=this.b=-1;this.wait=this.last=this.trend=0}
  this.seen=phase
  if(--this.wait<=0){this.wait=48;this.think(phase,hz,dt)}
  if(this.b<0)return this.read(this.a,this.shiftA,phase)
  const u=max(0,phase-this.since)/fade
  if(u>=1){this.a=this.b;this.shiftA=this.shiftB;this.b=-1;return this.read(this.a,this.shiftA,phase)}
  const f=u*64,i=f|0,g=f-i,on=ramp[i]+(ramp[i+1]-ramp[i])*g,off=ramp[64-i]+(ramp[max(0,63-i)]-ramp[64-i])*g
  return this.read(this.a,this.shiftA,phase)*off+this.read(this.b,this.shiftB,phase)*on
 }
}
