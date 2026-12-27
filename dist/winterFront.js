// Fitted from the front and oblique views in docs/fronter.md. Coordinates
// are metres in the axle frame. 'join' is the distance behind the bumper
// where the two wings meet the nose. 'fold' runs from that seam to the cowl.
// A lamp has bottom/top heights, inner and outer edges at the bottom/top,
// the fraction of the bend covered by the indicator and the lens corner
// radius. 'tip' locates the bonnet pressing above the grille or headlamp.
export const frontProfiles={
 1036:{join:.275,tip:.281,fold:[.292,.51],turn:.68,setback:.084,rake:.093,bow:.030,lip:.719,
  lamp:[.537,.694,.324,.331,.704,.686,.747,.006],bumper:[.186,.495,.449,.050],plate:.396},
 1089:{join:.296,tip:.342,fold:[.365,.516],turn:.647,setback:.109,rake:.32,bow:.055,lip:.710,
  lamp:[.512,.691,.259,.356,.701,.676,.855,.014],bumper:[.184,.490,.454,.056],plate:.372},
 360:{join:.259,tip:.435,fold:[.443,.456],turn:.683,setback:.117,rake:.155,bow:.025,lip:.749,
  lamp:[.526,.717,.434,.441,.728,.708,.684,.009],bumper:[.174,.479,.409,.097],plate:.276},
 1201:{join:.265,tip:.395,fold:[.376,.482],turn:.685,setback:.104,rake:.107,bow:.028,lip:.748,
  lamp:[.515,.718,.361,.397,.718,.691,.744,.009],bumper:[.185,.499,.446,.065],plate:.388},
 1300:{join:.306,tip:.488,fold:[.421,.53],turn:.691,setback:.104,rake:.331,bow:.066,lip:.721,
  lamp:[.48,.681,.374,.489,.752,.741,.853,.011],bumper:[.152,.463,.422,.067],plate:.324},
 1079:{join:.240,tip:.515,fold:[.507,.564],turn:.685,setback:.124,rake:.035,bow:.032,lip:.762,
  lamp:[.534,.714,.473,.514,.751,.733,.654,.008],bumper:[.202,.492,.441,.069],plate:.387},
 1083:{join:.252,tip:.501,fold:[.511,.621],turn:.726,setback:.131,rake:.072,bow:.019,lip:.769,
  lamp:[.529,.731,.489,.507,.773,.758,.733,.008],bumper:[.19,.505,.444,.07],plate:.391},
 960:{join:.29,tip:.36,fold:[.343,.499],turn:.714,setback:.083,rake:.21,bow:.048,lip:.741,
  lamp:[.551,.705,.343,.364,.721,.703,.831,.009],bumper:[.172,.506,.472,.036],plate:.406}
}
const {abs,cos,sin,PI,min,max}=Math
const mix=(a,b,u)=>a+(b-a)*u,unit=t=>min(1,max(0,t))
const span=(a,b,n,fn=t=>t)=>Array.from({length:n+1},(_,i)=>fn(mix(a,b,i/n)))
const sides=[-1,1]

