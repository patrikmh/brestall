import assert from 'node:assert/strict'
import {DriveFeedback} from '../dist/haptics.js'
import {Driveline} from '../dist/driveline.js'
import {Chassis} from '../dist/chassis.js'
import {variants} from '../dist/coachwork.js'
import {openGarage} from '../dist/garage.js'

const car={spin:0,slide:0,gear:1}
function sample(f,now,{spin=0,slide=0,gear=1,speed=9,heavy=0,plough=0,impact=0,pop=0,hand=false,reverse=false}={}){
 Object.assign(car,{spin,slide,gear})
 f.update(now,car,speed,heavy,plough,impact,pop,hand,reverse)
}
const commands=[],pulses=[]
let resets=0
const actuator={
 effects:['dual-rumble'],
 playEffect(type,params){
  assert.equal(type,'dual-rumble')
  commands.push(params)
  return Promise.resolve('complete')
 },
 reset(){resets++;return Promise.resolve()}
}
const pad={index:1,id:'game',vibrationActuator:actuator}
const feedback=new DriveFeedback({mobile:true,nav:{vibrate(n){pulses.push(n);return true}}})
assert.equal(feedback.output,'phone')
feedback.device(pad)
assert.equal(feedback.output,'pad')
for(let i=0;i<60;i++)sample(feedback,i*16,{speed:i<30?0:8})
assert.equal(commands.length,0,'no idle or steady rolling rumble')
sample(feedback,1000,{spin:5})
assert.equal(commands.length,1)
assert.ok(commands[0].weakMagnitude>commands[0].strongMagnitude)
for(let t=1010;t<2000;t+=10)sample(feedback,t,{spin:5})
assert.ok(commands.length>=5&&commands.length<13)
sample(feedback,2000)
const catchPulse=commands.at(-1)
assert.ok(catchPulse.strongMagnitude>catchPulse.weakMagnitude,'grip returns')
sample(feedback,2010,{heavy:.71})
assert.ok(commands.at(-1).strongMagnitude>catchPulse.strongMagnitude)
sample(feedback,2040,{impact:9})
const afterHit=commands.length
sample(feedback,2080,{impact:9})
assert.equal(commands.length,afterHit,'ignore repeated contact')
assert.ok(commands.at(-1).duration>150)
sample(feedback,2320,{gear:2})
sample(feedback,2440,{gear:2,pop:1})
sample(feedback,2600,{gear:2,hand:true})
assert.equal(commands.length,afterHit+3)
assert.equal(pulses.length,0)
for(const cmd of commands){
 assert.ok(cmd.duration>0&&cmd.duration<200)
 assert.ok(cmd.strongMagnitude<=1&&cmd.weakMagnitude<=1)
}
feedback.stop();assert.equal(resets,1)
feedback.setLevel(0)
feedback.test()
sample(feedback,2800,{impact:10})
assert.equal(commands.length,afterHit+3)
feedback.setLevel(1);feedback.test()
const light=commands.at(-1)
feedback.setLevel(3);feedback.test()
assert.ok(commands.at(-1).strongMagnitude>light.strongMagnitude)
feedback.device(pad,true)
assert.equal(feedback.output,'phone')
feedback.test();const strong=pulses.at(-1)
feedback.setLevel(1);assert.equal(pulses.at(-1),0)
feedback.test();assert.ok(pulses.at(-1)<strong)
feedback.stop()
pulses.length=0
for(let t=0;t<2000;t+=8)sample(feedback,t,{slide:.65})
assert.ok(pulses.length>2&&pulses.length<=10)
feedback.test()
feedback.device(pad)
assert.equal(pulses.at(-1),0)
feedback.test()
const before=resets
feedback.device(null)
assert.equal(resets,before+1)
const ios=new DriveFeedback({nav:{},mobile:true})
assert.equal(ios.output,null)
ios.device({...pad,vibrationActuator:{...actuator,effects:[]}})
assert.equal(ios.output,null)
ios.device({...pad,vibrationActuator:{...actuator,canPlayEffectType:t=>t==='dual-rumble'}})
assert.equal(ios.output,'pad')
const without=new DriveFeedback({nav:{},mobile:false})
without.device({...pad,get vibrationActuator(){throw Error('disabled')}})
without.test()
assert.equal(without.output,null)
let legacy=0
without.device({...pad,hapticActuators:[{pulse(v,ms){legacy=ms;return Promise.resolve(true)}}],vibrationActuator:null})
without.test()
assert.ok(legacy>0)
without.stop()
assert.equal(legacy,0)
without.device({...pad,vibrationActuator:{...actuator,effects:[],pulse(v,ms){legacy=ms}}})
without.test()
assert.ok(legacy>0)
function popAfter(crossing,gap){
 const d=new Driveline()
 const pedal=(frames,value)=>{
  for(let i=0;i<frames;i++)d.step(1/120,value>0,false,4100,value,1,value===.5)
 }
 pedal(50,1);pedal(crossing,.5);pedal(gap,0);pedal(crossing,.5);pedal(1,1)
 return d.takePop()
}
assert.ok(popAfter(4,20)>0)
for(const [crossing,gap] of [[4,3],[4,39],[10,20],[4,0]])assert.equal(popAfter(crossing,gap),0)
const blocked=new DriveFeedback({mobile:true,nav:{vibrate(){return false}}})
blocked.test()
assert.equal(blocked.failed,true)
blocked.device({...pad,vibrationActuator:{playEffect(){return Promise.reject(new Error('unsupported'))}}})
blocked.test()
await Promise.resolve()
assert.equal(blocked.failed,true)
const count=commands.length
blocked.device({...pad,index:2})
assert.equal(blocked.failed,false)
blocked.test()
assert.equal(commands.length,count+1)
let late
blocked.device({...pad,index:3,vibrationActuator:{playEffect:()=>new Promise((resolve,reject)=>{late=reject})}})
blocked.test()
blocked.device(pad)
late(new Error('old device'))
await Promise.resolve()
assert.equal(blocked.failed,false,'old errors cannot disable new controller')

