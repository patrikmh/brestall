// Screen controls deliberately have one axis each. Vertical movement on the
// left cannot upset the steering and sideways motion never changes the pedal.
const limit=x=>Math.max(-1,Math.min(1,x))
const axis=(distance,radius)=>{
 const dead=Math.max(2,radius*.057)
 if(Math.abs(distance)<=dead)return 0
 return limit((distance-Math.sign(distance)*dead)/(radius-dead))
}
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
  function display(v){
   const percent=Math.round(v*100)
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
     if(near)cancel()
     pressed(overHand||handId!==null)
    }
   }
   amount=vertical?overHand?0:pedal(e.clientY):axis(origin-e.clientX,reach)
   display(amount)
  }
  // The throttle follows the thumb. Above full throttle the zero point comes
  // along, so the gas starts to fall the moment the thumb turns back, however
  // far it had slid. Below zero it waits for the thumb, so the gas is there at
  // once on the way up again. The brake keeps its place under the centre.
  function pedal(y){
   if(y>=origin){rest=origin;return axis(origin-y,reach)}
   const slack=Math.max(4,reach*.13)
   if(rest-y>reach+slack)rest=y+reach+slack
   else if(y>rest)rest=Math.min(origin,y)
   return axis(rest-y,reach)
  }
  area.onpointerdown=e=>{
   if(owner!==null||!capture(area,e))return
   owner=e.pointerId
   const rect=base.getBoundingClientRect(),r=rect.width*.5
   const x=rect.left+r,y=rect.top+r
   // Press directly on an arrow for immediate lock/full throttle. A thumb
   // landing on the cap or outside the disc instead defines its own centre.
   const offset=vertical?e.clientY-y:e.clientX-x
   const edge=Math.abs(offset)>.405*r&&Math.hypot(e.clientX-x,e.clientY-y)<=1.11*r
   origin=edge?(vertical?y:x):(vertical?e.clientY:e.clientX)
   rest=origin
   reach=Math.max(30,Math.min(68,r*.61))
   if(vertical){
    const b=hand.getBoundingClientRect()
    hr=b.width*.5;hx=b.left+hr;hy=b.top+b.height*.5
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
  if(!right.held)right.display(pedal)
  pressed(braking)
  const angle=Math.round(-steer*112)
  if(wheelAngle!==angle){wheelAngle=angle;rim.style.transform='rotate('+angle+'deg)'}
  if(back!==reverse){back=reverse;low.textContent=back?'BACK':'BROMS'}
 }
 function clear(){
  left.release();right.release();releaseHand()
  draw(0,0,false,false)
 }
 return {
  get steer(){return left.value},get steering(){return left.held},
  get pedal(){return right.value},get hand(){return handId!==null||overHand},
  get held(){return left.held||right.held||handId!==null},
  clear,draw
 }
}
