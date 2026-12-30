// Standard Gamepad mapping only. A raw joystick may put a trigger on the
// steering axis. Keep the current Gamepad object so vibration uses this poll.
const GAS=1,BRAKE=2,STEER=4,HAND=8,LIGHTS=16,RESET=32,START=64
const CAMERA=128,LEFT=256,RIGHT=512,VIEW=1024,UP=2048,DOWN=4096,PREV=8192,NEXT=16384
const DEAD=.11,TRIGGER=.04
function button(b){
 const v=typeof b==='number'?b:b?.value
 return Number.isFinite(v)?Math.max(0,Math.min(1,v)):b?.pressed?1:0
}
function trigger(b){
 const v=button(b)
 return v>TRIGGER?(v-TRIGGER)/(1-TRIGGER):0
}
function steering(axis,buttons){
 const dpad=Number(button(buttons[15])>.5)-Number(button(buttons[14])>.5)
 if(dpad)return dpad
 if(!Number.isFinite(axis)||Math.abs(axis)<=DEAD)return 0
 return Math.sign(axis)*(Math.min(1,Math.abs(axis))-DEAD)/(1-DEAD)
}

export function createGamepadInput(nav=globalThis.navigator){
 const slots=[],state={}
 let owner=null
 function clear(){
  state.pad=null
  state.moveX=state.moveY=state.shoulder=0
  state.camera=state.view=state.confirm=false
  state.gas=state.brake=state.steer=0
  state.active=state.hand=state.lights=state.reset=state.start=false
 }
 function reset(){
  clear()
  // Only a release can re-arm a held control. The other controls remain
  // available, including Menu when returning from the garage.
  for(const slot of slots)if(slot)slot.blocked=slot.held
 }
 function poll(driving=false){
  clear()
  let pads
  // Embedded contexts can deny this API even when the method is present.
  try{pads=nav?.getGamepads?.()}catch{}
  slots.length=pads?.length||0
  let best=-1,next=null
  for(let i=0;i<slots.length;i++){
   const pad=pads[i]
   if(pad?.mapping!=='standard'||pad.connected===false||!pad.buttons){
    slots[i]=null
    continue
   }
   let slot=slots[i]
   if(!slot||slot.id!==pad.id){
    slot=slots[i]={id:pad.id,held:0,blocked:0,steer:0,gas:0,brake:0}
   }
   const b=pad.buttons,steer=steering(pad.axes?.[0],b)
   // Either trigger takes priority over the shared acceleration axis.
   let gas=trigger(b[7]),brake=trigger(b[6])
   const y=pad.axes?.[3]
   if(!gas&&!brake&&Number.isFinite(y)&&Math.abs(y)>.14){
    const amount=(Math.min(1,Math.abs(y))-.14)/.86
    if(y<0)gas=amount
    else brake=amount
   }
   // Hysteresis keeps a thumb hovering at the menu threshold from paging twice.
   const vertical=Number(button(b[13])>.5)-Number(button(b[12])>.5)||(driving?0:pad.axes?.[1]||0)
   const nav=(v,bit)=>v>((slot.held&bit) ? .38 : .62)?bit:0
   const held=(gas?GAS:0)|(brake?BRAKE:0)|(steer?STEER:0)|
    (button(b[0])>.5?HAND:0)|(button(b[3])>.5?LIGHTS:0)|
    (button(b[1])>.5?RESET:0)|(button(b[9])>.5?START:0)|
    (button(b[2])>.5?CAMERA:0)|(button(b[8])>.5?VIEW:0)|
    (button(b[4])>.5?LEFT:0)|(button(b[5])>.5?RIGHT:0)|
    nav(-vertical,UP)|nav(vertical,DOWN)|nav(-steer,PREV)|nav(steer,NEXT)
   slot.blocked&=held
   const down=held&~slot.blocked,pressed=down&~slot.held
   slot.held=held
   // A new press or deliberate movement takes ownership. Ignore tiny
   // changes on a second controller without quantising the driving values.
   const moved=Math.abs(steer-slot.steer)>.08||Math.abs(gas-slot.gas)>.08||Math.abs(brake-slot.brake)>.08
   if(moved||pressed||!held){slot.steer=steer;slot.gas=gas;slot.brake=brake}
   const active=!!(pressed||(down&(GAS|BRAKE|STEER|HAND)))
   const score=(pressed||active&&moved?4:0)+(slot===owner?2:0)+(active?1:0)
   if(score<=best)continue
   best=score;next=slot
   state.pad=pad;state.active=active
   state.steer=down&STEER?steer:0
   state.gas=down&GAS?gas:0
   state.brake=down&BRAKE?brake:0
   state.hand=!!(down&HAND)
   state.lights=!!(pressed&LIGHTS)
   state.reset=!!(pressed&RESET)
   state.confirm=!!(pressed&HAND)
   state.camera=!!(pressed&CAMERA)
   state.view=!!(pressed&VIEW)
   state.shoulder=Number(!!(pressed&RIGHT))-Number(!!(pressed&LEFT))
   state.moveX=Number(!!(pressed&NEXT))-Number(!!(pressed&PREV))
   state.moveY=Number(!!(pressed&DOWN))-Number(!!(pressed&UP))
   state.start=!!(pressed&START)
  }
  owner=next
  return state
 }
 return {poll,reset}
}

// Use the visible controls in visual rows, including wrapped car/paint lists.
// Only read layout on a navigation press, never in the driving loop.
export function navigatePanel(panel,pad,focus=panel.ownerDocument.activeElement){
 const dx=pad.moveX,dy=pad.moveY
 if(!dx&&!dy&&!pad.confirm)return
 const items=Array.from(panel.querySelectorAll('button:enabled,input:enabled,summary'))
  .filter(el=>el.getClientRects().length)
 if(!items.length)return
 if(!items.includes(focus)){items[0].focus();return}
 if(pad.confirm){focus.click();return}
 if(dx&&focus.type==='range'){
  if(dx>0)focus.stepUp()
  else focus.stepDown()
  focus.dispatchEvent(new Event('input',{bubbles:true}))
  return
 }
 const center=el=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}
 const [x,y]=center(focus)
 let best=Infinity,next
 for(const el of items){
  const [a,b]=center(el),across=Math.abs(a-x),along=Math.abs(b-y)
  if(dx?dx*(a-x)<=0||along>16:dy*(b-y)<=16)continue
  const cost=dx?across:along+across*.16
  if(cost<best){best=cost;next=el}
 }
 if(next){
  next.focus({preventScroll:true})
  next.scrollIntoView({block:'nearest',inline:'nearest'})
 }
}
