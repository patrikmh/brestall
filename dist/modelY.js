// European Model Y RWD (Standard). Axle midpoint at the origin, +z aft.
// Section heights are photo estimates. See docs/model-y.md for datums.
// Shared with the cockpit, in the same order as winterShapes.bFrame.
export const modelYFrame=[.405,.156,.156]
export function modelY(ctx){
 const {T,body,spec,gpu,loft,mesh,tube,rounded,std,paint,glass,gap,mould,
  red,brakeChamber,backChamber,unlitRed,indicators,signals=indicators,headlamp,driving,plate}=ctx
 const {abs,sin,cos,sqrt,min,max,PI}=Math
 const sides=[-1,1],ax=spec.base/2,w=spec.width/2,rad=spec.rolling
 const front=-spec.nose,rear=front+spec.length,lip=spec.arch
 const mix=(a,b,t)=>a+(b-a)*t,cl=x=>max(0,min(1,x))
 const ease=x=>{const t=cl(x);return t*t*(3-2*t)}
 const span=(a,b,n,f=t=>t)=>Array.from({length:n+1},(_,i)=>f(mix(a,b,i/n)))
 // Cubic sections with limited slopes keep horizontal tangencies at extrema.
 const profile=p=>{
  const slopes=p.slice(1).map(([x,y],i)=>(y-p[i][1])/(x-p[i][0]))
  const d=p.map((_,i)=>{
   const a=slopes[i-1]??slopes[0],b=slopes[i]??a
   return a*b<=0?0:2*a*b/(a+b)
  })
  return x=>{
   let i=0
   while(i<p.length-2&&x>p[i+1][0])i++
   const dx=p[i+1][0]-p[i][0],t=cl((x-p[i][0])/dx)
   return mix(p[i][1],p[i+1][1],ease(t))+dx*t*(1-t)*mix(d[i],-d[i+1],t)
  }
 }
 const shade=(c,r,m)=>std(c,r,m,{side:T.DoubleSide})
 const trim=shade(0x161a21,.58,.05),piano=shade(0x0e1117,.19,.33)
 const slate=shade(0x252a31,.44,.1),lens=shade(0x22242a,.17,.42)
 const mirror=body.userData.wingGlass||shade(0x9dacb6,.12,.7)
 const skin=(rows,m=paint)=>loft(body,rows,m)
 const bead=(pts,r=.0026,m=gap,loop=false)=>tube(body,pts,r,m,loop)
 const block=(...a)=>rounded(body,...a)
 const pane=gpu?glass:shade(0x243749,.24,.2)
 const steps=gpu?34:20,join=1.925
 // Side elevation measurements in docs/model-y.md. Coordinates run from
 // front axle to rear axle. The fixed light starts inside the door skin,
 // just forward of the seam that turns back to clear the wheel arch.
 const start=-.883,end=1.624,frontJoint=-.898,rearJoint=1.262
 const [head,lowWidth,highWidth]=modelYFrame
 const B=t=>mix(spec.bPost,head,t),C=t=>1.177+.027*t
 const leftB=t=>B(t)-mix(lowWidth,highWidth,t)/2,rightB=t=>B(t)+mix(lowWidth,highWidth,t)/2
 // Painted shoulder, high at the rear hips, with a concave door panel.
 // Both skins of each arch finish at the actual tyre opening.
 const belt=profile([[-join,.861],[-1.55,.989],[-1.25,1.006],[-.86,1.022],
  [0,1.063],[.88,1.116],[1.255,1.153],[1.7,1.17],[join,1.166]])
 const hips=z=>ease(1-abs(abs(z)-ax)/.78)
 const sill=z=>.267+.019*ease(abs(z)-.7)+.058*ease((z-1.5)/.425)
 const width=(z,y)=>{
  const h=belt(z),k=hips(z),a=1-k
  const shoulder=ease((abs(z)-1.47)/.455)
  const side=w-.033*a-.03*((y-.812)/.54)**2-.042*ease((.445-y)/.185)
   -.018*ease((y-h+.061)/.062)-mix(.076,.016,shoulder)*ease((y-h+.047)/.05)
   -.032*shoulder*ease((y-h+.236)/.24)
   -.036*a*ease(1-abs(y-.525-.083*z)/.153)+.011*a*ease((y-.64)/.17)
  // The front shoulder carries the lens all the way round to the wing.
  // Take out the door hollow here and leave a smooth land for the tip.
  const corner=w-.023-.027*((y-.565)/.34)**2-.018*ease((y-h+.126)/.126)
  return mix(side,corner,ease((-z-1.568)/(join-1.568)))
 }
 const flank=(s,z,y,d=0)=>[s*(width(z,y)+d),y,z]
 const atBelt=(s,z)=>flank(s,z,belt(z))
 const opening=z=>{
  const k=abs(abs(z)-ax)
  return k>lip+.00001?sill(z):rad+sqrt(max(0,lip*lip-k*k))
 }
 const stations=[-join,...span(-.94,.94,21),join]
 for(const z of [-ax,ax])stations.push(z-lip-.044,z-lip-.002,
  ...span(0,PI,steps,t=>z-lip*cos(t)),z+lip+.002,z+lip+.044)
 stations.sort((a,b)=>a-b)
 const yrow=(h,low)=>[...span(low,h-.076,gpu?10:8),h-.057,h-.036,h-.027,h-.02,h-.015,h-.009,h-.003,h]
 const apron=a=>mix(.256,sill(-join),a**5)
 const inlet=a=>mix(.382+.004*a*a,apron(a),cl((a-.889)/.067)**1.76)
 const brow=a=>.733+.014*a*a+.114*a**4
 // Identical stations along the joint keep the reflection continuous.
 const noseRows=a=>[inlet(a),inlet(a)+.009,.414,.452,.489,.517,.529,.541,.564,.602,.639,
  ...(gpu?[.652,.665]:[]),.671,.678,.685,.697,.713,.733].map(h=>
    h+(brow(a)-.733)*ease((h-.485)/.248))
 for(const s of sides){
  const flankRows=stations.map(z=>(z===-join?noseRows(1):yrow(belt(z),opening(z))).map(y=>flank(s,z,y)))
  skin(flankRows)
  skin(yrow(belt(join),sill(join)).map(y=>[-.036,.036].map(d=>flank(s,join+d,y,-.006))))
  skin(stations.map(z=>{
   const y=opening(z)
   return [flank(s,z,y),flank(s,z,y,-.31),[s*.51,.201,z]]
  }),trim)
  for(const z of [-ax,ax]){
   const arch=(v,r,d)=>flank(s,z+r*cos(v),rad+r*sin(v),d)
   skin(span(0,PI,steps,t=>[[lip,-.017],[lip,.004],[lip+.006,.01],
    [lip+.028,.008],[lip+.042,.003],[lip+.043,-.005]].map(([r,d])=>arch(t,r,d))),trim)
   for(const a of sides)skin(span(0,1,4,t=>[0,.006,.028,.042].map((d,i)=>{
    const p=z+a*(lip+d)
    return flank(s,p,mix(rad,sill(p)-.004,t),[.004,.01,.008,.003][i])
   })),trim)
  }
  skin(span(-ax+lip,ax-lip,20,z=>[[s*.722,.168,z],[s*.818,.182,z],
   [s*.87,.233,z],flank(s,z,sill(z)+.015,.012),flank(s,z,sill(z)+.021,-.005)]),trim)
  // On the software renderer, fit the joint to the actual triangles.
  // A cord along the smooth design surface sinks under the door hollow.
  const parting=(z,y)=>{
   if(gpu)return flank(s,z,y,.001)
   const j=stations.findIndex(v=>v>z),a=flankRows[j-1],b=flankRows[j]
   const t=(z-stations[j-1])/(stations[j]-stations[j-1])
   let x0=mix(a[0][0],b[0][0],t),y0=mix(a[0][1],b[0][1],t)
   for(let i=1;i<a.length;i++)for(let k=i-1;k<=i;k++){
    const x1=mix(a[k][0],b[i][0],t),y1=mix(a[k][1],b[i][1],t)
    if(y>=y0&&y<=y1&&y1>y0)return [mix(x0,x1,(y-y0)/(y1-y0))+s*.001,y,z]
    x0=x1;y0=y1
   }
   return flank(s,z,y,.001)
  }
  // The door parting lines bow forward below the side windows. The rear
  // edge meets the wheel arch trim and then follows it down to the sill.
  for(const [z0,path] of [[frontJoint,[[-.929,.274],[-.953,.667],[-.946,.892]]],
    [B(0),[[B(0)-.071,.274],[B(0)-.089,.498],[B(0)-.061,.841]]],
    [rearJoint,[[ax-lip-.048,.274],[ax-lip-.048,.358],[1.048,.592],
     [1.154,.731],[1.292,.801],[1.334,1.052]]]]){
   const h=belt(z0)
   const zAt=profile([...path.map(([z,y])=>[y,z]),[h,z0]])
   const line=y=>parting(zAt(y),y)
   bead([...span(sill(path[0][0])+.009,h-.085,25,line),...span(h-.08,h,16,line)])
  }
  for(const a of [B(0)-.239,rearJoint-.164]){
   // Tapered flush handles, slightly wider at the thumb end.
   skin(span(-1,1,12,t=>{
    const z=a+t*.098,y=belt(z)-.137+.003*t,h=(.01+.005*ease((t-.09)/.5))*max(0,1-t**12)**.3
    return [flank(s,z,y-h,.003),flank(s,z,y+h,.003)]
   }),piano)
  }
  skin([[-1.092,.853,.042],[-1.071,.85,.046],[-.984,.871,.011]].map(([z,y,h])=>
   [flank(s,z,y,.005),flank(s,z,y+h,.01)]),piano)
  block(...flank(s,-1.071,.876,.011),.014,.025,.023,lens,.006)
 }
 block(0,.216,0,1.54,.128,2.02,trim,.036)
 block(0,.436,0,1.103,.467,4.12,trim,.091)
 // End caps curve in plan and in elevation. The same parametric surface
 // locates the lamp bezels, the lower air intake and the boot seams.
 const fore=profile([[.176,.074],[.256,.018],[.382,.007],[.489,0],[.574,.004],[.671,.007],
  [.678,.009],[.685,.015],[.733,.046],[.865,.122]])
 const aft=profile([[.176,.223],[.301,.122],[.38,.044],[.505,.019],[.604,0],[.647,.007],
  [.834,.078],[.936,.092],[1.05,.086],[1.144,.05],[1.166,.051]])
 const upper=(dir,u)=>dir<0?brow(abs(u)):1.166
 const face=(dir,u,h,d=0)=>{
  const a=abs(u),z=dir*join,end=dir<0?front+fore(h-.066*a**4)+.034*a**4:rear-aft(h)
  const k=sqrt(max(0,1-a**4))*(1-.135*a*a)
  // A shallow scallop below each lamp dies away near the towing eye.
  const crease=dir<0?.015*ease((a-.5)/.34)*ease((1-a)/.093)
   *ease((h-.513-.045*a**4)/.033)*ease((.755-h)/.18):0
  return [width(z,h)*u+(d-crease)*u**5,h,mix(z,end,k)+dir*(d-crease)*k]
 }
 const tip=(dir,u)=>face(dir,u,upper(dir,u))
 const across=[...span(-.96,.96,gpu?56:36),-.999,-.995,-.985,-1,1,.985,.995,.999].sort((a,b)=>a-b)
 const hStep=[.357,.393,.46,.525,.562,.604,.615,.648,.69,.772,.84,.898,.924,.969,1.014,1.052,1.077,1.136,1.156]
 skin(across.map(u=>[...hStep,upper(1,u)].map(y=>face(1,u,y))))
 skin(across.map(u=>{
  const low=mix(.218,sill(join),abs(u)**3)
  return [face(1,u,hStep[0]),face(1,u,mix(hStep[0],low,.46)),face(1,u,low),[u*.645,.176,1.794]]
 }),trim)

 // Standard front. The opening below the plate has a deep centre duct,
 // blanked outer corners and a separate rolled lip over the undertray.
 const half=[...span(0,.889,gpu?32:22),...span(.889,.956,9).slice(1),.964,.974,.984,.991,.996,.999,1]
 const nose=[...half.slice(1).reverse().map(t=>-t),...half]
 skin(nose.map(u=>noseRows(abs(u)).map(y=>face(-1,u,y))))
 const roll=(u,z=-join)=>{
  const at=(drop,d=0)=>z===-join?face(-1,u,apron(abs(u))-drop,d):flank(u,z,sill(z)-drop,d)
  return [at(0),at(.004,.009),at(.015,.012),at(.051,.01),at(.071),[.783*u,.173,max(z,-1.897)]]
 }
 skin(nose.map(u=>roll(u)),trim)
 for(const s of sides){
  const shoe=[-join,-ax-lip-.044,-ax-lip-.002].map(z=>roll(s,z))
  const edge=shoe.at(-1)
  shoe.push(edge.map(([,h,z])=>[s*.764,h,z]))
  skin(shoe,trim)
 }
 const recess=a=>.011+.048*ease((.58-a)/.119)
 const duct=u=>{
  const a=abs(u),h=inlet(a),d=recess(a),b=apron(a),r=min(1,(h-b)/.024)
  return [face(-1,u,h),face(-1,u,h-.003*r,-.006*r),face(-1,u,h-.008*r,-d*r),
   face(-1,u,b+.007*r,-d*r),face(-1,u,b)]
 }
 // The outer plugs roll into the ends of the louvres.
 const ductEdge=half.find(u=>u>=.489)
 skin(nose.filter(u=>abs(u)<=ductEdge).map(duct),gap)
 for(const s of sides)skin(half.filter(u=>u>=ductEdge&&u<=.956).map(u=>duct(s*u)),piano)
 for(const y of [.282,.314,.346]){
  skin(span(-.556,.556,24,u=>[face(-1,u,y-.005,-.061),face(-1,u,y,-.024),
   face(-1,u,y+.004,-.024),face(-1,u,y+.005,-.061)]),trim)
 }
 if(gpu)for(const u of [-.41,-.275,-.138,0,.138,.275,.41])
  skin(span(.261,.38,4,y=>[face(-1,u-.003,y,-.052),face(-1,u+.003,y,-.052)]),trim)
 // Camera in the shadow of the upper return, clear of the plate bracket.
 block(0,.37,front+.036,.048,.031,.048,trim,.011,2)
 mesh(body,new T.CylinderGeometry(.01,.011,.006,16),lens,0,.369,front+.011).rotation.x=-PI/2
 // Follow the lens from the bonnet joint to the point at the wheel arch.
 // Both edges sweep rearwards. The lower one ends just short of the wing.
 const light=(s,t,v,d=0)=>{
  const u=.585+.415*(1-(1-t)**1.65)-(.024-.008*t)*(1-v)
  const depth=.041+.035*ease(t/.78)-.017*ease((t-.893)/.107)
  return face(-1,s*u,brow(u)-(1-v)*depth,d)
 }
 const patch=(dir,s,a,b,lo,hi,d,m,n=18)=>{
  // Winding matters for the single-sided lamp materials.
  const rows=span(a,b,n,t=>{
   const u=s*t
   return span(lo(t),hi(t),3,y=>face(dir,u,y,d))
  })
  return skin(dir*s>0?rows.reverse():rows,m)
 }
 for(const s of sides){
  const optic=(a,b,lo,hi,d,m,n=12)=>{
   const rows=span(a,b,n,t=>span(lo,hi,3,v=>light(s,t,v,d)))
   skin(s<0?rows.reverse():rows,m)
  }
  optic(0,1,0,1,.003,piano,32)
  // Close the glass at the hood and the wing, including grazing views.
  for(const edge of [0,1]){
   skin(span(0,1,32,t=>[light(s,t,edge,-.003),light(s,t,edge,.003)]),piano)
   skin(span(0,1,3,v=>[light(s,edge,v,-.003),light(s,edge,v,.003)]),piano)
  }
  optic(.014,.978,.092,.912,.0045,lens,28)
  optic(.018,.372,.34,.864,.006,headlamp,18)
  optic(.408,.419,.29,.77,.0065,signals[s>0?1:0],3)
  optic(.566,.671,.332,.683,.006,driving,8)
  if(gpu)for(let j=0;j<6;j++){
   const t=.689+.028*j
   optic(t,t+.009,.246,.645,.0065,piano,1)
  }
  bead(span(0,.585,16,t=>face(-1,s*t,brow(t),.0018)),.0021,trim)
  const end=rad+sqrt((lip+.04)**2-(1.741-ax)**2)
  bead(span(0,1,12,t=>{
   const z=mix(-join,-1.741,t)
   return flank(s,z,mix(belt(z),end,t*t),.002)
  }),.002)
  // Deep apron with a recessed European plate and red reflectors.
  const skirt=t=>.554-.01*t*t-.21*ease((t-.715)/.18)
  patch(1,s,0,.917,()=>.298,skirt,.005,trim,36)
  patch(1,s,0,.865,()=>.32,t=>skirt(t)-.029,.009,slate,30)
  patch(1,s,0,.781,()=>.294,()=>.342,.017,gap)
  patch(1,s,0,.459,()=>.273,t=>.337-.06*ease((t-.353)/.106),.023,trim)
  for(const u of [.198,.35])patch(1,s,u,u+.009,()=>.256,()=>.337,.033,slate,2)
  patch(1,s,.506,.728,t=>.49-.013*t,t=>.513-.013*t,.021,unlitRed)
  // The trim between the tail clusters is dark, not an illuminated strip.
  patch(1,s,0,.986,t=>.97-.033*ease((t-.506)/.06)-.056*ease((t-.789)/.053)
   +.169*ease((t-.882)/.113),t=>1.059+.038*t**6,.008,piano,54)
  patch(1,s,0,.688,()=>.979,()=>1.03,.013,lens,22)
  patch(1,s,.694,.893,t=>1.007-.118*ease((t-.78)/.073),
   t=>1.037-.148*ease((t-.822)/.071),.015,red,24)
  patch(1,s,.704,.811,()=>1.039,()=>1.053,.013,brakeChamber)
  patch(1,s,.553,.677,()=>.944,()=>.964,.014,backChamber)
  patch(1,s,.697,.793,()=>.944,()=>.955,.014,indicators[s>0?1:0])
  bead(span(.552,1.059,24,y=>face(1,s*(.677+.018*ease((y-.55)/.46)),y,.002)))
  // The bumper joint turns forward under the pointed end of the lens.
  bead([...span(0,1,11,t=>face(1,s*mix(.905,.999,t),.892-.226*ease(t*1.26),.002)),
   ...span(join,1.814,6,z=>flank(s,z,.666,.002))])
  if(s<0)bead(span(0,1,15,t=>face(1,s*(.939+.038*sin(t*PI)),1.052-.084*t,.012)),.002,piano)
 }
 // Lid lettering follows the curvature of the garnish. Constructed from
 // raised strokes, visible in the chase camera even with no texture atlas.
 const graphite=shade(0x7a828c,.23,.53)
 const marks=[[[0,0,1,0],[.5,0,.5,1]],[[0,0,1,0],[0,.5,1,.5],[0,1,1,1]],
  [[0,0,1,0],[0,0,0,.5],[0,.5,1,.5],[1,.5,1,1],[0,1,1,1]],
  [[0,0,0,1],[0,1,1,1]],[[0,0,1,0],[0,.5,1,.5],[0,.5,0,1],[1,.5,1,1]]]
 marks.forEach((letter,i)=>{
  const at=(x,y)=>face(1,(i-2)*.127+(x-.5)*.068,1.018-.027*y,.017)
  for(const [a,b,c,d] of letter)bead([at(a,b),at(c,d)],.0031,graphite)
 })
 bead(span(0,PI*2,28,t=>face(-1,.497+.04*cos(t),.505+.037*sin(t),.001)),.00115,trim)
 // Back the plate right out to the corners where the bumper curves away.
 block(0,.496,front+.016,.482,.116,.024,mould,.004)
 plate(0,.496,front+.004,0,true)
 plate(0,.426,rear-.013)
 body.userData.classicLights={
  front:light(1,.186,.59,.006),high:light(1,.618,.5,.006),
  rear:face(1,.815,1.007,.015),brake:face(1,.754,1.046,.013),reverse:face(1,.616,.954,.014)
 }
 // Longitudinal crown. Keep the covered roof dark on the exterior, as on
 // the real car. The rear glass cuts into the hatch between the rear rails.
 const base=-1.117,header=-.325,hinge=1.286,deck=1.954
 const crown=profile([[base,1.014],[-.837,1.233],[-.571,1.398],[header,1.521],
  [-.02,1.589],[.356,spec.height],[.65,1.61],[.9,1.578],[1.356,1.467],
  [1.795,1.304],[deck,1.224]])
 const rail=profile([[base,belt(base)],[-.878,1.17],[-.583,1.352],[-.246,1.497],[.105,1.565],
  [.356,1.58],[.683,1.565],[1.012,1.51],[1.374,1.409],[1.623,1.323],[1.814,1.231],[deck,1.166]])
 const railWidth=profile([[base,atBelt(1,base)[0]],[-.85,.754],[-.48,.704],[-.06,.658],
  [.43,.657],[1.062,.667],[1.403,.674],[1.641,.688],[1.801,.708],[deck,atBelt(1,join)[0]]])
 const glassEdge=(s,z)=>[s*railWidth(z),rail(z),min(join,z)]
 const canopy=(z,u)=>{
  const a=abs(u),warp=-.169*(1-ease((z-base)/1.019))+.069*ease((z-.25)/1.06)
  const zz=mix(z,min(join,z),a*a)+warp*(1-a*a)
  return [u*railWidth(z),mix(crown(z),rail(z),a*a),zz]
 }
 const stripe=(z1,z2,n,m)=>skin(span(z1,z2,n,z=>span(-1,1,gpu?24:16,u=>canopy(z,u))),m)
 const frit=(z1,z2,n)=>stripe(z1,z2,n,piano)
 frit(base,base+.043,3)
 stripe(base+.043,header-.047,15,pane)
 frit(header-.047,header,3)
 stripe(header,hinge,18,lens)
 frit(hinge,hinge+.046,3)
 stripe(hinge+.046,deck-.084,18,pane)
 frit(deck-.084,deck,3)
 // The roof liner is opaque. Rear-view mirror, camera pod, screen heater
 // and high-mounted brake light sit under glass.
 skin(span(header,hinge,12,z=>span(-1,1,12,t=>{
  const [x,y,a]=canopy(z,t);return [x,y-.024,a]
 })),trim)
 for(const z of [header,hinge])bead(span(-1,1,21,u=>canopy(z,u)),.004,piano)
 block(0,1.424,-.48,.226,.092,.211,piano,.041,2).rotation.x=-.304
 block(0,1.363,-.391,.227,.064,.032,trim,.014)
 block(0,1.364,-.372,.219,.053,.01,mirror,.005)
 if(gpu)for(let j=0;j<14;j++){
  const z=mix(hinge+.1,deck-.117,j/13)
  skin(span(-.89,.89,15,t=>[z,z+.002].map(a=>{
   const [x,y,v]=canopy(a,t)
   return [x,y-.0015,v]
  })),slate)
 }
 const stopPos=canopy(hinge+.064,0)
 const stop=block(0,stopPos[1]-.012,stopPos[2],.303,.014,.043,brakeChamber,.006)
 stop.rotation.x=.307
 stop.userData.noBatch=true
 body.userData.stop=stop
 // Windshield base curves forward at the centre. The wing's raised blade
 // and the frunk part line end together at the inner tip of each light.
 const bonnet=(dir,t,u)=>{
  const a=abs(u)
  const p=tip(dir,u),q=canopy(dir<0?base:deck,u),z=mix(p[2],q[2],t)
  const edge=mix(dir*join,dir<0?base:join,t)
  const k=mix(atBelt(1,dir*join)[0],railWidth(dir<0?base:deck),t)
  const x=mix(p[0],q[0],t)+u**5*(atBelt(1,edge)[0]-k)
  const h=mix(p[1],q[1],t)+sin(PI*t)*(dir<0?.028+.049*ease((a-.56)/.37):-.014)
  if(dir<0){
   const outside=mix(belt(-join),belt(base),t)+.077*sin(PI*t)
   return [x,h+(belt(edge)-outside)*a**12,z]
  }
  return [x,mix(h,belt(edge),a**12),z]
 }
 skin(span(0,1,16,t=>nose.map(u=>bonnet(-1,t,u))))
 skin(span(0,1,10,t=>across.map(u=>bonnet(1,t,u))))
 bead(span(-1,1,26,u=>canopy(base,u)),.004,piano)
 // Dual swept blades rest along the cowl.
 for(const s of sides){
  const path=span(.03,.86,11,t=>canopy(base+.041+.03*t,s*t))
  bead(path,.008,trim)
  bead([canopy(base+.004,s*.68),canopy(base+.051,s*.407)],.009,piano)
 }
 for(const s of sides){
  bead(span(0,1,32,t=>{
   const [x,y,z]=bonnet(-1,t,s*(.585+.415*t))
   return [x,y+.0012,z-.003*(1-t)**8]
  }),.0021,trim)
  bead(span(0,1,12,t=>bonnet(1,t,s*(.68+.32*t))),.0025)
  const wall=(z,t,d=0)=>{
   const [x,h]=atBelt(s,min(z,join)),[a,b,v]=glassEdge(s,z)
   return [mix(x,a,t)+s*(.019*sin(PI*t)+d),mix(h,b,t),v]
  }
  const strip=(a,b,n,m)=>skin(span(a,b,n,z=>span(0,1,7,t=>wall(z,t))),m)
  strip(base,start,8,paint)
  strip(end,deck,10,paint)
  // The glass boundaries meet exactly at both tips. The fixed light
  // kicks up behind the rear door, independently of the belt itself.
  const gapAt=z=>rail(z)-belt(z)
  const bounds=z=>{
   const high=.052+(gapAt(start)-.07)*ease((-.217-z)/(-.217-start))
   const low=.018+(gapAt(end)-.07)*cl((z-rearJoint)/(end-rearJoint))**2.4
   return [low/gapAt(z),1-high/gapAt(z)]
  }
  const screen=(z,t,d=0)=>{
   const [a,b]=bounds(z)
   return wall(z,mix(a,b,t),d)
  }
  // Sample the painted surround, edge seals and glass at exactly the
  // same stations, even though the tops of the posts are further aft.
  if(s<0)body.userData.beltAnchor=screen(B(.51),.51,-.029)
  const bays=[[()=>start,leftB,pane,25],
    [leftB,rightB,piano,4],[rightB,t=>C(t)-.012,pane,20],
    [t=>C(t)-.012,t=>C(t)+.012,piano,2],[t=>C(t)+.012,()=>end,pane,15]]
  for(const [a,b,m,n] of bays){
   skin(span(0,1,n,u=>span(0,1,9,t=>screen(mix(a(t),b(t),u),t))),m)
  }
  for(const t of [0,1]){
   const at=bays.flatMap(([a,b,,n],i)=>span(a(t),b(t),n).slice(i?1:0))
   const edge=z=>bounds(z)[t]
   const trimEdge=z=>{
    const taper=min(1,(z-start)/.06,(end-z)/.06)
    return cl(edge(z)+(t?.025:-.018)*taper/gapAt(z))
   }
   const band=(a,b,n,m)=>skin(at.map(z=>span(a(z),b(z),n,q=>wall(z,q))),m)
   if(t){
    band(edge,trimEdge,2,piano)
    band(trimEdge,()=>1,3,paint)
   }else{
    band(()=>0,trimEdge,2,paint)
    band(trimEdge,edge,2,piano)
   }
   bead(at.map(z=>screen(z,t)),.005,piano)
  }
  for(const line of [B,C])bead(span(0,1,9,t=>screen(line(t),t,.002)),.003,trim)

  bead(span(base,deck,28,z=>glassEdge(s,z)),.004,piano)
  // Painted pods over a continuous black stalk. Broad, nearly flat rear
  // facets are independent so they can use the yard's live reflection.
  skin(span(start,-.742,6,z=>[screen(z,0,.002),screen(z,.96,.002)]),piano)
  const stem=[screen(-.826,.24,.002),[s*.953,1.042,-.806],[s*.987,1.068,-.783]]
  bead(stem,.025,trim)
  const wingPoint=(t,v,p)=>[s*(.872+.1925*t),1.058+.112*v+.017*t,
    -.689-.057*t+p*(.72+.28*sin(PI*t))]
  const pod=(v,u,m)=>{
   const face=(t,a)=>{
    const k=(1-(2*t-1)**6)**.33
    const h=mix(v,u,a)
    return wingPoint(t,.46+(h-.46)*k,-.153*k*max(0,1-(2*h-1)**2)**.48-.015*k)
   }
   skin(span(0,1,16,t=>span(0,1,5,a=>face(t,a))),m)
  }
  pod(.55,1,paint)
  pod(0,.55,trim)
  skin(span(0,1,16,t=>{
   const k=(1-(2*t-1)**6)**.33
   return [wingPoint(t,.46+.54*k,-.015*k),wingPoint(t,.46-.46*k,-.015*k)]
  }),trim)
  skin(span(.047,.953,12,t=>{
   const k=.416*max(0,1-((t-.5)/.453)**6)**.33
   const back=-.015*(1-(2*t-1)**6)**.33+.003
   return [wingPoint(t,.466-k,back),wingPoint(t,.466+k,back)]
  }),mirror)
 }
 // Dark, low instrument shelf without a driver's binnacle. The wheel pivot
 // is aligned with the shared seatDriver hands and stays live after batching.
 const cloth=shade(0x33353a,.87,.02)
 block(0,.524,0,1.53,.262,2.022,trim,.052)
 block(0,.899,-.783,1.529,.175,.501,trim,.064,2)
 block(0,.947,-.532,1.492,.042,.025,cloth,.011)
 block(0,.973,-.476,.365,.226,.024,piano,.012).rotation.x=-.134
 block(0,.973,-.462,.348,.208,.005,lens,.002).rotation.x=-.134
 block(0,.684,-.091,.244,.194,.692,trim,.051)
 block(0,.803,.207,.237,.074,.318,cloth,.034)
 block(0,.628,.875,1.408,.161,.481,cloth,.046)
 block(0,.925,1.165,1.427,.527,.137,cloth,.046,2).rotation.x=.23
 block(0,1.014,1.597,1.412,.056,.773,trim,.025)
 for(const s of sides){
  const x=s*.39
  block(x,.614,-.041,.498,.135,.502,cloth,.063,2)
  block(x,.923,.223,.48,.596,.132,trim,.059,2).rotation.x=.241
  block(x,.947,.169,.341,.474,.054,cloth,.026).rotation.x=.241
  block(x,1.272,.301,.244,.233,.134,trim,.066,3).rotation.x=.08
  block(x,1.218,1.238,.245,.16,.124,trim,.06,2)
  block(s*.773,.803,.062,.081,.391,1.811,trim,.038)
  block(s*.731,.934,.062,.047,.042,1.789,cloth,.018)
 }
 const column=new T.Group(),rs=new T.Group()
 column.position.set(-.378,1.052,-.366)
 column.rotation.x=-.351
 column.add(rs);body.add(column);body.userData.rs=rs
 mesh(rs,new T.TorusGeometry(.168,.016,7,36),trim)
 rounded(rs,0,0,0,.193,.127,.048,trim,.022,2)
 for(const s of sides)rounded(rs,s*.119,.004,0,.084,.05,.021,piano,.009)
 rounded(rs,0,-.11,0,.051,.115,.022,trim,.01)
 body.userData.outlet=new T.Vector3()
}
