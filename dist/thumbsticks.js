// Screen controls deliberately have one axis each. Vertical movement on the
// left cannot upset the steering and sideways motion never changes the pedal.
const blend=t=>Math.max(0,Math.min(1,t))
// Thumb travel in disc radii. Shape the short motions here, before
// speed, slip and steering geometry are applied by the car.
const steering=[
 {stroke:.91,curve:.34},
 {stroke:.76,curve:.16},
 {stroke:.61,curve:0}
]
// Keep the familiar light pedal calibration. Add room in the second
// half of a drag for balancing power and braking around 50%. Tapping
// the arrows and the quick linear profile still have the short stroke.
const pedals=[
 {stroke:.82,extra:.14,curve:.56},
 {stroke:.71,extra:.07,curve:.30},
 {stroke:.61,extra:0,curve:0}
]
// The controls on the screen are for fingers. A phone has them from the start and
// a computer never does, however narrow its window is. A tablet with a keyboard
// and a laptop with a touch screen follow what was used last.
export function fingers({root,touch,listen,busy=()=>false}){
 let on=!!touch
 const show=v=>{on=v;root.classList.toggle('fingers',v)}
 show(on)
 listen('pointerdown',e=>{if(e.pointerType==='touch'?!on:e.pointerType==='mouse'&&on&&!busy())show(!on)})
 // The volume buttons of a phone may count as keys, but nobody drives with them.
 const real=/^(Key[A-Z]|Digit|Arrow|Space|Enter|Escape|Shift|Tab)/
 listen('keydown',e=>{if(on&&!busy()&&real.test(e.code??'')&&!e.metaKey&&!e.ctrlKey&&!e.altKey)show(false)})
 return {get on(){return on},controller(){if(on&&!busy())show(false)},restore(){if(touch&&!on)show(true)}}
}
export function thumbsticks({get,enabled,begin,cancel,listen}){
 const hand=get('hand'),rim=get('steerIcon'),low=get('lowLabel')
 const gauge=get('steerMeter'),degrees=get('steerReadout'),bar=get('steerLevel')
 let lastDegree=0,lastPosition=0
 const meter=get('pedalMeter'),readout=get('pedalReadout'),level=get('pedalLevel')
 let steeringFeel=steering[1],feel=pedals[0],shown='',progress=0
 // Pointer capture is the primary input path. Keep a second record of the
 // physical touch, because a browser can deliver touchend while the matching
 // pointerup is missing or sent to a different element. Touch.identifier and
 // PointerEvent.pointerId are independent IDs (including on iOS).
 const contacts=new Map(),touches=new Map()
 const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)<=4
 function pair(contact){
  if(contact.type!=='touch'||contact.touch)return
  let found=null
  for(const t of touches.values())if(!t.contact&&t.origin===contact.origin&&near(t,contact)){
   if(found)return // Ambiguous starts: leave them to pointer capture.
   found=t
  }
  if(found){
   let count=0
   for(const c of contacts.values())if(!c.touch&&c.type==='touch'&&c.origin===found.origin&&near(c,found))count++
   if(count===1){contact.touch=found;found.contact=contact}
  }
 }
 function remember(el,e){
  const c={id:e.pointerId,type:e.pointerType,origin:el,x:e.clientX,y:e.clientY,touch:null}
  contacts.set(c.id,c);pair(c)
 }
 function forget(id){contacts.delete(id)}

 function waitForReverse(value){
  const step=Math.round(100*blend(value))
  if(step===progress)return
  progress=step
  meter.dataset.waiting=step?'true':''
  meter.style.setProperty('--reverse',String(step/100))
 }
 let handId=null,overHand=false,buttonOn=false,wheelAngle=0,back=false
 function pressed(on){
  if(buttonOn===on)return
  buttonOn=on
  hand.classList.toggle('pulled',on)
  hand.setAttribute('aria-pressed',String(on))
 }
 function capture(el,e){
  if(!enabled()||e.button>0)return false
  try{
   el.setPointerCapture(e.pointerId)
   if(el.hasPointerCapture&&!el.hasPointerCapture(e.pointerId))return false
  }catch{return false}
  e.preventDefault?.()
  begin()
  return true
 }
 function free(el,id){
  // An inactive pointer can disappear between checking and releasing it.
  try{if(id!==null&&el.hasPointerCapture?.(id))el.releasePointerCapture(id)}catch{}
 }
 function lost(el,id){
  try{return !!el.hasPointerCapture&&!el.hasPointerCapture(id)}catch{return true}
 }
 const abort=id=>({type:'pointercancel',pointerId:id})

 function bind(side,vertical){
  const area=get(side+'Zone'),base=get(side+'Base'),cap=get(side+'Cap')
  let owner=null,origin=0,rest=0,reach=1,amount=0,last=0,hx=0,hy=0,hr=0
  let leftReach=1,curve=0,dead=0,travel=0,peak=0,extent=0
  let cx=0,cy=0,radius=0,returning=false
  function display(v){
   const percent=Math.sign(v)*Math.round(Math.abs(v)*100)
   if(vertical){
    const value=Math.abs(percent),label=percent<0?(back?'BACK':'BROMS'):percent>0?'GAS':''
    const text=label?label+' '+value+' %':'0 %'
    if(text!==shown){
     shown=text
     area.setAttribute('aria-valuetext',text)
     readout.textContent=text
     meter.dataset.sign=percent>0?'plus':percent<0?(back?'reverse':'minus'):''
     level.style.transform='scaleX('+value/100+')'
    }
   }
   if(last===percent)return
   last=percent
   // The cap is 40% of the diameter. 73% cap travel leaves it inside the rim.
   const shift=(-percent*.73).toFixed(2)+'%'
   cap.style.transform=vertical?'translateY('+shift+')':'translateX('+shift+')'
   area.setAttribute('aria-valuenow',String(vertical?percent:-percent))
   base.dataset.sign=percent>0?'plus':percent<0?'minus':''
  }
  // Keep the pedal released after sliding off HAND. In the gap between
  // the buttons the thumb is still well above the gas arrow. Only rejoin
  // the pedal on its own track, with no throttle pulse on a return to zero.
  function onTrack(e){
   return Math.abs(e.clientX-cx)<.46*radius&&Math.abs(e.clientY-cy)<radius
  }
  function rejoin(e){
   origin=cy;travel=0;peak=extent
   // A diagonal return starts at zero. Blend in power only when the
   // thumb lands on the gas arrow, without a sudden jump at its edge.
   const up=Math.max(0,cy-e.clientY)
   const arrow=blend((up/radius-.54)/.28)*blend((.46-Math.abs(e.clientX-cx)/radius)/.2)
   rest=cy-up*(1-arrow)
   returning=false
  }
  function move(e){
   if(owner===null||owner!==e.pointerId)return
   if(vertical){
    const near=hr>0&&Math.hypot(e.clientX-hx,e.clientY-hy)<hr*(overHand?1.23:1.04)
    if(near!==overHand){
     overHand=near
     if(near){cancel();waitForReverse(0);returning=true}
     pressed(overHand||handId!==null)
    }
    if(returning&&!near&&onTrack(e))rejoin(e)
    if(meter.hidden!==returning)meter.hidden=returning
    amount=returning?0:pedal(e.clientY)
   }else amount=steeringInput(e.clientX)
   display(amount)
  }
  function steeringInput(x){
   const delta=origin-x,d=Math.abs(delta)
   // Keep the original zero even after passing the rim. Use the
   // available distance on the screen side of an off-centre landing.
   reach=delta>0?leftReach:extent
   const half=reach*.5
   if(delta*travel<=0)peak=reach
   if(d<=dead){travel=0;peak=reach;return 0}
   if(d>=peak){
    peak=d;travel=delta
    return Math.sign(delta)
   }
   // Ignore subpixel chatter at a held position. No time-based filter:
   // a deliberate correction or a crossing takes effect on this event.
   const change=delta-travel,step=Math.abs(change)
   if(!travel||delta*travel<0||step>=4)travel=delta
   else{
    const slack=Math.min(.9,step,(4-step)*.5,(d-dead)*.3,(peak-d)*.3)
    travel=delta-Math.sign(change)*slack
   }
   let distance=Math.abs(travel)
   if(distance<=half)peak=reach
   else if(peak>reach){
    // Stretch only the outer half. Even a very long swipe unwinds on
    // the first move back, without changing fine control near centre.
    const u=(distance-half)/(peak-half)
    distance=half+half*u/(1+(peak/reach-1)*(1-u))
   }
   const t=blend((distance-dead)/(reach-dead))
   return Math.sign(delta)*t*(1-curve+curve*t)
  }
  function stroke(delta){
   const half=reach*.5,d=Math.abs(delta)
   if(d<=half||peak===reach)return delta
   return Math.sign(delta)*(half+half*(d-half)/(peak-half))
  }
  // The inner half of each stroke stays calibrated even after a hard
  // stop. Stretch only the outer half on overshoot, so the first move
  // back eases the pressure. On a long upward swipe the gas follows the
  // thumb, but braking still starts below the original neutral point.
  function pedal(y){
   rest=y<origin?Math.max(y,Math.min(origin,rest,y+1.4*reach)):origin
   const delta=rest-y,d=Math.abs(delta),half=reach*.5
   if(d<=half||delta*travel<0)peak=extent
   if(d<=dead||(travel===0&&d<=dead+.65)){travel=0;return 0}
   if(d>=peak-1e-6){
    peak=Math.max(peak,d);travel=delta
    return Math.sign(delta)
   }
   // A resting thumb can rock by a pixel in either direction. Follow
   // only the excess instead of snapping by a whole pixel whenever it
   // crosses that threshold. Taper the slack out at the ends and on
   // decisive movements, with no timed delay or residual after release.
   const change=delta-travel,step=Math.abs(change)
   if(!travel||delta*travel<0||step>=4)travel=delta
   else{
    const slack=Math.min(1,(reach-dead)*.025,step,(4-step)*.5,(d-dead)/4,(peak-d)/4)
    travel=delta-Math.sign(change)*slack
   }
   const t=(Math.abs(stroke(travel))-dead)/(reach-dead)
   return Math.sign(travel)*t*(1-curve+curve*t)
  }
  function startPedal(e,x,y,r){
   const offset=e.clientY-y
   // A thumb landing near the cap sets its own zero. Blend into a
   // direct arrow press instead of jumping to two-thirds throttle.
   const radial=Math.hypot(e.clientX-x,offset)/r
   const button=blend((Math.abs(offset)/r-.26)/.46)*blend((1.14-radial)/.15)
   origin=e.clientY-button*offset
   rest=origin;travel=0;curve=feel.curve
   const stroke=Math.max(30,Math.min(78,r*feel.stroke))
   reach=stroke+button*(Math.min(stroke,r*.72)-stroke)
   peak=extent=reach+r*feel.extra*(1-button)
   dead=curve?Math.max(3,reach*.07):Math.max(2,reach*.057)
   meter.hidden=false
  }
  function locate(){
   const rect=base.getBoundingClientRect()
   radius=Math.max(1,rect.width*.5);cx=rect.left+radius;cy=rect.top+radius
  }
  function start(e,fromHand=false){
   if(owner!==null||!capture(area,e))return
   owner=e.pointerId
   if(!fromHand){remember(area,e);locate()}
   if(vertical){
    canTransfer=false
    startPedal(e,cx,cy,radius)
    if(fromHand){handId=null;pressed(false);rejoin(e)}
    const b=hand.getBoundingClientRect()
    hr=b.width*.5;hx=b.left+hr;hy=b.top+b.height*.5
   }else{
    // A landing just outside the cap used to jump from zero to 64%.
    // Blend in the arrow press and preserve relative steering off-disc.
    const offset=e.clientX-cx,radial=Math.hypot(offset,e.clientY-cy)/radius
    const button=blend((Math.abs(offset)/radius-.32)/.32)*blend((1.14-radial)/.15)
    origin=e.clientX-button*offset
    // A direct arrow tap still requests full lock on all profiles.
    const span=Math.max(30,Math.min(86,radius*steeringFeel.stroke))
    extent=span+button*(Math.min(span,radius*.61)-span)
    leftReach=Math.min(extent,Math.max(12,origin-5))
    curve=steeringFeel.curve
    dead=Math.max(2,extent*.057)
    travel=0
   }
   base.classList.add('held')
   move(e)
  }
  function release(e){
   if(owner===null||e&&e.pointerId!==owner)return
   const id=owner
   owner=null;amount=0;forget(id)
   if(vertical){
    if(e&&e.type!=='pointerup')cancel()
    meter.hidden=true;travel=0;returning=false;waitForReverse(0)
    overHand=false
    pressed(handId!==null)
   }
   base.classList.remove('held')
   display(0)
   free(area,id)
  }
  area.onpointerdown=e=>start(e)
  area.onpointermove=move
  area.onpointerup=area.onpointercancel=area.onlostpointercapture=release
  function check(){if(owner!==null&&lost(area,owner))release(abort(owner))}
  return {get value(){return amount},get held(){return owner!==null},release,display,locate,onTrack,start,check}
 }
 const left=bind('steer',false),right=bind('drive',true)
 // A thumb that started on HAND can roll directly onto the pedal too.
 // Keep a separate third finger independent when the pedal is occupied.
 let canTransfer=false
 hand.onpointerdown=e=>{
  if(handId!==null||!capture(hand,e))return
  handId=e.pointerId;remember(hand,e);pressed(true)
  canTransfer=!right.held
  if(canTransfer)right.locate()
 }
 hand.onpointermove=e=>{
  if(handId===null||e.pointerId!==handId||!canTransfer)return
  if(right.held)canTransfer=false
  else if(right.onTrack(e))right.start(e,true)
 }
 function releaseHand(e){
  if(handId===null||e&&e.pointerId!==handId)return
  const id=handId
  handId=null;canTransfer=false;forget(id);pressed(overHand)
  free(hand,id)
 }
 hand.onpointerup=hand.onpointercancel=hand.onlostpointercapture=releaseHand
 function end(e){
  // Window capture listeners also see releases outside a disc or after a
  // second finger has touched another control. Never release another pointer.
  left.release(e);right.release(e);releaseHand(e)
 }
 const areas=[get('steerZone'),get('driveZone'),hand]
 const originOf=target=>areas.find(el=>el===target||el.contains?.(target))
 function dropTouch(t,type='pointercancel'){
  const c=t?.contact
  // A delayed touchend must not cancel a new contact reusing a pointer ID.
  if(c&&contacts.get(c.id)===c)end({type,pointerId:c.id})
 }
 function touchState(e){
  if(!e.touches)return
  const live=Array.from(e.touches)
  const ids=new Set(live.map(t=>t.identifier))
  const type=e.type==='touchend'?'pointerup':'pointercancel'
  for(const [id,t] of touches)if(!ids.has(id)){dropTouch(t,type);touches.delete(id)}
  if(e.type==='touchstart'){
   for(const t of Array.from(e.changedTouches??[])){
    const origin=originOf(t.target)
    if(!origin)continue
    dropTouch(touches.get(t.identifier))
    touches.set(t.identifier,{origin,x:t.clientX,y:t.clientY,contact:null})
   }
   for(const c of contacts.values())pair(c)
  }
  // A touch that was never paired can still be ruled out if a terminal
  // event leaves no live touches that started in its original control.
  // Touch.target stays the initial element when a finger slides to HAND.
  // No timer: a stationary thumb may hold either pedal indefinitely.
  if(!ids.size||e.type==='touchend'||e.type==='touchcancel'){
   const origins=live.every(t=>t.target)?new Set(live.map(t=>originOf(t.target))):null
   for(const c of contacts.values())if(c.type==='touch'&&(!ids.size||!c.touch&&origins&&!origins.has(c.origin)))end({type,pointerId:c.id})
  }
 }
 if(listen){
  listen('pointerup',end)
  listen('pointercancel',end)
  // After a missed release a recycled ID starts a completely fresh gesture.
  listen('pointerdown',e=>{if(contacts.has(e.pointerId))end(abort(e.pointerId))})
  listen('pointermove',e=>{if(e.pointerType!=='touch'&&e.buttons===0&&contacts.has(e.pointerId))end(abort(e.pointerId))})
  for(const type of ['touchstart','touchend','touchcancel','touchmove'])listen(type,touchState)
 }
 function check(){
  if(!contacts.size)return
  if(!enabled()){
   for(const c of contacts.values())end(abort(c.id))
   return
  }
  // Some releases remove capture without delivering lostpointercapture.
  // Check once per rendered frame, before the next physics step.
  left.check();right.check()
  if(handId!==null&&lost(hand,handId))releaseHand(abort(handId))
 }
 function draw(steer,pedal,reverse,braking,reverseProgress=0,roadAngle=0,lock=1){
  // The thumb cap shows the request. The gauge follows the actual
  // bicycle-equivalent road wheel, including the return to centre.
  const position=Math.round(-100*roadAngle/lock)
  const hidden=!left.held&&!position
  if(gauge.hidden!==hidden)gauge.hidden=hidden
  if(!hidden){
   const value=Math.round(-roadAngle*180/Math.PI)
   if(value!==lastDegree||!degrees.textContent){
    degrees.textContent=(value<0?'← ':'')+Math.abs(value)+'°'+(value>0?' →':'')
    lastDegree=value
   }
   if(lastPosition!==position){
    bar.style.transform='scaleX('+position/100+')'
    lastPosition=position
   }
  }
  // Echo keyboard and physical controller movements on the same instruments.
  if(!left.held)left.display(steer)
  if(back!==reverse){back=reverse;low.textContent=back?'BACK':'BROMS'}
  right.display(right.held?right.value:pedal)
  waitForReverse(!meter.hidden&&!reverse&&!braking&&right.value<0?reverseProgress:0)
  pressed(braking)
  const angle=Math.round(-steer*112)
  if(wheelAngle!==angle){wheelAngle=angle;rim.style.transform='rotate('+angle+'deg)'}
 }
 function clear(){
  left.release();right.release();releaseHand();contacts.clear();touches.clear()
  draw(0,0,false,false)
 }
 return {
  get steer(){return left.value},get steering(){return left.held},
  get pedal(){return right.value},get hand(){return handId!==null||overHand},
  get held(){return left.held||right.held||handId!==null},
  setSteerFeel(index){steeringFeel=steering[index]??steering[1]},
  setPedalFeel(index){feel=pedals[index]??pedals[0]},
  clear,check,draw
 }
}
