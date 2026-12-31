// Roxen, drawn from the map: wide in the west, a bay towards Linköping and a
// long arm to Norsholm. All of it can be driven on, and the fine map of the snow
// follows the car without the snow being any different on the way back.
import assert from 'node:assert/strict'
process.env.BANA='roxen'
const S=await import('../dist/site.js'),A=await import('../dist/ammern.js'),R=await import('../dist/roxen.js'),{places}=await import('../dist/clutter.js'),{makeSnowpack}=await import('../dist/winter.js'),{createFooting}=await import('../dist/footing.js'),plan=S.survey(),{abs,hypot,min,max}=Math
const xs=R.limit.map(p=>p[0]),zs=R.limit.map(p=>p[1]),wide=max(...xs)-min(...xs),tall=max(...zs)-min(...zs)
assert(wide>5600&&wide<6000&&wide/tall>2.1&&wide/tall<2.5,`${wide|0} by ${tall|0} metres`)
assert(xs.every(x=>x>S.site.x0+60&&x<S.site.x0+S.site.w-60)&&zs.every(z=>z>S.site.z0+40&&z<S.site.z0+S.site.h-40),'the shore leaves the map')
let ice=0;for(let k=0;k<plan.shore.length;k++)if(plan.shore[k]>0)ice+=plan.cell**2
assert(ice>5e6,`only ${ice/1e4|0} hectares`)
// How far it is across: from Berg to Norsholm, through the mouth of the arm and
// down the bay, with nothing but ice under the car.
for(const way of [[[-2741,147],[-1000,-450],[700,-600],[2740,-480]],[[-1000,-450],[-1780,100],[-1960,960]],[[-1000,-450],[-954,-1120]]])for(let i=1;i<way.length;i++){
 const [a,b]=way[i-1],[c,d]=way[i],l=hypot(c-a,d-b);for(let s=0;s<=l;s+=5){const x=a+(c-a)*s/l,z=b+(d-b)*s/l;assert(plan.ice(x,z)>12&&plan.inside(x,z)>10,`land at ${x|0}, ${z|0}`)}}
for(const [x,z,,,kind] of S.obstacles())assert(plan.ice(x,z)<20||kind==='angler'&&plan.ice(x,z)<64||kind==='heap'||kind==='straw'||A.isles.some(p=>hypot(p[0][0]-x,p[0][1]-z)<70),`${kind} at ${x}, ${z} is out on the ice`)
const trees=S.woods(plan);assert(trees.length>9000&&trees.length<26000,trees.length)
for(const t of trees)assert(plan.ice(t[0],t[1])<22&&(t[3]===4||plan.ice(t[0],t[1])<6),'a tree on the ice')
for(const z of S.zones)assert(plan.ice(...z.at)>15&&plan.inside(...z.at)>10,z.name)
for(const [kind,x,z] of places.roxen())assert(plan.ice(x,z)>4,`${kind} at ${x|0}, ${z|0} is on land`)
for(const [x,z] of A.men)assert(plan.ice(x,z)>1.5,`a snowman on land at ${x}, ${z}`)
for(const [name,[x,z]] of Object.entries(R.halls))if(x<8000&&!name.startsWith('boat'))assert(plan.ice(x,z)<-6,`${name} stands on the ice`)
// The fault rises in the north, and the plain is level in the south.
assert(plan.rise(...R.castle)>10&&plan.rise(-1100,-1340)>18&&plan.rise(-800,330)<6)
assert(A.tents.length<=2)
for(const {line} of S.lines)for(const [x,z] of line)for(const [name,[a,b,w,d]] of Object.entries(S.halls))assert(abs(a-x)>w+2||abs(b-z)>d+2,`${name} stands in the road`)
{
 const mask=Uint8Array.from({length:512*512},(_,i)=>128+60*Math.sin((i%512)*.0982)*Math.cos((i>>9)*.0859)+20*Math.sin(i*1.7)),pack=makeSnowpack(mask,plan,createFooting(()=>.5,plan))
 assert(pack.depth.length<=2**22,'more than four megabytes for the snow')
 let [x,z]=S.zones[0].at;const spots=Array.from({length:60},(_,i)=>[x+170*Math.sin(i*2.4)*(i/60),z+170*Math.cos(i*2.4)*(i/60)]),before=spots.map(p=>pack.sample(...p))
 // What lies beyond the window is told roughly, and the same once it is there.
 let off=0,n=0;const ahead=Array.from({length:80},(_,i)=>[x+600+3*i,z-250+2*i]),told=ahead.map(p=>pack.sample(...p))
 let slow=0;for(let i=0;i<900;i++){x+=1.1;z-=.42;pack.follow(x,z);if(i===620)ahead.forEach((p,k)=>{off+=abs(pack.sample(...p)-told[k]);n++})}
 assert(off/n<.03,`the snow changes by ${off/n} m when the car gets there`)
 pack.crush(x,z);pack.follow(x+3000,z);for(let i=0;i<3;i++)pack.follow(x+3000,z)
 pack.follow(...S.zones[0].at);spots.forEach((p,i)=>assert(abs(pack.sample(...p)-before[i])<1e-6,'other snow on the way back'))
 // A wheel leaves a rut, also where the map begins anew.
 for(let i=0;i<4;i++)pack.follow(-2600,60)
 for(const [a,b] of [[-2560,130],[-2559.9,0],[-2700,1e-3]]){let k=null;for(let i=0;i<4000&&!k;i++){const p=[a+(i%60)*.5,b+floorish(i/60)*.5];if(pack.sample(...p)>.05)k=p}if(!k)continue;const d=pack.sample(...k);for(let i=0;i<6;i++)pack.crush(...k);assert(pack.sample(...k)<d*.8,'no rut')}
}
function floorish(v){return Math.floor(v)}
// The lake follows a real map, so the sun stands in the south and is seen over
// the bay towards Linköping when one starts, late in the afternoon.
{
 const {readFileSync}=await import('node:fs'),game=readFileSync(new URL('../dist/game.js',import.meta.url),'utf8'),[,south]=game.match(/raySun\.value\.set\(cos\(a\),max\([^)]*\)[^,]*,vidd\?([-.\d]+):/)??[]
 assert(+south>0,'the sun stands in the north')
 const [x,z,yaw]=S.zones[0].at;assert(-Math.cos(yaw)>.4&&-Math.sin(yaw)<-.4,'one starts with the back to the sunset');assert(plan.ice(x,z)>40)
 for(const line of A.ridges)for(const [a,b] of line)assert(plan.ice(a,b)>5,'a ridge on land')
}
console.log('PASS '+Math.round(ice/1e4)+' hectares of ice on Roxen, '+(wide/1000).toFixed(1)+' km from Berg to Norsholm')
