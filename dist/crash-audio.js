// The sound of crashes. Everything that is hit rings in a few places of its
// own, set going by a burst of noise and by the pieces that rattle after it.
// Runs in the audio thread together with the engine, see motor.js.
const {abs,cos,exp,max,min,PI,sin}=Math
// modes: pitch, how fast it dies away and how loud. burst: the first blow.
// rattle: pieces per second that follow and how fast they get fewer. level: how
// loud it is next to the engine.
const voices={
 metal:{modes:[[88,11,1.5],[171,15,1.1],[318,19,.8],[507,24,.62],[842,30,.46],[1395,38,.34],[2240,52,.22]],burst:[1,26],rattle:[150,8,.75],deep:1,level:.105},
 vagn:{modes:[[566,10,.30],[934,11,.42],[1377,13,.5],[2063,15,.46],[2791,19,.36],[3920,26,.22]],burst:[.35,70],rattle:[44,4.6,.9],deep:.25,level:.12},
 glass:{modes:[[2210,13,.24],[3080,15,.36],[4170,18,.42],[5330,23,.40],[6810,29,.30]],burst:[.85,34],rattle:[190,5.2,.8],deep:0,level:.085},
 lamp:{modes:[[2620,24,.26],[3710,28,.4],[5020,33,.42],[6540,40,.3]],burst:[.8,60],rattle:[95,12,.8],deep:0,level:.10},
 wood:{modes:[[131,30,1.3],[247,36,1],[402,44,.75],[733,60,.45],[1180,80,.22]],burst:[.9,80],rattle:[26,11,.7],deep:.6,level:.13},
 plast:{modes:[[310,46,.8],[585,58,.65],[1120,80,.45],[1960,110,.25]],burst:[.8,95],rattle:[30,14,.6],deep:.2,level:.19},
 stone:{modes:[[74,30,1.4],[205,48,.8],[690,90,.4]],burst:[1,70],rattle:[20,18,.5],deep:.8,level:.19},
 twigs:{modes:[[480,60,.3],[1350,90,.4],[2600,120,.35]],burst:[.5,24],rattle:[130,9,.7],deep:.1,level:.15},
 snow:{modes:[[58,20,1.6],[126,34,.8]],burst:[.7,14],rattle:[0,1,0],deep:.7,level:.105},
 soft:{modes:[[66,26,1.4],[150,46,.6]],burst:[.6,60],rattle:[0,1,0],deep:.5,level:.2}
}
export class Crash{
 constructor(rate){this.rate=rate;this.dt=1/rate;this.list=[];this.seed=4127;this.l=this.r=0;this.alarm=this.horn=0;this.horned=0;this.a=this.b=0}
 rand(){this.seed=(Math.imul(this.seed,1664525)+1013904223)|0;return this.seed/2147483648}
 get busy(){return this.list.length>0||this.horn>.0005||this.alarm>0}
 // force: how hard it was in metres per second. pan: -1 is left.
 add(kind,force,pan=0){
  const v=voices[kind];if(!v||!(force>.2))return
  const loud=min(1.25,(force/11)**.85),bright=min(1,.35+force/14),out=voices[kind].modes.map(([hz,fade,gain],i)=>{
   const w=2*PI*min(.42*this.rate,hz*(1+.05*this.rand()))/this.rate,r=exp(-fade*this.dt)
   return {a:2*r*cos(w),b:r*r,y:0,z:0,s:gain*(i<2?1:bright)*sin(w)*2.2}
  })
  // The one that has died away the most gives up its place.
  if(this.list.length>=9)this.list.sort((a,b)=>b.left-a.left).pop()
  this.list.push({v,out,loud,t:0,left:loud,low:0,pan:max(-1,min(1,pan))*.7,hold:.0012+.0016*abs(this.rand())})
 }
 step(){
  let l=0,r=0
  for(let k=this.list.length-1;k>=0;k--){
   const o=this.list[k],{burst,rattle,deep}=o.v,t=o.t+=this.dt,n=this.rand()
   const blow=burst[0]*exp(-t*burst[1])*(1-exp(-t/o.hold));o.low+=.055*(n-o.low)
   let y=(n*.62+o.low*deep*2.6)*blow*.55
   const more=rattle[0]*exp(-t*rattle[1])*this.dt,hit=more>0&&abs(this.rand())<more?this.rand()*rattle[2]*exp(-t*rattle[1]*.5):0,which=hit?abs(this.rand())*o.out.length|0:-1
   for(let i=0;i<o.out.length;i++){
    const m=o.out[i],x=(n*blow*.42+(i===which?hit*9:0))*m.s,q=x+m.a*m.y-m.b*m.z;m.z=m.y;m.y=q;y+=q
   }
   y*=o.loud*o.v.level;l+=y*(1-o.pan);r+=y*(1+o.pan)
   o.left=o.loud*exp(-t*min(rattle[1]||9,o.v.modes[0][1])*.8);if(o.left<.0025||t>2.6)this.list.splice(k,1)
  }
  // A car alarm somewhere on the car park.
  this.horn+=.00012*(this.alarm-this.horn)
  if(this.horn>.0005){
   this.horned+=this.dt;const on=this.horned%.74>.37?1:0;this.a+=(on-this.a)*.004;const p=this.horned*2*PI
   const q=(sin(p*417)+.42*sin(p*834+.4)+.3*sin(p*1251)+.8*sin(p*522)+.34*sin(p*1044))*.085*this.a*this.horn;l+=q;r+=q
  }else if(!this.alarm)this.horned=0
  this.l=l;this.r=r
 }
}
