import {lensPlaces} from './lampglass.js'

// Rear elevations, in metres in the axle frame. See docs/bakpartier.md.
// lamp = sill, head, inner edge at sill and head, depth around the wing.
// bar = bottom and top of bumper, centre of rub strip, strip height.
// cells = circuit, inner/outer fractions and bottom/top fractions on the face.
// 'both' is a common tail/stop bulb. Reflectors and fog lenses stay dark.
export const rearProfiles={
 1036:{apron:.226,lamp:[.667,.847,.402,.471,.162],bar:[.255,.604,.467,.064],plate:.742,pipe:-.502,
  cells:[['fog',0,.316,0,.34],['rear',.316,.64,0,.34],['brake',.64,1,0,.34],
   ['reflector',0,.316,.34,.66],['reflector',.316,.64,.34,.66],['reflector',.64,1,.34,.66],['reverse',0,.37,.66,1],['turn',.37,1,.66,1]]},
 1089:{apron:.252,lamp:[.587,.741,.356,.36,.158],bar:[.308,.551,.412,.036],plate:.66,pipe:-.502,
  cells:[['brake',0,.285,0,1],['reverse',.285,.435,0,1],['reflector',.435,.56,0,1],
   ['rear',.56,.83,0,1],['turn',.83,1,0,1]]},
 360:{apron:.251,lamp:[.566,.708,.317,.318,.074],bar:[.295,.522,.413,.085],plate:.636,pipe:-.513,
  cells:[['rear',0,.306,0,.48],['reflector',.306,.55,0,.48],['rear',.55,.846,0,.48],
   ['fog',0,.306,.48,1],['reverse',.306,.55,.48,1],['brake',.55,.846,.48,1],['turn',.846,1,0,1]]},
 1201:{apron:.241,lamp:[.617,.75,.286,.289,.148],bar:[.276,.545,.493,.044],plate:.671,pipe:-.53,
  cells:[['fog',0,.205,0,1],['reverse',.205,.36,0,1],['rear',.36,.56,0,1],
   ['brake',.56,.74,0,1],['turn',.74,1,0,1]]},
 1300:{apron:.208,lamp:[.558,.877,.63,.621,.103],bar:[.222,.517,.461,.068],plate:.706,pipe:-.372,
  cells:[['reverse',0,1,0,.132],['fog',0,1,.132,.365],['rear',0,1,.365,.56],
   ['turn',0,1,.56,.765],['brake',0,1,.765,1]]},
 1079:{apron:.284,lamp:[.565,.679,.316,.319,0],bar:[.415,.519,.467,.068],plate:.611,pipe:-.275,
  cells:[['reverse',0,.205,0,1],['reflector',.205,.44,0,1],['both',.44,.765,0,1],['turn',.765,1,0,1]]},
 1083:{apron:.287,lamp:[.6,.731,.296,.298,.123],bar:[.407,.55,.479,.074],plate:.637,pipe:-.34,
  cells:[['fog',0,.188,0,1],['reverse',.188,.30,0,1],['reflector',.30,.395,0,1],
   ['both',.395,.74,0,1],['turn',.74,1,0,1]]},
 960:{apron:.218,lamp:[.653,.873,.358,.36,.222],bar:[.246,.544,.431,.039],plate:.759,pipe:.602,
  cells:[['fog',0,.62,0,.35],['brake',.62,1,0,.35],['reverse',0,.62,.35,.66],
   ['turn',.62,1,.35,.66],['rear',0,.62,.66,1],['rear',.62,1,.66,1]]}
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
 const {r,side,cap,half,top,windshield,strip,block,pipe,seal,cladding,steel,charcoal}=shell
 const p=rearProfiles[model],{lamp:[low,high,inner,upper,wrap],bar:[base,lip,rub,rubH],plate:py}=p
 const bmw=model===1036,sierra=model===1089,glt=model===360,benz=model===1201,
  omega=model===1300,ascona=model===1079,granada=model===1083,volvo=model===960,old=ascona||granada
 const w=spec.width/2,rear=spec.length-spec.nose,deck=top(r),height=high-low
 const disk=(x,y,z,rad,m,d=.009)=>{
  const o=cyl(body,x,y,z,rad,d,m,32)
  o.rotation.x=PI/2
  return o
 }
 const rim=(x,y,z,rad,gauge)=>mesh(body,new T.TorusGeometry(rad,gauge,6,40),bright,x,y,z)
 // Pull the painted skin in behind the plate. The flat floor receives both
 // the frame and its two illuminators. The shoulders blend into the deck.
 const depth=old?.008:glt||sierra?.014:.036
 const recess=(x,y)=>smooth((.328-abs(x)-max(0,py-y)*.17)/.054)*smooth((.106-abs(y-py))/.033)
 const face=(x,y,out=0)=>[x,y,r+.011*(1-(x/w)**2)*unit((deck-y)/.052)-depth*recess(x,y)+out]
 const wallY=[p.apron,.31,.38,lip,...span(py-.123,py+.12,20),low,high,deck-.024]
 const levels=[...new Set(wallY)].filter(y=>y<deck-.009).sort((a,b)=>a-b)
 const xs=span(-1,1,gpu?72:48)
 strip([...levels.map(y=>xs.map(u=>{
  const [x]=side(1,r,y)
  const pt=face(x*u,y)
  pt[2]=mix(pt[2],r,abs(u)**18)
  return pt
 })),xs.map(u=>cap(r,u))])
 // One continuous bumper profile, including the corners and side returns.
 // Fit the ends to the wings instead of terminating a box across the body.
 const bumper=(s,q,y,out=0)=>{
  const extra=old?.015:.006,edge=w-.003,rad=old?.118:.179
  if(q<=1)return [s*q*(edge-rad),y,rear-extra+out-.009*q*q]
  if(q<=2){
   const a=(q-1)*PI/2
   return [s*(edge-rad+(rad+out)*sin(a)),y,rear-extra-.009-rad+(rad+out)*cos(a)]
  }
  const z=mix(rear-extra-.009-rad,spec.base/2+spec.arch+.043,q-2)
  return [s*(edge+out-.005*(q-2)),y,z]
 }
 const steps=[...span(0,1,9),...span(1,2,12).slice(1),...span(2,3,7).slice(1)]
 const bevel=old?.013:.031
 for(const s of sides){
  const rail=(section,m)=>{
   const path=steps.map(q=>section.map(([y,d])=>bumper(s,q,y,d)))
   strip(s>0?path.reverse():path,m)
  }
  rail([[base+.012,-.091],[base,-bevel],[base+.009,-.008],[base+bevel,-.003],
   [lip-bevel,-.003],[lip-.012,-.006],[lip,-bevel],[lip-.005,r-rear-.023]],old?bright:glt?paint:cladding)
  rail([[rub-rubH*.5,-.005],[rub-rubH*.45,.001],[rub-rubH*.34,.006],
   [rub+rubH*.36,.006],[rub+rubH*.47,.003],[rub+rubH*.5,-.005]],volvo?paint:mould)
  if(benz||volvo||sierra)rail([[lip-.032,-.004],[lip-.027,.001],[lip-.022,-.004]],sierra?rubber:bright)
  if(granada)block(s*.514,.478,rear-.025,.083,.167,.063,mould,.018)
 }
 // Rolled lower apron. Leave a dark opening under the bumper for the pipes.
 const skirt=p.apron
 strip(span(-1,1,34,u=>{
  const z=r-.04*u**6
  return [[u*(w-.142),skirt-.006,z-.057],[u*(w-.119),skirt+.001,z+.008],
   [u*(w-.083),mix(skirt,base,.78),z+.036],[u*(w-.066),base+.021,z+.024]]
 }),bmw||benz?cladding:paint)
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
  const edge=v=>mix(inner,upper,v)+round(v,.014)+(bmw?.015*smooth((v-.78)/.22):volvo?.043*smooth((v-.8)/.2):0)
  const field=(u,v,d=0)=>{
   const y=low+height*v
   const x0=edge(v),x1=wrap?side(1,r,y)[0]-.022:.716-round(v,.019)
   let x=mix(x0,x1,u)
   // On the 960 the boot seam cuts diagonally through all three rows.
   if(volvo){
    const seam=.615+.076*v
    x=u<.62?mix(x0,seam,u/.62):mix(seam,x1,(u-.62)/.38)
   }
   const z=r+.027+.006*sin(PI*min(1,u))-.007*v
   if(u<=1||!wrap)return [s*x,y,z+d]
   const q=u-1
   if(q<.5){
    const a=PI*q
    return [s*(x1+(.029+d)*sin(a)),y,r+(z-r+d)*cos(a)]
   }
   const reach=wrap-round(v,.018)-(bmw||omega?.022*v:.006*v)
   return side(s,r-(q-.5)*2*reach,y,d+.007)
  }
  // Sample the rolled rim with more stations than the flat portions.
  const path=(a,b,n)=>b===1&&wrap?[...span(a,b,n),...span(1,1.5,6).slice(1),1.68,1.85,2]:span(a,b,n)
  const rows=(us,vs,fn)=>vs.map(v=>(s<0?[...us].reverse():us).map(u=>fn(u,v)))
  const frame=path(0,1,18)
  const pad=.008/height
  const gasket=(u,v,d)=>{
   const pt=field(u,v,d)
   pt[0]+=s*(u===0?-.007:!wrap&&u===1?.007:0)
   if(u===2)pt[2]-=.006
   return pt
  }
  const across=span(-pad,1+pad,12)
  strip(rows(frame,across,(u,v)=>gasket(u,v,-.003)),gap)
  for(const v of [-pad,1+pad])strip(frame.map(u=>[gasket(u,v,-.003),gasket(u,v,-.034)]),gap)
  for(const u of [0,frame.at(-1)])strip(across.map(v=>[gasket(u,v,-.003),gasket(u,v,-.034)]),gap)
  for(const [key,a,b,l,h] of p.cells){
   const m=key==='turn'?indicators[s>0?1:0]:materials[key]
   const us=path(a,b,max(4,Math.ceil(14*(b-a))))
   const vs=span(l,h,benz?24:gpu?8:4)
   const point=(u,v)=>{
    const near=unit(min((u-a)*.36,(us.at(-1)-u)*.36,(v-l)*height,(h-v)*height)/.009)
    const bevel=.0015+(1-near)*.0015
    const du=u===a?.004:u===b&&b!==1?-.004:u===us.at(-1)?-.004:0
    const dv=v===l?bevel/height:v===h?-bevel/height:0
    const rib=benz?.005*(1-cos(10*PI*v)):0
    return field(u+du,v+dv,.003+near*.004+rib)
   }
   const glass=loft(body,rows(us,vs,point),m)
   lensPlaces(glass,false)
   if(s>0&&key!=='fog'&&key!=='reflector'){
    const mid=point((a+b)*.5,(l+h)*.5)
    if(key==='both'){coords.rear=coords.brake=mid;coords.combined=true}
    else coords[key]=mid
   }
  }
  if(benz||granada){
   // Dirt-shedding ledges on the W201, two fine grooves on the Granada.
   const grooves=benz?[.2,.4,.6,.8]:[1/3,2/3]
   for(const v of grooves)pipe(frame.map(u=>field(u,v,.008)),benz?.003:.0022,charcoal)
  }
 }
 // Follow the lid opening up from the sill. On the 960 a pair of lamp
 // halves moves with the boot lid, separated from the fixed wing lights.
 const join=high+.014
 const crease=(x0,x1,y)=>seal(span(x0,x1,26,x=>face(x,y,.002)))
 const atDeck=u=>cap(r,u)
 for(const s of sides){
  const upperX=half(r)*.847
  if(volvo){
   const seam=y=>s*(.615+.076*(y-low)/height)
   seal([face(s*.573,lip+.03),face(seam(low),low-.009)])
   seal([face(seam(high),high+.009),atDeck(s*.847)])
   pipe(span(low-.006,high+.006,15,y=>[seam(y),y,r+.035-.007*(y-low)/height]),.0038,gap)
  }else if(bmw||omega){
   const z=s*(inner-.018)
   seal([face(z,low-.014),face(z,low),face(s*(upper-.014),high-.012),
    face(s*(upper+.013),join),face(s*(upperX-.008),join),atDeck(s*.847)])
  }else seal([face(s*upperX,join+.007),atDeck(s*.847)])
  if(granada)block(s*.544,low-.021,r+.013,.489,.024,.027,mould,.004)
 }
 if(bmw||omega)crease(-inner+.019,inner-.019,low-.014)
 else if(volvo)crease(-.575,.575,lip+.03)
 else crease(-half(r)*.847,half(r)*.847,join)
 if(glt||sierra||benz)block(0,join,r+.015,half(r)*1.74,glt?.026:.018,.022,mould,.005)
 const pz=r+.016-depth
 if(glt)block(0,py,pz-.008,.622,.154,.014,mould,.008)
 plate(0,py,pz)
 if(bmw||volvo||omega){
  block(0,py+.095,r+.013,omega?.665:volvo?.684:.542,omega?.044:.032,.046,omega?mould:paint,.009)
  block(0,py+.076,r+.019,.487,.012,.02,mould,.004)
 }
 const below=old||sierra
 for(const x of ascona?[0]:[-.148,.148]){
  const y=below?lip+.008:py+.07,z=below?rear-.049:pz+.012
  block(x,y,z,.067,.018,.036,mould,.006)
  block(x,y+(below?.005:-.005),z+.017,.044,.008,.006,bright,.002)
 }
 const lock=(x,y,z)=>{
  disk(x,y,z,.019,mould)
  disk(x,y,z+.004,.014,bright)
  block(x,y,z+.009,.003,.014,.003,gap,.001)
 }
 const label=(text,x,y,width,h=.032)=>emblem(text,...face(x,y,.003),width,h)
 if(bmw){
  const y=.904,z=r+.016
  disk(0,y,z,.042,bright);disk(0,y,z+.005,.038,gap)
  const blue=std(0x3066a1,.26,.36,{side:T.DoubleSide})
  for(let j=0;j<4;j++)mesh(body,new T.CircleGeometry(.026,10,j*PI/2,PI/2),j%2?blue:bright,0,y,z+.011)
  lock(0,py+.097,r+.04)
  label('325i',.535,.899,.177,.034)
 }else if(benz){
  const y=.847,z=r+.019
  rim(0,y,z,.045,.0037)
  for(const a of span(0,4*PI/3,2))pipe([[0,y,z+.003],[.044*sin(a),y+.044*cos(a),z]],.004,bright)
  lock(0,.788,r+.018)
  label('190 E',-.519,.811,.186)
 }else if(sierra||granada){
  const x=granada?.546:.527,y=granada?.796:.807,z=r+.013
  disk(x,y,z,.064,bright).scale.z=.396
  disk(x,y,z+.006,.057,std(0x0b2654,.24,.31)).scale.z=.385
  emblem('Ford',x,y,z+.011,.082,.031)
  lock(0,granada?.718:.787,r+.017)
  label(granada?'GRANADA  2.8i  Ghia':'SIERRA   2.0i GL',-.472,y,granada?.387:.359)
 }else if(glt){
  block(0,.786,r+.019,.061,.092,.03,mould,.008)
  lock(0,.791,r+.035)
  label('VOLVO',-.533,.806,.219,.035)
  label('360 GLT',.489,.803,.271,.039)
  label('INJECTION',.53,.76,.163,.018)
 }else if(omega){
  lock(0,py+.096,r+.039)
  label('OMEGA',-.504,.652,.159,.024)
  label('3000',-.53,.622,.111,.025)
  label('24V',-.435,.622,.058,.021)
  label('OPEL',.504,.622,.123,.026)
 }else if(ascona){
  lock(0,.755,r+.017)
  label('ASCONA  2.0 E',.49,.753,.256,.028)
 }else if(volvo){
  lock(.308,py,r+.017)
  label('VOLVO',-.526,.924,.217,.037)
  label('960',.552,.924,.126,.037)
 }
 if(glt||omega){
  const y=deck+(omega?.126:.088),z=r-.056,m=omega?paint:mould
  for(const x of omega?[-.371,.371]:[-.576,0,.576]){
   const h=y-cap(z,x/half(z))[1]
   block(x,y-h*.5-.006,z,x===0?.033:.062,h+.016,.114,m,.014)
  }
  strip(span(-.713,.713,32,x=>[[-.111,-.016],[-.103,.01],[.045,.031],[.066,.022],[.057,-.004],[-.111,-.016]]
   .map(([a,d])=>[x,y+d-.025*(x/.713)**4,z+a-.046*(x/.713)**2])),m)
 }
 if(!old&&!glt){
  const [x,y,z]=windshield(1,0,.055)
  block(x,y,z-.027,.243,.051,.076,mould,.019)
  // The E36 has 21/5 W outer bulbs and a separate high stop light.
  const centre=bmw?lens(0xac0b05,.037):brakeChamber
  const stop=block(x,y,z+.013,.198,.023,.01,centre,.004)
  stop.userData.noBatch=true;body.userData.stop=stop
 }
 const pipeY=omega?.177:min(.22,p.apron-.023)
 // The rear silencer carries the pipe below the rolled apron.
 block(p.pipe,pipeY+.022,r-.152,omega||bmw?.215:.167,.112,.314,charcoal,.04)
 block(p.pipe,pipeY+.023,r-.011,omega||bmw?.208:.154,.095,.044,charcoal,.016)
 for(const offset of omega||bmw?[-1,1]:[0]){
  const x=p.pipe+offset*(omega?.046:.036)
  if(omega){
   block(x,pipeY,rear-.101,.091,.065,.201,steel,.016)
   block(x,pipeY,rear,.076,.05,.01,gap,.011)
  }else{
   const end=(rad,z)=>span(0,PI*2,gpu?30:14,t=>[x+rad*cos(t),pipeY+rad*sin(t),z])
   strip([end(.034,rear-.221),end(.034,rear-.003),end(.032,rear),end(.028,rear)],steel)
   strip([end(.028,rear),end(.026,rear-.083)],gap)
   disk(x,pipeY,rear-.081,.027,gap,.003)
  }
 }
 body.userData.outlet=new T.Vector3(p.pipe,pipeY,rear)
 return coords
}
