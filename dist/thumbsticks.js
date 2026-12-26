// Screen controls deliberately have one axis each. Vertical movement on the
// left cannot upset the steering and sideways motion never changes the pedal.
const limit=x=>Math.max(-1,Math.min(1,x))
const axis=(distance,radius)=>{
 const dead=Math.max(2,radius*.057)
 if(Math.abs(distance)<=dead)return 0
 return limit((distance-Math.sign(distance)*dead)/(radius-dead))
}
// Stroke as a fraction of the disc radius, then the amount of curvature.
// Only touch uses this transfer function. Leave the engine and pad alone.
const pedals=[
 {stroke:.82,curve:.56},
 {stroke:.71,curve:.30},
 {stroke:.61,curve:0}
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
 return {get on(){return on}}
}
export function thumbsticks({get,enabled,begin,cancel}){
 const hand=get('hand'),rim=get('steerIcon'),low=get('lowLabel')
 const meter=get('pedalMeter'),readout=get('pedalReadout'),level=get('pedalLevel')
 let feel=pedals[0],shown=''
 let handId=null,overHand=false,buttonOn=false,wheelAngle=0,back=false
 function pressed(on){
  if(buttonOn===on)return
  buttonOn=on
  hand.classList.toggle('pulled',on)
  hand.setAttribute('aria-pressed',String(on))
 }
 function capture(el,e){
  if(!enabled()||e.button>0)return false
  try{el.setPointerCapture(e.pointerId)}catch{return false}
  e.preventDefault?.()
  begin()
  return true
 }
 function free(el,id){
  if(id!==null&&el.hasPointerCapture?.(id))el.releasePointerCapture(id)
 }
 function bind(side,vertical){
  const area=get(side+'Zone'),base=get(side+'Base'),cap=get(side+'Cap')
  let owner=null,origin=0,rest=0,reach=1,amount=0,last=0,hx=0,hy=0,hr=0
  let curve=0,dead=0,travel=0,peak=0
  function display(v){
   const percent=Math.sign(v)*Math.round(Math.abs(v)*100)
   if(vertical){
    const value=Math.abs(percent),label=percent<0?(back?'BACK':'BROMS'):percent>0?'GAS':''
    const text=label?label+' '+value+' %':'0 %'
    if(text!==shown){
     shown=text
     area.setAttribute('aria-valuetext',text)
     readout.textContent=text
     meter.dataset.sign=percent>0?'plus':percent<0?'minus':''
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
  function move(e){
   if(owner===null||owner!==e.pointerId)return
   if(vertical){
    // Crossing into the separate button is an alternative to a third finger.
    // A little hysteresis keeps the boundary from chattering in a slide.
    const near=hr>0&&Math.hypot(e.clientX-hx,e.clientY-hy)<hr*(overHand?1.23:1.04)
    if(near!==overHand){
     overHand=near
     meter.hidden=near
     if(near){cancel();travel=0;peak=reach;rest=origin}
     pressed(overHand||handId!==null)
    }
   }
   amount=vertical?overHand?0:pedal(e.clientY):axis(origin-e.clientX,reach)
   display(amount)
  }
  // The inner half of each stroke stays calibrated even after a hard
  // stop. Stretch only the outer half on overshoot, so the first move
  // back eases the pressure. On a long upward swipe the gas follows the
  // thumb, but braking still starts below the original neutral point.
  function pedal(y){
   rest=y<origin?Math.max(y,Math.min(origin,rest,y+1.4*reach)):origin
   const delta=rest-y,d=Math.abs(delta),half=reach*.5
   if(d<=half||delta*travel<0)peak=reach
   if(d<=dead){travel=0;return 0}
   if(d>=peak-1e-6){
    peak=Math.max(peak,d);travel=delta
    return Math.sign(delta)
   }
   // Ignore sub-pixel jitter while holding a partial pedal. Keep both
   // limits and neutral exact, without adding a time filter on release.
   if(Math.abs(delta-travel)>=1||Math.abs(travel)>peak)travel=delta
   const pos=Math.abs(travel)
   const stroke=pos<=half?pos:half+half*(pos-half)/(peak-half)
   const t=(stroke-dead)/(reach-dead)
   return Math.sign(travel)*t*(1-curve+curve*t)
  }
  function startPedal(e,x,y,r){
   const offset=e.clientY-y
   // A thumb landing near the cap sets its own zero. Blend into a
   // direct arrow press instead of jumping to two-thirds throttle.
   const radial=Math.hypot(e.clientX-x,offset)/r
   const button=Math.max(0,limit((Math.abs(offset)/r-.26)/.46))*
    Math.max(0,limit((1.14-radial)/.15))
   origin=e.clientY-button*offset
   rest=origin;travel=0;curve=feel.curve
   const stroke=Math.max(30,Math.min(78,r*feel.stroke))
   reach=stroke+button*(Math.min(stroke,r*.72)-stroke)
   peak=reach
   dead=curve?Math.max(3,reach*.07):Math.max(2,reach*.057)
   meter.hidden=false
  }
  area.onpointerdown=e=>{
   if(owner!==null||!capture(area,e))return
   owner=e.pointerId
   const rect=base.getBoundingClientRect(),r=Math.max(1,rect.width*.5)
   const x=rect.left+r,y=rect.top+r
   if(vertical){
    startPedal(e,x,y,r)
    const b=hand.getBoundingClientRect()
    hr=b.width*.5;hx=b.left+hr;hy=b.top+b.height*.5
   }else{
    const edge=Math.abs(e.clientX-x)>.405*r&&Math.hypot(e.clientX-x,e.clientY-y)<=1.11*r
    origin=edge?x:e.clientX
    reach=Math.max(30,Math.min(68,r*.61))
   }
   base.classList.add('held')
   move(e)
  }
  function release(e){
   if(owner===null||e&&e.pointerId!==owner)return
   const id=owner
   owner=null;amount=0
   if(vertical){
    if(e&&e.type!=='pointerup')cancel()
    meter.hidden=true;travel=0
    overHand=false
    pressed(handId!==null)
   }
   base.classList.remove('held')
   display(0)
   free(area,id)
  }
  area.onpointermove=move
  area.onpointerup=area.onpointercancel=area.onlostpointercapture=release
  return {get value(){return amount},get held(){return owner!==null},release,display}
 }
 const left=bind('steer',false),right=bind('drive',true)
 hand.onpointerdown=e=>{
  if(handId!==null||!capture(hand,e))return
  handId=e.pointerId;pressed(true)
 }
 function releaseHand(e){
  if(handId===null||e&&e.pointerId!==handId)return
  const id=handId
  handId=null;pressed(overHand)
  free(hand,id)
 }
 hand.onpointerup=hand.onpointercancel=hand.onlostpointercapture=releaseHand
 function draw(steer,pedal,reverse,braking){
  // Echo keyboard and physical controller movements on the same instruments.
  if(!left.held)left.display(steer)
  if(back!==reverse){back=reverse;low.textContent=back?'BACK':'BROMS'}
  right.display(right.held?right.value:pedal)
  pressed(braking)
  const angle=Math.round(-steer*112)
  if(wheelAngle!==angle){wheelAngle=angle;rim.style.transform='rotate('+angle+'deg)'}
 }
 function clear(){
  left.release();right.release();releaseHand()
  draw(0,0,false,false)
 }
 return {
  get steer(){return left.value},get steering(){return left.held},
  get pedal(){return right.value},get hand(){return handId!==null||overHand},
  get held(){return left.held||right.held||handId!==null},
  setPedalFeel(index){feel=pedals[index]??pedals[0]},
  clear,draw
 }
}