// The brake trigger is proportional. Full pressure retains keyboard behaviour.
function slow(pressure){
 const model=new Chassis(745,variants[745])
 model.step(1/120,10,0,0,0,0,1,()=>.7,0,1,0,pressure,false,false,0)
 return model.ax
}
assert.equal(slow(1),slow(true))
assert.ok(slow(1)<slow(.5)&&slow(.5)<slow(0))

// Settings persist, even across a reload with no vibration hardware.
let saved
globalThis.localStorage={getItem:()=>saved,setItem:(k,v)=>{saved=v}}
function panel(feedback){
 const all={}
 const node=()=>({children:[],dataset:{},style:{setProperty(){}},setAttribute(k,v){this[k]=v},appendChild(e){this.children.push(e)}})
 const get=id=>all[id]??=node()
 globalThis.document={getElementById:get,createElement:node,querySelector(){}}
 const g=openGarage({feedback,cars:[{paint:{color:{setHex(){}}}}],choice:()=>0,onSky(){},onCamera(){},onMotion(){},setPigment(){}})
 return {all,g}
}
const {all,g}=panel(ios)
assert.equal(all.tryVibration.disabled,false)
all.vibration.children[0].onclick()
assert.equal(all.tryVibration.disabled,true)
assert.equal(panel(ios).all.vibration.children[0]['aria-pressed'],true)
ios.device(null)
all.vibration.children[3].onclick()
g.syncFeedback()
assert.equal(all.tryVibration.disabled,true)
assert.equal(JSON.parse(saved).vibration,3)
console.log('PASS rumble, grip, snow, drivetrain, brakes, contact cooldown, mobile, gamepad, reset, failures and settings')
