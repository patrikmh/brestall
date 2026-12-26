import {exteriorSteering} from './winterSteering.js'
import {fitGuideLenses} from './winterLenses.js'
import {frontWellHalfWidth} from './chassis.js'

// European Model Y RWD (Standard). Axle midpoint at the origin, +z aft.
// Section heights are photo estimates. See docs/model-y.md for datums.
// Shared with the cockpit, in the same order as winterShapes.bFrame.
export const modelYFrame=[.405,.156,.156]
export function modelY(ctx){
 const {T,body,spec,gpu,loft,mesh,tube,rounded,std,paint,glass,gap,mould,
  red,brakeChamber,backChamber,unlitRed,indicators,signals=indicators,headlamp,driving,plate}=ctx
 const {abs,sin,cos,sqrt,min,max,PI}=Math
 const sides=[-1,1],ax=spec.base/2,w=spec.width/2,rad=spec.rolling
 const well=frontWellHalfWidth(2026,spec)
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
 const pane=glass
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
  // The arch trim stands 10 mm proud of the pressing. Its crest,
  // rather than the bare sheet metal, defines the published width.
  const side=w-.010*k-.033*a-.03*((y-.812)/.54)**2-.042*ease((.445-y)/.185)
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
  skin(stations.map(z=>{
   const y=opening(z)
   // The front liner has a vertical inner wall to clear the shoulder of
   // the turned tyre. The battery tray meets the same wall at its base.
   const wall=abs(z+ax)<=lip+.00001?[s*well,y,z]:flank(s,z,y,-.31)
   return [flank(s,z,y),wall,[s*well,.201,z]]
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
   // Narrow front tongue, a wider thumb pad and a continuous rubber
   // seal. Both ends are rounded in plan, not clipped to a point.
   const shape=[-1,-.988,-.96,-.91,-.82,-.6,-.3,0,.18,.36,.57,.72,.82,.9,.962,.99,1]
   for(const seal of [true,false]){
    const rows=shape.map(t=>{
     const z=a+t*(seal?.099:.096),y=belt(z)-.137+.003*t
     const h=(.009+.006*ease((t-.05)/.55)+(seal?.002:0))*sqrt(max(.025,1-t**16))
     const d=seal?.003:.0055
     return [flank(s,z,y-h,d-.001),flank(s,z,y-.68*h,d),flank(s,z,y+.8*h,d),flank(s,z,y+h,d-.001)]
    })
    skin(s<0?rows.reverse():rows,seal?gap:piano)
   }
  }
  skin([[-1.092,.853,.042],[-1.071,.85,.046],[-.984,.871,.011]].map(([z,y,h])=>
   [flank(s,z,y,.005),flank(s,z,y+h,.01)]),piano)
  block(...flank(s,-1.071,.876,.011),.014,.025,.023,lens,.006)
 }
 block(0,.216,0,1.54,.128,2.02,trim,.036)
 block(0,.436,0,2*(well+.002),.467,4.12,trim,.091)
 // End caps curve in plan and in elevation. The same parametric surface
 // locates the lamp bezels, the lower air intake and the boot seams.
 const fore=profile([[.176,.074],[.256,.018],[.382,.007],[.489,0],[.574,.004],[.671,.007],
  [.678,.009],[.685,.015],[.733,.046],[.865,.122]])
 // The number plate sits in a dark recess below a folded tailgate.
 // A second, sharper crease passes just beneath the outer lamp tips.
 const aft=profile([[.176,.224],[.203,.132],[.27,.086],[.318,.067],[.487,.058],
  [.516,.047],[.547,.022],[.59,.01],[.616,0],[.64,.009],[.81,.056],
  [.883,.057],[.899,.058],[.966,.091],[1.028,.087],[1.059,.086],[1.15,.049],[1.166,.051]])
 // Re-use the exact polyline of the quarter panel at the end of the cap.
 // Extra levels for the tailgate folds must stay on the edge triangles.
 const rearY=yrow(belt(join),sill(join))
 const rimWidth=h=>{
  const i=rearY.findIndex(v=>v>=h)
  if(i<1)return width(join,h)
  const a=rearY[i-1],b=rearY[i]
  return mix(width(join,a),width(join,b),(h-a)/(b-a))
 }
 const upper=(dir,u)=>dir<0?brow(abs(u)):1.166
 const face=(dir,u,h,d=0)=>{
  const a=abs(u),z=dir*join,end=dir<0?front+fore(h-.066*a**4)+.034*a**4:rear-aft(h)
  const k=sqrt(max(0,1-a**4))*(1-.135*a*a)
  // A shallow scallop below each lamp dies away near the towing eye.
  const crease=dir<0?.015*ease((a-.5)/.34)*ease((1-a)/.093)
   *ease((h-.513-.045*a**4)/.033)*ease((.755-h)/.18):0
  const reach=dir<0||a<=.87?width(z,h):mix(width(z,h),rimWidth(h),ease((a-.87)/.13))
  return [reach*u+(d-crease)*u**5,h,mix(z,end,k)+dir*(d-crease)*k]
 }
 const tip=(dir,u)=>face(dir,u,upper(dir,u))
 const aftHalf=[...span(0,.676,gpu?20:14),...span(.69,.961,gpu?30:19),.974,.985,.993,.998,1]
 const across=[...aftHalf.slice(1).reverse().map(t=>-t),...aftHalf]
 const hStep=[...new Set([.357,.487,.516,.547,.59,.616,.64,.688,.74,.781,.81,.85,.883,.899,.93,.966,1.028,1.059,
  1.15,...rearY.filter(h=>h>.357)])].sort((a,b)=>a-b)
 const tail=(u,y,d=0)=>face(1,u,y,d)
 // The painted tailgate and the bumper meet exactly along the same
 // scalloped line. Remap the lower stations while retaining the end joint.
 const skirt=t=>.551+.017*ease((t-.589)/.074)-.211*ease((t-.714)/.195)
 skin(across.map(u=>hStep.map(y=>{
  const h=y<.59?mix(skirt(abs(u)),.59,(y-.357)/.233):y
  return tail(u,h)
 })))
 skin(across.map(u=>{
  const low=mix(.218,sill(join),abs(u)**3)
  return [...span(skirt(abs(u)),low,14,y=>tail(u,y)),[u*.645,.176,1.794]]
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
 // Standard has two hooked light guides and a dark bridge. The white
 // reversing and amber turn windows sit below the short horizontal arms.
 const smoked=shade(0x371219,.21,.23),satin=shade(0x42454a,.35,.3)
 const lampTop=t=>1.054+.024*t**5
 const lampBottom=t=>.973+.006*t*t-.093*ease((t-.805)/.047)+.185*ease((t-.911)/.087)
 // Each LED guide follows one continuous sweep with concentric radii
 // through the bend. Inner edge first. The stop lamp fills the outer rib.
 const guide=(s,t,v,d=.016)=>{
  const k=cl(t-1)*PI/2,l=cl(t-2)
  // The head and foot of the guide have a rolled edge under the cover.
  const roll=(2*v-1)**4
  const a=.775+(.064+.053*v)*sin(k)+.016*l-(.081-.003*roll)*(1-cl(t))
  const y=1.003+(.021+.021*v)*cos(k)-.103*l+.003*roll*l**8
  return tail(s*a,y,d)
 }
 const joint=y=>.623+.068*ease((y-.54)/.406)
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
  const patch=(a,b,lo,hi,d,m,n=18)=>{
   // The game uses single-sided materials for several lamp circuits.
   const rows=span(a,b,n,t=>span(lo(t),hi(t),4,y=>tail(s*t,y,d)))
   return skin(s>0?rows.reverse():rows,m)
  }
  // Returns on the surround, raised reflectors and the tow-eye cap.
  const shoulder=t=>skirt(t+.027)-.029
  patch(0,.877,()=>.29,shoulder,.004,slate,46)
  patch(0,.849,()=>.284,t=>.318+.003*t,.008,piano,32)
  patch(0,.465,()=>.216,t=>.309-.057*ease((t-.341)/.124),.01,trim,28)
  const rail=t=>.309-.057*ease((t-.341)/.124)
  // Curl both lower lips back against the bumper, including their ends.
  for(const [a,fn,d] of [[.849,()=>.284,.008],[.465,rail,.01],[.465,()=>.216,.01]]){
   skin(span(0,a,30,t=>[tail(s*t,fn(t),-.009),tail(s*t,fn(t),d)]),trim)
  }
  bead(span(0,.877,38,t=>tail(s*t,shoulder(t),.007)),.004,satin)
  bead(span(0,.465,22,t=>tail(s*t,rail(t),.012)),.004,satin)
  for(const u of [.199,.342])bead(span(.219,.304,8,h=>tail(s*u,h,.012)),.002,piano)
  const centre=t=>.5-.006*t-.004*ease((t-.668)/.07)
  const edgeRadius=t=>.012*sqrt(cl((t-.391)/.045))*sqrt(cl((.733-t)/.017))
  patch(.38,.738,()=>.478,()=>.516,.009,trim,24)
  patch(.391,.733,t=>centre(t)-edgeRadius(t),t=>centre(t)+edgeRadius(t),.013,unlitRed,26)
  // Inner returns are visible past the lamp tips on the far quarter.
  for(const sign of sides)skin(span(.391,.733,26,t=>{
   const y=centre(t)+sign*edgeRadius(t)
   return [.007,.013].map(d=>tail(s*t,y,d))
  }),smoked)
  // Fit the dark trim to the tangent of the metal rather than a flat box.
  patch(0,.997,lampBottom,lampTop,.008,piano,76)
  patch(0,.687,t=>lampBottom(t)+.008,t=>lampTop(t)-.006,.011,lens,30)
  patch(.697,.924,t=>lampBottom(t)+.004,t=>lampTop(t)-.004,.011,smoked,32)
  patch(.926,.983,t=>lampBottom(t)+.003,t=>lampTop(t)-.006,.012,lens,18)
  const flankLo=t=>.975+.028*ease((t-.938)/.019)
  const flankHi=t=>1.023+.004*t
  patch(.933,.958,t=>flankLo(t)-.002,t=>flankHi(t)+.003,.014,piano,12)
  patch(.934,.957,flankLo,flankHi,.015,smoked,12)
  for(const edge of [lampBottom,lampTop]){
   skin(span(0,.997,78,t=>[tail(s*t,edge(t),-.003),tail(s*t,edge(t),.008)]),piano)
  }
  const led=(a,b,m,d)=>{
   const rows=span(0,3,36,t=>span(a,b,3,v=>guide(s,t,v,d)))
   skin(s>0?rows.reverse():rows,m)
  }
  // Close the edges down into the black pocket. The opposite lamp is
  // otherwise visible as a detached sliver in grazing chase views.
  for(const v of [0,1])skin(span(0,3,36,t=>[.008,.016].map(d=>guide(s,t,v,d))),smoked)
  for(const t of [0,3])skin(span(0,1,6,v=>[.008,.016].map(d=>guide(s,t,v,d))),smoked)
  led(0,.716,red,.016)
  led(.716,1,brakeChamber,.016)
  for(const [a,b,m] of [[.695,.797,indicators[s>0?1:0]],[.59,.673,backChamber]]){
   patch(a-.004,b+.004,()=>.982,()=>1.002,.013,piano,14)
   const half=t=>.005*(1-.45*cl(1-min(t-a,b-t)/.006))
   patch(a,b,t=>.992-half(t),t=>.992+half(t),.016,m,18)
  }
  // The tailgate ends on either side of the pockets. Its seam resumes
  // above the guide. The bumper joint runs forward to the wheel arch.
  bead(span(.557,.976,42,y=>tail(s*joint(y),y,.002)))
  bead(span(.98,1.058,7,y=>tail(s*.688,y,.014)),.003,trim)
  bead(span(.899,1.071,22,y=>tail(s*(.924-.014*ease((y-.9)/.17)),y,.014)),.0025,piano)
  bead(span(0,1,13,t=>tail(s*(.91-.029*t),mix(1.071,1.166,t),.0015)))
  bead([...span(0,1,18,t=>tail(s*mix(.903,1,t),.887-.24*ease(t*1.25),.002)),
   ...span(join,1.814,6,z=>flank(s,z,.647,.002))])
 }
 bead(span(0,2*PI,28,t=>tail(.477+.032*cos(t),.359+.029*sin(t),.007)),.0016,trim,true)
 // The EU plate and camera share a supported recess in the bumper.
 block(0,.426,rear-.063,.508,.13,.048,trim,.008,2)
 block(0,.977,rear-.076,.044,.024,.021,piano,.006,2)
 mesh(body,new T.CylinderGeometry(.008,.009,.006,16),lens,0,.977,rear-.064).rotation.x=PI/2
 // Lid lettering follows the curvature of the garnish. Constructed from
 // raised strokes, visible in the chase camera even with no texture atlas.
 const graphite=shade(0x565e66,.25,.52)
 const marks=[[[0,0,1,0],[.5,0,.5,1]],[[0,0,1,0],[0,.5,1,.5],[0,1,1,1]],
  [[0,0,1,0],[0,0,0,.5],[0,.5,1,.5],[1,.5,1,1],[0,1,1,1]],
  [[0,0,0,1],[0,1,1,1]],[[0,0,1,0],[0,.5,1,.5],[0,.5,0,1],[1,.5,1,1]]]
 marks.forEach((letter,i)=>{
  const at=(x,y)=>tail((i-2)*.118+(x-.5)*.054,1.043-.02*y,.015)
  for(const [a,b,c,d] of letter)bead([at(a,b),at(c,d)],.0024,graphite)
 })
 bead(span(0,PI*2,28,t=>face(-1,.497+.04*cos(t),.505+.037*sin(t),.001)),.00115,trim)
 // Back the plate right out to the corners where the bumper curves away.
 block(0,.496,front+.016,.482,.116,.024,mould,.004)
 plate(0,.496,front+.004,0,true)
 plate(0,.426,rear-.034)
 body.userData.classicLights={
  front:light(1,.186,.59,.006),high:light(1,.618,.5,.006),
  rear:guide(1,2.38,.36),brake:guide(1,2.36,.86),
  reverse:tail(.632,.992,.016),turn:tail(.746,.992,.016)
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
 // The backlight is narrower than the roof. Interpolate the side
 // returns into the deck on the same perimeter used for the tailgate.
 const rearTop=hinge+.046,rearBase=deck-.084
 const edges=[...span(hinge,rearTop,3),...span(rearTop,end,10).slice(1),
  ...span(end,rearBase,9).slice(1),...span(rearBase,deck,6).slice(1)]
 const edgeU=z=>(.567-.05*cl((z-1.742)/(rearBase-1.742))**2.5)/railWidth(z)
 const rearPane=(z,k)=>{
  const a=abs(k),r=edgeU(z),frame=r+.016
  const u=a<=.676?r*a/.676:a<=.69?mix(r,frame,(a-.676)/.014):
   mix(frame,1,(a-.69)/.31)
  return canopy(z,mix(k,Math.sign(k)*u,1-ease((z-rearBase)/(deck-rearBase))))
 }
 const field=(z1,z2,l,r,m)=>skin(edges.filter(z=>z>=z1&&z<=z2).map(z=>
  across.filter(u=>u>=l&&u<=r).map(u=>rearPane(z,u))),m)
 field(hinge,rearTop,-.676,.676,piano)
 field(rearTop,rearBase,-.676,.676,pane)
 field(rearBase,deck,-.676,.676,paint)
 for(const s of sides){
  const pair=(a,b)=>s>0?[a,b]:[-b,-a]
  field(hinge,rearBase,...pair(.676,.69),piano)
  field(rearBase,deck,...pair(.676,.69),paint)
  field(hinge,deck,...pair(.69,1),paint)
 }
 bead(span(-.69,.69,28,u=>rearPane(rearBase,u)),.005,piano)
 // The roof liner is opaque. Rear-view mirror, camera pod, screen heater
 // and high-mounted brake light sit under glass.
 skin(span(header,hinge,12,z=>span(-1,1,12,t=>{
  const [x,y,a]=canopy(z,t);return [x,y-.024,a]
 })),trim)
 for(const z of [header,hinge])bead(span(-1,1,21,u=>canopy(z,u)),.004,piano)
 block(0,1.424,-.48,.226,.092,.211,piano,.041,2).rotation.x=-.304
 block(0,1.363,-.391,.227,.064,.032,trim,.014)
 block(0,1.364,-.372,.219,.053,.01,mirror,.005)
 // Put the ribbons behind the glass on WebGL. In the lower resolution
 // software pass use a surface print to keep the fine details legible.
 const print=(z,u,d=0)=>{
  const [x,y,v]=rearPane(z,u)
  return [x,y+(gpu?-.0025:.0016)+d,v]
 }
 const wire=shade(gpu?0x483933:0x121923,.47,.14)
 const gridTop=rearTop+.09,gridBottom=rearBase-.032,wireWidth=gpu?.0021:.0048
 for(const s of sides)skin(span(gridTop-.002,gridBottom+wireWidth+.002,16,z=>
  [.641,.649].map(u=>print(z,s*u))),wire)
 for(let j=0;j<14;j++){
  const z=mix(gridTop,gridBottom,j/13)
  skin(span(-.644,.644,32,u=>[print(z,u),print(z+wireWidth,u)]),wire)
 }
 const high=(w,lo,hi,d,m)=>{
  const rows=span(-w,w,22,u=>span(lo,hi,4,t=>print(rearTop+t,u,d)))
  return skin(rows,m)
 }
 high(.207,.006,.071,gpu?-.002:.0001,piano)
 const stop=high(.187,.018,.058,gpu?0:.0016,brakeChamber)
 stop.userData.noBatch=true
 body.userData.stop=stop
 fitGuideLenses(ctx)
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
  bead(span(0,1,18,t=>bonnet(1,t,s*(.881+.119*t))),.0025)
  const wall=(z,t,d=0)=>{
   const [x,h]=atBelt(s,min(z,join)),[a,b,v]=glassEdge(s,z)
   return [mix(x,a,t)+s*(.019*sin(PI*t)+d),mix(h,b,t),v]
  }
  const strip=(a,b,n,m)=>skin(span(a,b,n,z=>span(0,1,7,t=>wall(z,t))),m)
  strip(base,start,8,paint)
  skin(edges.filter(z=>z>=end).map(z=>span(0,1,7,t=>wall(z,t))))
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

  bead([...span(base,hinge,25),...edges.slice(1)].map(z=>glassEdge(s,z)),.004,piano)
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
 exteriorSteering(ctx,body)
 body.userData.outlet=new T.Vector3()
}
