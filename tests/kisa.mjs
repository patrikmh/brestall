// The folkrace track: the way round is free, five others get through a heat
// without anybody at the wheel being stuck, and a short cut is no lap.
import assert from 'node:assert/strict'
process.env.BANA='kisa'
const S=await import('../dist/site.js'),{createHeat,LAPS}=await import('../dist/rivals.js'),{visitors,loop,finish,trials}={...await import('../dist/forestplan.js?v=70'),...await import('../dist/trials.js')},{createCrash}=await import('../dist/crash.js'),{places}=await import('../dist/clutter.js')
const {hypot,abs}=Math,plan=S.survey(),line=S.lines.find(l=>l.name===loop).line,solid=[...S.obstacles(),...S.extras()].filter(o=>!['heap','bale','straw'].includes(o[4])),trees=S.woods(plan)
let long=0
for(let i=1;i<line.length;i++){
 const [ax,az,w]=line[i-1],[bx,bz]=line[i],l=hypot(bx-ax,bz-az);long+=l
 for(let s=0;s<l;s++){const x=ax+(bx-ax)*s/l,z=az+(bz-az)*s/l
  assert(plan.inside(x,z)>5&&plan.paved(x,z)<-4,`narrow at ${x|0}, ${z|0}`)
  for(const [a,b,c,d,kind] of solid)assert(abs(a-x)>c+w/2-.4||abs(b-z)>d+w/2-.4||hypot(Math.max(0,abs(a-x)-c),Math.max(0,abs(b-z)-d))>w/2-.4,`${kind} at ${a|0}, ${b|0} stands on the track`)
  for(const t of trees)assert(t[3]===4||hypot(t[0]-x,t[1]-z)>w/2+1.2,'a tree on the track')
  for(const [kind,a,b] of places.kisa())assert(hypot(a-x,b-z)>w/2-1.6,`${kind} at ${a|0}, ${b|0} lies on the racing line`)}
}
assert(long>860&&long<940)
assert.deepEqual(trials.map(t=>t.id),['heat','rundan'])
const [sx,sz,yaw]=S.zones[0].at,rows=visitors.filter(v=>v.rival);assert.equal(rows.length,5)
const setup=()=>{const cars=rows.map(v=>({x:v.at[0],z:v.at[1],yaw:v.at[2],w:.87,l:2.2,mass:1300,turn:1.7}))
 // Like in the game their own boxes are among the obstacles.
 const boxes=cars.map(p=>Object.assign([p.x,p.z,2.2,.9],{loose:true})),near=(x,z)=>[...solid.filter(o=>abs(o[0]-x)<12&&abs(o[1]-z)<12),...boxes]
 return {cars,boxes,crash:createCrash({parked:cars,nearby:near}),heat:createHeat({cars,line,start:S.zones[0].at,finish,plan,random:()=>.5})}}
{
 const {cars,boxes,crash,heat}=setup(),me={x:sx,z:sz,yaw,vx:0,vz:0,omega:0,speed:0},laps=cars.map(()=>[]);let t=0,go=0,still=0
 for(;t<300&&!heat.crew.every(c=>c.done);t+=1/60){
  for(const e of heat.step(1/60,me))if(e.kind==='go'){go=t;me.x=900}
  crash.slide(1/60);cars.forEach((p,i)=>{boxes[i][0]=p.x;boxes[i][1]=p.z;if(p.struck>.8)heat.hit(p,p.struck);p.struck=0;assert(Number.isFinite(p.x+p.z+p.yaw)&&plan.inside(p.x,p.z)>-1,'off the map')})
  if(go&&t>go+4)still=Math.max(still,heat.crew.filter(c=>!c.done&&hypot(c.p.vx,c.p.vz)<.5).length)
  heat.crew.forEach((c,i)=>{const n=Math.floor(c.s/heat.path.length);if(c.s>0&&n>=laps[i].length)laps[i][n]=t})
 }
 assert(go>3&&go<5);assert(heat.crew.every(c=>c.done&&!c.out),'everybody comes home when nobody hits them');assert.equal(still,0)
 const best=Math.min(...laps.flatMap(l=>l.slice(1).map((v,i)=>v-l[i])));assert(best>60&&best<72,`best lap ${best}`)
 assert(laps.every(l=>l.length>=LAPS))
}
{
 // Round and round on the track gives laps and a place. Across the field gives nothing.
 for(const cheat of [false,true]){
  const {heat}=setup(),me={x:sx,z:sz,vx:0,vz:0,speed:0},events=[];let s=0,k=heat.us.k
  for(let i=0;i<300;i++)events.push(...heat.step(1/60,me).map(e=>e.kind))
  const way=heat.path.own,from=heat.path.near(sx,sz).k,n=way.length
  // The cheat leaves the track after a third of the way and goes straight over
  // to where two thirds have been driven.
  const [a,b]=[.33,.66].map(k=>way[(from+Math.round(k*n))%n])
  for(let i=0;i<n*3.2;i++){const part=i%n/n,cut=cheat&&part>.33&&part<.66,k=(part-.33)/.33;[me.x,me.z]=cut?[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]:way[(from+i)%n];events.push(...heat.step(1/30,me).map(e=>e.kind))}
  if(cheat)assert(!events.includes('lap')&&!events.includes('end'),'a way across the field counts');else assert(events.includes('end')&&events.filter(e=>e==='lap').length===2,events.join())
 }
}
{
 // Whoever drives off at once gets the others along, without a false start.
 const {cars,heat}=setup(),me={x:sx,z:sz,yaw,vx:0,vz:0,speed:0},events=[];heat.step(1/60,me);me.speed=6
 for(let i=0;i<90;i++){me.z-=.1;events.push(...heat.step(1/60,me).map(e=>e.kind));for(const p of cars)p.pilot?.(p,1/60)}
 assert.deepEqual(events,['go']);assert.equal(heat.state,'race');assert(cars.every(p=>hypot(p.vx,p.vz)>1),'the others stay on the grid')
}
{
 // The picture of a car goes where the car goes, although prepareWorld has
 // locked everything that stood still when the game began.
 const T=await import('../dist/three.module.js'),{prepareWorld}=await import('../dist/visibility.js'),scene=new T.Scene,group=new T.Group,panel=new T.Mesh;panel.matrixAutoUpdate=false;group.add(panel);scene.add(group)
 prepareWorld(scene,[],new T.Object3D,new T.Object3D,false);const {readFileSync}=await import('node:fs'),text=readFileSync(new URL('../dist/fleet.js',import.meta.url),'utf8')
 assert.match(text,/c\.group\.updateMatrix\(\);c\.group\.updateMatrixWorld\(true\)/);group.position.set(5,0,2);group.updateMatrix();group.updateMatrixWorld(true);assert.equal(panel.matrixWorld.elements[12],5)
}
// The masts, the trees and the trailers stand clear of the way round, and the
// audience has a seat each.
{
 const {masts,groves}=await import('../dist/kisa.js'),{seats,stand}=await import('../dist/arena.js'),site=await import('../dist/site.js'),ground=site.survey()
 assert.equal(masts.length,9)
 for(const [x,z] of masts){assert(ground.paved(x,z)>4,`a mast stands ${ground.paved(x,z).toFixed(1)} m from the track at ${x}, ${z}`);assert(site.obstacles().some(o=>o[4]==='mast'&&o[0]===x&&o[1]===z),'a mast that can be driven through')}
 for(const [x,z] of [[-90,88],[-90,-20],[-52,-54],[-49,6],[21,-16],[103,-25],[57,77],[39,120],[-63,118]])assert(masts.some(m=>Math.hypot(m[0]-x,m[1]-z)<62),`no light at ${x}, ${z}`)
 const trees=site.woods(ground);for(const t of trees)assert(ground.paved(t[0],t[1])>1.4,'a tree on the track')
 for(const [x,z,r,n] of groves)assert(trees.filter(t=>t[2]>6&&Math.hypot(t[0]-x,t[1]-z)<r+1).length>=n*.6,`a thin grove at ${x}, ${z}`)
 assert(seats.length>36&&seats.length<70);assert.equal(new Set(seats.map(s=>s[0]+' '+s[1])).size,seats.length)
 for(const [row,i,look] of seats)assert(row>=0&&row<stand.rows&&Math.abs(i*stand.seat)<stand.half&&look>=0&&look<5)
}
console.log('PASS five others race three laps in Kisa, '+Math.round(long)+' m round, can be seen doing it, and nobody can cut across')
