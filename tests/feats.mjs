import {nineties} from '../dist/nineties.js'
// The badges: every rule once the way it is meant and once just short of it.
// Run from the checkout with node tests/feats.mjs (Node 24).
import assert from 'node:assert/strict'
import * as S from '../dist/site.js'
import {createFeats,feats,groups,MEN,CROWD,PINS,CARTS,SHELTERS,CARS} from '../dist/feats.js'
import {sticker} from '../dist/stickers.js'
import {snowmen,skittles,alley} from '../dist/snowmen.js'
import {cleared} from '../dist/trials.js'
import {Chassis,pedalRate} from '../dist/chassis.js'
import {variants} from '../dist/coachwork.js'
import {classicSpecs,models,allModels} from '../dist/classics.js'
import {Driveline} from '../dist/driveline.js'

const {PI,abs,atan2,cos,exp,hypot,max,min,sin}=Math,plan=S.survey(),things=S.obstacles(),dt=1/60
const gap=(x,z)=>min(...things.map(([a,b,w,h])=>hypot(max(0,abs(x-a)-w),max(0,abs(z-b)-h))))

// Names, instructions and pictures.
assert.equal(new Set(feats.map(f=>f.id)).size,feats.length);assert.equal(new Set(feats.map(f=>f.name)).size,feats.length)
for(const f of feats){
 assert(groups[f.group],f.id);assert(f.how.length>12&&f.how.length<150&&f.how.endsWith('.'),f.id+' '+f.how.length)
 assert.match(sticker(f.id),/^<svg .*<\/svg>$/s);assert(!/NaN|undefined/.test(sticker(f.id)),f.id)
 // Every tag that is opened is closed again.
 const open=(sticker(f.id).match(/<(?!\/)[^>]*[^/]>/g)??[]).length,closed=(sticker(f.id).match(/<\//g)??[]).length;assert.equal(open,closed,f.id)
}
// The snowmen stand in free places and out of the way of the challenges.
assert.equal(snowmen.length,CROWD);assert(MEN<CROWD);assert.equal(skittles.length,PINS);assert.equal(S.shelters.length,SHELTERS);assert.equal(allModels.length,CARS)
for(const [,,,look,size] of snowmen)assert(look>=0&&look<5&&size>.5&&size<1.2)
// The whole alley is free, from the line to behind the last skittle.
for(let x=alley.x-10;x<=alley.x+alley.start;x+=2)for(const s of [-1,0,1])assert(gap(x,alley.z+s*alley.side)>3,'lane '+x)
for(const [x,z] of [...snowmen,...skittles]){assert(gap(x,z)>4,x+', '+z+' '+gap(x,z));assert(plan.inside(x,z)>6);for(const [a,b,r] of cleared)assert(hypot(x-a,z-b)>r+3,x+', '+z)}

const fresh=(options={})=>{let kept=null;const game=createFeats({keep:s=>{kept=structuredClone(s)},...options});return Object.assign(game,{kept:()=>kept})}
// Move a car by hand. where gives x and z for a distance, slide the angle of the
// body to the direction of travel, positive with the nose in to the left.
function move(game,where,{speed=8,slide=()=>0,seconds=30,more=()=>({})}){
 const won={},steps=[];let s=0
 for(let i=0;i<seconds/dt;i++){
  const t=i*dt,v=typeof speed==='function'?speed(t,s):speed,[x,z]=where(s),[a,b]=where(s+.05);s+=v*dt
  const way=atan2(-(a-x),-(b-z)),d=slide(t,s),extra=more(t,s,x,z)
  const slip=atan2(sin(d),max(.2,abs(cos(d))))
  for(const e of game.update(dt,{x,z,yaw:way+d,vx:-sin(way)*v,vz:-cos(way)*v,speed:v,slip,spin:0,reverse:false,impact:0,pop:0,deep:0,model:0,...extra}))e.kind==='won'?won[e.id]=t:steps.push(e)
 }
 return {won,steps,view:game.view()}
}
// To the left round a circle is counter-clockwise, seen from above.
const round=(r,dir=1,x=0,z=0)=>s=>[x+r*cos(s/r)*dir,z-r*sin(s/r)],straight=(x=0,z=0)=>s=>[x,z-s]
{
 // Three seconds of slide, a lap, and nothing for the same path with grip.
 const slid=move(fresh(),round(6),{speed:6,slide:()=>.5,seconds:12})
 assert(abs(slid.won.sladden-3)<.1,slid.won.sladden);assert(abs(slid.won.cirkeln-2*PI)<.2,slid.won.cirkeln);assert(!slid.won.ringen&&!slid.won.karusellen)
 assert.deepEqual(move(fresh(),round(6),{speed:6,seconds:60}).won,{})
 assert(!move(fresh(),round(6),{speed:6,slide:t=>t%4<2?.5:0,seconds:60}).won.cirkeln,'straightened up in between')
 // Five laps, to the right as well.
 const five=move(fresh(),round(5,-1),{speed:5,slide:()=>-.5,seconds:36});assert(abs(five.won.karusellen-10*PI)<.4);assert(!five.won.attan)
 // A lap that is wide enough, and one that is not quite.
 assert(move(fresh(),round(10.6),{speed:9,slide:()=>.4,seconds:16}).won.ringen);assert(!move(fresh(),round(9.2),{speed:9,slide:()=>.4,seconds:30}).won.ringen)
 assert(move(fresh(),round(16),{speed:9,slide:()=>.4,seconds:26}).won.langdans);assert(!move(fresh(),round(3),{speed:3,slide:()=>.6,seconds:90}).won.langdans,'doughnuts are not a long slide')
}
{
 // An eight: one circle to the left, one to the right through the same point.
 const r=6,lap=2*PI*r,eight=s=>s<lap?round(r)(s):[r+r-r*cos((s-lap)/r),-r*sin((s-lap)/r)]
 const both=(late=0)=>(t,s)=>s<lap?.5:s<lap+3+late?0:-.5
 const good=move(fresh(),eight,{speed:6,slide:both(),seconds:14});assert(good.won.attan>11&&good.won.attan<13.4,good.won.attan)
 assert(!move(fresh(),eight,{speed:6,slide:(t,s)=>s<lap*.8?0:s<lap?.5:-.5,seconds:14}).won.attan,'the first circle was not a slide')
 assert(!move(fresh(),s=>s<lap?round(r)(s):s<lap+30?[r,-(s-lap)]:[2*r-r*cos((s-lap-30)/r),-30-r*sin((s-lap-30)/r)],{speed:6,slide:(t,s)=>s<lap?.5:s<lap+30?0:-.5,seconds:22}).won.attan,'far between the circles')
}
{
 // From side to side.
 const sway=(n,a=.45)=>t=>t<n*1.6?a*sin(PI*t/1.6):0
 assert(move(fresh(),straight(),{speed:9,slide:sway(6),seconds:12}).won.pendeln);assert(!move(fresh(),straight(),{speed:9,slide:sway(5),seconds:12}).won.pendeln);assert(!move(fresh(),straight(),{speed:9,slide:sway(9,.24),seconds:16}).won.pendeln)
 // Broadside for a second, at some speed.
 const wide=(angle,secs,speed)=>move(fresh(),straight(),{speed,slide:t=>t>1&&t<1+secs?angle:.3,seconds:4}).won.brestall
 assert(wide(1,1.1,6));assert(!wide(1,.8,6));assert(!wide(.8,2,6));assert(!wide(1,1.5,3.5))
 // Backwards out of a spin, but not in reverse.
 assert(move(fresh(),straight(),{speed:7,slide:t=>min(PI,t),seconds:5}).won.baklanges);assert(!move(fresh(),straight(),{speed:7,slide:()=>PI,seconds:5,more:()=>({reverse:true})}).won.baklanges)
 // Reversing, round and away the same way as before.
 const flip=(secs,speed=5)=>move(fresh(),straight(),{speed,slide:t=>t<2?PI:t<2+secs?PI*(1-(t-2)/secs):0,seconds:9,more:t=>({reverse:t<2.3})}).won
 assert(flip(1.8).agenten);assert(!flip(7).agenten);assert(!flip(1.8,3).agenten);assert(!flip(1.8).baklanges)
}
{
 // Past a lamp post with a hand's breadth to spare, and into it.
 const post=[1.7,-30,.2,.2],by=(x,impact=0,slide=.45)=>move(fresh({things:()=>[post]}),straight(x),{speed:9,slide:()=>slide,seconds:6,more:(t,s)=>({impact:impact&&abs(s-31)<.2?impact:0})}).won.magen
 assert(by(.05));assert(!by(-1));assert(!by(.05,2));assert(!by(.05,0,.1),'no slide')
 assert(!move(fresh({things:()=>[post]}),straight(.18),{speed:7.1,slide:()=>PI,seconds:6,more:()=>({reverse:true})}).won.magen,'reversing straight past the post')
}
{
 // Sideways in beside a parked car. It has to be close, and untouched.
 const parked=[[2.6,-24,.9,2.2]],stop=(x,impact=0)=>move(fresh({parked}),straight(x),{speed:(t,s)=>9*Math.sqrt(max(0,1-s/24)),slide:(t,s)=>s>8?min(1.2,(s-8)*.12):0,seconds:14,more:(t,s)=>({impact:impact&&s>20&&s<20.4?impact:0})}).won.parkeringen
 assert(stop(-1.4));assert(!stop(-4));assert(!stop(-1.4,1))
 assert(!move(fresh({parked}),straight(0),{speed:(t,s)=>9*Math.sqrt(max(0,1-s/24)),slide:()=>PI,seconds:7}).won.parkeringen,'coasting backwards without sliding')
}
{
 // Round a snowman. One that has been knocked down doesn't count.
 const men=[{x:40,z:10,down:false}],lap=(r,down)=>move(fresh({men:[{...men[0],down}]}),round(r,1,40,10),{speed:8,slide:()=>.4,seconds:2*PI*r/8+1}).won.rundpingis
 assert(lap(9,false));assert(!lap(9,true));assert(!move(fresh({men}),round(9,1,70,10),{speed:8,slide:()=>.4,seconds:9}).won.rundpingis)
 // Bangs from the exhaust: three within a quarter of a minute.
 const bang=every=>move(fresh(),straight(),{speed:5,seconds:40,more:t=>({pop:t%every<dt*.5&&t>.5?.8:0})}).won.smallen
 assert(bang(4));assert(!bang(9))
}
{
 // Round the shop, either way. A crash means starting over.
 const [cx,cz]=S.halls.depot,out=(dir,crash)=>move(fresh(),round(90,dir,cx,cz),{speed:14,seconds:2*PI*90/14+1,more:(t,s)=>({impact:crash&&abs(s-300)<.2?4:0})})
 assert(out(1).won.knuten);assert(out(-1).won.knuten);const bad=out(1,true);assert(!bad.won.knuten);assert.deepEqual(out(1).steps.map(e=>e.id),['knuten','knuten'])
 assert('blixthalka' in move(fresh(),straight(),{speed:19.6,seconds:1}).won);assert(!('blixthalka' in move(fresh(),straight(),{speed:19.2,seconds:1}).won))
 const plough=(length,gap_=0)=>move(fresh(),straight(),{speed:6,seconds:(length+gap_)/6+2,more:(t,s)=>({deep:s<length+gap_&&!(gap_&&s>50&&s<50+gap_)?.2:0})}).won.snoplogen
 assert(plough(104));assert(!plough(90));assert(!plough(130,14))
}
{
 // At the pumps and with the tree. The places can be reached by car.
 const still=(x,z,secs,more={})=>({x,z,secs,more}),visit=(game,stops)=>{const won={},all=[],note=list=>{for(const e of list)e.kind==='won'?won[e.id]=1:all.push(e.kind+(e.id??''))}
 for(const {x,z,secs,more} of stops){note(game.update(dt,{x,z,yaw:0,vx:0,vz:-5,speed:5,slip:0,spin:0,impact:0,...more}));for(let i=0;i<secs/dt;i++)note(game.update(dt,{x,z,yaw:0,vx:0,vz:0,speed:0,slip:0,spin:0,impact:0}))}return {won,all}}
 const pump=[S.station.x-2.1,S.station.z-6.6],shop=[50,-66],there=[170,49]
 for(const [x,z] of [pump,shop,there])assert(gap(x,z)>1&&plan.paved(x,z)<-1,x+', '+z+' '+gap(x,z))
 assert(visit(fresh(),[still(...pump,1.5)]).won.tanken);assert(!visit(fresh(),[still(...pump,.5)]).won.tanken);assert(!visit(fresh(),[still(pump[0]-3,pump[1],3)]).won.tanken)
 const trip=visit(fresh(),[still(...shop,1.4),still(...there,1)]);assert(trip.won.granen);assert(trip.all.includes('tree'))
 const delivered=fresh({saved:{won:['granen']}})
 assert(!visit(delivered,[still(...shop,1.4)]).all.includes('tree'));assert(!delivered.carrying)
 assert(!visit(fresh(),[still(...there,2)]).won.granen,'no tree on the roof')
 const lost=fresh(),fell=visit(lost,[still(...shop,1.4),still(100,37,0,{impact:5}),still(...there,1)]);assert(!fell.won.granen);assert(!lost.carrying);assert.equal(fell.all.filter(k=>k==='tree').length,2)
 assert(visit(lost,[still(...shop,1.4),still(...there,1)]).won.granen,'a dropped tree can be replaced')
 // A coffee break, but not with the foot on the pedal.
 assert(visit(fresh(),[still(0,0,61)]).won.fikapaus);const stuck=fresh();for(let i=0;i<70/dt;i++)stuck.update(dt,{x:0,z:0,yaw:0,vx:0,vz:0,speed:0,slip:0,spin:0,impact:0,busy:true});assert(!stuck.got('fikapaus'))
 const [px,pz]=S.masts[0],post=(x,impact)=>{const g=fresh();g.update(dt,{x,z:pz+2.9,yaw:0,vx:0,vz:-9,speed:9,slip:0,spin:0,impact});return g.got('stolpskott')}
 assert(post(px,9));assert(!post(px,6));assert(!post(px+20,9))
}
{
 // What takes many drives: snowmen, cars and gold. Kept between visits.
 const game=fresh();for(const man of [0,1,1,2,3])move(game,straight(),{speed:5,seconds:.1,more:t=>({man:t?null:man})})
 assert.deepEqual(game.kept().men,[0,1,2,3]);assert.deepEqual(game.counted('tovader'),[4,MEN]);assert(!game.got('tovader'))
 for(let man=4;man<MEN-1;man++)move(game,straight(),{speed:5,seconds:.1,more:t=>({man:t?null:man})});assert.deepEqual(game.counted('tovader'),[MEN-1,MEN]);assert(!game.got('tovader'))
 const later=fresh({saved:JSON.parse(JSON.stringify(game.kept()))});assert(move(later,straight(),{speed:5,seconds:.1,more:t=>({man:t?null:CROWD-1})}).won.tovader!==undefined);assert.equal(later.counted('tovader'),null)
 const family=fresh();for(let model=0;model<CARS;model++){family.reset();const {won}=move(family,round(6),{speed:6,slide:()=>.5,seconds:7,more:()=>({model})});assert.equal(!!won.familjen,model===CARS-1)}
 assert(move(fresh(),straight(),{seconds:.1,more:()=>({golds:4})}).won.guldet!==undefined);assert(!('guldet' in move(fresh(),straight(),{seconds:1,more:()=>({golds:3})}).won))
 const night=more=>move(fresh(),round(6),{speed:6,slide:()=>.5,seconds:7,more:()=>more}).won.busvader
 assert(night({night:true,storm:true}));assert(!night({night:true}));assert(!night({storm:true}))
 const green=more=>move(fresh(),round(6),{speed:6,slide:()=>.5,seconds:7,more:()=>more}).won.norrsken
 assert(green({night:true,clear:true}));assert(!green({night:true}));assert(!green({clear:true}))
 // A daytime lap and a few seconds of storm give neither night badge.
 const changed=move(fresh(),round(6),{speed:6,slide:()=>.5,seconds:15,more:t=>t<6.4?{}:{night:true,storm:t<8,clear:t>=8}}).won
 assert(changed.cirkeln<6.4);assert(!changed.busvader);assert(abs(changed.norrsken-(8+2*PI))<.05)
}
{
 // Knocked down on one drive: skittles, trolleys, shelters and the car itself.
 const hit=more=>move(fresh(),straight(),{speed:5,seconds:.2,more:()=>more}),throw_=score=>move(fresh(),straight(),{speed:5,seconds:.2,more:t=>({score:t?null:score})})
 assert('strike' in throw_(PINS).won);const nine=throw_(PINS-1);assert(!('strike' in nine.won));assert.equal(nine.view.text,PINS-1+' av '+PINS+' käglor')
 // The result is told again later, when the badge has been won long ago.
 const again=fresh({saved:{won:['strike']}});assert.equal(move(again,straight(),{speed:5,seconds:.2,more:t=>({score:t?null:PINS})}).view.text,'Strike!')
 assert('vagnar' in hit({carts:CARTS}).won);assert(!('vagnar' in hit({carts:CARTS-1}).won))
 assert('rivning' in hit({torn:SHELTERS}).won);assert(!('rivning' in hit({torn:SHELTERS-1}).won))
 assert('skrotbilen' in hit({sides:4}).won);assert(!('skrotbilen' in hit({sides:3}).won))
 // What was knocked down before a new start is not counted twice.
 const game=fresh();move(game,straight(),{speed:5,seconds:.2,more:()=>({carts:15})});game.reset();assert.equal(move(game,straight(),{speed:5,seconds:.2,more:()=>({carts:0})}).view,null)
}
{
 // Whatever lies in the browser: only what is known is let in.
 for(const junk of [null,7,'x',[],{won:'attan'},{won:[1,null,'nope'],men:[99,-1,1.5],cars:{}}]){const {saved}=fresh({saved:junk});assert.deepEqual(saved,{won:[],cars:[],men:[]})}
 const veteran=fresh({saved:{won:['familjen'],cars:[0,1,2,3,4,5,6]}})
 assert(veteran.got('familjen'))
 const old=fresh({saved:{won:['attan','attan','nope','cirkeln'],men:[2,2],cars:[6,7,CARS]}});assert.deepEqual(old.saved,{won:['attan','cirkeln'],men:[2],cars:[6,7]})
 // Moving the car ends what was going on, and never counts as driving.
 const game=fresh();move(game,round(6),{speed:6,slide:()=>.5,seconds:5});game.reset();assert.equal(game.view(),null)
 assert(!move(game,round(6),{speed:6,slide:()=>.5,seconds:3}).won.cirkeln);assert(game.got('sladden'))
}
// With the real car: a doughnut on packed snow gives the first badges, and a
// reverse flip works from a speed that every model reaches.
function real(model,plan_,seconds,patch=.75,trim=0){
 const car=new Chassis(model,{...variants,...classicSpecs,...nineties}[model]),engine=new Driveline(model),game=fresh(),h=1/120;let x=0,z=0,yaw=0,vx=0,vz=0,throttle=0,wait=0,reverse=false,slip=0,speed=0
 for(let i=0;i<seconds/h;i++){
  const {steer=0,gas=0,brake=0,hand=false}=plan_({t:i*h,yaw,speed}),fx=-sin(yaw),fz=-cos(yaw),u=vx*fx+vz*fz,l=-vx*fz+vz*fx,go=gas>.01,stop=brake>.01
  car.rack(h,steer,false,true,u);speed=hypot(u,l);slip=atan2(l,max(1.6,abs(u)))
  if(!stop||go||hand){wait=0;reverse=false}else if(!reverse){wait=u<.22&&abs(l)<.65?wait+h:0;reverse=wait>=.4}
  const b=go&&u<-.4?gas:stop&&!reverse?brake:0,open=(go||reverse)&&!b;throttle+=((open?reverse?brake:gas:0)-throttle)*(1-exp(-h*pedalRate(open)))
  const f=engine.step(h,go,reverse||stop||(hand&&!car.fwd)||b,car.rpm,throttle,trim,gas>0&&gas<.87);for(const c of car.contacts)c.bank=0
  car.step(h,u,l,x,z,-fx,-fz,()=>patch,throttle,f,trim,b,hand,reverse,0)
  vx+=h*(fx*car.ax-fz*car.ay);vz+=h*(fz*car.ax+fx*car.ay);yaw+=car.omega*h;x+=vx*h;z+=vz*h
  if(i%2)game.update(1/60,{x,z,yaw,vx,vz,speed,slip,spin:car.spin,reverse,impact:0,pop:engine.takePop(),deep:0,model:models.indexOf(model),busy:true})
 }
 return game
}
for(const model of models){
 // Build speed before a handbrake turn on a front-drive car.
 const front=nineties[model]?.fwd
 const game=front?real(model,({t})=>({steer:t>=2?1:0,gas:1,hand:t>2.25}),46):real(model,()=>({steer:1,gas:1}),26)
 assert.deepEqual(game.saved.cars,[models.indexOf(model)])
 for(const id of ['sladden','cirkeln','karusellen'])assert(game.got(id),model+' '+id);assert(!game.got('langdans')&&!game.got('ringen'),model+'')
 let k=0,from=0;const spy=real(model,({t,yaw})=>{if(!k&&t>7){k=1;from=yaw}if(k===1&&abs(yaw-from)>1)k=2;if(k===2&&abs(yaw-from)>2.6)k=3;return [{brake:1},{steer:1,brake:1},{steer:-1,gas:1},{gas:.7}][k]},13);assert(spy.got('agenten'),model+' agenten')
 // A rear handbrake still lets the driven front wheels spin on ice.
 if(nineties[model]){
  const pops=real(model,({t})=>({hand:true,gas:t%2<1.8?1:0}),6.2,0,2)
  assert.equal(pops.got('smallen'),!!front,model+' handbrake pops')
 }
 // A calm drive with a bend now and then wins nothing.
 const calm=real(model,({t,speed})=>({steer:.12*sin(t*.5),gas:speed<9?.5:0}),40,.9);assert.deepEqual(calm.saved.won,[],model+' '+calm.saved.won)
}
console.log('Badges: '+feats.length+' rules, places, stickers and saved results OK')
