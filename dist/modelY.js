import {exteriorSteering} from './winterSteering.js'
import {fitGuideLenses} from './winterLenses.js'
import {frontWellHalfWidth} from './chassis.js'
import {wipers} from './wipers.js'

// European Model Y RWD (Standard). Axle midpoint at the origin, +z aft.
// Section heights are photo estimates. See docs/model-y.md for datums.
// Shared with the cockpit, in the same order as winterShapes.bFrame.
export const modelYFrame=[.405,.156,.156]
export function modelY(ctx){
 const {T,body,spec,gpu,loft,mesh,tube,rounded,std,paint,glass,gap,mould,rubber,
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
 // Subpixel slots disappear in the low-resolution software rasterizer.
 const seam=gpu?.0022:.0038
 // Recessed optic inside the cylindrical collar. The same cross-section
 // faces forward in the grille and aft in the side and tail housings.
 const crystal=shade(0x1d2b3d,.09,.55),satin=shade(0x42454a,.35,.3)
 const camera=(x,y,z,dir,r)=>{
  for(const [a,b,l,m] of [[1.36,1.56,0,trim],[1,1.18,.27,satin],[.87,.94,.46,crystal],[.46,.63,.54,piano]]){
   const h=r*(l?.29:1)
   mesh(body,new T.CylinderGeometry(a*r,b*r,h,gpu?20:12),m,x,y,z+dir*(l*r-h/2)).rotation.x=dir*PI/2
  }
 }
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
 const foldHeight=z=>.509+.082*z
 const width=(z,y)=>{
  const h=belt(z),k=hips(z),a=1-k
  const shoulder=ease((abs(z)-1.47)/.455)
  // The arch trim stands 10 mm proud of the pressing. Its crest,
  // rather than the bare sheet metal, defines the published width.
  const recess=y-foldHeight(z),depth=.035-.017*ease((abs(z)-.63)/.32)
  const side=w-.010*k-.033*a-.03*((y-.812)/.54)**2-.042*ease((.445-y)/.185)
   -.018*ease((y-h+.061)/.062)-mix(.076,.016,shoulder)*ease((y-h+.047)/.05)
   -.032*shoulder*ease((y-h+.236)/.24)
   -depth*a*(recess<0?ease((recess+.106)/.106):(1-cl(recess/.225))**2.5)
   +.011*a*ease((y-.64)/.17)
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
 // Follow the rising crease under the doors with three close sections.
 // Blend back to regular vertical spacing as the wheel openings begin.
 const sideRows=z=>{
  const low=opening(z),h=belt(z),rows=yrow(h,low)
  if(abs(z)>1.08||low>.32)return rows
  const n=gpu?10:8,f=foldHeight(z)
  const sharp=[...span(low,f-.027,3),f,...span(f+.026,h-.076,n-5)]
  const k=ease((1.08-abs(z))/.119)
  return rows.map((y,i)=>i>n?y:mix(y,sharp[i],k))
 }
 const apron=a=>mix(.256,sill(-join),a**5)
 const inlet=a=>mix(.382+.004*a*a,apron(a),cl((a-.889)/.067)**1.76)
 const brow=a=>.733+.014*a*a+.114*a**4
 // Identical stations along the joint keep the reflection continuous.
 const noseRows=a=>[inlet(a),inlet(a)+.009,.414,.452,.489,.517,.529,.541,.564,.602,.639,
  ...(gpu?[.652,.665]:[]),.671,.678,.685,.697,.713,.733].map(h=>
    h+(brow(a)-.733)*ease((h-.485)/.248))
 for(const s of sides){
  const flankRows=stations.map(z=>(z===-join?noseRows(1):sideRows(z)).map(y=>flank(s,z,y)))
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
   // Satin break between the rounded arch crown and its outer return.
   skin(span(0,PI,steps,t=>[arch(t,lip+.028,.0086),arch(t,lip+.036,.0058)]),slate)
   for(const a of sides)skin(span(0,1,4,t=>[0,.006,.028,.042].map((d,i)=>{
    const p=z+a*(lip+d)
    return flank(s,p,mix(rad,sill(p)-.004,t),[.004,.01,.008,.003][i])
   })),trim)
  }
  skin(span(-ax+lip,ax-lip,20,z=>[[s*.722,.168,z],[s*.818,.182,z],
   [s*.87,.233,z],flank(s,z,sill(z)+.015,.012),flank(s,z,sill(z)+.021,-.005)]),trim)
  skin(span(-ax+lip+.039,ax-lip-.039,20,z=>[flank(s,z,sill(z)+.014,.0125),
   flank(s,z,sill(z)+.018,.006)]),slate)
  // Fit the joint to the actual triangles.
  // A cord along the smooth design surface sinks under the door hollow.
  const parting=(z,y)=>{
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
   // The shoulder folds faster than the regular seam spacing. Trace
   // the short top return on the actual shoulder facets.
   const bottom=sill(path[0][0])+.009
   if(gpu)bead(span(bottom,h-.088,30,line))
   // Carry a narrow backing through the pressed groove. It remains
   // visible when a coarse segment bridges the lower door fold.
   const lineWidth=y=>gpu&&y<h-.09?.00134:seam
   const levels=[...span(bottom,h-.09,56),...span(h-.09,h,32).slice(1)]
   skin(levels.map(y=>sides.map(dir=>parting(zAt(y)+dir*lineWidth(y),y))),piano)
  }
  for(const a of [B(0)-.239,rearJoint-.164]){
   // Narrow front tongue, a wider thumb pad and a continuous rubber
   // seal. Both ends are rounded in plan, not clipped to a point.
   const handle=(t,v,seal,d)=>{
    const z=a+t*(seal?.099:.096),y=belt(z)-.137+.002*t
    const radius=(.0085+.0068*ease((t+.03)/.53)+(seal?.0025:0))*sqrt(max(.001,1-t**12))
    const p=parting(z,y+v*radius)
    p[0]+=s*d
    return p
   }
   for(const seal of [true,false]){
    const rows=span(PI,0,20,q=>{
     const t=cos(q),d=seal?.002:.0047-.002*t**14
     return [[-1,0],[-.76,d],[.64,d],[1,0]].map(([v,h])=>handle(t,v,seal,h))
    })
    skin(s<0?rows.reverse():rows,seal?gap:piano)
   }
   skin(span(-.97,.97,14,t=>[handle(t,.52,false,.0049),handle(t,.66,false,.0049)]),satin)
  }
  // Fender repeater. The lens sits on the trailing face behind the
  // short smoked indicator strip. Taper both ends into the wing.
  const pod=[[-1.13,.895,.002,.001],[-1.119,.886,.015,.013],[-1.085,.873,.029,.024],
   [-1.063,.872,.03,.027],[-1.031,.88,.023,.027],[-.983,.894,.009,.009],[-.976,.9,.002,.001]]
  skin(pod.map(([z,y,h,d])=>[[-1,-.002],[-.95,.49],[-.62,.92],[.2,1],[.8,.83],[1,-.002]]
   .map(([v,k])=>flank(s,z,y+v*h,k*d))),piano)
  skin(pod.slice(1,-1).map(([z,y,h,d])=>[.46,.62].map(v=>flank(s,z,y+v*h,.98*d))),satin)
  camera(...flank(s,-1.025,.872,.025),1,.007)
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
  const crease=dir<0?.019*ease((a-.473)/.376)*ease((1-a)/.12)
   *ease((h-.51-.053*a**4)/.022)*ease((.74-h)/.167):0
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
 // Fade the louvres into the slanted walls at either side of the
 // intake. Their front edge and return stay inside the moulding.
 for(const y of [.282,.314,.346]){
  const limit=.556-(y-.282)*.44
  skin(span(-limit,limit,32,u=>{
   const a=abs(u),k=cl((limit-a)/.033),back=-recess(a)
   const tip=back+(.035+.003*k)*k
   return [[-.005,back-.002],[-.001,tip],[.003,tip],[.005,back-.002]].map(([h,d])=>face(-1,u,y+h*k,d))
  }),trim)
 }
 if(gpu)for(const u of [-.41,-.275,-.138,0,.138,.275,.41])
  skin(span(.261,.38,4,y=>[face(-1,u-.003,y,-.052),face(-1,u-.003,y,-.029),
   face(-1,u+.003,y,-.029),face(-1,u+.003,y,-.052)]),trim)
 for(const s of sides){
  // Rounded chamfer where the corner blank meets the intake.
  skin(span(.265,.378,10,y=>span(0,1,5,t=>{
   const u=.544-.48*(y-.282)+.045*t
   return face(-1,s*u,y,-recess(u)+.006*sin(PI*t))
  })),slate)
 }
 // Grille camera carried by the return above the top blade.
 block(0,.369,front+.036,.055,.032,.048,trim,.011,2)
 camera(0,.368,front+.011,-1,.009)
 // Follow the lens from the bonnet joint to the point at the wheel arch.
 // Both edges sweep rearwards. The lower one ends just short of the wing.
 const light=(s,t,v,d=0)=>{
  const u=.585+.415*(1-(1-t)**1.65)-(.024-.008*t)*(1-v)
  const depth=.041+.035*ease(t/.78)-.017*ease((t-.893)/.107)
  return face(-1,s*u,brow(u)-(1-v)*depth,d)
 }
 // Standard has two hooked light guides and a dark bridge. The white
 // reversing and amber turn windows sit below the short horizontal arms.
 const smoked=shade(0x371219,.21,.23)
 const lampTop=t=>1.054+.024*t**5
 const lampBottom=t=>.973+.006*t*t-.093*ease((t-.805)/.047)+.185*ease((t-.911)/.087)
 // Each LED guide follows one continuous sweep with concentric radii
 // through the bend. Inner edge first. The stop lamp fills the outer rib.
 const guide=(s,t,v,d=.016)=>{
  const k=cl(t-1)*PI/2,l=cl(t-2)
  // The head and foot of the guide have a rolled edge under the cover.
  const roll=(2*v-1)**4
  const a=.775+(.064+.053*v)*sin(k)+.016*l-(.078-.002*roll)*(1-cl(t))
  const y=1.003+(.021+.021*v)*cos(k)-.103*l+.003*roll*l**8-.006*(1-cl(t))
  return tail(s*a,y,d)
 }
 const joint=y=>.623+.068*ease((y-.54)/.406)
 for(const s of sides){
  const optic=(a,b,section,d,m,n,rake=0)=>{
   const rows=span(a,b,n,t=>{
    const [lo,hi]=section(t)
    return span(lo,hi,3,v=>light(s,t+rake*(v-.5),v,d))
   })
   skin(s<0?rows.reverse():rows,m)
  }
  optic(0,1,()=>[0,1],.003,piano,32)
  // Close the glass at the hood and the wing, including grazing views.
  for(const edge of [0,1]){
   skin(span(0,1,32,t=>[light(s,t,edge,-.003),light(s,t,edge,.003)]),piano)
   skin(span(0,1,3,v=>[light(s,edge,v,-.003),light(s,edge,v,.003)]),piano)
  }
  optic(.014,.978,()=>[.092,.912],.0045,lens,28)
  // The illuminated blade turns upwards at the divider. Round the
  // ends inside the bezel rather than clipping a rectangular patch.
  const blade=t=>{
   const y=.553+.084*ease((t-.203)/.181)
   const r=(.264-.031*t)*sqrt(max(.41,cl(min(t-.017,.384-t)/.016)))
   return [y-r,y+r]
  }
  optic(.017,.384,blade,.006,headlamp,22,.024)
  optic(.024,.375,t=>[blade(t)[0]-.058,blade(t)[0]-.02],.0055,satin,19,.024)
  optic(.389,.439,()=>[.16,.85],.0056,piano,4,.044)
  optic(.406,.42,()=>[.29,.775],.0065,signals[s>0?1:0],3,.044)
  // Recessed projector. Keep its active face clear through the bezel.
  optic(.448,.69,t=>[.185+.058*ease((t-.592)/.1),.814],.005,satin,14,.028)
  const oval=(t,r)=>{
   const h=sqrt(max(.08,1-((t-.618)/r)**4))
   return [.5-3.1*r*h,.5+3.1*r*h]
  }
  optic(.551,.685,t=>oval(t,.067),.0055,piano,14)
  optic(.565,.671,t=>oval(t,.053),.006,driving,14)
  for(let j=0;j<6;j++){
   const t=.702+.031*j
   optic(t,t+.012,()=>[.232+.018*j,.787-.027*j],.0065,piano,2,.053)
  }
  optic(.414,.928,t=>[.084,.119+.009*sin(PI*t)],.0059,satin,22)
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
  // Raised band along the lower edge of the hatch opening. Give
  // the shoulders a rolled edge that continues down past the reflectors.
  skin(span(0,.877,50,t=>[[0,.005],[.003,.009],[.011,.008],[.018,.001]]
   .map(([h,d])=>tail(s*t,shoulder(t)+h,d))),satin)
  bead(span(0,.465,22,t=>tail(s*t,rail(t),.012)),.004,satin)
  for(const u of [.199,.342])bead(span(.219,.304,8,h=>tail(s*u,h,.012)),.002,piano)
  const centre=t=>.49+.009*ease((t-.39)/.33)
  const edgeRadius=t=>.011*sqrt(cl((t-.391)/.063))*sqrt(cl((.733-t)/.017))
  const bezel=t=>.015*sqrt(cl((t-.38)/.038))*sqrt(cl((.745-t)/.023))
  patch(.38,.745,t=>centre(t)-bezel(t),t=>centre(t)+bezel(t),.009,piano,32)
  patch(.391,.733,t=>centre(t)-edgeRadius(t),t=>centre(t)+edgeRadius(t),.013,unlitRed,26)
  // Inner returns are visible past the lamp tips on the far quarter.
  for(const sign of sides)skin(span(.391,.733,26,t=>{
   const y=centre(t)+sign*edgeRadius(t)
   return [.007,.013].map(d=>tail(s*t,y,d))
  }),smoked)
  // Fit the dark trim to the tangent of the metal rather than a flat box.
  patch(0,.997,lampBottom,lampTop,.008,piano,76)
  patch(0,.687,t=>lampBottom(t)+.008,t=>lampTop(t)-.006,.011,lens,30)
  skin(span(0,.687,32,t=>[tail(s*t,1.008+.01*t*t,.012),tail(s*t,1.011+.01*t*t,.013)]),satin)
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
  // Dark ruby return outside the active guide, carried around the bend.
  for(const [a,b] of [[-.102,0],[1,1.106]])led(a,b,smoked,.014)
  led(0,.716,red,.016)
  led(.716,1,brakeChamber,.016)
  for(const [a,b,m] of [[.695,.797,indicators[s>0?1:0]],[.59,.673,backChamber]]){
   patch(a-.004,b+.004,()=>.982,()=>1.002,.013,piano,14)
   const half=t=>.0057*sqrt(max(.10,cl(min(t-a,b-t)/.009)))
   patch(a,b,t=>.992-half(t),t=>.992+half(t),.016,m,18)
  }
  // The tailgate ends on either side of the pockets. Its seam resumes
  // above the guide. The bumper joint runs forward to the wheel arch.
  // The slot crosses two folds. Keep its narrow strip on the same
  // height stations as the tail stamping, including the lower corners.
  const slot=[.552,.565,.577,.59,.616,.64,.676,.715,.76,.81,.85,.883,.899,.93,.966,.98]
  skin(slot.map(y=>sides.map(dir=>tail(s*(joint(y)+.0023*dir),y,.0025))),piano)
  skin(span(0,.623,32,u=>sides.map(dir=>tail(s*u,skirt(u)+.002*dir,.003))),piano)
  bead(span(.98,1.058,7,y=>tail(s*.688,y,.014)),.003,trim)
  bead(span(.899,1.071,22,y=>tail(s*(.924-.014*ease((y-.9)/.17)),y,.014)),.0025,piano)
  // The cut line above the lamp rounds the outer shoulder in plan.
  skin(span(0,1,36,t=>sides.map(dir=>{
   const u=1-.09*t*t
   return tail(s*u,mix(1.166,1.071,t)+seam*dir,.0027)
  })),piano)
  skin(span(0,PI/2,36,v=>sides.map(dir=>{
   const t=sin(v),r=ease((t-.52)/.25)
   return tail(s*(mix(.903,1,t)+.64*seam*dir*(1-r)),.887-.24*ease(t*1.25)+dir*seam*r,.0028)
  })),piano)
  skin(span(join,1.814,7,z=>sides.map(dir=>flank(s,z,.647+dir*seam,.0025))),piano)
 }
 bead(span(0,2*PI,32,t=>tail(.477+.034*cos(t),.371+.032*sin(t),.008)).slice(1),.0014,piano,true)
 // The EU plate and camera share a supported recess in the bumper.
 block(0,.426,rear-.064,.512,.129,.054,trim,.008,2)
 // Thin eyebrow above the plate houses two downward-facing lamps.
 block(0,.501,rear-.046,.504,.017,.031,trim,.007,2)
 const plateLens=shade(0xafb3af,.29,.12)
 for(const s of sides)block(.151*s,.493,rear-.038,.05,.005,.012,plateLens,.002)
 block(0,.976,rear-.075,.047,.025,.024,piano,.008,2)
 camera(0,.976,rear-.063,1,.0076)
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
 bead(span(0,PI*2,32,t=>face(-1,.497+.04*cos(t),.505+.037*sin(t),.0016)).slice(1),.00125,trim,true)
 skin(span(.489,.505,6,u=>[face(-1,u,.468,.002),face(-1,u,.471,.002)]),trim)
 // Back the plate right out to the corners where the bumper curves away.
 block(0,.496,front+.017,.514,.122,.025,mould,.005)
 block(0,.433,front+.006,.489,.011,.018,trim,.004)
 plate(0,.496,front+.004,0,true)
 plate(0,.426,rear-.034)
 body.userData.classicLights={
  front:light(1,.186,.59,.006),high:light(1,.618,.5,.006),
  rear:guide(1,2.38,.36),brake:guide(1,2.36,.86),
  reverse:tail(.632,.992,.016),turn:tail(.746,.992,.016)
 }
 // Longitudinal crown. Keep the covered roof dark on the exterior, as on
 // the real car. The rear glass cuts into the hatch between the rear rails.
 const base=-1.117,header=-.325,hinge=1.286,deck=2.095
 const crown=profile([[base,1.014],[-.837,1.233],[-.571,1.398],[header,1.521],
  [-.02,1.589],[.356,spec.height],[.65,1.61],[.9,1.578],[1.356,1.467],
  [1.795,1.316],[1.99,1.228],[deck,1.192]])
 const rail=profile([[base,belt(base)],[-.878,1.17],[-.583,1.352],[-.246,1.497],[.105,1.565],
  [.356,1.58],[.683,1.565],[1.012,1.51],[1.374,1.409],[1.623,1.323],[1.804,1.238],[join,1.166]])
 const railWidth=profile([[base,atBelt(1,base)[0]],[-.85,.754],[-.48,.704],[-.06,.658],
  [.43,.657],[1.062,.667],[1.403,.674],[1.641,.689],[1.76,.727],[1.864,.804],[join,atBelt(1,join)[0]]])
 // The hatch extends further aft on its centreline than at either side.
 // Sweep the rail into the hip continuously. Clamping it to the last
 // body station would leave overlapping slices and a hook in the seam.
 const railZ=z=>z-(deck-join)*cl((z-end)/(deck-end))**2
 const glassEdge=(s,z)=>{
  const v=railZ(z)
  return [s*railWidth(v),rail(v),v]
 }
 const canopy=(z,u)=>{
  const a=abs(u),warp=-.169*(1-ease((z-base)/1.019))+.069*ease((z-.25)/1.06)
  const v=railZ(z),zz=mix(z+warp,v,a*a)
  return [u*railWidth(v),mix(crown(z),rail(v),a*a),zz]
 }
 const stripe=(z1,z2,n,m)=>skin(span(z1,z2,n,z=>span(-1,1,gpu?24:16,u=>canopy(z,u))),m)
 const frit=(z1,z2,n)=>stripe(z1,z2,n,piano)
 frit(base,base+.043,3)
 stripe(base+.043,header-.047,15,pane)
 frit(header-.047,header,3)
 // Narrow painted rails flank the dark roof and meet the black band
 // around the hatch without a step in width at the hinge.
 const roofEdge=z=>.974-.144*ease((z-header)/(hinge-header))
 const roofRows=span(header,hinge,20)
 skin(roofRows.map(z=>span(-1,1,gpu?30:20,u=>canopy(z,u*roofEdge(z)))),lens)
 for(const s of sides)skin(roofRows.map(z=>span(roofEdge(z),1,3,u=>canopy(z,s*u))))
 // The painted returns widen gradually as the glass approaches the lip.
 // Sample the quarter ellipse by angle for a horizontal lower tangent.
 const rearTop=hinge+.046,rearBase=deck-.081,corner=rearBase-.200
 const hingeWidth=railWidth(hinge)*roofEdge(hinge)
 const edges=[...span(hinge,rearTop,3),...span(rearTop,end,8).slice(1),
  ...span(end,corner,7).slice(1),...span(0,PI/2,gpu?11:7,t=>mix(corner,rearBase,sin(t))).slice(1),
  ...span(rearBase,deck,5).slice(1)]
 const rearPane=(z,k)=>{
  const a=abs(k),width=railWidth(railZ(z))
  const t=cl((z-hinge)/(corner-hinge)),v=cl((z-corner)/(rearBase-corner))
  const rad=sqrt(max(0,1-v*v))
  const frame=(mix(hingeWidth,.535,t)-.115*(1-rad))/width
  const r=frame-.013/width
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
  const k=mix(atBelt(1,dir*join)[0],railWidth(dir<0?base:join),t)
  const x=mix(p[0],q[0],t)+u**5*(atBelt(1,edge)[0]-k)
  const h=mix(p[1],q[1],t)+sin(PI*t)*(dir<0?.028+.049*ease((a-.56)/.37):-.021*(1-a**4))
  if(dir<0){
   const outside=mix(belt(-join),belt(base),t)+.077*sin(PI*t)
   const fold=.012*sin(PI*t)*ease((a-.485-.261*t)/.105)*ease((.8+.188*t-a)/.21)
   return [x,h+(belt(edge)-outside)*a**12+fold,z]
  }
  return [x,h,z]
 }
 skin(span(0,1,16,t=>nose.map(u=>bonnet(-1,t,u))))
 skin(span(0,1,10,t=>across.map(u=>bonnet(1,t,u))))
 bead(span(-1,1,26,u=>canopy(base,u)),.004,piano)
 // Both blades park towards +x. Use the same lateral spans and pivot
 // centres as the cockpit, with the rubber just touching the curved pane.
 const [left,right,x0,x1]=wipers[2026]
 const onScreen=(x,h,d=0)=>{
  const [,y,z]=canopy(base+h,x/railWidth(base+h))
  return [x,y+d,z-.78*d]
 }
 for(const [mount,length] of [[x0,left],[x1,right]]){
  const px=mount/1000,pivot=onScreen(px,.012)
  const blade=t=>onScreen(px+.065+length*t/1000,.054+.014*t,.005)
  bead(span(0,1,16,blade),.007,rubber)
  bead([pivot,onScreen(px+.16,.025,.008),blade(.5)],.006,piano)
  block(...pivot,.033,.019,.027,trim,.008)
  bead(span(.46,.54,3,blade),.011,piano)
 }
 for(const s of sides){
  bead(span(0,1,32,t=>{
   const [x,y,z]=bonnet(-1,t,s*(.585+.415*t))
   return [x,y+.0012,z-.003*(1-t)**8]
  }),.0021,trim)
  const wall=(z,t,d=0)=>{
   const [a,b,v]=glassEdge(s,z),[x,h]=atBelt(s,v)
   const curve=.019*(1-ease((z-end)/(deck-end)))
   return [mix(x,a,t)+s*(curve*sin(PI*t)+d),mix(h,b,t),v]
  }
  const quarter=edges.filter(z=>z>=end)
  for(const rows of [span(base,start,8),quarter])skin(rows.map(z=>span(0,1,7,t=>wall(z,t))))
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
    const q=cl((end-z)/.344)
    const taper=min(1,(z-start)/.06,q*(2-q))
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

  bead(span(base,header,14,z=>glassEdge(s,z)),.0035,piano)
  bead(roofRows.map(z=>canopy(z,s*roofEdge(z))),.003,piano)
  // At the hinge the parting line meets the upper quarter seal.
  // Leave the seal at its pointed end and follow the outside of the
  // pillar to the shoulder. The next segment continues to the lamp.
  bead([glassEdge(s,hinge),wall(hinge,bounds(hinge)[1]+.025/gapAt(hinge))],.0025)
  const tipHeight=bounds(end)[1]
  bead(quarter.map(z=>wall(z,mix(tipHeight,.5,ease((z-end)/(deck-end))))),gpu?.0025:.0031)
  // The triangular sail and swept plinth carry the pod underneath.
  skin(span(start,-.742,10,z=>[screen(z,0,.002),screen(z,.97-.92*ease((z+.807)/.065),.002)]),piano)
  skin([[...screen(-.813,.16,-.015),.039,.061],[s*.897,1.054,-.823,.026,.057],
   [s*.936,1.049,-.814,.022,.053],[s*.962,1.054,-.804,.023,.052],
   [s*.978,1.082,-.802,.021,.052]].map(([x,y,z,h,d])=>
    span(0,2*PI,12,t=>[x,y+h*cos(t),z+d*sin(t)])),trim)
  const wingPoint=(t,v,p)=>[s*(.872+.1925*t),1.055+.133*v+.006*t,
    -.689-.057*t+p*(.72+.28*sin(PI*t))]
  // Densify the corners of the superellipse without faceting the glass.
  const chord=t=>max(0,1-(2*t-1)**4)**.41
  const samples=span(0,PI,gpu?24:18,t=>(1-cos(t))/2)
  const shell=(t,h)=>{
   const k=max(0,1-(2*t-1)**6)**.32
   const crown=1-.158*ease((t-.47)/.53)
   return wingPoint(t,.46+(h*crown-.46)*k,-k*(.015+.153*max(0,1-(2*h-1)**4)**.4))
  }
  const mirrorStart=body.children.length
  for(const [lo,hi,m] of [[0,.18,trim],[.18,.201,piano],[.201,1,paint]]){
   skin(samples.map(t=>span(lo,hi,m===paint?7:m===trim?4:1,v=>shell(t,v))),m)
  }
  skin(samples.map(t=>[shell(t,0),shell(t,1)]),trim)
  // Keep the live reflection on a separate face behind a raised lip.
  const reflector=(t,sign,d)=>wingPoint(.05+.9*t,.427+.363*sign*chord(t),d)
  skin(samples.map(t=>sides.map(v=>reflector(t,v,-.009))),mirror)
  for(const v of sides)skin(samples.map(t=>[reflector(t,v,-.01),reflector(t,v,-.006),
   wingPoint(.035+.93*t,.427+.389*v*chord(t),-.007),wingPoint(.035+.93*t,.427+.389*v*chord(t),-.016)]),piano)
  for(const part of body.children.slice(mirrorStart))part.userData.mirrorSide=s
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
