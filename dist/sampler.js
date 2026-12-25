// Recorded sounds in the audio thread: textures that go on without an end, and
// single sounds that are set going and die away by themselves. A bank is one
// decoded file with the places from soundbank.js, see sounds.js. unit is what a
// step in its samples is worth.
const {cos,exp,max,min,PI,sin}=Math

export class Texture{
 // at: where in the ring it starts, so that two of the same never coincide.
 constructor(bank,name,rate,at=0){
  const [from,length]=bank.loops[name];this.data=bank.data;this.from=from;this.length=length;this.pos=at*length;this.pace=bank.rate/rate;this.unit=bank.unit
 }
 step(speed){
  this.pos+=speed*this.pace;if(this.pos>=this.length)this.pos-=this.length
  const q=this.from+this.pos,i=q|0,d=this.data,a=d[i];return (a+(d[i+1]-a)*(q-i))*this.unit
 }
}

export class Shots{
 constructor(rate,seed=5519){this.rate=rate;this.dt=1/rate;this.list=[];this.seed=seed;this.last={};this.l=this.r=0}
 rand(){this.seed=(Math.imul(this.seed,1664525)+1013904223)|0;return this.seed/2147483648}
 get busy(){return this.list.length>0}
 clear(){this.list.length=0;this.l=this.r=0}
 // gain: 1 is about as loud as the engine at full throttle. pan: -1 is left.
 // dull: 0 is close and hard, 1 far away or soft. fade: per second.
 play(bank,name,gain,{pan=0,pitch=1,wait=0,dull=0,fade=0,spread=.05,take=-1}={}){
  const all=bank?.shots[name];if(!all||!(gain>.0004))return null
  // Never the same take twice in a row.
  let k=take<0?min(all.length-1,(.5+.5*this.rand())*all.length|0):take%all.length
  if(take<0&&all.length>1&&k===this.last[name])k=(k+1)%all.length
  this.last[name]=k
  const [from,length]=all[k],p=(max(-1,min(1,pan))+1)*PI/4,pace=bank.rate/this.rate*pitch*(1+spread*this.rand())
  const v={data:bank.data,pos:from,end:from+length-2,pace,l:gain*bank.unit*cos(p)*1.414,r:gain*bank.unit*sin(p)*1.414,wait:wait*this.rate|0,open:dull>0?1-exp(-2*PI*(400+9600*(1-dull)**2)/this.rate):1,low:0,keep:fade?exp(-fade*this.dt):1,on:1}
  // The one that is nearest its end gives up its place.
  if(this.list.length>=18)this.list.splice(this.list.reduce((b,o,i,a)=>(o.end-o.pos)*(o.l+o.r)<(a[b].end-a[b].pos)*(a[b].l+a[b].r)?i:b,0),1)
  this.list.push(v);return v
 }
 step(){
  let l=0,r=0;const list=this.list
  for(let k=list.length-1;k>=0;k--){
   const v=list[k];if(v.wait>0){v.wait--;continue}
   const i=v.pos|0,a=v.data[i],x=a+(v.data[i+1]-a)*(v.pos-i);v.low+=v.open*(x-v.low);v.on*=v.keep
   const y=v.low*v.on;l+=y*v.l;r+=y*v.r
   if((v.pos+=v.pace)>=v.end||v.on<.0008){list[k]=list[list.length-1];list.pop()}
  }
  this.l=l;this.r=r
 }
}
