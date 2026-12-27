import {fitRearLens,fitHighStop} from './winterLenses.js'

// Rear elevations, in metres in the axle frame. See docs/bakpartier.md.
// lamp = sill, head, inner edge at sill and head, depth around the wing.
// bar = bottom and top of bumper, centre of rub strip, strip height.
// exhaust = lateral centre, outlet height, tube radius, half-width of cutout.
// cells = circuit, inner/outer fractions and bottom/top fractions on the face.
// 'both' is a common tail/stop bulb. Reflectors and fog lenses stay dark.
export const rearProfiles={
 1036:{apron:.226,lamp:[.667,.847,.402,.471,.108],bar:[.255,.604,.514,.064],plate:.742,exhaust:[-.502,.242,.032,.099],
  cells:[['fog',0,.316,0,.34],['rear',.316,.64,0,.34],['brake',.64,1,0,.34],
   ['reflector',0,.316,.34,.66],['reflector',.316,.64,.34,.66],['reflector',.64,1,.34,.66],['reverse',0,.37,.66,1],['turn',.37,1,.66,1]]},
 1089:{apron:.252,lamp:[.587,.741,.384,.387,.158],bar:[.308,.551,.412,.036],plate:.666,exhaust:[-.502,.25,.028,.068],
  cells:[['brake',0,.285,0,1],['reverse',.285,.435,0,1],['reflector',.435,.56,0,1],
   ['rear',.56,.83,0,1],['turn',.83,1,0,1]]},
 360:{apron:.251,lamp:[.566,.708,.317,.318,.074],bar:[.324,.522,.451,.073],plate:.636,exhaust:[-.513,.225,.027,.064],
  cells:[['rear',0,.30,0,.48],['reflector',.30,.53,0,.48],['rear',.53,.86,0,.48],
   ['fog',0,.30,.48,1],['reverse',.30,.53,.48,1],['brake',.53,.86,.48,1],['turn',.86,1,0,1]]},
 1201:{apron:.241,lamp:[.617,.75,.286,.289,.102],bar:[.276,.545,.493,.044],plate:.671,exhaust:[-.53,.229,.027,.07],
  cells:[['fog',0,.205,0,1],['reverse',.205,.36,0,1],['rear',.36,.56,0,1],
   ['brake',.56,.74,0,1],['turn',.74,1,0,1]]},
 1300:{apron:.208,lamp:[.558,.877,.63,.621,.103],bar:[.216,.538,.48,.068],plate:.706,exhaust:[-.372,.209,.032,.116],
  cells:[['reverse',0,1,0,.132],['fog',0,1,.132,.365],['rear',0,1,.365,.56],
   ['turn',0,1,.56,.765],['brake',0,1,.765,1]]},
 1079:{apron:.284,lamp:[.565,.679,.316,.319,0],bar:[.415,.519,.467,.068],plate:.611,lid:.708,exhaust:[-.275,.254,.024,.059],
  cells:[['reverse',0,.205,0,1],['reflector',.205,.44,0,1],['both',.44,.765,0,1],['turn',.765,1,0,1]]},
 1083:{apron:.287,lamp:[.6,.731,.296,.298,.123],bar:[.407,.55,.479,.074],plate:.637,lid:.752,exhaust:[-.34,.28,.027,.087],
  cells:[['fog',0,.188,0,1],['reverse',.188,.30,0,1],['reflector',.30,.395,0,1],
   ['both',.395,.74,0,1],['turn',.74,1,0,1]]},
 960:{apron:.218,lamp:[.653,.873,.358,.36,.222],bar:[.23,.544,.466,.051],plate:.759,exhaust:[.602,.235,.038,.102],
  cells:[['fog',0,.62,0,.35],['brake',.62,1,0,.35],['reverse',0,.62,.35,.66],
   ['turn',.62,1,.35,.66],['rear',0,.62,.66,1],['rear',.62,1,.66,1]]}
}
// Millimetres estimated from rear views. Keep the lamp mould, boot pressing
// and bumper tooling independent of the electrical layout above.
const tooling={
 //       lens corner, gasket, plate recess half-width, corner, bumper radius
 1036:[16, 6,337,36,160],
 1089:[ 8, 6,309,24,201],
 360: [ 7, 7,327,16,130],
 1201:[ 7, 6,290,15,160],
 1300:[19, 7,345,29,181],
 1079:[10, 5,290,18,102],
 1083:[ 6, 6,289,12,126],
 960: [13, 6,335,52,207]
}
const {sin,cos,abs,min,max,PI}=Math
const mix=(a,b,t)=>a+t*(b-a)
const unit=t=>min(1,max(0,t))
const smooth=t=>{t=unit(t);return t*t*(3-2*t)}
const span=(a,b,n,fn=x=>x)=>Array.from({length:n+1},(_,i)=>fn(mix(a,b,i/n)))
const sides=[-1,1]

