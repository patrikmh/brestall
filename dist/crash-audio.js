import {Texture} from './sampler.js?v=42'
// The sound of crashes. Recorded ones as soon as they have arrived: a light
// knock and a heavy smash are different sounds, not the same one turned up.
// Until then everything that is hit rings in a few places of its own, set going
// by a burst of noise and by the pieces that rattle after it.
// Runs in the audio thread together with the engine, see motor.js.
const {abs,cos,exp,max,min,PI,sin}=Math
// f: how hard it was in metres per second. What is played, and how loud.
const recorded={
 metal:f=>f<2.6?[['knock',.62]]:f<7?[['metal',.86],['knock',.42]]:[['smash',1.12],['metal',.70],['tree',.55]],
 pole:f=>f<5?[['pole',.72]]:[['pole',.86],['metal',.62],['tree',.45]],
 sign:f=>[['sign',.62]],
 shed:f=>[['shed',.88],['glass',.42]],
 vagn:f=>f<9?[['cart',.74]]:[['cart',.86],['metal',.5]],
 glass:f=>[['glass',.80]],lamp:f=>[['lamp',.72]],
 wood:f=>f<4?[['wood',.58]]:[['wood',.80],['tree',.50]],
 tree:f=>f<4?[['tree',.70]]:[['tree',1.05],['twigs',.42],['metal',.45]],
 plast:f=>[['plastic',.62]],
 stone:f=>[['stone',.80]],
 twigs:f=>[['twigs',.66]],
 snow:f=>f<2.7?[['clod',.42]]:f<5.5?[['burst',.66]]:[['burst',.84],['bank',.60]],
 soft:f=>[['soft',.60]],
 // Dragged along, not hit.
 scrape:f=>[['scrape',.46]]
}
// The large things have sounds of their own in the file that is fetched last.
// The third number is how many seconds later it is heard, for what follows.
const grand={
 metal:f=>f<2.6?[['knock',.62]]:f<7?[['dent',.62],['metal',.62],['knock',.30]]:[['crumple',1.02],['smash',.52],['metal',.42],['debris',.46,.32]],
 rail:f=>f<3?[['knock',.55]]:[['rail',.86],['metal',.45],...f>8?[['debris',.38,.25]]:[]],
 shed:f=>f<8?[['shed',.88],['glass',.42]]:[['shelter',1.05],['debris',.34,.6]],
 vagn:f=>f<9?[['cart',.74]]:[['cart',.86],['metal',.5],['debris',.30,.2]],
 pane:f=>[['pane',1.0],...f>9?[['glass',.42,.24]]:[]],
 // A post bends at its foot and groans on the way down.
 bend:f=>[['pole',.74],['metal',.42],['creak',.58,.10]],
 topple:f=>f<9?[['topple',.72]]:[['topple',1.0],['boom',.52],['debris',.30,.3]],
 timber:f=>[['splinter',1.02],['wood',.45]],
 trunk:f=>f<9?[['trunk',.70],['twigs',.42]]:[['trunk',1.10],['tree',.42],['twigs',.46,.05]],
 arc:f=>[['arc',.62]],wire:f=>[['wire',.55]],
 plough:f=>[['plough',.82],['burst',.40]],
 straw:f=>[['straw',.95],['twigs',.46]],
 pump:f=>[['pump',.95],['metal',.45]],
 debris:f=>[['debris',.55]]
}
// And what stands in for them until it has arrived.
const instead={rail:'metal',pane:'glass',bend:'pole',topple:'pole',timber:'wood',trunk:'tree',arc:'lamp',wire:'sign',plough:'snow',straw:'twigs',pump:'metal',debris:'plast'}
export const grandKinds=Object.keys(grand)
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
 pole:{modes:[[196,7,.9],[402,8,.7],[811,10,.5],[1630,14,.3]],burst:[.8,60],rattle:[10,8,.5],deep:.7,level:.12},
 sign:{modes:[[232,6,.6],[509,7,.7],[894,9,.5],[1420,11,.3]],burst:[.6,70],rattle:[16,7,.6],deep:.2,level:.11},
 scrape:{modes:[[842,30,.2],[1395,38,.3],[2240,52,.3]],burst:[.5,9],rattle:[190,5,.6],deep:.1,level:.09},
 snow:{modes:[[58,20,1.6],[126,34,.8]],burst:[.7,14],rattle:[0,1,0],deep:.7,level:.105},
 soft:{modes:[[66,26,1.4],[150,46,.6]],burst:[.6,60],rattle:[0,1,0],deep:.5,level:.2}
}
voices.shed=voices.metal;voices.tree=voices.wood
// The engines of the others in a race. Not recordings: every bang in a cylinder
// is a push at a pipe that rings, a little uneven from one cylinder to the next.
const uneven=[1,.82,1.08,.74]
class Rival{
 constructor(rate){this.dt=1/rate;this.gain=this.to=0;this.pan=this.panTo=0;this.hz=this.hzTo=70;this.load=.5;this.p=0;this.n=0;this.low=this.y1=this.y2=this.z1=this.z2=0;this.k=[128,342].map((f,i)=>{const r=exp(-[210,330][i]*this.dt);return [2*r*cos(2*PI*f*this.dt),r*r]})}
 step(noise){
  this.gain+=.0009*(this.to-this.gain);this.pan+=.0009*(this.panTo-this.pan);this.hz+=.0011*(this.hzTo-this.hz);this.p+=this.hz*this.dt
  if(this.p>=1){this.p-=1;this.n=(this.n+1)&3}
  const push=uneven[this.n]*(exp(-this.p*9)-.13)*(.55+.45*this.load)+noise*.16*this.load*exp(-this.p*3),[a,b]=this.k[0],[c,d]=this.k[1]
  const u=push*.085+a*this.y1-b*this.y2;this.y2=this.y1;this.y1=u;const v=push*.06+c*this.z1-d*this.z2;this.z2=this.z1;this.z1=v
  const w=u*1.5+v*1.1+push*.22;this.low+=.34*(w/(1+Math.abs(w)*.8)-this.low);return this.low*this.gain*.21
 }
}
export class Crash{
 // list: how loud, from which side, how many bangs a second and how much gas.
 field(list){this.pack??=[0,1,2].map(()=>new Rival(this.rate));this.pack.forEach((o,i)=>{const q=list?.[i];o.to=q?q[0]:0;if(q){o.panTo=q[1];o.hzTo=q[2];o.load=q[3]}})}
 // shots: where the recorded ones are played.
 // more: the file with the large sounds, once it is here.
 more(bank){this.wreck=bank;this.grind=new Texture(bank,'grind',this.rate)}
 use(bank,shots){this.bank=bank;this.shots=shots;this.horns=bank?['horn','siren'].map(k=>new Texture(bank,k,this.rate)):null}
 constructor(rate){this.turn=0;this.told={};this.bank=this.wreck=this.grind=null;this.rubs=this.rubbed=this.rubAt=this.rubTo=0;this.siren=this.sirens=0;this.rate=rate;this.dt=1/rate;this.list=[];this.seed=4127;this.l=this.r=0;this.alarm=this.horn=0;this.horned=0;this.a=this.b=0}
 rand(){this.seed=(Math.imul(this.seed,1664525)+1013904223)|0;return this.seed/2147483648}
 get busy(){return this.list.length>0||this.pack?.some(o=>o.gain>.0005||o.to>0)||this.horn>.0005||this.alarm>0||this.siren>0||this.sirens>.0005||this.rubs>0||this.rubbed>.0005}
 // force: how hard it was in metres per second. pan: -1 is left.
 add(kind,force,pan=0){
  if(!(force>.2))return
  // Metal along metal goes on for as long as the game says so.
  if(kind==='scrape'&&this.grind){this.rubs=.55;this.rubTo=min(1,.22+force*.10);this.rubAt=pan*.7;return}
  // A roof that bounces does not come down anew each time.
  const again=this.turn-(this.told[kind]??-99)<30
  if(!again&&force>7)this.told[kind]=this.turn
  if(!this.wreck||!this.bank||again)kind=instead[kind]??kind
  if(this.bank&&(recorded[kind]||this.wreck&&grand[kind])){
   const loud=min(1.9,1.2*(force/5)**.6)
   const list=(this.wreck&&!again&&grand[kind]||recorded[kind])(force)
   list.forEach(([name,gain,later=0],i)=>this.shots.play(this.wreck?.shots[name]?this.wreck:this.bank,name,gain*loud,{pan:pan*.8,pitch:1.05-.10*min(1,force/14),wait:later*(1+.3*this.rand())+(i?.004+.012*abs(this.rand()):0),dull:max(0,.42-force/9)}))
   return
  }
  const v=voices[kind];if(!v)return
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
  if(this.grind){
   this.rubs-=this.dt;this.rubbed+=(this.rubs>0?.0011:.0004)*((this.rubs>0?this.rubTo:0)-this.rubbed)
   if(this.rubbed>.0005){const q=this.grind.step(.82+.34*this.rubTo)*this.rubbed*2.8;l+=q*(1-this.rubAt);r+=q*(1+this.rubAt)}
  }
  // A car alarm somewhere on the car park.
  this.horn+=.00012*(this.alarm-this.horn)
  this.sirens+=.00012*(this.siren-this.sirens)
  if(this.horns){
   if(this.horn>.0005){this.horned+=this.dt;const on=this.horned%.74>.37?1:0;this.a+=(on-this.a)*.006;const q=this.horns[0].step(1)*this.a*this.horn*.7;l+=q;r+=q}else if(!this.alarm)this.horned=0
   if(this.sirens>.0005){const q=this.horns[1].step(1)*this.sirens*.45;l+=q;r+=q}
  }else if(this.horn>.0005){
   this.horned+=this.dt;const on=this.horned%.74>.37?1:0;this.a+=(on-this.a)*.004;const p=this.horned*2*PI
   const q=(sin(p*417)+.42*sin(p*834+.4)+.3*sin(p*1251)+.8*sin(p*522)+.34*sin(p*1044))*.085*this.a*this.horn;l+=q;r+=q
  }else if(!this.alarm)this.horned=0
  if(this.pack)for(const o of this.pack)if(o.gain>.0005||o.to>0){const q=o.step(this.rand());l+=q*(1-o.pan*.7);r+=q*(1+o.pan*.7)}
  this.l=l;this.r=r
 }
}
