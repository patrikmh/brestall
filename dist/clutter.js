import * as T from './three.module.js'
import {paint,paints as P,lettering} from './yardkit.js'
import {track,skogen} from './bana.js'
import {rise} from './site.js'

// Things that stand about to be driven into: stacks of tyres, drums, crates,
// walls of snow blocks, boards, logs, huts on the ice and trolls of wood. They
// are the same everywhere, and each place only says where it wants them. All of
// them come loose as bodies of their own, see breakables.js.
const {PI,sin,cos,hypot,max,min,abs,atan2,floor}=Math
// What stands where. A row is a kind, the place, the way it is turned and what
// more there is to know about it.
const between=(a,b,n)=>Array.from({length:n},(_,i)=>[a[0]+(b[0]-a[0])*i/(n-1),a[1]+(b[1]-a[1])*i/(n-1)])
const arc=(x,z,r,from,to,n)=>Array.from({length:n},(_,i)=>{const a=from+(to-from)*i/(n-1);return [x+r*cos(a),z+r*sin(a),-a]})
export const places={
 parkeringen:()=>[
  ['tyres',-66,-52,0,4],['tyres',-65,-50.6,.4,3],['tyres',-66.6,-50.4,1,4],['drum',-64.4,-53.4,0,0],['drum',-63.6,-52.6,0,1],['drum',-64.9,-52.4,0,2],
  ['crates',62,96,.3,5],['crates',-44,112,-.2,4],['pallets',58.6,98.4,.2,6],['pallets',-40.6,113,.1,5],['wall',4,74,.2,5],['wall',-30,-20,1.4,4],['drum',56,100.4,0,3],['drum',56.8,99.4,0,0]
 ],
 skogen:()=>[
  // The trolls stand by the road, all the way round. There are fifteen.
  ...trolls.map(([x,z,a,i])=>['troll',x,z,a,i]),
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
  // The way across that Berg and the farms to the east share in cold winters. It
  // is marked with small spruces, as such roads have always been.
  ...between([-360,-20],[420,-40],40).flatMap(([x,z],i)=>[-1,1].map(s=>['twig',x,z+30*sin(x*.011)+s*7,i*1.7+s,1.25])),
  ['hut',-210,-120,.5,0],['hut',-198,-128,2.2,1],['hut',-206,-104,-.6,2],['hut',250,170,.9,1],['hut',262,160,2.6,0],['hut',90,-210,-.4,2],
  // Somebody has built with blocks sawn out of the snow.
  ['blocks',60,60,0,6],['blocks',-60,-70,.6,5],['blocks',300,-60,.3,5],['blocks',-250,90,1.1,4],['blocks',150,190,.2,5],['blocks',-120,220,.8,4],
  ['wall',-20,10,.3,7],['wall',36,22,1.9,6],['wall',170,-100,.7,7],['wall',-300,30,1.6,6],['wall',10,-170,0,7],['wall',340,90,1.2,6],['wall',-170,130,.4,6],
  ...arc(120,60,26,0,2*PI*11/12,12).map(([x,z],i)=>['drum',x,z,0,i%4]),
  ...Array.from({length:4},(_,k)=>Array.from({length:k+1},(_,j)=>['drum',-120-1.5*k,-10+(j-k/2)*1.5,0,(k+j)%4])).flat(),
  ['crates',-399,20,.2,5],['pallets',-398,-10,.1,6],['crates',-384,-24,1,4],['tyres',-392,20,0,4]
 ],
 kisa:()=>[
  // Tyres where the corners are cut and where the cars run wide.
  ...arc(-77,20,8.4,PI*.72,PI*1.36,8).map(([x,z,a],i)=>['tyres',x,z,a,3+i%2]),
  ...arc(-28,-73,7.6,PI*.8,PI*1.62,7).map(([x,z,a],i)=>['tyres',x,z,a,3+i%2]),
  ...arc(24,-66,8.6,-PI*.42,PI*.28,6).map(([x,z,a],i)=>['tyres',x,z,a,3+i%2]),
  ...arc(38,-22,4.6,PI*.4,PI*1.0,4).map(([x,z,a],i)=>['tyres',x,z,a,3+i%2]),
  ...arc(91,16,6.4,-PI*.36,PI*.42,7).map(([x,z,a],i)=>['tyres',x,z,a,3+i%2]),
  ...arc(-52,-34,4.4,-PI*.5,PI*.1,4).map(([x,z,a],i)=>['tyres',x,z,a,3+i%2]),
  // Boards along the straight and round the big hairpin.
  ...between([-46,72.4],[-14,73.6],7).map(([x,z],i)=>['board',x,z,PI,i]),...between([12,73.8],[44,73.4],7).map(([x,z],i)=>['board',x,z,PI,i+3]),
  ...between([-34,55],[34,56],9).map(([x,z],i)=>['board',x,z,0,i+1]),...between([-26,-101.6],[18,-101.4],7).map(([x,z],i)=>['board',x,z,0,i+4]),
  ['round',-108,8,.2],['round',-107.6,14,.4],['round',-104.6,33,.9],['round',114.6,4,.1],['round',115,10,.3],['round',112,29,.4],['round',-55.6,-80,.5],['round',-50,-92,.9],['round',52,-52,1.9],['round',52.4,-62,1.5],
  ['drum',57,99,0,0],['drum',58,98.4,0,1],['drum',57.6,100,0,2],['drum',-55,96,0,3],['drum',-56,97,0,0],['tyres',52,102,0,4],['tyres',50.9,101.4,0,3],['tyres',51.6,103.2,0,4],['tyres',-48,94,0,4],['tyres',-47,95,0,3],
  ['crates',20,113,.2,5],['pallets',16,114,.1,6],['crates',-50,108,.5,4],['wall',-20,30,.2,6],['wall',22,16,1.3,5],['wall',-52,20,.8,5],['blocks',6,20,.4,4],['blocks',-4,-66,.2,4],['hut',-62,104,.4,1],
  ['canopy',-30,97,.1,0],['canopy',-19,95,-.1,1],['canopy',36,93,.2,2],['canopy',45,95.4,-.2,3],['canopy',-6,111,.05,4]
 ]
}
// Beside the road, where a car that slides wide can reach them.
export const trolls=[[-62,249,1.3,0],[-99,196,.4,1],[-117,130,.2,2],[-111.4,95,-.3,0],[-103,40,.2,1],[-93,-56,-.4,2],[-88,-150,.2,0],[-73.6,-230,.1,1],[-66,-300,.5,2],[-22,-336,1.6,0],[37,-352,1.9,1],[54,-270,3.0,2],[43,-190,2.8,0],[31,-96,3.4,1],[62,70,2.9,2]]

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
  // A folding canopy over whoever is working on a car.
  canopy(g,i){const cloth=paint([0xb3261e,0x1f4f95,0xe7e3d6,0x2c6a44,0xe08a1c][i%5],.8,0,'cloth'),w=1.5,h=2.05;g.loose({kind:'canopy',mass:19,hold:.7,metal:.7,drag:.75,grip:.4,boxes:[...[-1,1].flatMap(a=>[-1,1].map(b=>[a*w,h/2,b*w,.03,h/2,.03])),[0,h+.2,0,w,.2,w]]},t=>{
   for(const a of [-1,1])for(const b of [-1,1]){t.bar([a*w,0,b*w],[a*w,h,b*w],.022,P.zinc,5);t.bar([a*w,h-.5,b*w],[a*(w-.5),h-.02,b*w],.012,P.zinc,4)}
   for(let k=0;k<4;k++){const q=t.at(0,0,0,k*PI/2);for(const flip of [false,true])q.sheet([[[-w-.05,h,w+.05],[0,h,w+.02],[w+.05,h,w+.05]],[[-.02,h+.72,.02],[0,h+.72,.02],[.02,h+.72,.02]]],cloth,{flat:true,flip});q.box(0,h-.09,w+.05,2*w+.1,.24,.015,cloth,{r:0})}t.cap(0,h+.5,0,1.1,1.1,.20,{nx:5,nz:5,over:.02})})},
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
  troll(g,i){const h=1.35+.16*(i%3),moss=paint([0x4e5f2b,0x5c5a33,0x44603a][i%3],.95,0,'leaf'),skin=paint([0x9a7a52,0x8a6a46,0xa58a62][i%3],.86,0,'wood'),eye=paint(0xffd24a,.4,0,'light',{night:2.2,glow:.18}),n=coarse?9:14
   g.loose({kind:'troll',mass:34,hold:.8,wood:1,grip:.5,bounce:.16,boxes:[[0,h/2,0,.30,h/2,.26]]},t=>{
    t.cyl(0,h*.27,0,.27,h*.54,skin,{r2:.33,n});t.cyl(0,h*.30,.02,.30,h*.40,moss,{r2:.36,n,caps:0});t.mesh(grain,skin,{y:h*.68,sx:1,matrix:new T.Matrix4().makeScale(.27,.25,.25).setPosition(0,h*.68,.02)})
    t.mesh(grain,skin,{matrix:new T.Matrix4().makeScale(.075,.085,.20).setPosition(0,h*.655,.30)});for(const s of [-1,1]){t.mesh(grain,skin,{matrix:new T.Matrix4().makeScale(.10,.13,.045).setPosition(s*.30,h*.70,.02)});t.mesh(grain,eye,{matrix:new T.Matrix4().makeScale(.030,.034,.02).setPosition(s*.095,h*.725,.255)});t.bar([s*.30,h*.50,.02],[s*.40,h*.22,.16],.075,skin,6);t.box(s*.13,.05,.10,.17,.12,.30,skin,{r:.03})}
    for(let k=0;k<(coarse?9:15);k++){const a=k*2.4,r=.13+.012*k;t.bar([r*cos(a),h*.80,r*sin(a)*.8-.03],[r*1.7*cos(a),h*(.93+.09*sin(k*5)),r*1.6*sin(a)-.06],.030,moss,4)}
    t.bar([-.10,h*.575,.255],[.11,h*.590,.25],.022,dark,4);t.cap(0,h*.86,-.02,.34,.32,.10,{nx:4,nz:4,over:.02})})}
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
