// Fitted from the front and oblique views in docs/fronter.md. Coordinates
// are metres in the axle frame. 'join' is the distance behind the bumper
// where the two wings meet the nose. 'fold' runs from that seam to the cowl.
// A lamp has bottom/top heights, inner and outer edges at the bottom/top,
// and the fraction of the rounded corner covered by its indicator.
export const frontProfiles={
 1036:{join:.275,fold:[.292,.51],turn:.68,setback:.084,rake:.093,bow:.030,lip:.719,
  lamp:[.539,.693,.333,.338,.715,.697,.76],bumper:[.186,.495,.449,.050],plate:.396},
 1089:{join:.296,fold:[.365,.516],turn:.647,setback:.109,rake:.32,bow:.055,lip:.710,
  lamp:[.508,.681,.275,.378,.713,.685,.85],bumper:[.184,.490,.454,.056],plate:.391},
 360:{join:.259,fold:[.443,.456],turn:.683,setback:.117,rake:.155,bow:.025,lip:.749,
  lamp:[.529,.715,.444,.447,.737,.707,.67],bumper:[.174,.479,.409,.097],plate:.276},
 1201:{join:.265,fold:[.376,.482],turn:.685,setback:.104,rake:.107,bow:.028,lip:.748,
  lamp:[.518,.711,.366,.398,.728,.697,.71],bumper:[.185,.499,.446,.065],plate:.388},
 1300:{join:.306,fold:[.421,.53],turn:.691,setback:.104,rake:.331,bow:.066,lip:.721,
  lamp:[.479,.674,.367,.499,.734,.725,.89],bumper:[.152,.463,.422,.067],plate:.324},
 1079:{join:.240,fold:[.507,.564],turn:.685,setback:.124,rake:.035,bow:.032,lip:.762,
  lamp:[.535,.712,.476,.512,.763,.747,.64],bumper:[.202,.492,.441,.069],plate:.387},
 1083:{join:.252,fold:[.511,.621],turn:.726,setback:.131,rake:.072,bow:.019,lip:.769,
  lamp:[.530,.723,.492,.504,.785,.767,.71],bumper:[.19,.505,.444,.07],plate:.391},
 960:{join:.29,fold:[.343,.499],turn:.714,setback:.083,rake:.21,bow:.048,lip:.741,
  lamp:[.557,.706,.344,.362,.724,.711,.845],bumper:[.172,.506,.472,.036],plate:.406}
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
 const [lo,hi,inner,innerTop,outer,outerTop,wrap]=p.lamp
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
 const hood=(x,t)=>{
  const [a,y,z]=skin(x,lip(x)),[b,h]=cap(f,x/end)
  return [mix(a,b,t),mix(y,h,t)+.004*sin(t*PI)*(1-bend(x)),mix(z,f,t)]
 }
 grid(along.map(x=>[
  skin(x,deck-.022),skin(x,deck+.004),skin(x,low),
  skin(x,lip(x)-.019),skin(x,lip(x)-.006,-.001),...span(0,1,8,t=>hood(x,t))
 ]),paint)
 // Bonnet shut line, turn-down onto the wings, two raised pressings.
 bead(along.map(x=>skin(x,lip(x)-.012,.002)),.0025)
 for(const s of sides){
  const fold=(t,d=0)=>hood(s*(mix(p.fold[0],end*p.fold[0]/half(f),t)+d),t)
  grid(span(0,1,10,t=>(s>0?[-.007,-.025,-.053]:[-.053,-.025,-.007]).map((d,i)=>{
   const [x,y,z]=fold(t,d)
   return [x,y+(i===1?.005:.0006),z]
  })),paint)
  bead(span(0,1,12,t=>hood(s*mix(turn+.012,.968*end,t),t)),.0035)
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
 if(!volvo)rail(rub,rubHeight,0,charcoal)
 if(ascona||granada||volvo||benz)rail(rub+rubHeight*.41,old?.015:.009,volvo?.006:-.002,chrome)
 if(sierra)rail(rub+.009,.006,-.002,silver)
 // An edge rolled back into the apron, rather than a second wide bumper.
 if(!old)bumperPart([[base+.004,apron+.027,-.053],[base+.009,apron+.017,-.047],
  [base+.018,apron+.011,-.040],[base+.022,apron+.014,-.04]],omega?paint:charcoal)
 if(granada)for(const s of sides)block(s*.595,rub,front+.0415,.068,.146,.083,charcoal,.014)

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
 const inset=(x,y,width,height,d,m,bevel=.007,taper=0)=>{
  const n=width>.35?32:10
  // Parametrise across the actual aperture, including the lower corners.
  return grid(span(0,1,6,v=>span(1,0,n,u=>{
   const dx=(u-.5)*(width-taper*(1-v))
   const dy=(v-.5)*(height-2*bevel*unit(1-min(u,1-u)*n))
   return onApron(x+dx,y+dy,d)
  })),m)
 }
 const intake=(x,y,width,height,divs,horiz,m=charcoal)=>{
  inset(x,y,width,height,.0035,m)
  inset(x,y,width-.017,height-.014,.006,gap)
  for(let i=1;i<=divs;i++){
   const t=i/(divs+1)-.5
   inset(x+(horiz?0:t*width),y+(horiz?t*height:0),
    horiz?width-.022:.017,horiz?.005:height-.012,.009,horiz?steel:beltMat,.001)
  }
 }
 if(bmw){
  intake(0,.282,.798,.111,2,true)
  for(const s of sides)intake(s*.465,.286,.101,.105,1,true)
 }else if(sierra)intake(0,.278,.812,.094,4,false)
 else if(benz)intake(0,.257,1.165,.082,3,true,cladding)
 else if(omega){
  intake(0,.301,1.081,.134,2,false,paint)
  for(const s of sides)intake(s*.424,.218,.213,.038,0,false,paint)
 }else if(granada)intake(0,.278,.745,.06,1,true)
 else if(volvo)intake(0,.258,.994,.094,2,false,paint)
 if(glt||bmw||omega||volvo)for(const s of sides){
  const [x,y,a,h]=glt?[.568,.27,.19,.084]:omega?[.692,.3,.168,.096]:
    bmw?[.636,.285,.17,.085]:[.622,.27,.187,.073]
  inset(s*x,y,a+.035,h+.026,.004,charcoal,.01)
  inset(s*x,y,a+.015,h+.011,.007,steel,.007)
  inset(s*x,y,a,h,.0095,ctx.fog||silver,.006)
 }
 const backing=glt?.064:blade
 block(0,p.plate,front+backing+.048,.508,.128,.11,charcoal,.009)
 plate(0,p.plate,front+backing-.011,0,true)

 // A strip of lens glass shares the same corner as the stamped opening.
 // UVs run from the grille to the wing on either side. This also keeps
 // the salt line at the bottom when the lens sweeps round onto the side.
 const window=(s,left,right,bottom,upper,out,m,n=14)=>{
  const at=(t,v)=>{
   const x=mix(left(v),right(v),t),y=mix(bottom,upper,v)
   return skin(s*x,y,out+.0024*sin(t*PI)*sin(v*PI))
  }
  const o=grid(span(0,1,8,v=>span(s>0?1:0,s>0?0:1,n,t=>at(t,v))),m)
  if(s>0){
   const uv=o.geometry.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i))
  }
  return at
 }
 const inside=v=>mix(inner,innerTop,sierra?1-Math.sqrt(1-v*v):omega?v**1.66:v)
 const divider=v=>mix(outer,outerTop,v)
 const outside=v=>turn+(end-turn)*(wrap-.114*v*v-.045*(1-v)**4)
 const height=hi-lo
 let frontLight,highLight
 for(const s of sides){
  const turnLens=signals[s>0?1:0]
  window(s,v=>inside(v)-.011,v=>outside(v)+.009,lo-.01,hi+.01,.011,gap,32)
  // Body-colour landing below the cover. The end cap doubles back to
  // meet the wing, closing off the cavity in a side-on view.
  const seal=(v,t)=>skin(s*mix(inside(v)-.01,outside(v)+.008,t),lo+height*v,.017)
  for(const v of [0,1])bead(span(0,1,26,t=>seal(v,t)),.005,charcoal)
  for(const edge of [inside,outside]){
   grid(span(0,1,10,v=>[.022,.011,-.002].map(d=>skin(s*edge(v),lo+height*v,d))),charcoal)
  }
  window(s,v=>divider(v)+.004,v=>outside(v)-.004,lo+.003,hi-.003,.021,turnLens,22)
  bead(span(0,1,9,v=>skin(s*divider(v),lo+height*v,.022)),.004,charcoal)
  if(bmw){
   // Projector and high beam within one rectangular surround. Both faces
   // are curved onto the same backplate instead of axis-aligned cylinders.
   for(const [x,m] of [[.425,driving],[.613,headlamp]]){
    const at=(r,a,d)=>skin(s*(x+r*cos(a)),low+r*sin(a),d)
    const frame=(rows,col)=>grid(span(0,PI*2,32,a=>rows.map(([r,d])=>at(r,a,d))),col)
    frame([[.079,.009],[.075,.016],[.068,.022],[.064,.021]],steel)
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
   for(const v of [.043,.959])bead(span(0,1,15,t=>skin(s*mix(inside(v),divider(v),t),lo+v*height,.025)),.0028,steel)
  }else{
   // One H4 reflector or two distinct chambers under a common cover.
   const two=benz||volvo||omega
   const split=v=>mix(inside(v),divider(v),benz?.396:volvo?.426:omega?.416:.5)
   if(two){
    const high=window(s,v=>inside(v)+.004,v=>split(v)-.002,lo+.004,hi-.004,.021,driving)
    const main=window(s,v=>split(v)+.002,v=>divider(v)-.003,lo+.004,hi-.004,.021,headlamp)
    if(s===1){frontLight=main(.5,.5);highLight=high(.5,.5)}
   }else{
    const main=window(s,v=>inside(v)+.004,v=>divider(v)-.003,lo+.004,hi-.004,.021,headlamp,24)
    if(s===1)frontLight=highLight=main(.5,.5)
   }
   if(glt||volvo){
    const a=inner+.034,b=outer-.02
    const arm=(t,h,d)=>skin(s*mix(a,b,t),lo+h,d)
    bead([arm(.15,-.024,.014),arm(.15,-.02,.039),arm(.47,.016,.038)],.0055,charcoal)
    bead(span(0,1,12,t=>arm(t,.012+.005*t,.039)),.007,charcoal)
    bead(span(.09,.91,9,t=>arm(t,.016+.005*t,.045)),.002,steel)
   }
  }
 }

 // Open grilles fitted to the same swept surface as the reflector rims.
 // Coordinate k follows the perimeter of one rounded rectangle. Each ring
 // first turns out of the pressing and then back into the radiator recess.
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
  const ring=Array.from({length:4},(_,k)=>{
   const path=span(0,1,7)
   if(k%2===0)path.push(...span(1,2,16).slice(1,-1))
   return path.map(j=>[[0,0],[.002,depth-.005],
   [border*.43,depth],[border,depth-.002],[border+.002,.009]].map(([a,z])=>edge(k,j,a,z)))
  }).flat()
  grid([...ring,ring[0]],frame)
  const band=(u,v,d)=>guard(cx+(u-.5)*(mix(bottom,upper,v)-border),v,d)
  const margin=border*.99/h
  grid(span(margin*.64,1-margin*.64,10,v=>span(0,1,28,u=>band(u,v,.011))),gap)
  for(let j=1;j<=vertical;j++){
   const u=j/(vertical+1),b=gauge/bottom
   grid(span(margin,1-margin,5,v=>[band(u-b/2,v,.010),band(u-b/2,v,depth-.006),
    band(u+b/2,v,depth-.005),band(u+b/2,v,.01)]),material)
  }
  for(let j=1;j<=horizontal;j++){
   const v=mix(margin,1-margin,j/(horizontal+1)),b=gauge/h
   grid(span(.009,.991,28,u=>[band(u,v-b/2,.009),band(u,v-b/2,depth-.004),
    band(u,v+b/2,depth-.003),band(u,v+b/2,.009)]),material)
  }
  return band
 }

 // Badges are fixed to their supporting surface, including the small
 // enamel roundel on the sloping leading edge of the E36 bonnet.
 const opel=(y,d,r)=>{
  const z=skin(0,y,d)[2]
  block(0,y,z+.013,r*1.1,r*1.23,.027,charcoal,.013)
  mesh(body,new T.CircleGeometry(r,32),charcoal,0,y,z-.001).rotation.y=PI
  mesh(body,new T.TorusGeometry(r,.005,5,36),bright,0,y,z-.004)
  grid([[[-1.45,.21],[.28,.21],[.067,0],[1.43,-.029]],
   [[-1.43,.029],[-.067,0],[-.28,-.21],[1.45,-.21]]].map(row=>row.map(([u,v])=>[u*r,y+r*v,z-.011])),chrome)
 }
 const ford=(y,d)=>{
  const z=skin(0,y,d)[2]
  const blue=std(0x112e5b,.24,.51),angle=Math.atan(p.rake)
  for(const [r,d,m] of [[.077,0,bright],[.07,-.005,blue]]){
   const o=mesh(body,new T.CylinderGeometry(r,r,.012,40),m,0,y-d*sin(angle),z+d*cos(angle))
   o.rotation.x=PI/2+angle;o.scale.z=.409
  }
  emblem('Ford',0,y+.012*sin(angle),z-.012*cos(angle),.099,.039,true,angle)
 }
 if(bmw){
  for(const s of sides)grille({cx:s*.143,y:low-.002,bottom:.263,upper:.273,h:.158,r:.038,border:.011,
   frame:chrome,vertical:9,material:charcoal,gauge:.009})
  const at=(x,y,raise)=>{
   const t=.32+y/(f-skin(0,lip(0))[2]),[u,h,z]=hood(x,t)
   return [u,h+raise,z]
  }
  grid(span(0,PI*2,32,a=>[[.042,-.002],[.042,.003],[.038,.006],[.037,.005]]
   .map(([r,d])=>at(cos(a)*r,sin(a)*r,d))),chrome)
  const blue=std(0x285990,.27,.42,{side:T.DoubleSide})
  for(let k=0;k<4;k++)grid(span(k*PI/2,(k+1)*PI/2,8,a=>[at(0,0,.005),at(.026*cos(a),.026*sin(a),.005)]),k%2?blue:silver)
  grid(span(0,2*PI,32,a=>[.026,.038].map(r=>at(r*cos(a),r*sin(a),.005))),charcoal)
 }else if(benz){
  const y=.636,h=.281
  const base=grille({y,bottom:.692,upper:.768,h,r:.027,border:.021,depth:.039,bulge:.013,
   frame:chrome,vertical:22,horizontal:10,material:charcoal,gauge:.006})
  for(const v of [.265,.497,.73])bead(span(.014,.986,22,u=>base(u,v,.037)),.0036,chrome)
  bead([base(.5,.05,.037),base(.5,.962,.037)],.0052,chrome)
  // The mascot pivots on a plinth behind the top of the radiator shell.
  const [x,hy,z]=hood(0,.193)
  block(x,hy+.003,z,.057,.017,.054,bright,.008)
  bead([[0,hy,z],[0,hy+.037,z]],.005,chrome)
  const y0=hy+.063
  mesh(body,new T.TorusGeometry(.033,.0028,6,32),bright,0,y0,z)
  for(const t of [0,2*PI/3,-2*PI/3])bead([[0,y0,z],[sin(t)*.033,y0+cos(t)*.033,z]],.0032,chrome)
 }else if(glt||volvo){
  const y=glt?.62:.614,b=glt?.856:.652,h=glt?.201:.219
  const band=grille({y,bottom:b,upper:b+(volvo?.032:0),h,frame:glt?charcoal:chrome,
   vertical:glt?13:25,horizontal:glt?3:0,material:glt?steel:chrome,gauge:glt?.0075:.006,
   depth:.031,border:.013,r:volvo?.024:.01})
  bead(span(.014,.986,22,t=>band(t,mix(.938,.062,t),.033)),.01,chrome)
  const z=band(.5,.5,.038)[2]
  block(0,y,z,.101,.072,.016,chrome,.006)
  block(0,y,z-.009,.093,.06,.009,std(0x14294e,.29,.34),.004)
  emblem('VOLVO',0,y,z-.015,.084,.023,true)
 }else if(omega){
  grille({y:.528,bottom:.652,upper:.774,h:.121,r:.012,border:.017,frame:paint,horizontal:2,material:charcoal,gauge:.005})
  opel(.647,.027,.038)
 }else if(ascona){
  grille({y:.616,bottom:.893,upper:1.006,h:.219,r:.027,border:.009,frame:chrome,
   vertical:14,horizontal:6,material:silver,gauge:.006})
  opel(.616,.033,.055)
 }else if(granada){
  grille({y:.621,bottom:.935,upper:.981,h:.212,border:.018,frame:paint,horizontal:2,material:paint,gauge:.03})
  ford(.621,.028)
 }else if(sierra){
  grille({y:.513,bottom:.516,h:.037,frame:charcoal,r:.011,border:.004,depth:.013})
  ford(.604,.009)
 }
 return {front:frontLight,high:highLight}
}
