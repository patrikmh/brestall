import * as T from './three.module.js'
import {paint,paints as P,lettering} from './yardkit.js'
import {track,skogen} from './bana.js'
import {rise,lines} from './site.js'
import {loop} from './forestplan.js'
import {berg} from './roxen.js'

// Things that stand about to be driven into: stacks of tyres, drums, crates,
// walls of snow blocks, boards, logs, huts on the ice and trolls of wood. They
// are the same everywhere, and each place only says where it wants them. All of
// them come loose as bodies of their own, see breakables.js.
const {PI,sin,cos,hypot,max,min,abs,atan2,floor}=Math
// What stands where. A row is a kind, the place, the way it is turned and what
// more there is to know about it.
const between=(a,b,n)=>Array.from({length:n},(_,i)=>[a[0]+(b[0]-a[0])*i/(n-1),a[1]+(b[1]-a[1])*i/(n-1)])
const arc=(x,z,r,from,to,n)=>Array.from({length:n},(_,i)=>{const a=from+(to-from)*i/(n-1);return [x+r*cos(a),z+r*sin(a),-a]})
// Along one side of the track in Kisa, from one place to another. gap: how far
// out from its edge, step: how far apart. Everything faces the track.
function beside(from,to,side,gap,step){
 const line=lines.find(l=>l.name===loop).line,near=([x,z])=>line.reduce((q,p,i)=>hypot(p[0]-x,p[1]-z)<hypot(line[q][0]-x,line[q][1]-z)?i:q,0),out=[],end=near(to);let left=0
 for(let i=near(from);i!==end;i=(i+1)%line.length){
  const [a,b,w]=line[i],[c,d]=line[(i+1)%line.length],l=hypot(c-a,d-b);if(!l)continue
  const u=(c-a)/l,v=(d-b)/l,o=side*(w/2+gap)
  for(;left<l;left+=step)out.push([a+u*left+v*o,b+v*left-u*o,atan2(-v*side,u*side)])
  left-=l
 }
 return out
}
export const places={
 parkeringen:()=>[
  ['tyres',-66,-52,0,4],['tyres',-65,-50.6,.4,3],['tyres',-66.6,-50.4,1,4],['drum',-64.4,-53.4,0,0],['drum',-63.6,-52.6,0,1],['drum',-64.9,-52.4,0,2],
  ['crates',62,96,.3,5],['crates',-44,112,-.2,4],['pallets',58.6,98.4,.2,6],['pallets',-40.6,113,.1,5],['wall',4,74,.2,5],['wall',-30,-20,1.4,4],['drum',56,100.4,0,3],['drum',56.8,99.4,0,0]
 ],
 skogen:()=>[
  // The trolls stand by the road, all the way round. There are fifteen.
  ...trolls().map(([x,z,a,i])=>['troll',x,z,a,i]),
  ['logs',-20,253,.4,5],['logs',64,-216,1.1,5],['logs',-106,134,1.2,4],['logs',10,257,.2,4],
  ['round',-118,-84,.3],['round',-124,-92,1],['round',-112,-70,.7],['round',-130,-78,2],['round',-36,-74,.5],['round',-42,-80,1.6],['round',-30,-81,2.4],
  ['pallets',86,-324,.3,5],['crates',88,-318,.1,5],['drum',80,-316,0,0],['drum',81,-315,0,2],['crates',58,350,.4,4],['pallets',38,366,.1,5],['drum',61.6,352,0,3],
  ['crates',-12,-116,.2,3],['wall',84,38,.5,5],['wall',-34,3,1.1,4]
 ],
 ammern:()=>[
  ['wall',-250,-272,.4,5],['wall',318,196,1.1,5],['wall',-160,-126,.1,4],['wall',418,280,.9,4],['blocks',120,20,.3,3],['blocks',-60,-150,1,3],['blocks',344,236,.6,4],
  ['drum',-196,-300,0,0],['drum',-197,-298.8,0,1],['drum',-195.2,-298.6,0,3],['crates',-214,-309,.3,4],['pallets',-210,-311,.1,5],['hut',246,128,.8,0],
  ...between([-120,-232],[8,-92],9).map(([x,z],i)=>['twig',x+3*sin(i*2),z,i,1]),...between([170,46],[300,150],10).map(([x,z],i)=>['twig',x,z+3*sin(i*2.3),i,1])
 ],
 roxen:()=>[
  // The way across from Berg to Sandvik that people have shared in cold winters.
  // It is marked with small spruces, as such roads have always been.
  ...[...between([-2690,96],[-1040,-330],31),...between([-1000,-352],[-268,-1000],19)].flatMap(([x,z],i)=>[-1,1].map(s=>['twig',x+s*5.5,z+s*7,i*1.7+s,1.25])),
  // Those who sail on the ice have left their yachts where the wind died.
  ['yacht',-940,-478,.6,0],['yacht',-925,-500,.9,1],['yacht',-958,-505,.35,2],['yacht',-985,-1070,1.4,3],['yacht',-2560,60,2.2,1],['yacht',-1900,900,.2,0],['yacht',2610,-500,1.9,2],['yacht',2622,-478,1.6,3],['yacht',700,-600,-.8,1],
  ['hut',-1180,-120,.5,0],['hut',-1168,-128,2.2,1],['hut',-1176,-104,-.6,2],['hut',-820,-1090,.9,1],['hut',2540,-440,2.6,0],['hut',2526,-452,.4,2],['hut',-2040,1010,1.2,1],['hut',480,-700,2,0],
  // Somebody has built with blocks sawn out of the snow.
  ['blocks',-1060,-500,0,6],['blocks',-1085,-430,.6,5],['blocks',-900,-420,.3,5],['blocks',-2610,170,1.1,4],['blocks',-990,-1130,.2,5],['blocks',2660,-470,.8,4],['blocks',-1930,1000,.5,5],
  ['wall',-1040,-400,.3,7],['wall',-960,-390,1.9,6],['wall',-880,-520,.7,7],['wall',-2640,90,1.6,6],['wall',-900,-1120,0,7],['wall',2690,-520,1.2,6],['wall',-1990,900,.4,6],['wall',-2100,-700,.9,6],['wall',1200,-600,.2,6],
  ...arc(-1000,-560,26,0,2*PI*11/12,12).map(([x,z],i)=>['drum',x,z,0,i%4]),
  ...Array.from({length:4},(_,k)=>Array.from({length:k+1},(_,j)=>['drum',-1120-1.5*k,-450+(j-k/2)*1.5,0,(k+j)%4])).flat(),
  ['crates',...berg(-391,20),.2,5],['pallets',...berg(-390,-10),.1,6],['crates',...berg(-380,-24),1,4],['tyres',...berg(-386,20),0,4]
 ],
 kisa:()=>[
  // Tyres where the corners are cut.
  ...beside([-79,-43],[-60,-53],-1,1.2,2.7).map(([x,z,a],i)=>['tyres',x,z,a,3+i%2]),
  ...beside([-29,-42],[-28,-22],-1,1.2,2.7).map(([x,z,a],i)=>['tyres',x,z,a,3+i%2]),
  ...beside([-51,28],[-34,33],1,1.2,2.7).map(([x,z,a],i)=>['tyres',x,z,a,3+i%2]),
  ...beside([88,-35],[106,-14],-1,1.2,2.7).map(([x,z,a],i)=>['tyres',x,z,a,3+i%2]),
  ...beside([26,41],[16,64],1,1.2,2.7).map(([x,z,a],i)=>['tyres',x,z,a,3+i%2]),
  ...beside([79,94],[76,112],-1,1.2,2.7).map(([x,z,a],i)=>['tyres',x,z,a,3+i%2]),
  ...beside([-70,116],[-88,106],-1,1.2,2.7).map(([x,z,a],i)=>['tyres',x,z,a,3+i%2]),
  // Boards where people run wide and along the straight past the paddock.
  ...beside([-46,-53],[-34,-48],1,2.6,5.6).map(([x,z,a],i)=>['board',x,z,a,i]),...beside([-90,14],[-90,-14],-1,2.6,5.6).map(([x,z,a],i)=>['board',x,z,a,i+2]),
  ...beside([-2,10],[4,-4],-1,2.4,5.6).map(([x,z,a],i)=>['board',x,z,a,i+1]),...beside([30,-17],[52,-21],-1,2.6,5.6).map(([x,z,a],i)=>['board',x,z,a,i+3]),
  ...beside([97,24],[84,37],1,2.6,5.6).map(([x,z,a],i)=>['board',x,z,a,i]),...beside([62,79],[72,83],1,2.6,5.6).map(([x,z,a],i)=>['board',x,z,a,i+4]),
  ...beside([4,109],[-26,107],-1,2.6,5.6).map(([x,z,a],i)=>['board',x,z,a,i+2]),
  // Hay in plastic on the outside, and snow piled up to be driven through.
  ...beside([-24,-30],[-28,-20],1,3,3.4).map(([x,z,a])=>['round',x,z,a]),...beside([-49,28],[-42,33],-1,3.2,3.4).map(([x,z,a])=>['round',x,z,a]),...beside([107,-12],[107,2],1,2.2,4.2).map(([x,z,a])=>['round',x,z,a]),
  ['wall',-64,-12,.3,6],['wall',-5,60,1.2,6],['wall',70,10,.8,5],['wall',42,64,.1,5],['blocks',-38,70,.4,5],['blocks',2,-26,.2,5],['blocks',60,-60,.6,4],['blocks',-55,85,.9,4],
  // The paddock, with what everybody has brought along.
  ['canopy',-124,34,.05,0],['canopy',-107,34,0,1],['canopy',-107,61,.06,2],
  ['drum',-106,29,0,0],['drum',-107,28.4,0,1],['drum',-106.6,30,0,2],['drum',-105.6,66,0,3],['drum',-106.6,66.8,0,0],['tyres',-106,39,0,4],['tyres',-107.1,39.6,0,3],['tyres',-106.4,40.8,0,4],['tyres',-128.6,76,0,4],['tyres',-129.6,77,0,3],
  ['crates',-129,28,.2,5],['pallets',-129,40,.1,6],['crates',-112,104,.5,4],['pallets',-116,107,.2,5],['crates',-129,62,.1,4],['hut',-133,-6,.4,1],
  ['trailer',-128.2,12.6,1.45,0],['trailer',-105.6,54.6,.10,1],['trailer',-107.6,97.6,-.75,2]
 ]
}
// Beside the road, where a car that slides wide can reach them. There is one
// for every fifteenth part of the way round, on alternate sides.
export const TROLLS=15
export function trolls(){
 const line=lines.find(l=>l.name===loop).line,mile=[0];for(let i=1;i<line.length;i++)mile.push(mile[i-1]+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
 return Array.from({length:TROLLS},(_,n)=>{
  const s=(n+.62)*mile.at(-1)/TROLLS,i=max(1,mile.findIndex(v=>v>=s)),[a,b,w]=line[i-1],[c,d]=line[i],t=(s-mile[i-1])/(mile[i]-mile[i-1]),u=(c-a)/(mile[i]-mile[i-1]),v=(d-b)/(mile[i]-mile[i-1]),k=n%2?1:-1,o=k*(w/2+.75)
  // Each looks at whoever comes along the road.
  return [a+(c-a)*t+v*o,b+(d-b)*t-u*o,atan2(-v*k-u*.6,u*k-v*.6),n%3]
 })
}

export function clutter({kit,coarse,at,plan}){
 const rows=(places[track]??(()=>[]))(),low=(x,z,k=.5)=>{const y=rise(x,z);return y+(at(x,z)-y)*k}
 const black=paint(0x15161a,.86,0,'plastic'),white=paint(0xd9dcd8,.6,0,'plastic'),red=paint(0xb3221a,.55,0,'plastic'),wood=paint(0x8b7355,.82,0,'wood'),dark=paint(0x5d4731,.86,0,'wood'),bark=paint(0x4a3a2c,.95,0,'bark'),
  pack=paint(0xe4ebf2,.92,0,'render'),face=paint(0xf1f5f9,.94,0,'render'),needle=paint(0x22381d,.95,0,'leaf'),steel=[paint(0x1f5a9c,.45,.3,'steel'),paint(0xb8321f,.48,.3,'steel'),paint(0x3d6b43,.5,.3,'steel'),paint(0xd9a21c,.45,.3,'steel')]
 const tread=new T.TorusGeometry(.235,.098,coarse?5:8,coarse?11:18).rotateX(PI/2),grain=new T.IcosahedronGeometry(1,1)
 const sponsors=[['KISA DÄCK','#f3c81e','#15161a'],['GRUS & GAS','#1c4f91','#f4f1e6'],['KINDA PLÅT','#e9e6da','#a11f1a'],['VERKSTAN','#a4201b','#f6f1df'],['KORV 20:-','#f2efe2','#23623c'],['BRE’STÄLL','#15161a','#f6b92a']]
 const make={
  // One by one, so that a stack comes down as tyres and not as a pillar.
  tyres(g,n){for(let i=0;i<n;i++)g.at(.03*sin(i*2.6),.10+.20*i,.03*cos(i*3.1),i).loose({kind:'tyre',mass:8.5,hold:.25,grip:.62,bounce:.42,drag:.12,round:.33,boxes:[[0,0,0,.33,.098,.33]]},t=>{t.mesh(tread,i===n-1?i%2?red:white:black);if(i===n-1)t.cap(0,.05,0,.5,.5,.09,{nx:4,nz:4,over:.02})})},
  drum(g,i){g.loose({kind:'drum',mass:17,hold:.6,metal:1,grip:.3,bounce:.24,round:.30,boxes:[[0,.44,0,.29,.44,.29]]},d=>{const m=steel[i%4],n=coarse?11:18;d.cyl(0,.44,0,.285,.86,m,{n});for(const y of [.02,.30,.58,.87])d.cyl(0,y,0,.300,.030,m,{n});d.cyl(0,.872,0,.255,.02,P.iron,{n});d.cap(0,.885,0,.46,.46,.10,{nx:4,nz:4,over:.02})})},
  crates(g,n){for(let i=0;i<n;i++){const top=i>=3,x=top?(i-3)*.86-.42:(i-1)*.88,s=.80;g.at(x,.40+(top?.81:0),.06*sin(i*4),.09*sin(i*3)).loose({kind:'crate',mass:15,hold:.6,wood:1,grip:.5,bounce:.2,boxes:[[0,0,0,s/2,s/2,s/2]]},c=>{
   c.box(0,0,0,s-.05,s-.05,s-.05,dark,{r:0});const f=c.fine();for(let k=0;k<4;k++){const q=c.at(0,0,0,k*PI/2);for(const u of [-1,1]){q.box(0,u*(s/2-.055),s/2-.012,s,.11,.026,wood,{r:0});q.box(u*(s/2-.055),0,s/2-.012,.11,s-.2,.026,wood,{r:0})}if(!coarse)q.bar([-s/2+.12,-s/2+.12,s/2-.014],[s/2-.12,s/2-.12,s/2-.014],.045,wood,4)}
   c.box(0,s/2-.01,0,s,.03,s,wood,{r:0});if(top||n<4||i===2)c.cap(0,s/2,0,s-.04,s-.04,.12,{nx:5,nz:5})})}},
  pallets(g,n){for(let i=0;i<n;i++)g.at(.03*sin(i*5),.145*i,.03*cos(i*4),.05*sin(i*7)).loose({kind:'pallet',mass:18,hold:.5,wood:1,boxes:[[0,.07,0,.59,.06,.39]]},s=>{for(const v of [-.34,0,.34]){s.box(0,.05,v,1.18,.075,.09,dark,{r:0})}for(let k=0;k<5;k++)s.box(-.52+k*.26,.115,0,.13,.022,.80,wood,{r:0});if(i===n-1)s.cap(0,.127,0,1.14,.76,.11,{nx:7,nz:5})})},
  // Blocks of snow, laid like bricks. They crumble when they are hit.
  wall(g,n){for(let j=0;j<3;j++)for(let i=0;i<n-(j%2);i++)block(g.at((i-(n-1-(j%2))/2)*.86,.20+j*.385,.03*sin(i*3+j),.04*sin(i*5+j*2)),i*7+j,j===2)},
  // A small pyramid of the same.
  blocks(g,n){n=min(n,6);for(let j=0;j<min(3,n);j++)for(let a=0;a<n-j;a++)for(let b=0;b<n-j;b++){if(j<2&&a>0&&b>0&&a<n-j-1&&b<n-j-1)continue;block(g.at((a-(n-j-1)/2)*.88,.20+j*.385,(b-(n-j-1)/2)*.62,.05*sin(a*5+b*3+j)),a*5+b*3+j,j===min(3,n)-1,.56)}},
  board(g,i){const [word,ink,bg]=sponsors[i%sponsors.length];g.loose({kind:'board',mass:9,hold:.5,wood:.7,drag:.5,grip:.45,boxes:[[0,.44,0,1.95,.34,.03],[-1.4,.2,-.16,.03,.2,.2],[1.4,.2,-.16,.03,.2,.2]]},b=>{
   b.box(0,.45,0,3.9,.68,.03,wood,{r:0});b.print(0,.45,.018,3.84,.62,620,lettering(word,bg==='#15161a'||bg==='#a11f1a'||bg==='#23623c'?bg:ink,bg==='#15161a'||bg==='#a11f1a'||bg==='#23623c'?ink:bg,{size:.74}),{glow:.05});for(const s of [-1,1]){b.box(s*1.4,.42,-.03,.06,.84,.05,dark,{r:0});b.bar([s*1.4,.62,-.04],[s*1.4,.02,-.42],.05,dark,4)}b.cap(0,.79,0,3.86,.10,.07,{nx:12,nz:2,over:.03})})},
  // A stack of timber that has not been fetched. The logs roll.
  logs(g,n){const spots=[[-.44,.22],[0,.22],[.44,.22],[-.22,.60],[.22,.60]];for(let i=0;i<min(n,5);i++){const [u,y]=spots[i],l=2.5+.2*sin(i*3);g.at(u,y,.1*sin(i*5)).loose({kind:'log',mass:46,hold:.9,wood:1,grip:.42,bounce:.12,boxes:[[0,0,0,.19,.19,l/2]]},q=>{q.cyl(0,0,0,.205,l,bark,{rx:PI/2,n:coarse?8:12,r2:.185,caps:0});for(const s of [-1,1])q.cyl(0,0,s*l/2,.19,.012,wood,{rx:PI/2,n:coarse?8:12});if(i>2||i===1)q.cap(0,.15,0,.26,l-.1,.09,{nx:3,nz:8,over:.03})})}},
  // Hay in white plastic. Heavy enough to move the car as well.
  round(g){g.loose({kind:'round',mass:210,hold:1.4,grip:.5,bounce:.1,boxes:[[0,.60,0,.60,.58,.60]]},b=>{const n=coarse?14:22;b.cyl(0,.60,0,.62,1.10,white,{n});for(const s of [-1,1])b.cyl(0,.60+s*.565,0,.57,.06,white,{n});for(const y of [.32,.62,.90])b.cyl(0,y,0,.628,.012,paint(0xb9bfbd,.5,0,'plastic'),{n,caps:0});b.cap(0,1.19,0,1.0,1.0,.24,{nx:7,nz:7,over:.04})})},
  // A young spruce stuck in a hole in the ice.
  twig(g,size){const h=1.5*size;g.loose({kind:'twig',mass:2.4,hold:.2,wood:1,drag:.6,grip:.5,boxes:[[0,h*.5,0,.05*size,h*.5,.05*size]]},t=>{t.cyl(0,h*.5,0,.010,h,bark,{r2:.022,n:5,caps:0});const tiers=coarse?5:8;for(let j=0;j<tiers;j++){const q=j/tiers,y=h*(.20+.74*q),r=.36*size*(1-q*.86),k=coarse?5:7,rows=[Array.from({length:k*2+1},()=>[0,y+r*.42,0]),Array.from({length:k*2+1},(_,i)=>{const a=(i+j*.7)*PI/k,s=i%2?.34:1;return [r*s*cos(a),y-r*.30*s,r*s*sin(a)]})];t.sheet(rows,needle,{flat:true});t.sheet(rows,needle,{flat:true,flip:true});if(j%2===1)t.cap(0,y+r*.10,0,r*1.1,r*1.1,.05,{nx:3,nz:3,over:.02})}})},
  // An ice yacht: a plank on three runners, a mast and a sail that is still up.
  yacht(g,i){
   const hull=paint([0xb3261e,0x1f4f95,0xf0b323,0x2c6a44][i%4],.4),cloth=paint([0xf1eee4,0xe9e4d6,0xc8372b,0xf1eee4][i%4],.85,0,'cloth')
   g.loose({kind:'yacht',mass:74,hold:1.1,wood:.6,metal:.3,grip:.10,slick:.25,drag:.5,boxes:[[0,.42,0,.24,.14,2.7],[0,.34,-.5,1.75,.05,.12],[0,2.9,.5,.05,2.5,.05]]},b=>{
    b.sheet([[-2.8,.05],[-1.6,.24],[.2,.27],[1.6,.20],[2.9,.03]].map(([z,w])=>[[-w,.32,z],[-w*.9,.56,z],[0,.62,z],[w*.9,.56,z],[w,.32,z],[0,.24,z],[-w,.32,z]]),hull,{flip:true});b.box(0,.40,-.5,3.5,.07,.24,wood,{r:.01})
    for(const [u,v] of [[-1.7,-.5],[1.7,-.5],[0,2.55]]){b.box(u,.2,v,.05,.26,.14,dark,{r:0});b.box(u,.05,v,.035,.09,.95,steel[2],{r:0})}
    b.bar([0,.5,.55],[0,5.6,.2],.045,wood,6);b.bar([0,1.0,.5],[0,1.05,-2.35],.035,wood,5)
    b.sheet([[[0,1.08,.44],[.10,1.10,-.9],[.03,1.12,-2.3]],[[0,2.6,.36],[.17,2.6,-.6],[.05,2.6,-1.6]],[[0,4.2,.28],[.12,4.2,-.25],[.04,4.2,-.82]],[[0,5.5,.21],[.02,5.5,.12],[.01,5.5,.02]]],cloth);b.sheet([[[0,1.08,.44],[.10,1.10,-.9],[.03,1.12,-2.3]],[[0,2.6,.36],[.17,2.6,-.6],[.05,2.6,-1.6]],[[0,4.2,.28],[.12,4.2,-.25],[.04,4.2,-.82]],[[0,5.5,.21],[.02,5.5,.12],[.01,5.5,.02]]],cloth,{flip:true})
    b.sheet([[[0,.75,2.5],[.05,.8,1.5],[0,.85,.66]],[[0,4.4,.4],[.02,4.4,.35],[0,4.4,.3]]],cloth);b.sheet([[[0,.75,2.5],[.05,.8,1.5],[0,.85,.66]],[[0,4.4,.4],[.02,4.4,.35],[0,4.4,.3]]],cloth,{flip:true});for(const s of [-1,1])b.bar([s*1.6,.44,-.5],[0,4.9,.24],.008,P.zinc,3)
    b.print(.16,3.0,-.35,.62,.62,96,lettering('RX'+(i*7+11),'#16305a',null,{size:.5}),{ry:PI/2});b.cap(0,.6,-.6,.5,1.6,.1,{nx:4,nz:6,over:.02})
   })
  },
  // A folding canopy over whoever is working on a car.
  canopy(g,i){const cloth=paint([0xb3261e,0x1f4f95,0xe7e3d6,0x2c6a44,0xe08a1c][i%5],.8,0,'cloth'),w=1.5,h=2.05;g.loose({kind:'canopy',mass:19,hold:.7,metal:.7,drag:.75,grip:.4,boxes:[...[-1,1].flatMap(a=>[-1,1].map(b=>[a*w,h/2,b*w,.03,h/2,.03])),[0,h+.2,0,w,.2,w]]},t=>{
   for(const a of [-1,1])for(const b of [-1,1]){t.bar([a*w,0,b*w],[a*w,h,b*w],.022,P.zinc,5);t.bar([a*w,h-.5,b*w],[a*(w-.5),h-.02,b*w],.012,P.zinc,4)}
   for(let k=0;k<4;k++){const q=t.at(0,0,0,k*PI/2);for(const flip of [false,true])q.sheet([[[-w-.05,h,w+.05],[0,h,w+.02],[w+.05,h,w+.05]],[[-.02,h+.72,.02],[0,h+.72,.02],[.02,h+.72,.02]]],cloth,{flat:true,flip});q.box(0,h-.09,w+.05,2*w+.1,.24,.015,cloth,{r:0})}t.cap(0,h+.5,0,1.1,1.1,.20,{nx:5,nz:5,over:.02})})},
  // What the racing cars came on: a low trailer with two axles, ramps at the
  // back and a jockey wheel in front. The bar points along positive z.
  trailer(g,i){
   const tone=paint([0xb3261e,0x1f4f95,0x2c6a44][i%3],.5)
   g.loose({kind:'trailer',mass:430,hold:1.6,metal:1,grip:.42,slick:.12,bounce:.08,boxes:[[0,.42,0,1.02,.16,2.1],[0,.46,2.7,.08,.08,.65]]},b=>{
    const f=b.at(0,0,0).fine()
    for(const s of [-1,1]){
     b.box(s*.96,.52,0,.09,.13,4.2,P.zinc,{r:0});b.box(s*.60,.55,0,.46,.035,4.2,P.dull,{r:0});for(let k=-6;k<=6;k++)f.box(s*.60,.575,k*.32,.42,.012,.03,P.steel,{r:0})
     // Wheels under their guards.
     for(const z of [-.62,.18]){b.cyl(s*1.12,.29,z,.29,.18,P.rubber,{rz:PI/2,n:coarse?12:20});b.cyl(s*1.215,.29,z,.17,.012,P.steel,{rz:PI/2,n:12})}
     b.sheet([-1.06,-.94,-.62,-.22,.18,.50,.62].map((z,k)=>[[s*1.01,[.36,.58,.68,.66,.68,.58,.36][k],z],[s*1.25,[.36,.58,.68,.66,.68,.58,.36][k],z]]),tone,{flip:s>0});b.sheet([-1.06,-.94,-.62,-.22,.18,.50,.62].map((z,k)=>[[s*1.01,[.36,.58,.68,.66,.68,.58,.36][k],z],[s*1.25,[.36,.58,.68,.66,.68,.58,.36][k],z]]),tone,{flip:s<0})
     // A ramp that has been let down, and one that is still up.
     if(s>0===i%2>0){b.box(s*.60,.31,-2.72,.42,.05,1.34,P.dull,{r:0,rx:-.36});for(let k=0;k<5;k++)f.box(s*.60,.34+.085*(k-2),-2.72+.24*(k-2),.40,.03,.03,P.steel,{r:0,rx:-.36})}else b.box(s*.60,1.12,-2.10,.42,1.2,.05,P.dull,{r:0,rx:.10})
     f.box(s*.82,.44,-2.13,.24,.11,.04,P.reflex,{r:0});f.box(s*.82,.44,-2.155,.22,.09,.01,paint(0xb3161d,.3,0,'reflex'),{r:0})
     b.bar([s*.90,.46,2.05],[0,.46,3.2],.05,P.zinc,5)
    }
    for(const z of [-2.05,-.7,.7,2.05])b.box(0,.47,z,1.9,.09,.08,P.zinc,{r:0});b.box(0,.62,2.06,1.7,.22,.05,tone,{r:0})
    b.print(0,.44,-2.12,.52,.12,128,lettering(['MKR 418','TLP 902','DGS 375'][i%3],'#14161a','#f3f1ea',{size:.8}),{ry:PI});b.box(0,.47,3.32,.10,.11,.24,P.iron,{r:0});b.cyl(.13,.42,2.86,.024,.86,P.steel,{n:6});b.cyl(.13,.10,2.86,.10,.06,P.rubber,{rz:PI/2,n:10})
    // The winch, a strap that hangs loose, and what they bring along.
    b.cyl(0,.80,1.9,.07,.20,P.iron,{rz:PI/2,n:8});f.tube([[0,.80,1.84],[.12,.59,1.2],[.02,.585,.5],[.3,.585,-.1]],.012,paint(0xe8661a,.8,0,'cloth'),{n:4})
    if(i%3!==1)for(let k=0;k<3;k++){b.cyl(-.55+.05*k,.68+.19*k,1.25+.04*k,.31,.18,P.rubber,{n:coarse?12:18});b.cyl(-.55+.05*k,.68+.19*k,1.25+.04*k,.17,.185,P.dull,{n:12})}else{b.box(.45,.86,1.2,.62,.52,.5,P.iron,{r:.02});f.cyl(.45,1.16,1.2,.10,.12,P.steel,{n:10})}
    for(const s of [-1,1])b.cap(s*.60,.57,-.5,.44,2.5,.09,{nx:3,nz:9,over:.02})
   })
  },
  // Four walls and a roof, on runners. It all goes in different directions.
  hut(g,i,id){
   const group='hut'+id,m=[paint(0x7c1f18,.85,0,'wood'),paint(0x2f5b46,.85,0,'wood'),paint(0x32567e,.85,0,'wood')][i%3],w=1.05,h=1.9
   for(let k=0;k<4;k++){const q=g.at(0,.12,0,k*PI/2);q.loose({kind:'panel',group,mass:13,wood:1,drag:.55,grip:.45,boxes:[[0,h/2,w,w,h/2,.03]]},p=>{
    p.box(0,h/2,w,2*w,h,.05,m,{r:0});const f=p.fine();for(const s of [-1,1])p.box(s*(w-.03),h/2,w+.03,.09,h,.04,P.white,{r:0});if(!coarse)for(let u=-4;u<5;u++)p.box(u*.21,h/2,w+.03,.025,h,.012,dark,{r:0})
    if(k===0){p.box(.1,.86,w+.04,.74,1.68,.05,wood,{r:0});p.box(.38,.9,w+.08,.03,.16,.05,P.iron,{r:0})}else if(k!==2){p.quad(0,1.25,w+.045,.46,.40,paint(0xffc36a,.4,0,'light',{night:1.1,glow:.06}));for(const s of [-1,1])p.box(s*.25,1.25,w+.05,.05,.5,.04,P.white,{r:0})}})}
   g.loose({kind:'lid',group,mass:26,wood:1,drag:.6,grip:.4,boxes:[[0,h+.24,0,1.28,.10,1.28]]},p=>{for(const s of [-1,1]){p.box(s*.64,h+.27,0,1.42,.05,2.56,dark,{r:0,rz:-s*.24});p.cap(s*.63,h+.31,0,1.36,2.5,.16,{nx:6,nz:9,rz:-s*.24})}p.cyl(.5,h+.62,-.4,.07,.62,P.iron,{n:8})})
   for(const s of [-1,1])g.box(s*.8,.05,0,.10,.10,2.5,dark,{r:0})
  },
  // Sawn out of thick stems with a chainsaw, as one sees them by the road.
  troll(g,i){
   const tall=[1,1.14,.9][i%3],skin=paint([0x8f6c47,0x7d6040,0x9b7a52][i%3],.88,0,'bark'),face=paint([0xa98357,0x977450,0xb38e62][i%3],.84,0,'wood'),coat=paint([0x3c4a2a,0x4a3a2c,0x35443a][i%3],.95,0,'cloth'),hair=paint([0x2c231b,0x54493c,0x3a2417][i%3],.95,0,'bark'),eye=paint(0xf2b535,.35,0,'light',{night:1.5,glow:.10}),gap=paint(0x1c130d,.95,0,'wood'),n=coarse?10:16
   // Turned on a lathe that wobbles. Every ring is height, radius and how far
   // forward it leans.
   const turned=(t,rings,m,deep=.86,wild=0)=>t.sheet(rings.map(([y,r,z],j)=>Array.from({length:n+1},(_,k)=>{const a=k/n*2*PI,q=r*(1+.035*sin(a*3+i+j)+wild*(k%2?-.16:.10)*(j?0:1));return [q*cos(a),(y+(j?0:wild*(k%2?.07:-.03)))*tall,z+q*deep*sin(a)]})),m,{flip:true})
   const lump=(t,x,y,z,a,b,c,m,rx=0)=>t.mesh(grain,m,{matrix:new T.Matrix4().compose(new T.Vector3(x,y*tall,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,0)),new T.Vector3(a,b,c))})
   g.loose({kind:'troll',mass:34,hold:.8,wood:1,grip:.5,bounce:.16,boxes:[[0,.62*tall,.03,.32,.62*tall,.27]]},t=>{
    turned(t,[[.05,.19,.02],[.14,.29,.02],[.30,.36,.03],[.48,.35,.03],[.66,.27,.05],[.80,.19,.09],[.86,.10,.11]],skin)
    turned(t,[[.15,.325,.02],[.32,.385,.03],[.50,.372,.03],[.68,.292,.05],[.79,.215,.08]],coat,.88,1)
    for(const e of [-1,1]){
     lump(t,e*.15,.055,.13,.115,.065,.20,face);for(let k=0;k<3;k++)lump(t,e*.15+(k-1)*.062,.05,.31,.034,.036,.045,face)
     t.tube([[e*.24,.70*tall,.06],[e*.39,.53*tall,.10],[e*.36,.36*tall,.24],[e*.24,.33*tall,.34]],.058,coat,{n:6,step:1});lump(t,e*.22,.33,.36,.065,.055,.075,face)
     // Ears like leaves that hang out to the sides.
     t.sheet([[[e*.20,.97*tall,.10],[e*.21,1.09*tall,.11]],[[e*.34,.93*tall,.07],[e*.36,1.09*tall,.05]],[[e*.52,.98*tall,.0],[e*.53,1.0*tall,.0]]],face,{flat:false});t.sheet([[[e*.20,.97*tall,.10],[e*.21,1.09*tall,.11]],[[e*.34,.93*tall,.07],[e*.36,1.09*tall,.05]],[[e*.52,.98*tall,.0],[e*.53,1.0*tall,.0]]],face,{flat:false,flip:true})
     lump(t,e*.095,1.045,.315,.034,.030,.026,eye);lump(t,e*.10,1.085,.32,.070,.024,.045,skin,.3)
    }
    turned(t,[[.84,.13,.12],[.89,.22,.13],[.99,.255,.13],[1.09,.235,.12],[1.17,.15,.10],[1.20,.03,.09]],face,.92)
    lump(t,0,.985,.40,.062,.075,.10,face);lump(t,0,.93,.475,.072,.088,.075,face);lump(t,.055,.905,.47,.02,.02,.03,gap)
    t.tube([[-.145,.905*tall,.315],[-.07,.868*tall,.362],[.03,.862*tall,.368],[.13,.90*tall,.325]],.013,gap,{n:5,step:1});t.box(.055,.874*tall,.365,.026,.036,.014,P.white,{r:0})
    const locks=coarse?16:30;for(let k=0;k<locks;k++){const a=k*2.399,q=.05+.17*Math.sqrt(k/locks),x=q*cos(a),z=.08+q*sin(a)*.8,y=1.19-.55*q*q*4,out=1.5+.7*sin(k*1.7);t.bar([x,y*tall,z],[x*out+.03*sin(k*3),(y+.13+.08*sin(k*2.3))*tall,z*1+(z-.08)*out*.6],.017,hair,4)}
    t.tube([[0,.22*tall,-.27],[.05,.10*tall,-.44],[.18,.16*tall,-.56],[.22,.34*tall,-.55]],.022,skin,{n:5,step:1});lump(t,.225,.39,-.55,.045,.085,.045,hair)
    t.cap(0,1.215*tall,.07,.20,.20,.07,{nx:3,nz:3,over:.02});for(const e of [-1,1])t.cap(e*.26,.715*tall,.06,.15,.17,.045,{nx:3,nz:3,over:.02,rz:-e*.5})})}
 }
 function block(g,seed,top,deep=.44){
  const w=.84+.02*sin(seed*3);g.loose({kind:'block',mass:26,hold:.4,grip:.55,bounce:.05,boxes:[[0,0,0,w/2,.19,deep/2]]},b=>{b.box(0,0,0,w,.375,deep,seed%3?pack:face,{r:coarse?0:.03});if(top)b.cap(0,.185,0,w-.03,deep-.02,.07,{nx:4,nz:3,over:.02})})
 }
 let id=0
 for(const [kind,x,z,a=0,more=0] of rows){
  if(!make[kind])continue
  // Not in a house, in a tree or up on the shore.
  if(kind!=='twig'&&plan.inside(x,z)<.2&&kind!=='board'&&kind!=='round'&&kind!=='tyres')continue
  const g=kit.at(x,low(x,z,kind==='twig'?0:skogen?.8:.45),z,a);kind==='twig'?make.twig(g,more||1):make[kind](g,more,id++)
 }
}
