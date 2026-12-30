import assert from 'node:assert/strict'
import {createGamepadInput,navigatePanel} from '../dist/gamepad.js'

const idle={moveX:0,moveY:0,shoulder:0,camera:false,view:false,confirm:false,pad:null,active:false,steer:0,gas:0,brake:0,hand:false,lights:false,reset:false,start:false}
const make=index=>({index,id:'Xbox',mapping:'standard',connected:true,axes:[0,0],
 buttons:Array.from({length:17},()=>({value:0,pressed:false}))})
const press=(pad,n,value=1)=>pad.buttons[n]={value,pressed:value>.5}
for(const nav of [null,{},{getGamepads(){throw new Error('denied')}}]){
 assert.deepEqual(createGamepadInput(nav).poll(),idle)
}

let pads=[],calls=0
const {poll,reset}=createGamepadInput({getGamepads(){calls++;return pads}})
const out=poll()
assert.deepEqual(out,idle)
const a=make(0),b=make(2)
pads=[a,null,b,{...make(3),mapping:''}]
press(pads[3],7)
a.axes[0]=-.07;press(a,6,.02)
assert.equal(poll(),out)
assert.equal(calls,2)
assert.deepEqual(out,{...idle,pad:a})

// A pad may already be in use when first exposed to the page.
b.axes[0]=-.555;press(b,7,.52)
const first=createGamepadInput({getGamepads:()=>[null,null,b]}).poll()
assert.equal(first.active,true)
assert.ok(Math.abs(first.steer+.5)<1e-10)
assert.ok(Math.abs(first.gas-.5)<1e-10)
assert.equal(poll().pad,b)
assert.ok(Math.abs(out.gas-.5)<1e-10)
assert.equal(out.brake,0)
assert.ok(Math.abs(out.steer+.5)<1e-10)
b.axes[0]=1;press(b,7,0);press(b,6)
assert.equal(poll().steer,1)
assert.equal(out.brake,1)
assert.equal(out.gas,0)
press(b,14);assert.equal(poll().steer,-1)
press(b,14,0);b.axes[0]=0;press(b,15)
assert.equal(poll().steer,1)
press(b,15,0);press(b,6,0)
assert.deepEqual(poll(),{...idle,pad:b})

// Same model in two slots, plus fresh Gamepad objects on each snapshot.
press(a,7);assert.equal(poll().pad,a)
press(b,0);assert.equal(poll().pad,b)
for(let i=0;i<5;i++){
 pads[2]={...b}
 press(a,7,.99-i*.001)
 assert.equal(poll().pad,pads[2])
 assert.equal(out.hand,true)
 assert.equal(out.gas,0)
}
press(a,7,0);press(b,0,0)
poll()
for(const [n,action] of [[3,'lights'],[1,'reset'],[9,'start']]){
 press(a,n)
 assert.deepEqual(poll(),{...idle,pad:a,active:true,[action]:true})
 assert.deepEqual(poll(),{...idle,pad:a})
 press(a,n,0);poll()
 press(a,n);assert.equal(poll()[action],true)
 press(a,n,0);poll()
}

// Prevent stuck gas, steering or action buttons across a focus change.
press(a,7);press(a,0);press(a,3);a.axes[0]=-.85
assert.equal(poll().gas,1)
reset()
assert.deepEqual(out,idle)
assert.deepEqual(poll(),{...idle,pad:a})
press(a,6)
assert.deepEqual(poll(),{...idle,pad:a,active:true,brake:1})
press(a,7,0);press(a,0,0);press(a,3,0);a.axes[0]=0
poll()
press(a,7);press(a,0);press(a,3);a.axes[0]=-1
assert.deepEqual(poll(),{...idle,pad:a,active:true,moveX:-1,confirm:true,brake:1,gas:1,hand:true,steer:-1,lights:true})
a.connected=false
b.axes[3]=-.08
assert.equal(poll().gas,0)
b.axes[3]=-.57
assert.ok(Math.abs(poll().gas-.5)<1e-8)
press(b,6,1)
assert.equal(poll().gas,0)
assert.equal(out.brake,1)
press(b,6,0)
b.axes[3]=1
assert.equal(poll().brake,1)
b.axes[3]=0
assert.deepEqual(poll(),{...idle,pad:pads[2]})
pads=[]
assert.deepEqual(poll(),idle)
console.log('PASS gamepad input, dead zones, edge actions, pad ownership, pause and unplug')

// A held through a screen transition must never click twice or lock the brake.
pads=[make(0)]
const pad=pads[0]
poll()
for(const [n,key,expect] of [[0,'confirm',true],[2,'camera',true],[4,'shoulder',-1],[5,'shoulder',1],
 [8,'view',true],[12,'moveY',-1],[13,'moveY',1],[14,'moveX',-1],[15,'moveX',1]]){
 press(pad,n)
 assert.equal(poll()[key],expect)
 assert.equal(poll()[key],idle[key])
 reset()
 assert.deepEqual(poll(),{...idle,pad})
 press(pad,n,0)
 poll()
}
for(const [axis,step] of [[.9,1],[.55,0],[.85,0],[.2,0],[.8,1],[-1,-1],[0,0]]){
 pad.axes[1]=axis
 assert.equal(poll().moveY,step)
}
// Tilting the steering stick diagonally must not change the dials.
pad.axes[1]=.9
assert.equal(poll(true).moveY,0)
press(pad,12)
assert.equal(poll(true).moveY,-1)
press(pad,12,0);pad.axes[1]=0;poll()
let focus,events=0
const item=(left,top)=>({
 getClientRects:()=>[1],getBoundingClientRect:()=>({left,top,width:60,height:30}),
 click(){events++},focus(){focus=this},scrollIntoView(){}
})
const done=item(130,0),one=item(0,60),two=item(100,60),slider=item(0,120),hidden=item(100,100)
hidden.getClientRects=()=>[]
Object.assign(slider,{type:'range',value:1,stepUp(){this.value++},stepDown(){this.value--},dispatchEvent(e){assert.equal(e.type,'input');events++}})
const panel={querySelectorAll:()=>[done,one,two,hidden,slider]}
focus=done
const move=n=>{press(pad,n);navigatePanel(panel,poll(),focus);navigatePanel(panel,poll(),focus);press(pad,n,0);poll()}
move(13);assert.equal(focus,two)
move(14);assert.equal(focus,one)
move(0);assert.equal(events,1)
move(13);assert.equal(focus,slider)
move(15);assert.equal(slider.value,2)
move(14);assert.equal(slider.value,1)
assert.equal(events,3)
move(12);assert.equal(focus,one)
console.log('PASS gamepad shortcuts, panel navigation, analog hysteresis and held keys')