// A continuous wrap around each front corner. All horizontal distances above
// 'turn' continue along the bend. The rubber, lamps and wing follow the same
// curve, even on the side where the headlamp is almost edge-on.
export function fitFront(ctx,{side,cap,half,top,f,archStart,cladding,charcoal,silver,steel}){
 const {T,body,model,spec,mesh,loft,tube,rounded,std,paint,gap,bright,
  indicators,signals=indicators,headlamp,driving,plate,emblem}=ctx
 const p=frontProfiles[model],front=-spec.nose,w=spec.width/2
 const bmw=model===1036,sierra=model===1089,glt=model===360,benz=model===1201,
  omega=model===1300,ascona=model===1079,granada=model===1083,volvo=model===960
 const old=ascona||granada,chrome=std(0xe0dfdb,.16,.74,{side:T.DoubleSide})
 const [lo,hi,inner,innerTop,outer,outerTop,wrap,radius]=p.lamp
 const [base,deck,rub,rubHeight]=p.bumper
 const {turn}=p,end=turn+.242,low=(lo+hi)*.5
 const grid=(rows,m)=>loft(body,rows,m)
 const bead=(points,r,m=charcoal,closed=false)=>tube(body,points,r,m,closed)
 const block=(x,y,z,a,b,c,m,d)=>rounded(body,x,y,z,a,b,c,m,d,2)
 const bend=x=>unit((abs(x)-turn)/(end-turn))
 const skin=(x,y,depth=0)=>{
  const s=x<0?-1:1,t=bend(x),a=abs(x),u=1-t
  // At the top of the wing the side station terminates on the bonnet.
  const reach=mix(abs(side(s,f,y)[0]),half(f),unit(1-(top(f)-y)/.013))
  const xx=t>0?mix(turn,reach,1-u*u):a
  const z=front+p.setback+p.rake*(y-low)+p.bow*(min(turn,a)/turn)**2
  const tangent=2*p.bow/turn*(reach-turn)
  return [s*(xx+depth*t),y,mix(z,f,t*t)+tangent*t*u-depth*u]
 }
 // Sample the same shoulder stations for the hood, valance and lamp support.
 const stations=[...span(0,turn,28),...span(turn,end,18).slice(1)]
 const along=[...stations.slice(1).reverse().map(x=>-x),...stations]
 const lip=x=>mix(p.lip+.018*(1-(min(abs(x),turn)/turn)**2),top(f),bend(x)**2)
 // The curved rim is sampled in length along the bend. Project those
 // stations across the width of the bonnet before joining the main panel.
 const width=half(f)
 const hood=(x,t)=>{
  const [a,y,z]=skin(x,lip(x))
  const across=bend(x)?Math.sign(x)*mix(turn,width,1-(1-bend(x))**2):x
  const [b,h]=cap(f,across/width)
  return [mix(a,b,t),mix(y,h,t)+.004*sin(t*PI)*(1-bend(x)),mix(z,f,t)]
 }
 grid(along.map(x=>{
  const y=lip(x)
  const nose=[skin(x,deck-.022),skin(x,deck+.004),skin(x,low),
   skin(x,mix(low,y,.54)),skin(x,y-.019),skin(x,y-.006,-.001)]
  // At f the wing terminates at the same six heights as winterBody.
  // Using only the lamp heights here leaves a triangular gap over the wheel.
  const hem=mix(.185,top(f),.46)
  const wing=abs(x)>end-1e-6?[0,.28,.53,.73,.86,.956]
   .map(t=>side(Math.sign(x),f,mix(hem,top(f),t))):nose
  return [...wing,...span(0,1,8,t=>hood(x,t))]
 }),paint)
 // Roll the bonnet over a recessed shut line. End the transverse seam
 // where the two wing joints meet it, not half way down the fender.
 const joint=turn+(end-turn)*(1-Math.sqrt(unit(.032*width/(width-turn))))
 const start=min(joint,outerTop+(old?.032:.019))
 const rim=[-start,...along.filter(x=>abs(x)<start),start]
 grid(rim.map(x=>[[-.016,0],[-.013,.003],[-.009,.003],[-.007,.001]]
  .map(([h,d])=>skin(x,lip(x)+h,d))),gap)
 grid(rim.map(x=>[[-.009,.003],[-.007,.005],[-.003,.004],[0,0]]
  .map(([h,d])=>skin(x,lip(x)+h,d))),paint)
 for(const s of sides){
  // Match the pressed ribs in winterBody, including their section, at f.
  grid(span(0,1,10,t=>(s>0?[-.009,-.031,-.073]:[-.073,-.031,-.009]).map((d,i)=>{
   const [x,y,z]=hood(s*(mix(p.tip,p.fold[0],t)+d*width*mix(.52,1,t)),t)
   return [x,y+(i===1?.005:.0006)*mix(.12,1,t),z]
  })),paint)
  const seam=span(0,1,12,t=>hood(s*mix(start,joint,1-(1-t)**2),t))
  bead([skin(s*start,lip(start)-.012,.003),...seam],.003,gap)
 }

 // Each bumper has its own depth profile. The actual face at the centre
 // is also the datum used to seat the plate and the moulded lower openings.
 const beltMat=old||sierra?charcoal:benz?cladding:paint
 // The 2.8i is 4679 mm over the bumper blades, 4767 mm over
 // the rubber guards. Allocate 44 mm at each end. The chrome rim
 // projects another 2 mm in front of the centre of the blade.
 const blade=granada?.046:volvo?-.006:old||benz||sierra?.002:0
 const corner=(x,y,inset,bulge=0)=>{
  const a=abs(x),s=x<0?-1:1,t=bend(x),u=1-t
  const hw=w-.014+bulge,round=1-u*u
  const z=front+blade+inset+(old?.011:omega?.044:.026)*(min(turn,a)/turn)**2
  return [s*(t?mix(turn,hw,round):a),y,mix(z,f,t*t)+.024*u*t]
 }
 const apron=old?.109:glt?.073:omega?.016:volvo?.027:.042
 const lower=old?.377:glt?.342:omega?.368:.354
 const profile=[
  [base+.013,apron+.09,-.088],[base,apron+.039,-.059],[base+.013,apron+.017,-.043],[base+.041,apron,-.037],
  [lower-.026,apron*.7,-.021],[lower-.012,apron*.6,-.019],
  [lower,.021,-.009],[lower+.021,.011,-.004],[deck-.027,.011,0],
  [deck-.009,.023,-.009],[deck,.044,-.036],[deck,p.setback+.021,-.105]]
 const cross=(q,x)=>q.map(row=>corner(x,...row))
 const bumperPart=(q,m)=>{
  grid(along.map(x=>cross(q,x)),m)
  for(const s of sides){
   const edge=cross(q,s*end)
   const returns=span(0,1,7,t=>edge.map(([x,y,z])=>{
    const k=f+t*(archStart-f)
    return [mix(x,side(s,k,y,-.015)[0],t**4),y,k]
   }))
   grid(returns,m)
  }
 }
 bumperPart(profile.slice(0,7),old?paint:glt?charcoal:beltMat)
 bumperPart(profile.slice(6),beltMat)
 const rail=(y,h,d,m)=>bumperPart([[y-h/2,d+.016,-.004],[y-h*.42,d+.003,.001],
  [y-h*.32,d,.004],[y+h*.33,d,.004],[y+h*.43,d+.003,.001],[y+h/2,d+.016,-.004]],m)
 // The rubber strip sits in a small step above a narrow undercut.
 // Keep both returns inside the original overhang.
 const skirt=volvo?rub-rubHeight*.48:rub-rubHeight*.46
 const offset=volvo?.007:.003
 bumperPart([[skirt-.008,.015,-.004],[skirt-.004,offset,.002],
  [skirt+.003,offset,.003],[skirt+.006,.009,0]],gap)
 if(!volvo)rail(rub,rubHeight,0,charcoal)
 if(ascona)rail(rub-rubHeight*.395,.011,-.002,chrome)
 if(granada||volvo||benz)rail(rub+rubHeight*.41,old?.015:.009,volvo?.006:-.002,chrome)
 if(glt)bumperPart([[.307,.06,-.02],[.322,.044,-.016],[.341,.021,-.009],
  [.355,.013,-.005],[.359,.015,-.004]],paint)
 if(sierra)rail(rub+.009,.006,-.002,silver)
 // An edge rolled back into the apron, rather than a second wide bumper.
 if(old)bumperPart([[base+.002,apron+.035,-.058],[base+.009,apron+.018,-.052],
  [base+.019,apron+.009,-.043],[base+.029,apron+.01,-.039]],paint)
 else bumperPart([[base+.004,apron+.027,-.053],[base+.009,apron+.017,-.047],
  [base+.018,apron+.011,-.040],[base+.022,apron+.014,-.04]],omega?paint:charcoal)
 if(sierra)for(const s of sides){
  // The registration sits between two raised vertical ends of the grey moulding.
  block(s*.307,.35,front+.042,.093,.198,.079,charcoal,.018)
 }
 if(granada)for(const s of sides){
  block(s*.595,rub,front+.052,.079,.153,.089,gap,.016)
  block(s*.595,rub,front+.037,.069,.147,.074,charcoal,.015)
 }

 // Sample the installed bumper at the edges of each opening. This keeps
 // the insert flush even where the outer end climbs the bumper shoulder.
 const onApron=(x,y,d)=>{
  let i=2
  while(i<profile.length-2&&profile[i+1][0]<y)i++
  const [a,k,u]=profile[i],[b,l,v]=profile[i+1],t=unit((y-a)/(b-a))
  const xyz=corner(x,y,mix(k,l,t),mix(u,v,t))
  xyz[2]-=d
  return xyz
 }
 // Include each change of slope under the insert. A straight chord over
 // the bumper roll can otherwise hide just the ends of the lower ribs.
 const inset=(x,y,width,height,d,m,bevel=.007,taper=0,crown=0)=>{
  const n=width>.35?24:10
  const corner=1-2*min(bevel,height*.45)/height
  const by=[-1,-mix(corner,1,.75),-corner,0,corner,mix(corner,1,.75),1]
  for(const [h] of profile.slice(3,8)){
   const v=2*(h-y)/height
   if(abs(v)<1&&!by.some(b=>abs(v-b)<.002))by.push(v)
  }
  return grid(by.sort((a,b)=>a-b).map(v=>span(1,-1,n,u=>{
   const delta=max(0,bevel-(1-abs(v))*height/2)
   const cut=bevel-Math.sqrt(max(0,bevel**2-delta**2))
   const dx=u*(width/2-taper*(1-v)/4-cut)
   return onApron(x+dx,y+v*height/2,d+crown*(1-u*u)*(1-v*v))
  })),m)
 }
 const intake=(x,y,width,height,divs,horiz,m=charcoal)=>{
  const radius=min(.012,height*.18)
  inset(x,y,width,height,.0035,m,radius)
  inset(x,y,width-.013,height-.012,.006,gap,radius*.7)
  const edge=(u,k,d)=>onApron(x+u*(width/2-.008),y-height/2+k,d)
  grid(span(-1,1,24,u=>[edge(u,.002,.003),edge(u,.005,.009),edge(u,.008,.006)]),m)
  for(let i=1;i<=divs;i++){
   const t=i/(divs+1)-.5
   if(horiz){
    const rib=(u,k,d)=>onApron(x+u*(width/2-.009),y+t*height+k,d)
    grid(span(-1,1,22,u=>[rib(u,-.004,.005),rib(u,-.002,.011),rib(u,.002,.012),
     rib(u,.004,.005)]),bmw?charcoal:steel)
   }else{
    inset(x+t*width,y,.016,height-.011,.008,beltMat,.001,0,.005)
   }
  }
 }
 if(bmw){
  intake(0,.276,.751,.109,2,true)
  for(const s of sides)intake(s*.454,.278,.126,.106,2,true)
 }else if(sierra){
  intake(0,.275,.565,.119,0,false)
  for(const s of sides)intake(s*.575,.255,.188,.041,0,false)
 }
 else if(benz)intake(0,.255,1.182,.087,3,true,cladding)
 else if(omega){
  intake(0,.292,.966,.145,0,false,paint)
  for(const s of sides){
   inset(s*.409,.292,.124,.119,.009,charcoal,.024)
   inset(s*.409,.292,.107,.099,.011,gap,.019)
  }
 }else if(granada){
  // Separate outer apertures and a narrow painted bridge on the centreline.
  for(const s of sides){
   intake(s*.213,.271,.398,.057,0,false,paint)
   intake(s*.565,.271,.139,.054,0,false,paint)
  }
 }
 else if(volvo)intake(0,.255,1.058,.083,4,false,paint)
 if(glt||bmw||omega||volvo)for(const s of sides){
  const [x,y,a,h]=glt?[.579,.264,.181,.067]:omega?[.679,.291,.165,.082]:
    bmw?[.626,.281,.17,.078]:[.669,.263,.171,.067]
  inset(s*x,y,a+.041,h+.032,.003,charcoal,.012)
  inset(s*x,y,a+.027,h+.021,.005,gap,.009)
  inset(s*x,y,a+.011,h+.01,.007,steel,.007)
  inset(s*x,y,a,h,.0095,ctx.fog||silver,.005,0,.003)
 }
 // Size the carrier to the actual bumper beneath each registration. The
 // front step is flat, the mounting pad reaches into the curved fascia.
 const backing=glt?.064:blade
 const depth=max(...[-.052,.052].map(dy=>onApron(.246,p.plate+dy,0)[2]-front-backing))
 if(sierra||omega)block(0,p.plate,front+backing+.022,sierra?.583:.668,.168,.044,gap,.013)
 block(0,p.plate,front+backing+depth/2,.516,.139,depth+.009,charcoal,.007)
 block(0,p.plate,front+backing-.004,.501,.13,.01,gap,.004)
 block(0,p.plate-.062,front+backing-.009,.496,.006,.009,steel,.002)
 plate(0,p.plate,front+backing-.011,0,true)

 // A strip of lens glass shares the same corner as the stamped opening.
 // UVs run from the grille to the wing on either side. This also keeps
 // the salt line at the bottom when the lens sweeps round onto the side.
 const height=hi-lo
 const rows=[0,.022,.055,.12,.25,.375,.5,.625,.75,.88,.945,.978,1]
 const round=v=>{
  const y=max(0,radius-height*min(v,1-v))
  return radius-Math.sqrt(max(0,radius**2-y*y))
 }
 const inside=v=>mix(inner,innerTop,sierra?1-Math.sqrt(1-v*v):omega?v**1.66:v)
 const divider=v=>mix(outer,outerTop,v)
 const outside=v=>turn+(end-turn)*(wrap-.114*v*v-.045*(1-v)**4)
 const window=(s,left,right,m,n=14)=>{
  const at=(t,v)=>{
   const x=mix(left(v),right(v),t)
   return skin(s*x,lo+height*v,.021+.003*sin(t*PI)*sin(v*PI))
  }
  const o=grid(rows.map(v=>span(s>0?1:0,s>0?0:1,n,t=>at(t,v))),m)
  const uv=o.geometry.attributes.uv
  // The tighter spacing near the round corners must not stretch the optics.
  for(let i=0;i<uv.count;i++){
   uv.setY(i,rows[Math.floor(i/(n+1))])
   if(s>0)uv.setX(i,1-uv.getX(i))
  }
  return at
 }
 let frontLight,highLight
 for(const s of sides){
  const turnLens=signals[s>0?1:0]
  const first=v=>inside(v)+round(v),last=v=>outside(v)-round(v)
  const lens=(x,v,d)=>skin(s*x,lo+height*v,d)
  // Carry the black backing into the corner at the same stations as the
  // glass. The return folds all the way to the sheet metal on both ends.
  grid(rows.map(v=>span(0,1,28,t=>lens(mix(first(v),last(v),t),v,.011))),gap)
  for(const [edge,sign] of [[first,-1],[last,1]]){
   grid(rows.map(v=>[[.009,-.002],[.009,.013],[.006,.019],[0,.022]]
    .map(([dx,d])=>lens(edge(v)+sign*dx,v,d))),charcoal)
  }
  // The rubber channel, pressed rim of the headlamp and the joint at
  // the indicator have different cross sections on the same curved skin.
  for(const v of [0,1]){
   const sign=v?1:-1
   const strip=(a,b,section,m)=>grid(span(0,1,22,t=>section.map(([h,d])=>
    skin(s*mix(a,b,t),lo+height*v+h*sign,d))),m)
   strip(first(v)-.006,last(v)+.006,[[.008,-.001],[.008,.014],[.004,.020],[0,.022]],charcoal)
   strip(first(v),divider(v)-.003,[[.001,.021],[0,.024],[-.004,.024],[-.006,.020]],steel)
  }
  grid(rows.map(v=>[[-.005,.014],[-.004,.023],[.003,.024],[.006,.014]]
   .map(([dx,d])=>lens(divider(v)+dx,v,d))),charcoal)
  window(s,v=>divider(v)+.004+round(v)*.5,last,turnLens,18)
  if(omega){
   // Slim horizontal rubbing strip on the ledge under the headlamp.
   grid(span(0,1,18,t=>[[-.016,.005],[-.013,.018],[-.009,.019],[-.007,.008]]
    .map(([dy,d])=>skin(s*mix(inner+.006,outside(0)-.025,t),lo+dy,d))),charcoal)
  }
  if(bmw){
   // Projector and high beam within one rectangular surround. Both faces
   // are curved onto the same backplate instead of axis-aligned cylinders.
   for(const [x,m] of [[.418,driving],[.605,headlamp]]){
    const at=(r,a,d)=>skin(s*(x+r*cos(a)),low+r*sin(a),d)
    const frame=(rows,col)=>grid(span(0,PI*2,32,a=>rows.map(([r,d])=>at(r,a,d))),col)
    frame([[.079,.009],[.076,.016],[.072,.022],[.068,.02]],charcoal)
    frame([[.073,.022],[.071,.024],[.069,.023]],steel)
    frame([[.069,.021],[.067,.024],[.064,.023]],silver)
    frame([[.065,.022],[.063,.02],[.058,.025]],charcoal)
    const g=new T.CircleGeometry(.060,40),pos=g.attributes.position
    for(let j=0;j<pos.count;j++){
     const u=pos.getX(j),v=pos.getY(j)
     pos.setXYZ(j,...skin(s*x-u,low+v,j===0?.030:.024))
    }
    g.computeVertexNormals()
    mesh(body,g,m)
    if(s===1){
     if(m===headlamp)frontLight=at(0,0,.030)
     else highLight=at(0,0,.030)
    }
   }
   // One rolled rectangular surround ties the two projector cups together.
   for(const edge of [first,divider])bead(rows.map(v=>lens(edge(v),v,.022)),.0025,steel)
  }else{
   // One H4 reflector or two distinct chambers under a common cover.
   const two=benz||volvo||omega
   const split=v=>mix(inside(v),divider(v),benz?.365:volvo?.405:.39)
   if(two){
    const high=window(s,first,v=>split(v)-.002,driving)
    const main=window(s,v=>split(v)+.002,v=>divider(v)-.004-round(v)*.5,headlamp)
    grid(rows.map(v=>[-.0025,0,.0025].map(dx=>lens(split(v)+dx,v,dx?.02:.024))),steel)
    if(s===1){frontLight=main(.5,.5);highLight=high(.5,.5)}
   }else{
    const main=window(s,first,v=>divider(v)-.004-round(v)*.5,headlamp,22)
    if(sierra)grid(rows.map(v=>[-.0025,0,.0025].map(dx=>
     lens(mix(inner,outer,.32)+dx,v,dx?.022:.025))),steel)
    if(s===1)frontLight=highLight=main(.5,.5)
   }
   if(glt||volvo){
    const a=inner+.016,b=outer-.016
    const arm=(t,h,d)=>skin(s*mix(a,b,t),lo+h,d)
    const pivot=glt?.215:.405
    mesh(body,new T.CylinderGeometry(.0105,.012,.042,12),charcoal,
     ...arm(pivot,-.019,.019)).rotation.x=PI/2
    bead([arm(pivot,-.019,.033),arm(pivot,-.019,.044),arm(glt?.49:.65,.013,.044)],.005,charcoal)
    bead(span(0,1,12,t=>arm(t,.010+.007*t,.029)),.005,gap)
    bead(span(.06,.94,10,t=>arm(t,.010+.007*t,.029+.012*sin(t*PI))),.004,charcoal)
    bead(span(.22,.78,9,t=>arm(t,.014+.007*t,.041)),.002,steel)
   }
  }
 }

 // Open grilles fitted to the same swept surface as the reflector rims.
 // Coordinate k follows the perimeter of one rounded rectangle. Each ring
 // first turns out of the pressing and then back into the radiator recess.
 const graphite=std(0x292d32,.31,.43,{side:T.DoubleSide})
 const grille=({cx=0,y,bottom,upper=bottom,h,r=.015,border=.014,frame,depth=.025,
  vertical=0,horizontal=0,material=steel,gauge=.005,bulge=0})=>{
  const guard=(x,v,d)=>skin(x,y+h*(v-.5),d+bulge*v)
  const edge=(k,j,inset,d)=>{
   const angle=k*PI/2+min(1,j)*PI/2,rad=max(.001,r-inset)
   const yy=(k<2?1:-1)*(h/2-inset-rad)+sin(angle)*rad
   const v=yy/h+.5,b=mix(bottom,upper,v)
   // Sample the long return too. A straight chord leaves the centre
   // of the vanes sticking through the frame on a convex nose.
   const dx=(k===0||k===3?1:-1)*(b/2-inset-rad)
   const x=dx*(1-2*max(0,j-1))+rad*cos(angle)
   return guard(cx+x,v,d)
  }
  // Finish the face of the frame with a rolled edge, then use a darker
  // inner return so the chrome does not continue into the radiator well.
  const floor=min(.01,depth*.42)
  const surround=(section,m)=>{
   const ring=Array.from({length:4},(_,k)=>{
    const path=span(0,1,6)
    if(k%2===0)path.push(...span(1,2,16).slice(1,-1))
    return path.map(j=>section.map(([inset,d])=>edge(k,j,inset,d)))
   }).flat()
   grid([...ring,ring[0]],m)
  }
  surround([[0,0],[border*.12,depth-.006],[border*.38,depth],
   [border*.84,depth-.001],[border,depth-.004]],frame)
  surround([[border,depth-.004],[border+.002,floor+.003],[border+.004,floor-.002]],charcoal)
  const margin=border/h,cornerRadius=max(.001,r-border)
  const band=(u,v,d)=>{
   const dy=max(0,r-h*min(v,1-v))
   const cut=cornerRadius-Math.sqrt(max(0,cornerRadius**2-dy*dy))
   return guard(cx+(u-.5)*(mix(bottom,upper,v)-2*(border+cut)),v,d)
  }
  const fillet=min(.16,cornerRadius/h)
  const rows=[margin,margin+.18*fillet,margin+.52*fillet,margin+fillet,
   .5,1-margin-fillet,1-margin-.52*fillet,1-margin-.18*fillet,1-margin]
  grid(rows.map(v=>span(-.003,1.003,24,u=>band(u,v,floor))),gap)
  for(let j=1;j<=vertical;j++){
   const u=j/(vertical+1),b=gauge/(bottom-2*border)
   // Outside fins terminate on the fillet, without bending all of
   // the other fins inward to follow it.
   const edge=min(u,1-u)*(min(bottom,upper)-2*border)-gauge*.5
   const inset=cornerRadius-Math.sqrt(max(0,cornerRadius**2-max(0,cornerRadius-edge)**2))
   const fin=(e,v,d)=>guard(cx+(u+e*b-.5)*(mix(bottom,upper,v)-2*border),v,d)
   const start=margin+inset/h
   grid(span(start,1-start,4,v=>[fin(-.5,v,floor-.001),fin(-.46,v,depth-.009),
    fin(-.18,v,depth-.006),fin(.36,v,depth-.006),fin(.5,v,floor-.001)]),volvo?graphite:material)
   if(volvo||ascona)grid(span(start,1-start,2,v=>[fin(-.35,v,depth-.006),fin(0,v,depth-.004),
    fin(.39,v,depth-.006)]),volvo?chrome:steel)
  }
  for(let j=1;j<=horizontal;j++){
   const v=mix(margin,1-margin,j/(horizontal+1)),b=gauge/h
   grid(span(0,1,22,u=>[band(u,v-b/2,floor-.001),band(u,v-b*.46,depth-.008),
    band(u,v-b*.29,depth-.005),band(u,v+b*.29,depth-.004),
    band(u,v+b*.5,depth-.008),band(u,v+b*.5,floor-.001)]),ascona?chrome:material)
  }
  return band
 }

 // Badges are fixed to their supporting surface, including the small
 // enamel roundel on the sloping leading edge of the E36 bonnet.
 const opel=(y,d,r)=>{
  const z=skin(0,y,d)[2],angle=Math.atan(p.rake)
  // Keep the edge of the ring parallel to the nose even on the Omega.
  const local=(u,v,offset)=>[u*r,y+r*v*cos(angle)+offset*sin(angle),z+r*v*sin(angle)-offset*cos(angle)]
  const ring=(radius,offset,gauge,m)=>{
   const o=mesh(body,new T.TorusGeometry(radius,gauge,6,36),m,...local(0,0,offset))
   o.rotation.x=angle
  }
  mesh(body,new T.CylinderGeometry(r*.92,r*.92,.024,36),charcoal,
   ...local(0,0,-.011)).rotation.x=PI/2+angle
  ring(r,-.002,.007,charcoal)
  ring(r,.003,r*.093,chrome)
  grid([[[-1.42,.105],[.38,.25],[.105,.058],[1.41,-.09]],
   [[-1.41,.09],[-.105,-.058],[-.38,-.25],[1.42,-.105]]]
   .map(row=>row.map(([u,v])=>local(u,v,.011))),chrome)
 }
 const ford=(y,d)=>{
  const z=skin(0,y,d)[2],half=sierra?.078:.073
  const blue=std(0x0d2f66,.24,.51),angle=Math.atan(p.rake)
  for(const [r,offset,m] of [[half+.003,.005,charcoal],[half,0,bright],[half-.005,-.004,blue]]){
   const o=mesh(body,new T.CylinderGeometry(r,r,.012,40),m,0,y-offset*sin(angle),z+offset*cos(angle))
   o.rotation.x=PI/2+angle;o.scale.z=.391
  }
  emblem('Ford',0,y+.012*sin(angle),z-.012*cos(angle),half*1.35,half*.48,true,angle)
 }
 if(bmw){
  for(const s of sides)grille({cx:s*.145,y:low-.004,bottom:.253,upper:.269,h:.163,r:.043,border:.012,
   frame:chrome,vertical:9,material:graphite,gauge:.008})
  const at=(x,y,raise)=>{
   const t=.305+y/(f-skin(0,lip(0))[2]),[u,h,z]=hood(x,t)
   return [u,h+raise,z]
  }
  grid(span(0,PI*2,32,a=>[[.042,-.002],[.042,.003],[.038,.006],[.037,.005]]
   .map(([r,d])=>at(cos(a)*r,sin(a)*r,d))),chrome)
  const blue=std(0x285990,.27,.42,{side:T.DoubleSide})
  for(let k=0;k<4;k++)grid(span(k*PI/2,(k+1)*PI/2,8,a=>[at(0,0,.005),at(.026*cos(a),.026*sin(a),.005)]),k%2?blue:silver)
  grid(span(0,2*PI,32,a=>[.026,.038].map(r=>at(r*cos(a),r*sin(a),.005))),charcoal)
  grid(span(0,2*PI,32,a=>[.025,.027].map(r=>at(r*cos(a),r*sin(a),.0058))),chrome)
 }else if(benz){
  const y=.64,h=.288
  const base=grille({y,bottom:.693,upper:.773,h,r:.031,border:.024,depth:.039,bulge:.017,
   frame:chrome,vertical:22,horizontal:10,material:charcoal,gauge:.006})
  for(const v of [.293,.5,.707])bead(span(0,1,22,u=>base(u,v,.037)),.0036,chrome)
  bead([base(.5,.083,.037),base(.5,.917,.037)],.0052,chrome)
  // Round badge in the header just ahead of the upright mascot.
  const y1=y+h*.5-.012,z1=base(.5,1-.012/h,.039)[2]-.001
  mesh(body,new T.CircleGeometry(.0105,24),graphite,0,y1,z1).rotation.y=PI
  mesh(body,new T.TorusGeometry(.0105,.0015,4,24),bright,0,y1,z1)
  for(const t of [0,2*PI/3,-2*PI/3])bead([[0,y1,z1-.001],
   [sin(t)*.009,y1+cos(t)*.009,z1-.001]],.001,chrome)
  // The mascot pivots on a plinth behind the top of the radiator shell.
  const [x,hy,z]=hood(0,.213)
  mesh(body,new T.CylinderGeometry(.023,.026,.008,24),charcoal,x,hy+.002,z)
  mesh(body,new T.CylinderGeometry(.018,.023,.009,24),bright,x,hy+.01,z)
  bead([[0,hy,z],[0,hy+.037,z]],.005,chrome)
  const y0=hy+.063
  mesh(body,new T.TorusGeometry(.033,.0028,6,32),bright,0,y0,z)
  for(const t of [0,2*PI/3,-2*PI/3])bead([[0,y0,z],[sin(t)*.033,y0+cos(t)*.033,z]],.0032,chrome)
 }else if(glt||volvo){
  const y=glt?.621:.617,b=glt?.849:.654,h=glt?.208:.222
  const band=grille({y,bottom:b,upper:b+(volvo?.041:.009),h,frame:glt?charcoal:chrome,
   vertical:glt?13:25,horizontal:glt?3:0,material:glt?graphite:chrome,gauge:glt?.006:.005,
   depth:.031,border:glt?.011:.014,r:volvo?.021:.012})
  // The bevel on the diagonal ends on the frame and passes behind the
  // enamel plaque. A bright solid rod made the bar look like a handle.
  grid(span(0,1,26,t=>[[-.009,.025],[-.007,.032],[.007,.032],[.009,.025]]
   .map(([dy,d])=>band(t,mix(.952,.048,t)+dy/h,d))),chrome)
  const z=band(.5,.5,.038)[2],angle=Math.atan(p.rake)
  const badge=(a,b,c,dist,m)=>block(0,y+dist*sin(angle),z-dist*cos(angle),a,b,c,m,.004).rotation.x=angle
  badge(.103,.061,.019,-.005,charcoal)
  badge(.098,.056,.011,.004,chrome)
  badge(.091,.048,.008,.009,std(0x14294e,.29,.34))
  emblem('VOLVO',0,y+.014*sin(angle),z-.014*cos(angle),.081,.021,true,angle)
 }else if(omega){
  grille({y:.532,bottom:.668,upper:.782,h:.116,r:.014,border:.013,frame:paint,vertical:18,horizontal:1,material:graphite,gauge:.005})
  opel(.646,.014,.036)
 }else if(ascona){
  grille({y:.619,bottom:.907,upper:1.001,h:.224,r:.022,border:.008,frame:chrome,
   vertical:14,horizontal:6,material:graphite,gauge:.0055})
  opel(.619,.032,.051)
 }else if(granada){
  grille({y:.628,bottom:.942,upper:.982,h:.213,r:.014,border:.014,frame:paint,horizontal:2,material:paint,gauge:.034})
  ford(.628,.029)
 }else if(sierra){
  grille({y:.517,bottom:.503,upper:.516,h:.035,frame:paint,r:.014,border:.005,depth:.016})
  ford(.606,.011)
 }
 return {front:frontLight,high:highLight}
}
