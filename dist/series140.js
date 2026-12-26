import {wingMirror} from './wingMirror.js'
import {frontWellHalfWidth} from './chassis.js'
import {lensPlaces} from './lampglass.js'

// Swedish 140 De Luxe, model year 1971. All dimensions in metres.
// The lower stamping is shared. The two upper bodies have different
// backlights, rear door apertures and rear headers.
export function series140(ctx){
 const {T,model,body,mesh,loft,tube,box,cyl,rounded,std,paint,glass,sidePane,
  gap,rubber,mould,alloy,bright,gpu,red,brakeChamber,backChamber,
  indicators,headlamp,plate,emblem}=ctx
 const estate=+model===145, {sin,cos,PI:pi,sqrt,abs,max,min}=Math
 const range=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
 const lerp=(a,b,t)=>a+(b-a)*t, clamp=t=>max(0,min(1,t))
 const skin=(rows,m=paint)=>loft(body,rows,m)
 const bead=(pts,r=.004,m=bright,loop=false)=>tube(body,pts,r,m,loop)
 const block=(...args)=>rounded(body,...args)
 const disc=(x,y,z,r,h,m,n=24)=>{
  let o=cyl(body,x,y,z,r,h,m,n);o.rotation.x=pi/2;return o
 }
 // MY71 dealer specifications RSP 50 058 & RSP 50 154/2.
 const ax=(ctx.spec?.base||2.62)/2,sides=[-1,1],axles=[-ax,ax]
 const well=frontWellHalfWidth(model,{...ctx.spec,tyre:.2234*.785})
 // The factory side elevations put the front axle substantially nearer
 // the bumper than the rear. The blade projects 105.5 mm at its centre.
 const nose=-ctx.spec.nose+.1055,tail=ctx.spec.length-ctx.spec.nose-.1055
 const ease=t=>{t=clamp(t);return t*t*(3-2*t)}

 const chrome=std(0xdce1df,.2,.79,{side:T.DoubleSide})
 const nickel=std(0x92979a,.25,.68,{side:T.DoubleSide})
 const apron=gpu?std(0xdcdccb,.55,.09,{map:ctx.canvas(360,62,(g,w,h)=>{
  g.fillStyle='#deded7';g.fillRect(0,0,w,h);g.font='bold 54px Georgia'
  g.fillStyle='#222328';g.textAlign='center';g.fillText('V O L V O',w/2,50,w-18)
 })}):null
 const glassMat=gpu?glass:sidePane
 if(!gpu)glassMat.side=T.DoubleSide
 const cabinFloor=std(0x221f1c,.89,0),vinyl=std(0x44332b,.64,.04)
 // Behind small dark lettering. A mirror there would swallow the words.
 const brushed=std(0xc4c8cb,.36,.45)
 const lampWhite=std(0xfaf0d2,.28,.18,{emissive:0xffe6bc,emissiveIntensity:.31})
 const belt=.929,roof=1.392,fw=-.762,b=.194,c=1.068
 const rise=z=>clamp((fw-z)/(fw-nose))
 const beltY=z=>belt-.107*rise(z)**1.68-(estate?0:.055*clamp((z-1.677)/(tail-1.677))**1.73)
 const crease=z=>.77-.055*rise(z)**1.45-.003*clamp((z-1.36)/.92)
 const taper=z=>.051*clamp((z-tail+.128)/.128)**2+.049*clamp((nose+.133-z)/.133)**2
 // The upper return, rising waist rib and undercut rocker are pressed
 // through the whole length, with a shallower crease behind the filler cap.
 const flank=(y,z)=>{
  const sill=clamp((.446-y)/.199),roll=clamp((y-(beltY(z)-.062))/.062)
  const beltRib=.0065*(1-ease(abs(y-crease(z))/.036))
  return .855-.024*((y-.652)/.325)**2-.036*sill*sill-.031*roll**2
    +.004*ease((y-.345)/.056)+beltRib-taper(z)
 }
 const a0=flank(belt,fw)
 // Both valances tuck back under the chrome blades. The slightly
 // recessed lower rear panel carries the exposed fuel tank and pipe.
 const tuck=(z,h)=>.034*ease((nose+.25-z)/.25)*ease((.647-h)/.315)
  -.04*ease((z-tail+.45)/.45)*ease((.728-h)/.408)
 const side=(s,y,z,d=0)=>[s*(flank(y,z)+d),y,z+tuck(z,y)]
 const rail=(s,t)=>s*(a0-.074*t-.061*t*t-.018*t**7)
 const screen=t=>fw+.462*t-.016*sin(pi*t)
 const rear=t=>estate?tail-.139*t-.041*t*t:1.677-.423*t-.065*t*t
 const B=t=>b+.007*t,C=t=>c-(estate?.091:.134)*t
 const rowZ=[0,.004,.017,.041,.067,.097,.125,.165,.211,.259].map(q=>nose+q)
 const arcN=gpu?32:20,archR=.366
 for(const z of axles) {
  rowZ.push(z-.396,z-.384,...range(arcN,t=>z-archR*cos(pi*t)),z+.384,z+.396)
  if(z<0)rowZ.push(fw,-.68,-.3,b,.5,.807)
 }
 rowZ.push(1.808,1.913,2.053,2.139,...[.21,.135,.099,.063,.029,.012,.004,0].map(q=>tail-q))
 const cut=z=>{
  const d=abs(abs(z)-ax)
  if(d<=archR+.00001)return .316+(z>0?.344:.369)*sqrt(max(0,1-(d/archR)**2))
  if(z>ax)return .294+.099*ease((z-ax-.379)/.77)
  if(z< -ax)return .311+.034*ease((-z-ax-.38)/.382)
  return .225+.041*ease((abs(z)-.854)/.075)
 }
 for(const s of sides){
  // Use absolute crease heights so the reflections remain level over the wheel cutouts.
  skin(rowZ.map(z=>{
   const y=cut(z),h=beltY(z),k=crease(z)
   return [y,lerp(y,k-.047,.135),lerp(y,k-.047,.4),lerp(y,k-.047,.73),
    k-.047,k-.026,k-.009,k+.004,k+.02,h-.062,h-.04,h-.022,h-.009,h].map(v=>side(s,v,z))
  }))
  for(const z of axles){
   // Flatter rear arches. Sample the opening and the rolled inner lip at
   // identical stations to avoid pinholes and dark flecks on the edge.
   const rim=(angle,r,d)=>side(s,.316+sin(angle)*(r+(z>0?-.022:.003)),z+r*cos(angle),d)
   skin(range(arcN,t=>[[.359,-.02],[.359,.003],[.362,.0076],[.366,.0085],[.375,.007],[.4,.001],[.41,-.004]]
    .map(([r,d])=>rim(t*pi,r,d))))
   skin(range(arcN,t=>{
    const [x,y,q]=rim(t*pi,.358,-.077),inner=z<0?well:.49
    return [rim(t*pi,.359,.002),[x,y,q],[s*inner,y,q],[s*inner,.245,q]]
   }),gap)
   block(s*.697,.227,z+.387,.219,.246,.013,rubber,.005).rotation.x=-.19
   if(z>0&&apron)mesh(body,new T.PlaneGeometry(.2,.033),apron,s*.697,.133,z+.412).rotation.x=-.19
  }
  // The waist moulding stops short of the end panels. The doors terminate
  // on the front quadrant of the rear arch.
  const waist=range(22,t=>lerp(nose+.142,s>0&&!estate?tail-.307:tail-.147,t))
  const railRow=(h,w)=>waist.map(z=>side(s,crease(z)+h,z,w))
  skin([railRow(-.011,0),railRow(-.009,.005),railRow(.009,.005),railRow(.011,0)],gap)
  skin([railRow(-.006,.005),railRow(-.003,.009),railRow(.005,.009),railRow(.007,.005)],chrome)
  bead(range(12,t=>side(s,.313,lerp(-.907,.907,t),.003)),.003,gap)
  skin([.244,.256,.281,.304].map(y=>[-.912,0,.91].map(z=>side(s,y,z,.003))))
  for(const z of [fw,b,c]){
   const line=z===c?[[.888,.309],[.894,.376],[.929,.459],[.977,.534],[1.047,.592],[c,.63],[c,.72],[c,.743],[c,.767],[c,.786],[c,.812],[c,.857],[c,.883],[c,.903],[c,.918],[c,belt]]
    :[.311,.327,.38,.45,.57,.682,.738,.756,.768,.781,.812,.858,.884,.899,.917,belt].map(h=>[z+(z===fw?.022*ease((.55-h)/.24):0),h])
   bead(line.map(([q,y])=>side(s,y,q,.002)),.003,gap)
  }
  for(const z of [b-.116,c-.135]){
   // Press-button handle with a tapered underside, two feet and thumb pad.
   const y=.856
   for(const k of sides){
    block(s*.851,y,z+k*.081,.018,.029,.03,rubber,.008)
    block(s*.869,y+.002,z+k*.081,.043,.023,.024,bright,.008)
   }
   const handle=(h,w)=>[-.088,-.078,-.061,.001,.056,.076,.084].map(q=>
    [s*(.886+w-.01*(q/.088)**4),y+h+.004*(1-(q/.088)**2),z+q])
   skin([handle(-.011,-.006),handle(-.011,.005),handle(-.006,.01),handle(.006,.01),
    handle(.01,.006),handle(.01,-.007),handle(-.011,-.006)],chrome)
   cyl(body,s*.894,y-.006,z+.078,.014,.014,mould,14).rotation.z=pi/2
   cyl(body,s*.902,y-.006,z+.078,.011,.009,bright,14).rotation.z=pi/2
  }
  cyl(body,s*.86,.713,b-.05,.012,.014,bright,16).rotation.z=pi/2
  box(body,s*.868,.713,b-.05,.002,.013,.003,gap)
  block(s*.859,.7,-.898,.01,.031,.147,bright,.004)
  block(s*.865,.7,-.898,.004,.026,.141,gap,.002)
  {
   const badge=ctx.canvas(360,80,(g,w,h)=>{
    g.fillStyle='#15171a';g.fillRect(0,0,w,h);g.fillStyle='#e6e5de'
    g.font='bold 59px Georgia';g.textAlign='center';g.fillText('VOLVO '+model,w/2,61,w-10)
   })
   mesh(body,new T.PlaneGeometry(.14,.03),std(0xffffff,.34,.19,{map:badge}),s*.868,.7,-.898).rotation.y=s*pi/2
  }
  if(s>0){
   const y=estate?.683:.764,z=tail-.239
   for(const [x,r,m] of [[.861,.061,rubber],[.865,.055,bright],[.871,.046,alloy]])
    cyl(body,x,y,z,r,.008,m,32).rotation.z=pi/2
   block(.879,y+.006,z,.016,.018,.104,bright,.007)
   block(.891,y+.002,z,.007,.01,.037,mould,.003)
   block(.895,y+.002,z,.002,.002,.022,bright,.001)
  }
 }
 // Return lips, front and rear valances, closed underbody.
 const sill=-ax+archR
 block(0,.308,(sill-1.803)/2,2*(well+.002),.148,1.803+sill,gap,.047)
 block(0,.308,(sill+1.879)/2,1.118,.148,1.879-sill,gap,.047)
 for(const [z,d] of [[0,1.89],[1.925,.44],[-1.796,.277]]){
  block(0,z?.369:.286,z,1.49,.082,d,gap,.031)
 }
 // Recessed fuel tank, spare wheel well, valance pressings and sloping returns.
 block(0,.342,1.971,.889,.141,.603,cabinFloor,.064,2)
 // Rounded lower valance spans the spare-wheel wells.
 skin([[.426,tail-.036,.752],[.394,tail-.041,.76],[.369,tail-.056,.704],
  [.338,tail-.092,.654],[.323,tail-.156,.559],[.306,tail-.21,.48]].map(([h,z,w])=>
   range(16,t=>{const u=t*2-1;return [w*u,h+.011*u*u,z-.071*u**6]})))
 block(0,.346,1.93,.917,.028,.642,mould,.014)
 for(const s of sides){
  const returnRow=(z,r,y)=>[s*(flank(cut(z),z)-r),cut(z)+y,z+tuck(z,cut(z))]
  skin([ax+.378,ax+.414,1.821,1.97,2.108,2.25,tail-.109,tail-.054,tail].map(z=>
   [[0,0],[.015,-.008],[.071,-.014],[.122,-.048],[.146,-.054],[.192,-.057],[.281,-.042],[.35,-.001]]
    .map(([r,y])=>returnRow(z,r,y))))
  skin([nose,nose+.04,nose+.112,nose+.21,-ax-.384].map(z=>
   [[0,0],[.014,-.008],[.051,-.017],[.23,-.032],[.32,.031]].map(([r,y])=>returnRow(z,r,y))))
 }
 for(const z of [nose,tail]){
  const h=beltY(z)
  if(z===nose){
   skin([cut(z),.352,.426,.498,.565,.716,.767,h-.047,h-.02,h-.007,h].map(y=>
    range(16,t=>[flank(y,z)*(2*t-1),y,z+tuck(z,y)])))
  }else{
   // Pressed recess in the tailgate or across the width of the sedan's
   // rear panel. Rounded dies roll continuously into the lower corners.
   const rows=estate?[[.54,0],[.594,0],[.614,.35],[.634,.86],[.65,1],[.782,1],[.81,.86],[.83,.35],[.84,0],[.85,0]]:
    [[.494,0],[.514,0],[.528,.36],[.539,.81],[.55,1],[.803,1],[.828,.88],[.839,.35],[.846,0],[.85,0]]
   skin([[cut(z),0],[.411,0],[.449,0],...rows,[h-.018,0],[h-.004,0],[h,0]].map(([y,d])=>{
    const a=estate?.312:.683
    const seq=[[0,1],[a-.092,1],[a-.052,1],[a-.032,.92],[a-.013,.5],[a,.084],[a+.006,0],[flank(y,z),0]]
    return [...seq.slice(1).reverse().map(([x,k])=>[-x,k]),...seq].map(([x,k])=>[x,y,z+tuck(z,y)-(estate?.044:.027)*d*k])
   }))
  }
 }
 // Hood and trunk lids use the same cross-section as the belt at the cowl.
 const bow=u=>1-u*u
 const windBow=(u,t)=>-.067*bow(u)*(1-.45*t)
 const deckBow=(u,t)=>(estate?.012*t:.048-.023*t)*bow(u)
 const deck=(u,z,front)=>{
  const h=beltY(z),k=front?clamp((z-nose)/(fw-nose)):clamp((tail-z)/(tail-rear(0)))
  return [u*flank(h,z),h+.028*k*bow(u)+.018*sin(pi*k)*(1-u**6),z+k*(front?windBow(u,0):deckBow(u,0))]
 }
 for(const front of estate?[true]:[true,false]){
  const start=front?nose:rear(0),end=front?fw:tail
  skin(range(22,t=>range(28,v=>deck(v*2-1,lerp(start,end,t),front))))
  for(const s of sides){
   const seam=range(13,t=>deck(s*(front?.836:.861),lerp(start,end,t),front))
   bead(seam,.0032,gap)
   if(front)bead(seam.map(([x,y,z])=>[x-.025*s,y-.001,z]),.007,paint)
   else{
    // Fine pressed stiffeners either side of the centre of the boot lid.
    const ribs=dr=>range(11,t=>{
     const [x,y,z]=deck(s*(.408+dr),lerp(start+.096,end-.035,t),false)
     return [x,y+(.006-.007*(dr/.021)**2)*sin(pi*t)**.28,z]
    })
    skin([-.024,-.009,0,.009,.024].map(ribs))
   }
  }
 }
 // A continuous set of nested rings cuts rounded window corners into the
 // body. Every layer samples the curved surface rather than a flat decal.
 function pane(fn,inset,rad=.068,lateral=false){
  const [l,r,b,t]=inset
  const loop=(f,d,curve)=>{
   const p=[],rr=rad*curve,rx=rr*.51
   const x0=l*f,x1=1-r*f,y0=b*f,y1=1-t*f
   const corners=[[x1-rx,y1-rr],[x0+rx,y1-rr],[x0+rx,y0+rr],[x1-rx,y0+rr]]
   for(let j=0;j<4;j++){
    const [x,y]=corners[j]
    for(let i=0;i<5;i++){
     const a=(j+i*.25)*pi*.5
     p.push(fn(x+rx*cos(a),y+rr*sin(a),d))
    }
    const a=(j+1)*pi*.5,[xx,yy]=corners[(j+1)%4]
    // A dense final return closes the curved base of the D pillar.
    const steps=estate&&lateral&&j===2?[.16,.33,.5,.66,.82,.921,.948,.975,.992]:[.1,.24,.4,.6,.76,.9]
    for(const k of steps)p.push(fn(lerp(x,xx,k)+rx*cos(a),lerp(y,yy,k)+rr*sin(a),d))
   }
   p.push(p[0]);return p
  }
  const sill=loop(1,.001,1),lip=loop(1.16,.007,1),rub=loop(1.35,.005,1),edge=loop(1.51,-.003,1)
  skin([loop(0,0,0),loop(.82,.001,.89),sill])
  skin([sill,lip],gap)
  skin([lip,rub],chrome)
  skin([rub,edge],gap)
  const center=fn(.5,.5,-.003)
  const paneMesh=skin([edge,...[.68,.34,0].map(t=>edge.map(p=>p.map((x,j)=>lerp(center[j],x,t))))],glassMat)
  // Software glazing is a panorama across the complete side of the car.
  // Map it in car coordinates rather than wrapping around each window.
  if(!gpu){
   const {position,uv}=paneMesh.geometry.attributes
   for(let i=0;i<position.count;i++){
    const t=clamp((position.getY(i)-belt)/(roof-belt))
    const u=lateral?(position.getZ(i)-screen(t))/(rear(t)-screen(t)):.5+position.getX(i)/(2*rail(1,t))
    uv.setXY(i,clamp(u),t)
   }
  }
 }
 // Blend the rear corner radius into the glasshouse over the full D-post.
 const corner=(z,t)=>estate?.051*clamp((z-rear(t)+.128)/.128)**2*(1-t):0
 const crownFall=(z,t)=>.017*ease((t-.895)/.105)*
  (1-ease(min(abs(z-screen(t)),abs(z-rear(t)))/.162))
 const sidePoint=(s,z,t,d=0)=>[rail(s,t)+s*(d-corner(z,t)),lerp(belt,roof,t)-crownFall(z,t),z]
 for(const s of sides){
  const win=(left,right,margin)=>pane((u,t,d)=>sidePoint(s,lerp(left(t),right(t),u),t,d),margin,.083,true)
  win(screen,B,[.059,.037,.052,.065])
  win(B,C,[.034,.036,.042,.062])
  win(C,rear,estate?[.033,.079,.049,.063]:[.056,.197,.046,.071])
  // Fixed chrome divider and pivot of the opening front quarter light.
  const divider=(t,d)=>sidePoint(s,-.416+.084*t,t,d)
  bead([.07,.26,.54,.839].map(t=>divider(t,.001)),.012,gap)
  bead([.07,.26,.54,.839].map(t=>divider(t,.01)),.006,bright)
  const pivot=divider(.137,.012)
  block(...pivot,.018,.018,.044,alloy,.004,2)
  cyl(body,pivot[0]+s*.011,pivot[1],pivot[2],.006,.005,bright,12).rotation.z=pi/2
  const jamb=t=>sidePoint(s,B(t),t,.002)
  bead([0,.31,.62,.97].map(jamb),.0033,gap)
  bead([0,.3,.62,.97].map(t=>sidePoint(s,C(t),t,.002)),.003,gap)
  bead(range(18,t=>side(s,belt-.001,lerp(fw+.009,estate?tail-.116:1.541,t),.003)),.011,bright)
  const v=tail-.237
  if(estate){
   // The extractor slots are punched directly below the cargo glass.
   block(s*.851,.846,v,.017,.072,.169,mould,.005)
   block(s*.862,.846,v,.006,.056,.156,gap,.003)
   for(let i=-6;i<=6;i++)box(body,s*.867,.846,v+i*.011,.005,.053,.0024,mould)
  }
  // The foot straddles the rolled shoulder, under the quarter light.
  const foot=flank(.911,-.511)
  block(s*foot,.911,-.511,.043,.019,.081,gap,.009,2)
  block(s*foot,.923,-.511,.042,.016,.071,bright,.007,2)
  bead([[s*foot,.927,-.515],[s*.866,.952,-.511],[s*.911,.994,-.506]],.009,bright)
  disc(s*.911,.996,-.508,.013,.024,chrome)
  wingMirror(ctx,s,chrome,[.942,1.022,-.475],[.151,.095,.052],.23,.46)
 }
 const paneEnd=(front,u,t,d=0)=>{
  const z=front?screen(t):rear(t),y=lerp(front?belt:beltY(rear(0)),roof,t)
  return [u*(rail(1,t)-(front?0:corner(z,t))),y+bow(u)*lerp(!front&&estate?0:.028,.022,t)-.017*ease((t-.895)/.105)*u**10,
   z+(front?windBow(u,t)-d:deckBow(u,t)+d)]
 }
 pane((u,t,d)=>paneEnd(true,2*u-1,t,d),[.031,.031,.067,.07],.103)
 pane((u,t,d)=>paneEnd(false,2*u-1,t,d),estate?[.06,.06,.038,.061]:[.042,.042,.058,.068],.115)
 // Slightly barrelled steel roof with radiused sides flowing into the posts.
 const crown=(u,t)=>{
  const end=lerp(screen(1)+windBow(u,1),rear(1)+deckBow(u,1),t)
  const k=sin(pi*t)**.68
  return [u*rail(1,1),roof+.022*bow(u)+.026*k*(1-u**6)-u**10*crownFall(end,1),end]
 }
 skin(range(16,t=>range(26,v=>crown(2*v-1,t))))
 for(const s of sides){
  const edge=range(21,t=>crown(s,.012+.976*t))
  bead(edge.map(([x,y,z])=>[x+s*.001,y-.007,z]),.007,paint);bead(edge.map(([x,y,z])=>[x+s*.006,y-.012,z]),.005,bright)
  bead(range(10,t=>sidePoint(s,screen(t*.988),t*.988,.002)),.007,bright)
  // Park the arms on the centre clips. The spring bridges give the
  // ends of each blade the same curvature as the bottom of the glass.
  const hinge=paneEnd(true,s*.46,.059,.009)
  const blade=(u,d=.013)=>paneEnd(true,s*.46-.412+.62*u,.135-.015*u,d)
  disc(...hinge,.013,.022,nickel)
  bead([hinge,paneEnd(true,s*.46-.061,.08,.029),blade(.5,.034)],.006,nickel)
  bead(range(12,t=>blade(t)),.005,rubber)
  bead([blade(.08),blade(.28,.023),blade(.5,.034),blade(.72,.023),blade(.92)],.0035,nickel)
  for(let i=0;i<12;i++){
   const [x,y,z]=deck(s*(.125+i*.037),-.906,true)
   box(body,x,y+.002,z,.014,.004,.058,gap)
  }
 }
 // Polished bumpers wrap past the fenders. Sweep a folded C-section,
 // including the inset black impact strip, along the corner radius.
 for(const dir of sides){
  const y=dir===1?.467:.406,z=dir===1?tail:nose
  const path=[]
  for(const s of sides){
   const half=[...range(7,t=>[s*.722*t,.038+.0295*(1-t*t),0,1]),
    ...range(10,t=>[s*(.722+.124*sin(pi*t/2)),-.086+.124*cos(pi*t/2),s*sin(pi*t/2),cos(pi*t/2)]).slice(1),
    [s*.846,-.169,s,0],[s*.843,-.211,s,0],[s*.837,-.227,s,0],[s*.821,-.232,s,0]]
   path.push(...(s<0?half.reverse():half.slice(1)))
  }
  function sweep(rows,m){
   skin(path.map(([x,d,n,o])=>rows.map(([q,h])=>[x+n*q,y+h,z+dir*(d+o*q)])),m)
  }
  sweep([[-.034,-.034],[.019,-.046],[.029,-.043],[.033,-.027],[.033,.026],[.029,.039],[.021,.044],[-.039,.044]],chrome)
  sweep([[.029,-.033],[.034,-.029],[.037,-.023],[.037,.018],[.035,.023],[.03,.026]],gap)
  sweep([[.037,-.012],[.038,-.01],[.038,-.007],[.037,-.006]],nickel)
  for(const s of sides){
   block(s*.491,y,z,.066,.059,.127,gap,.01)
   block(s*.492,y+.006,z+dir*.083,.024,.016,.012,bright,.005)
  }
 }
 // Die-cast surrounds and pressed glass meet on a radiused perimeter.
 // Radius values can differ between the four corners, starting top right.
 const perimeter=(w,h,r,fn,steps=1)=>{
  const points=[]
  for(let j=0;j<4;j++){
   const k=Array.isArray(r)?r[j]:r
   const x=(j===0||j===3?1:-1)*(w/2-k),y=(j<2?1:-1)*(h/2-k)
   for(let i=0;i<5;i++){
    const a=pi*.5*(j+i/4)
    points.push([x+k*cos(a),y+k*sin(a)])
   }
  }
  const path=[]
  for(let i=0;i<points.length;i++){
   const [x,y]=points[i],[u,v]=points[(i+1)%points.length]
   path.push(fn(x,y))
   // Sample long edges before bending a frame around a crowned lens.
   if(i%5===4)for(let j=1;j<steps;j++)path.push(fn(lerp(x,u,j/steps),lerp(y,v,j/steps)))
  }
  return [...path,path[0]]
 }
 const surround=(x,y,z,w,h,r,profile,m=chrome)=>{
  const rows=profile.map(([extra,depth])=>perimeter(w+2*extra,h+2*extra,
    r.map(q=>max(.001,q+extra)),(u,v)=>[x+u,y+v,z+depth]))
  return skin(rows,m)
 }
 // 1971 black rectangular grille and two circular sealed-beam reflectors.
 // The photographed 144 carries a pair of dealer-fitted high beams.
 // The 145 retains the plain grille with only the outer headlamps.
 const beamY=.668,aux=estate?null:[.334,.648,nose-.088]
 const border=[[-.013,-.009],[-.011,-.023],[-.009,-.028],[-.003,-.03],[.002,-.027],[.004,.003]]
 const corners=[.022,.022,.028,.028]
 // The parking lights have horizontal flutes above and below a small
 // vertically ribbed window. TP 756 p.54 and TP 764 p.51 show both ends.
 const parkingGlass=gpu?std(0xf6f1e4,.21,.16,{emissive:0xffe6bc,emissiveIntensity:.24,
  map:ctx.canvas(96,240,(g,w,h)=>{
   g.fillStyle='#efefed';g.fillRect(0,0,w,h)
   for(let i=0;i<h;i+=5){
    if(i>=90&&i<150)continue
    g.fillStyle='#aaa9a4';g.fillRect(0,i,w,2)
    g.fillStyle='#fff';g.fillRect(0,i+2,w,1)
   }
   for(let i=0;i<w;i+=10){
    g.fillStyle='#939597';g.fillRect(i,90,3,60)
    g.fillStyle='#fff';g.fillRect(i+3,90,3,60)
   }
  })}):lampWhite
 const lensScrew=([x,y,z],dir)=>{
  disc(x,y,z,.0055,.003,gap,12)
  disc(x,y,z+dir*.0015,.004,.003,bright,12)
  if(gpu)for(const a of [-.41,1.16])
   box(body,x,y,z+dir*.0031,.0056,.0011,.0004,mould).rotation.z=a
 }
 block(0,beamY,nose-.006,.927,.254,.026,gap,.012,2)
 surround(0,beamY,nose,.921,.25,corners,border)
 for(let i=-25;i<=25;i++)box(body,i*.0173,beamY,nose-.022,.0042,.221,.01,mould)
 for(let i=-24;i<=24;i++)box(body,i*.0173,beamY,nose-.027,.0015,.218,.001,alloy)
 for(let i=-3;i<=3;i++)box(body,0,beamY+i*.031,nose-.02,.891,.003,.006,mould)
 block(0,beamY,nose-.034,.762,.012,.008,bright,.003).rotation.z=-.291
 // Early medallion is a circular iron mark on the diagonal, offset to
 // the car's left. A dark roundel masks the junction with the slash.
 disc(-.131,.704,nose-.044,.037,.011,bright,28)
 disc(-.131,.704,nose-.051,.03,.004,gap,28)
 block(-.131,.704,nose-.054,.086,.016,.005,mould,.002)
 emblem('VOLVO',-.131,.704,nose-.058,.078,.013,true)
 for(const s of sides){
  const x=s*.603
  const outer=s<0?[.02,.035,.065,.022]:[.035,.02,.022,.065]
  surround(x,beamY,nose,.287,.25,outer,border)
  skin([perimeter(.269,.234,outer,(u,v)=>[x+u,beamY+v,nose-.013]),
   perimeter(.012,.012,.004,(u,v)=>[x+u,beamY+v,nose-.011])],gap)
  if(aux){
   const [u,h,z]=aux,l=s*u
   block(l,.495,nose-.062,.026,.067,.028,mould,.004)
   block(l,.522,nose-.068,.047,.014,.066,alloy,.004)
   disc(l,h,z+.031,.113,.044,gap,30)
   disc(l,h,z+.011,.115,.013,chrome,36)
   disc(l,h,z+.004,.106,.01,rubber,32)
   disc(l,h,z,.1,.011,ctx.driving,36)
   mesh(body,new T.TorusGeometry(.109,.004,5,36),bright,l,h,z-.003)
   for(const k of sides)disc(l+k*.105,h,z-.005,.003,.004,mould,8)
  }
  // The inboard cutout is concentric with the headlamp. The outer edge
  // bows with the chrome frame and narrows towards the lower screw.
  const crescent=(inset,d,mat)=>skin(range(16,t=>{
   const q=2*t-1,v=(.068-inset)*q
   const inner=.603+sqrt((.106+inset)**2-v*v)
   const outer=.732-inset+.004*q-.007*q*q
   return [0,.08,.33,.67,.92,1].map(f=>[
    s*lerp(inner,outer,s>0?1-f:f),beamY+v,nose-d+.004*(2*f-1)**4+.003*q**12])
  }),mat)
  crescent(0,.021,gap)
  crescent(.0015,.026,chrome)
  crescent(.0045,.031,parkingGlass)
  for(const k of sides)lensScrew([s*(.714+.002*k),beamY+k*.05,nose-.031],-1)
  disc(x,beamY,nose-.021,.105,.017,mould,36)
  disc(x,beamY,nose-.033,.101,.017,bright,36)
  disc(x,beamY,nose-.041,.094,.009,gap,36)
  disc(x,beamY,nose-.046,.089,.011,headlamp,36)
  mesh(body,new T.TorusGeometry(.098,.005,6,36),bright,x,beamY,nose-.041)
  bead([[s*.735,.55,nose-.003],[s*.735,.513,nose-.003],[s*.735,.459,nose+.011]],.002,gap)
  // Low corner indicator, integrated into the radiused nose below the grille.
  const signal=indicators[s>0?1:0]
  const cornerLamp=(d,h,m)=>{
   const points=[[.747,nose+.016],[.792,nose+.017],[.809,nose+.024],[.825,nose+.043],[.838,nose+.068],[.848,nose+.099],[.851,nose+.144]]
   const strips=points.map(([u,z],i)=>{
    const a=pi*.5*min(1,i*.246)
    return [[-.007,-h],[d*.63,-h],[d,-h+.006],[d,h-.006],[d*.63,h],[-.007,h]].map(([r,v])=>[s*(u+sin(a)*r),.499+v,z-r*cos(a)])
   })
   lensPlaces(skin(s>0?strips:strips.reverse(),m),false)
  }
  cornerLamp(.005,.035,chrome);cornerLamp(.012,.029,signal)
 }
 for(let j=-4;j<=4;j++)box(body,j*.059,.348,nose-.001,.041,.033,.009,gap)
 for(const s of sides)block(.167*s,.342,nose-.056,.031,.083,.024,mould,.004)
 plate(0,.304,nose-.073,0,true)
 // Separate bulbs for indicator, reversing, brake and running light.
 // Fractions of housing height from the manual photos, top at +.5.
 const xLamp=estate?.759:.721,hLamp=estate?.72:.697
 const lampW=estate?.111:.134,lampH=estate?.365:.274
 const split=estate?.058:.166,clearBand=estate?.12:.148,stopBase=estate?-.21:-.245
 const running=(stopBase-.483)/2
 for(const s of sides){
  const x=s*xLamp,y=hLamp,sign=indicators[s>0?1:0]
  // The sedan's outer lower edge turns in to meet the rear panel.
  // The three-colour glass follows the lamp housing instead of standing
  // proud of a flat carrier. Keep a separate reverse band and two circuits.
  const lamp=(u,v,d)=>{
   const q=2*v/lampH,k=2*u/lampW
   const offset=estate?-.006*q*q:.004*q*q
   return [x+s*(u*(1-(estate?.17:.106)*q*q)+offset),y+v,
    tail+tuck(tail,y+v)+d-.008*k*k-.005*q*q]
  }
  const cornerR=[.025,.023,.02,estate?.031:.044]
  const moulding=(dims,mat)=>skin(dims.map(([dr,d])=>
   perimeter(lampW+2*dr,lampH+2*dr,cornerR.map(v=>v+dr),(u,v)=>lamp(u,v,d),6)),mat)
  moulding([[.007,-.009],[.008,.003],[.005,.009],[-.005,.009]],gap)
  moulding([[.004,.005],[.005,.011],[.002,.016],[-.003,.016],[-.006,.009]],chrome)
  const glowBand=(lo,hi,mat)=>{
   const ys=[lo,lo+.009,lo+.025,lerp(lo,hi,.32),lerp(lo,hi,.68),hi-.025,hi-.009,hi]
   const sections=ys.map((f,j)=>{
    const y=f*lampH
    const radius=(k,r)=>sqrt(max(0,r*r-max(0,r-k)**2))-r
    const left=-lampW*.5+.005-radius(lampH*.48-abs(y),.018)
    const right=lampW*.5-.005+radius(lampH*.48-abs(y),y<0?cornerR[3]-.005:.022)
    const fall=[.01,.003,.001,0,0,.001,.003,.01][j]
    return [0,.025,.08,.23,.5,.77,.92,.975,1].map((p,l)=>
     lamp(lerp(left,right,p),y,.029-fall-[.011,.003,0,0,0,0,0,.003,.011][l]))
   })
   const lens=skin(s>0?sections:sections.map(row=>row.reverse()),mat)
   const uv=lens.geometry.attributes.uv
   for(let i=0;i<ys.length;i++)for(let j=0;j<9;j++)
    uv.setXY(9*i+j,[0,.025,.08,.23,.5,.77,.92,.975,1][j],(ys[i]-lo)/(hi-lo))
  }
  glowBand(split,.483,sign)
  glowBand(split-clearBand,split,backChamber)
  glowBand(stopBase,split-clearBand,brakeChamber)
  glowBand(-.483,stopBase,red)
  // Raised red reflex panel with a clear path for the running lamp.
  // The estate's third screw sits in its tapered lower tip.
  const centre=lampH*running,refH=lampH*(estate?.246:.194)
  const outline=perimeter(lampW-.029,refH,[.006,.006,.01,estate?.011:.031],
   (u,v)=>[u*(1-(estate?.19:.055)*(.5-v/refH)),v],6)
  const reflex=[[0,.024],[.03,.033],[.1,.032],[.54,.031],[1,.031],[1,.026]].map(([t,d])=>{
   const row=outline.map(([u,v])=>{
    const k=lerp(1,.013/Math.hypot(u,v),t)
    return lamp(k*u,centre+k*v,d)
   })
   return s>0?row:row.reverse()
  })
  lensPlaces(skin(reflex,ctx.unlitRed))
  const screws=estate?[.444,.087,-.452]:[.218,-.226]
  for(const f of screws)lensScrew(lamp(0,f*lampH,f<-.4?.034:.03),1)
  if(estate){
   // A narrow painted strip down each side of the glass continues
   // directly into the opening line alongside the lamp carrier.
   const seam=range(16,t=>paneEnd(false,s*(.883+.011*t),t,.002))
   const lower=[[-.063,.529],[-.036,.532],[-.021,.543],[-.012,.565],[-.005,.631],[0,.768],[0,.858]].map(([dx,y])=>[s*(.677+dx),y,tail+tuck(tail,y)+.003])
   bead([...lower,...seam],.0035,gap)
   block(s*.545,roof+.016,tail-.272,.05,.023,.188,bright,.011,2)
   block(s*.545,roof+.006,tail-.179,.05,.042,.049,alloy,.013,2)
   disc(s*.545,roof+.003,tail-.159,.005,.01,gap,8)
  }else{
   bead([[s*.666,.836,tail-.004],[s*.671,.857,tail+.001],[s*.682,.889,tail+.002]],.0033,gap)
  }
 }
 const ph=estate?.725:.627,pz=tail-(estate?.044:.027)
 block(0,ph,pz+.004,.505,.127,.013,rubber,.006)
 plate(0,ph,pz+.012)
 for(const s of sides){
  block(s*.146,ph+.08,pz+.018,.084,.017,.052,bright,.007)
  box(body,s*.146,ph+.07,pz+.041,.066,.005,.013,lampWhite)
 }
 if(estate){
  block(0,.582,tail-.001,.302,.028,.02,gap,.009)
  for(const s of sides)block(s*.148,.589,tail+.029,.021,.026,.062,bright,.009)
  block(0,.591,tail+.054,.31,.022,.023,bright,.009,2)
  disc(.194,.577,tail+.014,.013,.026,bright,16)
  bead([[-.614,.529,tail+tuck(tail,.529)+.003],[0,.529,tail+tuck(tail,.529)+.003],[.614,.529,tail+tuck(tail,.529)+.003]],.0033,gap)
  disc(0,.929,tail+.023,.015,.044,mould,14)
  const blade=(t,d=.012)=>paneEnd(false,-.723+.671*t,.121,d)
  bead([[0,.929,tail+.048],[-.06,.964,tail+.038],blade(.5,.033)],.006,alloy)
  bead(range(10,t=>blade(t)),.006,mould)
  bead([blade(.12),blade(.5,.033),blade(.88)],.0035,nickel)
 }else{
  bead(range(17,t=>[(t-.5)*1.336,.843+.009*bow(2*t-1),tail+.003]),.007,gap)
  bead(range(17,t=>[(t-.5)*1.343,.855+.009*bow(2*t-1),tail+.001]),.011,paint)
  disc(0,.782,pz+.015,.026,.028,bright,20)
  disc(0,.782,pz+.03,.016,.005,alloy,16)
  box(body,0,.782,pz+.033,.003,.017,.002,gap)
  // Stamped licence lamp hood with a chamfered lip, rolled across both ends.
  const ledge=(h,z,w)=>[-1,-.98,-.92,-.5,0,.5,.92,.98,1].map(u=>
   [u*w,h-.005*u*u,pz+z-.009*u*u-.028*u**24])
  skin([ledge(.748,0,.201),ledge(.748,.014,.209),ledge(.744,.023,.214),ledge(.721,.058,.232),
   ledge(.716,.059,.233),ledge(.711,.044,.23),ledge(.71,0,.221)],chrome)
  skin([ledge(.706,.006,.228),ledge(.707,.056,.231)],gap)
 }
 // The 145 lettering sits low on the curved tailgate. On the 144 both
 // badges sit on the straight part of the recessed licence panel.
 const ex=estate?-.482:-.453,ey=estate?.645:.753
 const panelZ=h=>estate?tail+tuck(tail,h):pz+lerp(tuck(tail,.55),0,(h-.55)/.253)
 const plaque=(text,x,h,width)=>{
  const z=panelZ(h),angle=estate?.12:.066
  block(x,h,z+.002,width,.031,.006,mould,.003).rotation.x=angle
  block(x,h,z+.004,width-.004,.027,.005,brushed,.0025).rotation.x=angle
  emblem(text,x,h,z+.006,text==='Automatic'?.136:.11,.024,false,angle)
 }
 emblem('VOLVO',ex,ey,panelZ(ey)+.002,estate?.214:.223,.024,false,estate?.093:.066)
 plaque('de Luxe',ex,ey-.043,estate?.192:.202)
 if(!estate)plaque('Automatic',.445,ey,.195)
 // Parcel shelf, bench seat, vinyl front seats with pleating and open
 // head restraints, door cards, ribbon speedometer and two-spoke wheel.
 // The footwells end on the inner faces of the wheel housings.
 block(0,.524,0,1.491,.149,2*(ax-archR),cabinFloor,.028)
 block(0,.524,-ax+.04,2*well,.149,2*(archR-.04),cabinFloor,.028)
 block(0,.524,ax-.105,.978,.149,2*(archR-.105),cabinFloor,.028)
 block(0,.682,1.701,1.433,.064,1.277,mould,.018)
 if(!estate)block(0,.9,1.305,1.529,.041,.712,cabinFloor,.014)
 block(0,.688,.633,1.371,.136,.517,vinyl,.06,2)
 block(0,.83,.917,1.402,.395,.139,vinyl,.054,2).rotation.x=.204
 block(0,.836,-.721,1.529,.151,.32,mould,.039)
 block(-.379,.895,-.546,.46,.106,.064,gap,.023)
 box(body,-.379,.908,-.513,.386,.017,.007,nickel)
 const column=new T.Group(),rs=new T.Group()
 column.position.set(-.378,.922,-.35);column.rotation.x=-.398
 body.add(column);column.add(rs);body.userData.rs=rs
 mesh(rs,new T.TorusGeometry(.176,.014,6,36),mould)
 rounded(rs,0,0,0,.351,.034,.033,mould,.01)
 rounded(rs,0,0,.009,.112,.072,.054,gap,.016)
 block(0,1.278,-.308,.218,.065,.028,mould,.011)
 box(body,0,1.344,-.324,.014,.134,.013,gap).rotation.x=-.24
 for(const s of sides){
  const x=s*.372
  block(x,.629,-.108,.548,.132,.468,vinyl,.043)
  block(x,.836,.121,.55,.49,.121,vinyl,.05,2).rotation.x=.221
  block(s*.768,.736,.045,.089,.336,1.786,cabinFloor,.023)
  for(const k of sides){
   cyl(body,x+.109*k,1.093,.186,.008,.113,alloy,9)
   block(x+.128*k,1.167,.191,.034,.134,.061,mould,.014)
   block(x,1.168+k*.053,.191,.269,.037,.061,mould,.016)
  }
  if(gpu)for(let k=-4;k<=4;k++){
   box(body,x+k*.051,.834,.185,.004,.403,.004,cabinFloor).rotation.x=.221
  }
 }
 // The short rolled tip sits near the left spare-wheel well, below
 // the bumper. The live exhaust and pop flash use this same endpoint.
 const pipe=[[-.31,.258,1.532],[-.35,.258,2.001],[-.377,.246,2.217],
  [-.419,.242,tail-.138],[-.493,.233,tail-.099],[-.514,.221,tail-.042]]
 bead(pipe,.028,alloy)
 const tip=pipe[pipe.length-1]
 disc(...tip,.029,.012,bright,22).rotation.y=-.347
 disc(tip[0]-.003,tip[1],tip[2]+.007,.024,.004,gap,22).rotation.y=-.347
 body.userData.outlet=new T.Vector3(...tip)
 body.userData.classicLights={
  aux,front:[.603,beamY,nose-.056],rear:[xLamp,hLamp+running*lampH,tail+.034],
  reverse:[xLamp,hLamp+(split-clearBand/2)*lampH,tail+.034]
 }
}