export function fitRear(ctx,shell){
 const {T,model,spec,body,gpu,mesh,loft,cyl,paint,gap,rubber,mould,bright,emblem,plate,
  lens,red,brakeChamber,backChamber,indicators,unlitRed,std}=ctx
 const {r,side,cap,half,top,backlight,strip,block,pipe,seal,cladding,steel,charcoal}=shell
 const p=rearProfiles[model],{lamp:[low,high,inner,upper,wrap],bar:[base,lip,rub,rubH],plate:py}=p
 const bmw=model===1036,sierra=model===1089,glt=model===360,benz=model===1201,
  omega=model===1300,ascona=model===1079,granada=model===1083,volvo=model===960,old=ascona||granada
 const w=spec.width/2,rear=spec.length-spec.nose,deck=top(r),height=high-low
 const [lensR,sealW,pocket,pocketR,corner]=tooling[model].map(mm=>mm*.001)
 const [ex,ey,rad,cut]=p.exhaust
 // Both the return of the bumper and the metal behind it clear the
 // exhaust. Sampling their shared cutout avoids a painted wall in the pipe.
 const arch=x=>Math.sqrt(1-unit(abs(x-ex)/cut)**(omega||bmw?5:2))
 const relief=(x,y)=>max(0,ey+rad+.023-p.apron)*arch(x)*unit((p.apron+.118-y)/.118)
 const disk=(x,y,z,rad,m,d=.009)=>{
  const o=cyl(body,x,y,z,rad,d,m,32)
  o.rotation.x=PI/2
  return o
 }
 const rim=(x,y,z,rad,gauge)=>mesh(body,new T.TorusGeometry(rad,gauge,6,40),bright,x,y,z)
 // Pull the painted skin in behind the plate. The flat floor receives both
 // the frame and its two illuminators. The shoulders blend into the deck.
 const depth=old?.008:glt||sierra?.014:.036
 // Signed distance to the rounded stamping. At the rolled corners the
 // straight flanks must reach the same depth as the centre of the well.
 const recess=(x,y)=>{
  const dx=abs(x)+pocketR-pocket+max(0,py-y)*(bmw||volvo?.19:.06)
  const dy=abs(y-py)+pocketR-(old?.085:glt?.096:.104)
  const d=pocketR-Math.hypot(max(0,dx),max(0,dy))-min(0,max(dx,dy))
  return smooth(d/(old||glt?.017:.029))
 }
 const face=(x,y,out=0)=>{
  const panel=ascona?.009*smooth((.749-abs(x))/.032)*smooth((.097-abs(y-.621))/.032):0
  return [x,y,r+.011*(1-(x/w)**2)*unit((deck-y)/.052)-depth*recess(x,y)-panel+out]
 }
 const wallY=[p.apron,p.apron+.054,p.apron+.118,.38,lip,...span(py-.123,py+.12,20),low,high,deck-.024]
 const levels=[...new Set(wallY)].filter(y=>y<deck-.009).sort((a,b)=>a-b)
 // Use extra cross sections at the flanks, not across the whole rear panel.
 const flank=side(1,r,py)[0]
 const xs=[...span(-1,1,gpu?56:40),...sides.flatMap(s=>span(pocket-.061,pocket+.008,6,x=>s*x/flank))].sort((a,b)=>a-b)
 strip([...levels.map(y=>xs.map(u=>{
  const [x]=side(1,r,y)
  const pt=face(x*u,y+relief(x*u,y))
  if(old)pt[2]-=.04*unit((base-y)/(base-p.apron))**2
  pt[2]=mix(pt[2],r,abs(u)**18)
  return pt
 })),xs.map(u=>cap(r,u))])
 // One continuous bumper profile, including the corners and side returns.
 // Fit the ends to the wings instead of terminating a box across the body.
 const edge=w-.006,flat=edge-corner
 // The rubber rub strip projects 6 mm beyond its support. On the
 // Granada the two vertical guards project another 44 mm.
 const overhang=rear-(granada?.050:.006)
 const bumper=(s,q,y,out=0)=>{
  // q covers the flat, the quarter-circle and the return to the wheel.
  const run=min(glt?.094:.155,rub-rubH*.5-base),drop=old?0:unit((base+run-y)/run)
  const roll=(omega?.025:glt?.032:.046)*drop**1.65
  const d=out-roll
  if(q<=1){
   const x=s*q*flat
   return [x,y+relief(x,y),overhang+d-.011*q*q]
  }
  if(q<=2){
   const a=(q-1)*PI/2,x=s*(flat+(corner+d)*sin(a))
   return [x,y+relief(x,y),overhang-.011-corner+(corner+d)*cos(a)]
  }
  const z=mix(overhang-.011-corner,spec.base/2+spec.arch+.043,q-2)
  // Turn the end into the wing, above the wheel opening. The lower edge
  // stops short of the top and the rubber dies away before the end cap.
  const tuck=.006*(q-2)+.022*smooth((q-2.86)/.14)
  const rake=(old?.012:.035)*unit((lip-y)/(lip-base))*smooth((q-2.68)/.32)
  return [s*(edge+d-tuck),y,z+rake]
 }
 const steps=[...span(0,1,11),...span(1,2,14).slice(1),2.2,2.4,2.6,2.76,2.86,2.92,2.96,2.99,3]
 const bevel=old?.012:.028,split=base+(omega?.075:volvo?.074:glt?.042:.061)
 for(const s of sides){
  // Extra stations only around the outlet. The upper rails stay level.
  const path=steps.slice()
  if(ex*s>0)for(const x of span(-1,1,14,t=>abs(ex)+t*cut)){
   path.push(x<=flat?x/flat:1+2/PI*Math.asin(unit((x-flat)/corner)))
  }
  path.sort((a,b)=>a-b)
  const rail=(section,m,close=false)=>{
   const rows=(section[0][0]<split?path:steps).map(q=>section.map(([y,d])=>bumper(s,q,y,d)))
   const end=rows.at(-1)
   strip(s>0?rows.reverse():rows,m)
   if(close){
    const inner=end.map(([,y,z])=>[s*(edge-(old?.082:.092)),y,z-.003])
    strip(s>0?[inner,end]:[end,inner],m)
   }
  }
  if(old){
   rail([[base+.012,-.095],[base,-bevel],[base+.006,-.004],[base+.017,-.001],
    [lip-.017,-.001],[lip-.006,-.004],[lip,-bevel],[lip-.005,r-overhang-.023]],bright,true)
   rail([[base+.015,-.002],[base+.017,.001],[base+.021,-.002]],steel)
   // The top tread ends below the Ascona's single plate light.
   if(ascona)rail([[lip-.01,-.007],[lip+.001,-.012],[lip+.002,-.077],[lip-.006,-.084]],charcoal)
  }else{
   const lower=volvo||bmw?charcoal:glt?paint:cladding
   rail([[base+.016,-.097],[base+.003,-.041],[base,-.021],[base+.008,-.008],
    [split-.018,omega?.003:-.005],[split-.006,-.007],[split,-.016]],lower,true)
   rail([[split-.004,-.012],[split,-.005],[split+.012,-.002],[rub-rubH*.65,-.003],
    [lip-bevel,-.003],[lip-.01,-.01],[lip,-bevel],[lip-.008,r-overhang-.018]],glt?paint:cladding,true)
   rail([[split-.006,-.01],[split-.003,-.006],[split,-.007]],rubber)
   if(omega)for(const x of [.333,.629]){
    const q=x/flat
    pipe(span(base+.01,split-.004,6,y=>bumper(s,q,y,.002)),.0025,mould)
   }
  }
  // Continuous top shadow and a shouldered protective strip on its own
  // backing. Both turn around the quarter panel with the bumper.
  if(!ascona)rail([[lip-.002,-bevel],[lip+.003,-bevel-.008],[lip+.001,-bevel-.016]],gap)
  rail([[rub-rubH*.55,-.006],[rub-rubH*.5,0],[rub+rubH*.5,0],[rub+rubH*.55,-.006]],gap)
  rail([[rub-rubH*.5,-.001],[rub-rubH*.43,.003],[rub-rubH*.29,.005],
   [rub+rubH*.19,.006],[rub+rubH*.36,.005],[rub+rubH*.5,-.001]],volvo?paint:mould)
  if(benz||volvo||sierra||omega){
   const line=omega?lip-.016:sierra?lip-.031:lip-.024
   rail([[line-.006,-.008],[line-.004,.001],[line+.003,.001],[line+.006,-.008]],sierra?steel:bright)
  }
  if(granada){
   // Chromed base and a tapered rubber overrider straddling both lips.
   const guard=(a,d)=>[[s*(.519+a),base-.01,rear-.056],[s*(.519+a),base+.006,rear+d-.006],
    [s*(.519+a),rub,rear+d],[s*(.519+a),lip-.005,rear+d-.005],
    [s*(.519+a),lip+.008,rear-.022],[s*(.519+a),lip+.008,rear-.074]]
   block(s*.519,rub,rear-.06,.099,.149,.032,bright,.011)
   strip([guard(-.046,-.057),guard(-.044,-.009),guard(-.036,-.002),guard(0,0),
    guard(.036,-.002),guard(.044,-.009),guard(.046,-.057)],charcoal)
  }
 }
 // Service covers follow the bumper in both directions. The Omega
 // cover interrupts the protective strip, the E36's is in the apron.
 if(bmw||omega){
  const at=omega?0:-.487,h=omega?rubH*.39:.019,y=omega?rub:.364
  const point=(u,v)=>{
   const x=at+u*(omega?.054:.029)
   return bumper(x<0?-1:1,abs(x)/flat,y+v*h,omega?.007:-.001)
  }
  pipe([point(-1,-1),point(1,-1),point(1,1),point(-1,1)],.0019,charcoal,true)
 }
 // Fold the lower valance back under the car, with a matching recess in
 // the return. The old chrome bumpers expose considerably more sheet metal.
 const skirt=p.apron,reach=w-.074
 const lowerXs=[...new Set([...span(-reach,reach,36),...span(ex-cut,ex+cut,18)])].sort((a,b)=>a-b)
 const under=(x,y,z)=>[x*(1-(old?.072:.031)*unit((base-y)/.115)),y+relief(x,y),r+z-.032*(x/reach)**6]
 strip(lowerXs.map(x=>[under(x,skirt-.004,-.073),under(x,skirt+.003,-.019),
  under(x,mix(skirt,base,.5),.016),under(x,base+.022,.028)]),bmw||volvo?charcoal:benz?cladding:paint)
 if(old)for(const s of sides)seal(span(0,1,10,t=>{
  const y=mix(skirt+.012,base,t)
  const [x,,z]=under(s*mix(.61,.644,t),y,t<.5?mix(-.019,.016,2*t):mix(.016,.028,2*t-1))
  return [x,y,max(z,face(x,y)[2]-.04*(1-t)**2)+.001]
 }))
 const coords={combined:false}
 const materials={rear:red,brake:brakeChamber,both:red,reverse:backChamber,
  reflector:unlitRed,fog:lens(0x700815,.012)}
 // Each light is sampled on a common surface, from the inner gasket to the
 // quarter panel. The last column bends around the corner with no extra bulb.
 for(const s of sides){
  const round=(v,radius)=>{
   const a=unit(1-min(v,1-v)*height/radius)
   return radius*(1-Math.sqrt(1-a*a))
  }
  const inboard=v=>mix(inner,upper,v)+round(v,lensR)+(bmw?.015*smooth((v-.78)/.22):volvo?.063*smooth((v-.76)/.24):0)
  const field=(u,v,d=0)=>{
   const y=low+height*v
   const x0=inboard(v),x1=wrap?side(1,r,y)[0]-.022:.716-round(v,.019)
   let x=mix(x0,x1,u)
   // On the 960 the boot seam cuts diagonally through all three rows.
   if(volvo){
    const seam=.615+.076*v
    x=u<.62?mix(x0,seam,u/.62):mix(seam,x1,(u-.62)/.38)
   }
   // The lens is crowned between the two mould seams, not a flat tile.
   const crown=(omega?.006:old?.002:.004)*4*v*(1-v)
   const z=r+(ascona?.012:.027)+.006*sin(PI*min(1,u))+crown-(ascona?.002:.007)*v
   if(u<=1||!wrap)return [s*x,y,z+d]
   const q=u-1
   if(q<.5){
    const a=PI*q
    return [s*(x1+(.029+d)*sin(a)),y,r+(z-r+d)*cos(a)]
   }
   const reach=wrap-round(v,lensR+.007)-(bmw||omega?.022*v:.006*v)
   return side(s,r-(q-.5)*2*reach,y,d+.007)
  }
  // Sample the rolled rim with more stations than the flat portions.
  const path=(a,b,n)=>b===1&&wrap?[...span(a,b,n),...span(1,1.5,6).slice(1),1.68,1.85,2]:span(a,b,n)
  const rows=(us,vs,fn)=>vs.map(v=>(s<0?[...us].reverse():us).map(u=>fn(u,v)))
  const frame=path(0,1,18)
  // Give the seal a rounded section. The edge of the housing shares its
  // contour, including the two ends that return onto the rear wings.
  const pad=sealW/height
  const across=[-pad,...span(0,1,16,t=>(1-cos(PI*t))*.5),1+pad]
  const gasket=(u,v,d,k=1)=>{
   const pt=field(u,unit(v),d)
   pt[1]=low+v*height
   pt[0]+=s*sealW*k*(u===0?-1:!wrap&&u===1?1:0)
   if(u===2)pt[2]-=sealW*k
   return pt
  }
  strip(rows(frame,across,(u,v)=>gasket(u,v,-.003)),gap)
  const bead=ascona?steel:charcoal
  for(const v of [0,1]){
   const sign=v===0?-1:1
   strip(frame.map(u=>[gasket(u,v+sign*pad,-.034),gasket(u,v+sign*pad,-.002),
    gasket(u,v+sign*pad*.58,.004),gasket(u,v,.003,0)]),bead)
  }
  for(const u of [0,frame.at(-1)])strip(across.map(v=>[gasket(u,v,-.034),
   gasket(u,v,-.002),gasket(u,v,.004,.58),gasket(u,v,.003,0)]),bead)
  // Place the dividers at the actual circuit boundaries. One edge per
  // interface, including the partial rows beside the GLT turn signal.
  for(const [,a,b,l,h] of p.cells){
   if(a>0&&!(volvo&&a===.62))strip(span(l,h,8,v=>[field(a-.006,v,.001),field(a,v,.005),field(a+.006,v,.001)]),gap)
   if(l>0)strip(path(a,b,10).map(u=>[field(u,l-.003/height,.001),field(u,l,.005),field(u,l+.003/height,.001)]),gap)
  }
  for(const [key,a,b,l,h] of p.cells){
   const m=key==='turn'?indicators[s>0?1:0]:materials[key]
   const n=max(4,2*Math.ceil(7*(b-a))),us=path(a,b,n)
   // Inset the *whole* sampling domain. Moving only the end points
   // folds the first row back on itself on short lenses like the Omega.
   const inset=.003/height
   const vs=span(0,1,benz?24:gpu?8:6,t=>mix(l+inset,h-inset,benz?t:(1-cos(PI*t))*.5))
   const point=(u,v)=>{
    const near=unit(min((u-a)*.36,(us.at(-1)-u)*.36,(v-l-inset)*height,(h-v-inset)*height)/.009)
    const du=u===a?.004:u===b&&b!==1?-.004:u===us.at(-1)?-.004:0
    const rib=benz?.0035*(1-cos(10*PI*v)):0
    return field(u+du,v,.003+near*.004+rib)
   }
   const glass=loft(body,rows(us,vs,point),m)
   fitRearLens(glass,ctx,key,s,n)
   if(s>0&&key!=='fog'&&key!=='reflector'){
    const mid=point((a+b)*.5,(l+h)*.5)
    if(key==='both'){coords.rear=coords.brake=mid;coords.combined=true}
    else coords[key]=mid
   }
  }
  if(benz||granada){
   // Dirt-shedding ledges on the W201, two fine grooves on the Granada.
   const grooves=benz?[.2,.4,.6,.8]:[1/3,2/3]
   for(const v of grooves)pipe(frame.map(u=>field(u,v,.007)),benz?.0016:.0015,charcoal)
  }
 }
 // Follow the lid opening up from the sill. On the 960 a pair of lamp
 // halves moves with the boot lid, separated from the fixed wing lights.
 const join=high+.014
 const crease=(x0,x1,y)=>seal(span(x0,x1,46,x=>face(x,y,.004)))
 const upperX=p.lid??half(r)*.847
 const atDeck=s=>cap(r,s*upperX/half(r))
 for(const s of sides){
  if(volvo){
   const seam=y=>s*(.615+.076*(y-low)/height)
   seal([face(s*.573,lip+.03),face(seam(low-.017),low-.017,.013),face(seam(low),low-.006,.008)])
   seal([face(seam(high),high+.009),atDeck(s)])
   const fieldSeamDepth=y=>{
    const v=unit((y-low)/height)
    return r+.039-.007*v+.016*v*(1-v)
   }
   pipe(span(low-.006,high+.006,15,y=>[seam(y),y,fieldSeamDepth(y)]),.0038,charcoal)
  }else if(bmw||omega){
   const z=s*(inner-.018)
   seal([face(z,low-.014),face(z,low),face(s*(upper-.014),high-.012),
    face(s*(upper+.013),join),face(s*(upperX-.008),join),atDeck(s)])
  }else seal([...span(join,deck-.015,6,y=>face(s*upperX,y,.002)),atDeck(s)])
  if(granada){
   // The dark plinth ends under the indicator, just outside the lid.
   block(s*.559,low-.022,r+.016,.519,.034,.033,mould,.005)
   block(s*.559,low-.035,r+.032,.511,.005,.006,rubber,.0015)
  }
 }
 if(bmw||omega)crease(-inner+.019,inner-.019,low-.014)
 else if(volvo)crease(-.575,.575,lip+.03)
 else crease(-upperX,upperX,join)
 if(omega)crease(-upper-.014,upper+.014,join)
 // Fold the trailing edge back to the lock panel. The pull lip projects
 // most at the centre, fading into the boot shut lines at its ends.
 const ledge=omega?upper+.014:upperX
 const rise=glt?.019:sierra?.029:old?.012:.016
 strip(span(1,-1,42,t=>{
  const x=t*ledge,d=(1-t**6)*(sierra||glt?.024:.014)
  const y=bmw?join-.006:join
  const fade=bmw?smooth((abs(x)-.384)/.084):1
  return [face(x,y-.003,-.002),face(x,y+.001,d*fade),
   face(x,y+rise*.36,(d+.002)*fade),face(x,y+rise,-.001)]
 }),glt||benz?charcoal:paint)
 if(volvo){
  const y=low-.012
  strip(span(1,-1,32,t=>{
   const x=t*(half(r)-.008),d=.016*(1-t**8)
   return [face(x,y-.009),face(x,y-.004,d),face(x,y+.003,d),face(x,y+.006)]
  }))
 }
 const pz=r+.016-depth-(ascona?.009:0)
 // The plate frame bears against the recess rather than floating off
 // its floor. The GLT has a wide black plinth between the lenses.
 if(glt)block(0,py+.005,pz-.004,.638,.169,.018,mould,.006)
 else block(0,py,pz-.008,omega?.55:.51,omega?.148:.132,.016,omega?mould:charcoal,.006)
 plate(0,py,pz)
 if(volvo){
  block(0,py+.096,r+.007,.607,.012,.034,mould,.004)
  block(0,py+.109,r+.009,.683,.024,.03,paint,.007)
 }else if(bmw||omega){
  block(0,py+.095,r+.013,omega?.665:.604,omega?.044:.039,.046,omega?mould:paint,.012)
  block(0,py+.076,r+.019,omega?.638:.563,.012,.02,mould,.004)
 }
 const below=old||sierra
 for(const x of ascona?[0]:[-.148,.148]){
  const y=below?lip+.006:py+.073,z=below?overhang-.041:bmw||omega||volvo?r+.011:pz+.012
  // Seat the lamp in the bumper shelf or tuck the housing into the
  // overhanging upper wall. Angle its clear window toward the plate.
  const sign=below?1:-1,back=volvo?-.021:-.011
  const lamp=(u,v,d)=>[x+u,y+sign*v,z+d]
  const housing=[-.034,-.028,.028,.034].map(u=>{
   const h=abs(u)>.03?.003:.012
   return [lamp(u,back,-.022),lamp(u,back,.016),lamp(u,h-.006,.015),
    lamp(u,h,.009),lamp(u,h,-.027),lamp(u,back,-.027)]
  })
  strip(housing,charcoal)
  for(const end of [housing[0],housing.at(-1)])strip([end.slice(0,3),end.slice(3).reverse()],charcoal)
  const pane=[-.023,.023].map(u=>[lamp(u,.0125,-.011),lamp(u,.0125,.009),lamp(u,.006,.016)])
  strip(below?pane:pane.reverse(),bright)
 }
 const lock=(x,y,z)=>{
  const size=old?.016:benz||sierra||glt?.014:.018
  // The barrel sits inside the escutcheon. Recess the slot below its lip.
  disk(x,y,z-.007,size+.003,mould,.021)
  disk(x,y,z+.004,size,steel,.004)
  rim(x,y,z+.007,size-.002,.002)
  block(x,y,z+.007,.003,size,.0016,gap,.0006)
 }
 const label=(text,x,y,width,h=.032)=>emblem(text,...face(x,y,.003),width,h)
 if(bmw){
  const y=.917,z=r+.013
  disk(0,y,z,.042,bright);disk(0,y,z+.005,.038,gap)
  const blue=std(0x3066a1,.26,.36,{side:T.DoubleSide})
  for(let j=0;j<4;j++)mesh(body,new T.CircleGeometry(.026,10,j*PI/2,PI/2),j%2?blue:bright,0,y,z+.011)
  rim(0,y,z+.012,.026,.0016)
  lock(0,py+.097,r+.04)
  label('325i',.49,.899,.177,.034)
 }else if(benz){
  // Fit the star between the centre lock and the actual deck edge.
  const y=cap(r,0)[1]-.059,z=face(0,y)[2]+.004
  const radius=.04
  disk(0,y,z-.002,.007,steel,.011)
  rim(0,y,z,radius,.0034)
  for(const a of span(0,4*PI/3,2)){
   const spoke=(b,d)=>[[b*cos(a),y-b*sin(a),z+d],[radius*sin(a),y+radius*cos(a),z]]
   strip([spoke(.006,.002),spoke(0,.007),spoke(-.006,.002)],bright)
  }
  lock(0,.799,r+.015)
  label('190 E',-.519,.811,.186)
 }else if(sierra||granada){
  const x=granada?.606:.48,y=granada?.796:.807,z=face(x,y)[2]+.002
  disk(x,y,z,.064,bright).scale.z=.396
  disk(x,y,z+.006,.057,std(0x0b2654,.24,.31)).scale.z=.385
  emblem('Ford',x,y,z+.011,.082,.031)
  if(granada){
   lock(0,.724,r+.017)
   label('GRANADA',-.569,y,.211,.024)
   label('2.8i',-.391,y+.005,.118,.041)
   label('Ghia',-.27,y+.006,.092,.043)
  }else{
   block(0,.799,r+.014,.048,.077,.022,mould,.01)
   lock(0,.804,r+.026)
   label('SIERRA   2.0i GL',-.412,y,.341)
  }
 }else if(glt){
  block(0,.801,r+.019,.061,.092,.03,mould,.008)
  block(0,.773,r+.035,.043,.012,.008,steel,.003)
  lock(0,.807,r+.035)
  label('VOLVO',-.502,.806,.229,.035)
  label('360 GLT',.489,.803,.271,.039)
  label('INJECTION',.53,.76,.163,.018)
 }else if(omega){
  lock(0,py+.096,r+.039)
  label('OMEGA',-.504,.652,.159,.024)
  label('3000',-.53,.622,.111,.025)
  block(-.435,.622,r+.012,.071,.032,.009,mould,.003)
  emblem('24V',-.435,.622,r+.017,.06,.025)
  label('OPEL',.531,.622,.123,.026)
 }else if(ascona){
  lock(0,.755,r+.017)
  label('ASCONA  2.0 E',.49,.753,.256,.028)
 }else if(volvo){
  lock(.302,py,face(.302,py)[2]+.012)
  label('VOLVO',-.575,.924,.217,.037)
  label('960',.566,.924,.126,.037)
 }
 if(glt||omega){
  const width=omega?.712:.688,z=r-.056,m=omega?paint:charcoal
  // Sink the underside of the Omega wing tips into the curved deck.
  // Mounts and airfoil use the same height field, including the sweep.
  const foil=(x,a,d)=>{
   const t=x/width,k=z+a-.044*t*t
   const root=cap(k,x/half(k))[1]
   const lift=omega?.068*(1-smooth((abs(t)-.843)/.157)):.077-.016*t**4
   return [x,root+lift+d,k]
  }
  for(const x of omega?[-.371,.371]:[-.627,0,.627]){
   const w=x===0?.016:omega?.019:.021
   const support=(a,d)=>{
    const at=foil(x+a+(glt?.032*Math.sign(x):0),d,0)
    return [[x+a,cap(at[2]-.021,(x+a)/half(at[2]-.021))[1]-.006,at[2]-.021],at]
   }
   strip([support(-w,-.066),support(w,-.066),support(w,.035),support(-w,.035),support(-w,-.066)],m)
  }
  const section=[[-.11,-.01],[-.103,.006],[.045,.019],[.059,.012],[.056,-.009],[-.11,-.01]]
  const cross=x=>section.map(([a,d])=>foil(x,a,d))
  strip(span(-width,width,52,cross),m)
  for(const s of sides){
   const edge=cross(s*width)
   strip([edge.slice(0,3),[edge[5],edge[4],edge[3]]],m)
  }
 }
 if(!old&&!glt){
  // Follow the rake of the screen and keep the luminous face above the
  // Omega wing and the Sierra rear wiper. Both layers share the curvature.
  const at=sierra?.89:omega?.145:.101
  const stopPane=(w,h,depth,m)=>strip(span(-h,h,4,v=>span(-w,w,12,u=>{
   const [x,y,z]=backlight(u,at+v)
   return [x,y,z+depth]
  })),m)
  // Taper the housing back under the shelf (or up into the hatch header).
  // It sits behind the glazing, even when the software lens is printed on it.
  strip(span(0,1,6,t=>span(-1,1,12,k=>{
   const [x,y,z]=backlight(k*mix(.115,.133,t),mix(at,sierra?1:0,t))
   return [x,y,z-.012-.009*t]
  })),charcoal)
  stopPane(.117,.052,gpu?-.009:.0018,mould)
  // The E36 has 21/5 W outer bulbs and a separate high stop light.
  const centre=bmw?lens(0xac0b05,.037):brakeChamber
  const stop=stopPane(.095,.028,gpu?-.005:.0042,centre)
  if(!gpu)fitHighStop(stop)
  stop.userData.noBatch=true;body.userData.stop=stop
 }
 // The silencer sits inboard, above the outlet. Roll the lip back
 // into a dark, hollow pipe. The GLT outlet bends down and out to the left.
 block(ex,ey+.062,r-.212,omega||bmw?.217:.156,.099,.272,charcoal,.032)
 const flare=glt?.091:sierra?.015:0
 const mouth=rear-(old?.072:glt?.069:benz||sierra?.039:.021)
 for(const offset of omega||bmw?[-1,1]:[0]){
  const x=ex+offset*(omega?.046:.035)
  if(omega){
   // The two rolled rectangular mouths are open all the way to the can.
   const rect=(d,z)=>span(0,2*PI,gpu?40:24,a=>{
    const curve=v=>Math.sign(v)*Math.sqrt(abs(v))
    return [x+(.043-d)*curve(cos(a)),ey+(.032-d)*curve(sin(a)),mouth-z]
   })
   strip([rect(0,.23),rect(0,.006),rect(.001,.001),rect(.004,0),rect(.006,.002)],steel)
   strip([rect(.006,.002),rect(.007,.112)],gap)
   block(x,ey,mouth-.113,.072,.052,.003,gap,.001)
  }else{
   // Rotate the cut with the pipe tangent so that a flared outlet
   // remains round when viewed along its axis.
   const down=glt||volvo||sierra?.028:0
   const end=(radius,z)=>{
    const t=unit((z-mouth+.141)/.141),bend=t*t
    const yaw=Math.atan(2*flare*t/.141),pitch=Math.atan(2*down*t/.141)
    return span(0,PI*2,gpu?30:16,a=>{
     const dx=radius*cos(a),dy=radius*sin(a)
     return [x-flare*bend+dx*cos(yaw)-dy*sin(pitch)*sin(yaw),
      ey+down*(1-bend)+dy*cos(pitch),z+dx*sin(yaw)+dy*sin(pitch)*cos(yaw)]
    })
   }
   strip([end(rad,mouth-.285),end(rad,mouth-.141),end(rad,mouth-.062),
    end(rad,mouth-.009),end(rad+.001,mouth-.005)],steel)
   strip([end(rad+.001,mouth-.005),end(rad,mouth-.001),end(rad-.002,mouth),end(rad-.005,mouth)],bright)
   strip([end(rad-.005,mouth),end(rad-.006,mouth-.079)],gap)
   strip([end(rad-.006,mouth-.079),end(.0002,mouth-.081)],gap)
  }
 }
 body.userData.outlet=new T.Vector3(ex-flare,ey,mouth)
 return coords
}
