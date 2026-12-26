import {wingMirror} from './wingMirror.js'
import {frontWellHalfWidth} from './chassis.js'
import {lensPlaces} from './lampglass.js'

// 900 series. Distances are in metres from the axle midpoint. The 945
// keeps the long roof, narrower upright lamp clusters and one-piece hatch.
// The saloon's outer lamps wrap round the wing, its inner pair lift with
// the lid. Both share the scuttle, front doors and lower body dies.
export function series940(ctx){
 const {T,model,spec,body,mesh,loft,tube,box,cyl,rounded,std,paint,glass,sidePane,
  gap,rubber,mould,alloy,bright,gpu,red,brakeChamber,backChamber,
  indicators,headlamp,plate,emblem}=ctx
 const estate=model===945, {sin,cos,PI:pi,abs,max,min}=Math
 const sides=[-1,1],ax=spec.base/2
 const range=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
 const mix=(a,b,t)=>a+(b-a)*t, sat=t=>max(0,min(1,t))
 const skin=(rows,m=paint)=>loft(body,rows,m)
 const bead=(pts,r=.003,m=gap,loop=false)=>tube(body,pts,r,m,loop)
 const block=(...args)=>rounded(body,...args)
 const disc=(x,y,z,r,h,m,n=18)=>{
  const o=cyl(body,x,y,z,r,h,m,n);o.rotation.x=pi/2;return o
 }
 const front=-spec.nose,back=front+spec.length,nose=front+.116,tail=back-.124
 // Volvo 940 NL, p.21. Scale the two drawings separately to the 2770 mm
 // between hubs. The leading and trailing edges bow in plan, so the
 // centre of the windscreen sits 68 mm ahead of the A-post at its base.
 const belt=.889,roof=spec.height-.039,fw=-.82,b=spec.bPost,c=1.198
 const screen=t=>mix(fw,-.241,t)-.008*sin(t*pi)-.005*(t-t**10)
 const rear=t=>estate?tail-.127*t-.072*t*t:1.733-.47*t-.056*t*t-.012*t**9
 // Identical windscreen and A-post pressing on both bodies. The estate
 // roof gains its additional height behind the screen.
 const eave=z=>roof-(estate?.025*sat((screen(1)+.92-z)/.92)**2:0)
  -.018*sat((screen(1)+.242-z)/.242)**2
  -(estate?.008:.015)*sat((z-rear(1)+.251)/.251)**2
 const shoulder=z=>sat((z-1.485)/.154)
 const lift=z=>estate?0:.112*shoulder(z)**2*(3-2*shoulder(z))
 const chrome=std(0xd0d5d9,.25,.72,{side:T.DoubleSide})
 const graphite=std(0x282c30,.5,.08,{side:T.DoubleSide})
 const clear=std(0xd6d9db,.22,.35,{side:T.DoubleSide})
 const vinyl=std(0x282729,.72,.01),cloth=std(estate?0x63594b:0x444955,.92,0)
 const windowMat=gpu?glass:sidePane
 if(!gpu)windowMat.side=T.DoubleSide

 // A flat shoulder runs over both wheel openings. The sides tuck under
 // the doors, with a second pressed line just below the rub strip.
 const rise=z=>sat((fw-z)/(fw-nose))
 const beltY=z=>belt-.103*rise(z)**1.85+lift(z)-(estate?0:.019*sat((z-rear(0))/(tail-rear(0))))
 const taper=z=>.062*sat((nose+.203-z)/.203)**2+.043*sat((z-tail+.157)/.157)**2
 const flank=(y,z)=>{
  const r=sat((beltY(z)-y)/.032),low=sat((.51-y)/.269)
  return spec.width/2-.008-.018*((y-.613)/.364)**2-.028*low*low-.031*(1-r)**2-taper(z)
    -.004*sat(1-abs(y-.572)/.013)-.003*sat(1-abs(y-.315)/.009)
 }
 const side=(s,y,z,d=0)=>[s*(flank(y,z)+d),y,z]
 const ar=.371,n=gpu?28:18,well=frontWellHalfWidth(model,spec)
 // Arch lips on a 940 flatten above the tyre and turn down abruptly
 // at the sill. One superellipse drives the cut, the flare and liner.
 const arch=(u,a)=>Math.pow(max(0,1-abs(u)**(a<0?2.72:2.47)),1/(a<0?2.72:2.47))
 const stations=[0,.012,.033,.068,.107,.158,.22,.303,.362].map(h=>nose+h)
 for(const a of [-ax,ax]){
  stations.push(a-.4,a-.386,...range(n,t=>a-ar*cos(t*pi)),a+.386,a+.4)
  if(a<0)stations.push(-.92,fw,-.61,-.33,0,b,.48,.743,.926)
  else if(!estate)stations.push(1.485,1.52,1.605,1.639,rear(0))
 }
 stations.push(1.81,1.922,2.126,2.241,...[.151,.11,.07,.042,.024,.01,0].map(h=>tail-h))
 stations.sort((a,b)=>a-b)
 const cut=z=>{
  const d=abs(abs(z)-ax)
  if(d<=ar+.00001)return spec.rolling+(z<0?.36:.338)*arch(d/ar,z)
  // The bumper wraps over the bottom of the fender. Above the skirt
  // the wing only needs to extend as far as the impact bar.
  if(z>ax)return .416
  return z< -ax?.403:.229
 }
 const section=z=>{
  const y=cut(z),h=beltY(z)
  return [y,...[.301,.315,.333,.481,.556,.572,.589,.691,.713].map(v=>max(v,y)),
   h-.059,h-.035,h-.018,h-.008,h]
 }
 for(const s of sides){
  skin(stations.map(z=>section(z).map(v=>side(s,v,z))))
  for(const a of [-ax,ax]){
   const edge=(t,r,d)=>side(s,spec.rolling+(r-(a<0?.011:.033))*arch(cos(t*pi),a),a-r*cos(t*pi),d)
   skin(range(n,t=>[[.359,.003],[.362,.006],[.373,.008],
    [.394,.006],[.403,.002],[.409,-.002]].map(([r,d])=>edge(t,r,d))))
   // Share the rolled edge and the inner panel. The front tub has to
   // take the inside shoulder at full lock, including below the hub.
   const inner=a<0?well:.526
   skin(range(n,t=>{
    const [x,y,z]=edge(t,.359,-.115)
    return [edge(t,.359,.003),[x,y,z],[s*inner,y,z],[s*inner,.254,z]]
   }),gap)
   block(s*.714,.222,a+.391,.216,.224,.014,rubber,.006).rotation.x=-.14
  }
  block(.812*s,.24,0,.062,.047,1.977,paint,.013)
  const beltStrip=(z1,z2)=>skin(range(10,t=>{
   const z=mix(z1,z2,t),r=min(1,t*13,(1-t)*13)
   return [[.474,0],[.478,.009],[.484,.014],[.51,.014],[.517,.009],[.521,0]]
    .map(([y,d])=>side(s,y,z,d*r))
  }),graphite)
  for(const [a,d] of [[-.992,fw-.003],[fw+.003,b-.004],[b+.004,1.011]]){
   beltStrip(a,d)
   bead(range(9,t=>side(s,.508,mix(a+.008,d-.008,t),.015)),.0025,chrome)
  }
  bead(range(16,t=>side(s,.295,mix(fw+.018,.93,t),.001)))
  for(const z of [fw,b,c]){
   const cutLine=z===c?[[.936,.293],[.966,.426],[1.014,.525],[1.069,.587],[1.151,.623],[c,.668]]
    :[.296,.39,.484,.544,.623,.668].map(y=>[z+(z===fw?.022*sat((.68-y)/.4):0),y])
   bead([...cutLine,...[.716,.781,.843,.856,.869,.881,belt].map(y=>[z,y])].map(([p,y])=>
    side(s,y,p,z===c&&y>.5&&y<.65?.009:.002)))
  }
  for(const z of [b-.148,c-.166]){
   const h=.803,x=flank(h,z)
   // A shallow finger cup and two shoulders support the pull.
   block(s*(x-.001),h-.004,z,.012,.069,.118,paint,.006,2)
   block(s*(x+.004),h-.006,z,.009,.05,.106,gap,.004,2)
   for(const k of sides)block(s*(x+.005),h+.006,z+k*.087,.021,.022,.03,graphite,.006,2)
   block(s*(x+.017),h+.006,z,.021,.025,.202,graphite,.009,2)
   bead(range(7,t=>[s*(x+.027-.004*(2*t-1)**8),h+.011,z+.19*(t-.5)]),.002,alloy)
   if(z===b-.148){
    const barrel=flank(h-.066,z)+.004
    cyl(body,s*barrel,h-.066,z+.081,.019,.011,gap,16).rotation.z=pi/2
    cyl(body,s*(barrel+.006),h-.066,z+.081,.014,.006,alloy,16).rotation.z=pi/2
    box(body,s*(barrel+.01),h-.066,z+.081,.003,.003,.014,gap)
   }
  }
  const lamp=indicators[s>0?1:0]
  // Wing repeater sits in a rubber grommet, just above the pressing.
  block(s*.867,.605,-.932,.014,.042,.062,gap,.006)
  block(s*.875,.605,-.932,.009,.033,.053,lamp,.004)
  if(gpu)for(const d of [-1,1])
   box(body,s*.879,.605,-.932+.021*d,.0016,.027,.0015,chrome)
  if(s<0){
   const corners=[]
   for(const k of range(23,(_,k)=>k)){
    const a=pi*k/12
    corners.push(side(s,.757+.072*Math.sign(sin(a))*abs(sin(a))**.35,
     1.771+.075*Math.sign(cos(a))*abs(cos(a))**.35,.002))
   }
   bead(corners,.0025,gap,true)
  }
 }
 // The centre tunnel, sill returns and two dark inner wheel housings
 // close the bottom even from low angles.
 const sill=-ax+ar
 block(0,.325,(sill-2.045)/2,2*(well+.002),.181,2.045+sill,gap,.034)
 block(0,.325,(sill+2.195)/2,1.154,.181,2.195-sill,gap,.034)
 for(const [z,d] of [[0,2.019],[(1.77+tail-.03)/2,tail-1.80],[-1.95,.36]])block(0,.32,z,1.625,.143,d,gap,.036)
 for(const end of [nose,tail]){
  const h=beltY(end)
  const inset=estate?.034:.029,half=estate?.37:.34
  const p=estate?.704:.753
  const sections=end===nose?[[.403,0],[.49,0],[.599,0],[.77,0],[h,0]]:
   [[.416,0],[.496,0],[.549,0],[p-.109,0],[p-.102,.35],[p-.09,.92],[p-.079,1],
    [p+.063,1],[p+.078,.93],[p+.086,.22],[p+.09,0],[h-.02,0],[h,0]]
  // Sample the precise wing edge even between its crease stations.
  // This keeps the rolled top corners closed above the light clusters.
  const ys=section(end)
  for(const y of ys){
   const i=sections.findIndex(([v])=>v>=y)
   if(i<=0||sections[i][0]===y)continue
   const [lo,a]=sections[i-1],[hi,b]=sections[i]
   sections.splice(i,0,[y,mix(a,b,(y-lo)/(hi-lo))])
  }
  skin(sections.map(([y,depth])=>{
   const i=ys.findIndex(v=>v>=y)
   const x=i<=0?flank(y,end):mix(flank(ys[i-1],end),flank(ys[i],end),(y-ys[i-1])/(ys[i]-ys[i-1]))
   const seq=[[0,1],[half-.07,1],[half-.051,.91],[half-.031,.44],[half-.014,.06],[half,0],[x,0]]
   return [...seq.slice(1).reverse().map(([x,k])=>[-x,k]),...seq].map(([x,k])=>[x,y,end-inset*depth*k])
  }))
 }
 // Bonnet centre crease, wiper plenum and short high saloon boot.
 const curve=(u,t,forward)=>(1-u*u)*(forward?-.068+.038*t:estate?.013*t:.038-.017*t)
 const crease=k=>.428+.15*k-.018*k*k
 const deck=(u,z,forward)=>{
  const h=beltY(z),k=forward?sat((z-nose)/(fw-nose)):sat((tail-z)/(tail-rear(0)))
  if(forward){
   // The two broad bonnet ridges terminate at the grille shoulders.
   // The forward folded hem overhangs the E-code glass.
   const x=abs(u),shoulder=sat((crease(k)+.029-x)/.065)
   const ridge=(.013-.009*k)*shoulder*shoulder*(3-2*shoulder)
   const brow=(.044-.017*x*x)*sat((1-x)/.067)**.5*(1-k)**6
   return [u*flank(h,z),h+.023*k*(1-u*u)+.019*sin(k*pi)*(1-u**6)+ridge*(1-k**4),
    z+k*curve(u,0,true)-brow]
  }
  return [u*flank(h,z),h+.023*k*(1-u*u)+.014*sin(k*pi)*(1-u**6),z+k*curve(u,0,false)]
 }
 for(const forward of estate?[true]:[true,false]){
  const lo=forward?nose:rear(0),hi=forward?fw:tail
  if(forward){
   const row=k=>{
    const r=crease(k),v=[.1,.24,.335,r-.045,r-.023,r,r+.018,r+.041,.722,.874,.94,.962,.985,1]
    return [...v.slice().reverse().map(x=>-x),0,...v].map(x=>deck(x,mix(lo,hi,k),true))
   }
   skin(range(18,row))
   const hem=row(0),lip=hem.map(([x,y,z])=>[x,y-.009,z-.002])
   skin([hem,lip,hem.map(([x,y])=>[x,y-.014,nose+.001])])
   skin([lip,lip.map(([x,y,z])=>[x,y-.007,z+.002])],rubber)
  }else skin(range(16,t=>range(22,v=>deck(2*v-1,mix(lo,hi,t),false))))
  for(const s of sides){
   const path=range(18,t=>deck(s*(forward?.964-.045*t:.827),mix(lo,hi,t),forward))
   bead(path,.0033)
   if(forward){
    for(let i=0;i<18;i++){
     const [x,y,z]=deck(s*(.012+i*.017),fw-.076,true)
     box(body,x,y+.001,z,.007,.004,.046,graphite).rotation.x=.024
    }
    const [x,y,z]=deck(.455*s,fw-.164,true)
    block(x,y+.005,z,.031,.011,.021,graphite,.005)
   }
  }
  bead(range(22,t=>deck(2*t-1,forward?fw-.118:rear(0)+.022,forward)),.002)
 }
 if(!estate){
  const [x,y,z]=deck(-.91,1.874,false)
  cyl(body,x,y+.009,z,.023,.023,rubber,16)
  cyl(body,x,y+.022,z,.013,.012,chrome,16)
  bead([[x,y+.022,z],[x,y+.077,z+.004],[x,y+.492,z+.035]],.0033,graphite)
  cyl(body,x,y+.492,z+.035,.005,.013,mould,10)
 }

 // Windshield, side glass and roof all share a single tumblehome.
 // Draw successively inset outlines to round each window corner without
 // placing a dark opaque shell inside the glazed area.
 const width=t=>flank(belt,fw)-.092*t-.046*t*t
 const edgeZ=(z,t)=>(flank(belt,fw)-flank(beltY(z),z))*(1-t)
 const sideWindow=(s,z,t,d=0)=>[s*(width(t)+d-edgeZ(z,t)),mix(belt+lift(z),eave(z),t),z]
 const endWindow=(forward,u,t,d=0)=>{
  const z=forward?screen(t):rear(t)
  const bow=mix(!forward&&estate?0:.023,.019,t)
  return [u*(width(t)-(forward?0:edgeZ(z,t))),mix(belt+(forward?0:lift(rear(0))),eave(z),t)+bow*(1-u*u),
   z+curve(u,t,forward)+(forward?-d:d)]
 }
 const breaks=[.1,.24,.4,.6,.76,.9,.972]
 function windowPanel(fn,[left,right,bottom,top],lateral=false,frit=false){
  const ring=(f,d)=>{
   const a=lateral?0:left*f,b=lateral?1:1-right*f,y=bottom*f,h=1-top*f
   const rx=(lateral?.025:.014)*f,ry=.041*f,pts=[]
   const knots=[[b-rx,h-ry],[a+rx,h-ry],[a+rx,y+ry],[b-rx,y+ry]]
   for(let j=0;j<4;j++){
    const [x,v]=knots[j],[x1,v1]=knots[(j+1)%4]
    for(let k=0;k<=3;k++){
     const angle=pi*.5*(j+k/3)
     pts.push([x+rx*cos(angle),v+ry*sin(angle)])
    }
    const angle=pi*.5*(j+1)
    for(const k of breaks)pts.push([mix(x,x1,k)+rx*cos(angle),mix(v,v1,k)+ry*sin(angle)])
   }
   // The pillar faces have a fixed width in metres, independent of how
   // much shorter the opening gets near the roof. Only the tapered tip
   // of the little 944 quarter needs to pinch in.
   if(lateral){
    const inset=m=>f<1?m*f:1.34*m-min(m,.046)*(1.34-f)
    for(const p of pts){
     const reveal=typeof left==='function'?left(p[1]):left
     const span=max(lateral(p[1]),(reveal+right)*1.58)
     p[0]=mix(inset(reveal)/span,1-inset(right)/span,p[0])
    }
   }
   pts.push(pts[0])
   return d===undefined?pts:pts.map(([u,t])=>fn(u,t,d))
  }
  const jamb=ring(frit?.48:1,0),seal=ring(frit?.58:1.13,.006),edge=ring(1.34,.001)
  skin([ring(0,0),ring(frit?.32:.72,0),jamb])
  skin([jamb,seal,edge],gap)
  // Evaluate the glass on the same curved surface as the surround.
  // Use local tangents for the reflection so there is no radial seam
  // where the rows meet in the centre of the backlight.
  const outline=ring(1.34)
  const coords=[1,.72,.48,.24,0].map(f=>outline.map(([u,t])=>[mix(.5,u,f),mix(.5,t,f)]))
  const pane=skin(coords.map(row=>row.map(([u,t])=>fn(u,t,.001))),windowMat)
  const {normal}=pane.geometry.attributes,du=new T.Vector3(),dv=new T.Vector3(),base=new T.Vector3()
  let ix=0
  for(const row of coords)for(const [u,t] of row){
   base.fromArray(fn(u,t,.001))
   du.fromArray(fn(u+.0001,t,.001)).sub(base)
   dv.fromArray(fn(u,t+.0001,.001)).sub(base)
   du.cross(dv).normalize()
   normal.setXYZ(ix++,du.x,du.y,du.z)
  }
  if(!gpu){
   const {position:p,uv}=pane.geometry.attributes
   if(!lateral&&ctx.screens)pane.material=new T.MeshBasicMaterial({map:fn(.5,.5,0)[2]<0?ctx.screens.front:ctx.screens.rear})
   for(let i=0;i<p.count;i++){
    const t=sat((p.getY(i)-belt)/(roof-belt))
    if(lateral)uv.setXY(i,(p.getZ(i)+1)/3.5,(p.getY(i)-.865)/.56)
    else uv.setXY(i,sat(.5+.5*p.getX(i)/width(t)),t)
   }
  }
 }
 const B=t=>b+.101*t,C=t=>c-.092*t
 for(const s of sides){
  const pane=(a,z,margin)=>windowPanel((u,t,d)=>sideWindow(s,mix(a(t),z(t),u),t,d),margin,t=>z(t)-a(t))
  pane(screen,B,[t=>.046+.023*t,.038,.045,.063])
  pane(B,C,[.039,.031,.045,.063])
  // The rear door glass ends ahead of the C-pillar. A separate narrow
  // fixed light and a vertical division bar follow it on both bodies.
  const division=t=>.928+.006*t
  skin(range(10,t=>[sideWindow(s,division(t)-.015,t,.004),sideWindow(s,division(t)+.015,t,.004)]),graphite)
  bead(range(9,t=>sideWindow(s,division(t)-.011,t,.005)),.002,alloy)
  // A fixed quarter in the sloping C post. The wagon instead has a
  // long straight cargo aperture.
  if(estate)pane(C,rear,[.044,.080,.045,.065])
  else{
   const edge=t=>1.483-.32*sat((t-.224)/.776)
   pane(C,edge,[.016,.031,.046,.069])
   // Stitch the C-post to the exact samples of the quarter and rising
   // shoulder. Different tessellations leave slits in the curved corner.
   const base=[edge(0),...stations.filter(z=>z>edge(0)&&z<rear(0)),rear(0)]
   skin([0,...breaks,1].map(t=>base.map(z=>{
    const u=(z-edge(0))/(rear(0)-edge(0))
    const p=sideWindow(s,mix(edge(t),rear(t),u),t)
    p[1]=mix(belt+mix(lift(z),u*lift(rear(0)),t),eave(p[2]),t)
    return p
   })))
   bead(range(15,t=>endWindow(false,s,t,.002)),.005,mould)
  }
  for(const z of [B,C]){
   bead(range(10,t=>sideWindow(s,z(t),t,.003)),.0035)
  }
  const end=estate?tail-.083:1.477
  bead(range(16,t=>sideWindow(s,mix(fw+.031,end,t),.011,.005)),.011,mould)
  bead(range(16,t=>sideWindow(s,mix(fw+.031,end,t),.01,.015)),.003,chrome)
  skin(range(7,k=>{
   const t=k*.31
   return [sideWindow(s,screen(t),t,.008),sideWindow(s,-.617,t,.008)]
  }),gap)
  block(s*.827,.927,-.665,.104,.073,.161,gap,.02,2)
  block(s*.86,.946,-.661,.074,.082,.109,graphite,.023,2)
  wingMirror(ctx,s,graphite,[.938,.966,-.575],[.201,.122,.136],.263,.29,.45)
 }
 windowPanel((u,t,d)=>endWindow(true,u*2-1,t,d),[.042,.042,.046,.059])
 windowPanel((u,t,d)=>endWindow(false,u*2-1,t,d),estate?[.049,.049,.054,.072]:[.057,.057,.05,.067],false,estate)
 const crown=(u,t)=>[u*width(1),eave(mix(screen(1),rear(1),t))+.019*(1-u*u)+.02*sin(t*pi)*(1-u**6),
  mix(screen(1)+curve(u,1,true),rear(1)+curve(u,1,false),t)]
 skin(range(14,t=>range(26,v=>crown(2*v-1,t))))
 for(const s of sides){
  bead(range(16,t=>crown(s*.987,t)),.008,mould)
  bead(range(24,k=>sideWindow(s,mix(screen(.975),estate?rear(.975)-.054:C(.975)+.036,k),.975,.002)),.0055,mould)
  bead(range(9,t=>sideWindow(s,screen(t),t,.002)),.005)
  const pivot=s<0?-.134:.783
  const w=(t,d=.013)=>endWindow(true,pivot-.42+t,.099+(s<0?.03:0)-.025*t,d)
  const hinge=endWindow(true,pivot,.028,.008)
  disc(...hinge,.014,.026,graphite)
  bead([hinge,endWindow(true,pivot-.074,.056,.026),w(0,.034)],.007,mould)
  bead(range(10,t=>w((t-.5)*.636)),.005,rubber)
  for(const k of sides)bead([w(0,.034),w(k*.147,.027),w(k*.274)],.0038,graphite)
  block(...w(0,.029),.025,.016,.014,graphite,.004,2)
  if(estate){
   // Slim longitudinal rails with raised centres and three feet.
   const rail=t=>{const [x,y,z]=crown(.839*s,t);return [x,y+.068-.065*abs(2*t-1)**8,z]}
   bead(range(22,t=>rail(.029+.942*t)),.016,graphite)
   for(const t of [.064,.5,.936]){
    const [x,y,z]=crown(.839*s,t)
    block(x,y+.022,z,.052,.078,.148,graphite,.018,2)
   }
  }
 }

 // Large charcoal bumper covers. The bottom lip and stainless pinstripe
 // follow the curved corners all the way to the returns by the arches.
 for(const dir of sides){
  const z=dir<0?front:back
  const path=[]
  for(const s of sides){
   const half=range(10,t=>[s*.727*t,-.029*t*t,0,1])
   for(let i=1;i<=12;i++){
    const t=i*pi/24
    half.push([s*(.727+.157*sin(t)),-.186+.157*cos(t),s*sin(t),cos(t)])
   }
   const reach=abs(z)-ax-.378
   half.push([s*.884,-.34,s,0],[s*.881,-reach+.045,s,0],[s*.877,-reach+.011,s,0],[s*.861,-reach,s,0])
   path.push(...(s<0?half.reverse():half.slice(1)))
  }
  function sweep(rows,m){
   const points=rows.map(([h,r])=>path.map(([x,d,u,v])=>{
    const height=dir===1?.051:0
    const bottom=dir===1?.025:.034
    const up=height+bottom*sat((.466-h)/.159)
    return [x+u*(r+.033*sat((.353-h)/.13)),h+up,z+dir*(d+v*r)]
   }))
   skin(dir<0?points.reverse():points,m)
  }
  sweep([[.309,-.128],[.317,-.049],[.329,-.024],[.35,-.018],[.46,-.005],[.487,-.005],
   [.499,-.008],[.508,-.017],[.514,-.06],[.526,-.124],[.526,-.181]],graphite)
  sweep([[.387,-.014],[.392,-.006],[.396,-.007],[.402,-.014]],gap)
  sweep([[.452,-.009],[.455,0],[.462,0],[.466,-.007]],estate||dir>0?chrome:mould)
  sweep([[.215,-.15],[.226,-.083],[.247,-.058],[.31,-.043],[.337,-.046],[.347,-.07]],dir===1?graphite:paint)
  sweep([[.193,-.139],[.204,-.08],[.218,-.074],[.235,-.081]],graphite)
 }
 // The 1995 grille has a rolled outer chrome band, with the vertical
 // or square insert mounted *inside* the lip. Both use a central badge.
 const fy=.652
 block(0,fy,nose-.006,.666,.257,.037,gap,.016,2)
 block(0,fy,nose-.017,.652,.243,.017,gap,.008)
 const rim=(w,h,r,d)=>{
  const loop=[]
  for(let i=0;i<4;i++)for(let j=0;j<=4;j++){
   const a=pi*.5*(i+j/4),x=([1,-1,-1,1][i]*(w-r)+r*cos(a))
   loop.push([x,fy+(i<2?1:-1)*(h-r)+r*sin(a),nose-d+.006*(x/.33)**2])
  }
  return [...loop,loop[0]]
 }
 skin([rim(.329,.126,.015,.017),rim(.328,.125,.014,.042),
  rim(.325,.122,.012,.048),rim(.318,.115,.008,.049),rim(.315,.112,.006,.046),
  rim(.315,.112,.006,.022)],chrome)
 // Two contemporary trim options. The estate carries the vertical
 // bright slats, the saloon the square black grid with bright frame.
 if(estate){
  // Each satin strip is a narrow, hollow rectangle with a polished
  // return at either end. The outside pair are shallower half slots.
  for(let i=-10;i<=10;i++){
   const edge=abs(i)===10,x=i*(edge?.03055:.0307),w=edge?.006:.0095
   const loop=(w,h,d)=>[[-w,-h],[-w,h],[w,h],[w,-h],[-w,-h]].map(([u,v])=>[x+u,fy+v,nose-d+.005*(x/.33)**2])
   // Recessed sides are dark. A bright 21 mm return fills the entire
   // slot when viewed at an angle from the garage camera.
   skin([loop(w,.11,.022),loop(w,.11,.043)],graphite)
   skin([loop(w,.11,.043),loop(w-.001,.109,.046),loop(w-.004,.106,.046)],chrome)
   skin([loop(w-.004,.106,.046),loop(w-.004,.106,.025)],gap)
  }
 }else{
  // 3518658, ten by five cells with stepped leading edges.
  for(let i=-4;i<=4;i++){
   const d=.044-.005*(i/5)**2
   box(body,.0626*i,fy,nose-d+.011,.005,.222,.022,graphite)
   if(gpu)box(body,.0626*i+.0011,fy,nose-d,.001,.222,.001,alloy)
  }
  for(let i=-1.5;i<2;i++){
   const h=fy+i*.044
   skin([[h-.003,.021],[h-.003,.041],[h+.001,.044],[h+.003,.043],[h+.003,.021]].map(([y,d])=>
    range(10,t=>[.626*(t-.5),y,nose-d+.005*(t*2-1)**2])),graphite)
  }
 }
 // Flush ends of the slash are horizontal, cut into the chrome frame.
 const slash=(w,h,d,m)=>skin(range(10,t=>{
  const x=.335*(.5-t)
  return [-w,w].map(u=>[x+u,fy+h*(2*t-1),nose-d+.004*(2*t-1)**2])
 }),m)
 slash(.023,.111,.051,graphite)
 slash(.019,.11,.053,chrome)
 slash(.007,.106,.054,graphite)
 block(0,fy,nose-.055,.082,.082,.012,chrome,.006)
 block(0,fy,nose-.064,.076,.076,.009,gap,.004)
 if(ctx.shield){
  const mark=std(0xffffff,.31,.38,{map:ctx.shield})
  mesh(body,new T.PlaneGeometry(.074,.074),mark,0,fy,nose-.07).rotation.y=pi
 }else emblem('VOLVO',0,fy,nose-.07,.082,.017,true)

 // The front corners and wraparound tail light chambers are swept
 // surfaces. Each gets its own UV rectangle for the live lens texture.
 function corner(s,dir,lo,hi,inner,depth,mat){
  const z=dir<0?nose:tail
  const stations=[0,.031,.13,.26,.38,.418,.455,.493,.53,.568,.606,.641,.69,.76,.83,.9,.972,1]
  const ys=[0,.031,.105,.28,.5,.72,.895,.969,1]
  const lines=ys.map(v=>{
   const y=mix(lo,hi,v),q=abs(2*v-1)**6
   return stations.map(u=>{
    const d=depth-.003*q-.004*abs(2*u-1)**14
    // Round the edge before following the actual wing. A single
    // ellipse here would cut into the pressed corner at the shoulder.
    const a=pi*.5*sat((u-.38)/.226)
    const wrap=dir<0?.126:estate?.088:.093
    const end=z-dir*(wrap-.007*q)*sat((u-.606)/.394)
    const x=mix(typeof inner==='function'?inner(y):inner,flank(y,end)-.028,sat(u/.38))+(.028+d)*sin(a)
    return [s*x,y,end+dir*d*cos(a)]
   })
  })
  const flip=s!==dir
  const lens=skin(flip?lines.map(row=>row.reverse()):lines,mat)
  const {uv}=lens.geometry.attributes
  ys.forEach((v,j)=>stations.forEach((u,i)=>uv.setXY(j*stations.length+i,flip?1-stations[stations.length-1-i]:u,v)))
  if(gpu)lensPlaces(lens,false)
 }
 for(const s of sides){
  const light=(ctx.signals??indicators)[s>0?1:0]
  // The 1994 GL/GLE and FTT photos show a broad lower fog chamber.
  // Three separately switched reflectors share one bowed E-code lens.
  // The main reflector curves around the outboard shoulder of the fog lens.
  const pane=(x,y,d=0)=>[s*x,y,nose-.034+.007*((x-.495)/.25)**2+.004*((y-.673)/.101)**2-d]
  const bevel=y=>.006*sat((abs(y-.674)-.081)/.011)**2
  const seam=y=>.471+.055*(1-sat((y-.638)/.048)**2)
  const inner=y=>.339-.005*(y-.584)/.18+bevel(y),outer=y=>.736-.004*(y-.584)/.18-bevel(y)
  const face=(lo,hi,left,right,m,d=0)=>{
   const rows=[lo,...[.59,.625,.638,.648,.656,.665,.669,.674,.68,.686,.717,.758].filter(y=>lo<y&&y<hi),hi]
   // Keep the lens origin on its side for the mirrored optics UV projection.
   const x0=s*.535
   const light=skin(rows.map(y=>range(gpu?9:5,t=>{
    const p=pane(mix(left(y),right(y),s>0?1-t:t),y,d)
    p[0]-=x0
    return p
   })),m)
   light.position.x=x0
  }
  block(s*.535,.675,nose-.006,.418,.205,.03,gap,.009)
  face(.577,.772,y=>inner(y)-.005,y=>outer(y)+.005,chrome,-.004)
  face(.583,.67,inner,y=>seam(y)-.002,ctx.fog??clear)
  face(.674,.766,inner,y=>seam(y)-.002,ctx.driving)
  face(.583,.766,y=>seam(y)+.002,outer,headlamp)
  const edge=[.583,.638,.648,.656,.665,.67,.674,.68,.686,.766]
  bead(edge.map(y=>pane(seam(y),y,.001)),.0018,bright)
  bead(range(5,t=>pane(mix(inner(.672),seam(.672),t),.672,.001)),.0019,alloy)
  for(const x of [.371,.602,.682])box(body,x*s,.581,nose-.034,.014,.008,.012,alloy)
  corner(s,-1,.569,.778,.735,.012,gap)
  corner(s,-1,.575,.663,.741,.021,light)
  corner(s,-1,.665,.773,.741,.021,ctx.parking??clear)
  // The amber and clear chambers butt against a single vertical rubber seal.
  bead(range(6,t=>[s*(.739-.003*t),.576+.195*t,nose-.025+.003*t]),.003,rubber)
  block(s*.542,.549,nose-.012,.423,.047,.039,paint,.011)
  // Beam wiper pivots are in the painted strip below the glass.
  disc(s*.489,.547,nose-.035,.013,.028,rubber,12)
  disc(s*.489,.547,nose-.049,.009,.006,graphite,12)
  bead([[s*.489,.547,nose-.05],[s*.497,.555,nose-.052],[s*.543,.579,nose-.051],
   [s*.602,.583,nose-.046]],.006,graphite)
  bead([[s*.477,.578,nose-.036],[s*.597,.582,nose-.036],[s*.736,.587,nose-.035]],.005,rubber)
  bead([[s*.493,.578,nose-.04],[s*.589,.584,nose-.045],[s*.722,.587,nose-.04]],.004,graphite)
  block(s*.599,.583,nose-.044,.027,.014,.011,mould,.004)
  // A return flange closes the dark corner under the wraparound lens.
  skin(range(6,t=>{
   const y=.526+.043*t
   return [[.726,-.03],[.779,-.028],[.802,-.021],[.816,-.005],[.818,.023],
    [flank(y,nose+.071),.071]].map(([x,z])=>[s*x,y,nose+z])
  }))
 }
 block(0,.405,front+.016,.614,.148,.019,gap,.008)
 for(const s of sides){
  box(body,s*.28,.407,front+.006,.009,.119,.008,graphite)
  box(body,s*.304,.404,front+.005,.006,.134,.009,mould)
 }
 block(0,.397,front+.011,.524,.148,.016,gap,.008)
 plate(0,.399,front+.007,0,true)
 // Recessed centre cooling slot in the lower valance, below the plate.
 block(0,.297,front+.051,.643,.068,.015,gap,.006).rotation.x=-.14
 for(let i=-5;i<=5;i++)box(body,i*.054,.295,front+.042,.006,.058,.009,graphite).rotation.x=-.14
 box(body,0,.298,front+.038,.618,.005,.006,graphite)

 const py=estate?.704:.753,pz=tail-(estate?.024:.018)
 block(0,py,pz-.004,.512,.129,.012,gap,.005)
 plate(0,py,pz)
 block(0,py+.088,tail+.009,estate?.439:.627,estate?.049:.029,.057,estate?graphite:paint,.013,2)
 if(estate){
  // Short lift handle with bright end caps and the lock to the right.
  for(const s of sides)block(s*.17,py+.088,tail+.038,.086,.037,.007,chrome,.004)
  block(.003,py+.07,tail+.034,.136,.013,.018,rubber,.004)
  disc(.106,py+.086,tail+.04,.014,.008,alloy)
  disc(.106,py+.086,tail+.045,.009,.004,graphite)
  box(body,.106,py+.086,tail+.048,.002,.012,.002,gap)
 }
 const dormant=ctx.unlitRed||std(0x921118,.23,.09,{side:T.DoubleSide})
 // Volvo 940 owner's manual 6:7–6:8, lamp numbers read from the
 // outside in. On the sedan the moving seam is inclined in rear view.
 // The white row belongs to the lid. The shorter amber outer row stays
 // on the quarter panel. Set the split from the straight-on GLE photo.
 const divide=y=>.624+.292*(y-.64)
 for(const s of sides){
  block(s*.146,py+.072,tail+.008,.088,.009,.038,clear,.004)
  const signal=indicators[s>0?1:0]
  if(estate){
   // Fog, reverse, indicator and a dual filament 21/5 W lamp at
   // the bottom. Its brighter centre sits within the same red cell.
   corner(s,1,.578,.89,.728,.009,gap)
   corner(s,1,.581,.617,.734,.018,dormant)
   corner(s,1,.619,.68,.734,.019,red)
   corner(s,1,.636,.666,.754,.024,brakeChamber)
   corner(s,1,.683,.749,.734,.019,signal)
   corner(s,1,.752,.808,.734,.019,backChamber)
   corner(s,1,.811,.887,.734,.019,dormant)
   bead([[s*.661,.581,tail+.002],[s*.707,.583,tail+.002],[s*.72,.599,tail+.002],
    [s*.723,.885,tail+.002],...range(12,t=>endWindow(false,.932*s,t,.003))],.004)
   bead(range(12,t=>sideWindow(s,rear(t)-.056,t,.003)),.004)
  }else{
   corner(s,1,.645,.873,divide,.012,gap)
   for(const [a,d,outer,inner] of [[.65,.722,brakeChamber,dormant],[.724,.796,signal,backChamber],[.798,.868,red,red]]){
    corner(s,1,a,d,y=>divide(y)+.007,.022,outer)
    const pane=(lo,hi,r,z,m)=>{
     skin(range(6,t=>{
      const y=mix(lo,hi,t),edge=max(0,abs(2*t-1)-.66)**2
      return range(8,u=>{
       const k=s===1?u:1-u
       return [s*mix(.329+.073*(y-.65)+r+.031*edge,divide(y)-r,k),y,
        tail+z-.003*(abs(2*k-1)**8+edge*8)]
      })
     }),m)
    }
    pane(a-.002,d+.002,0,.013,gap)
    pane(a,d,.006,.022,inner)
   }
   bead([[s*.604,.585,tail+.003],[s*divide(.641),.641,tail+.006],
    [s*divide(.871),.871,tail+.006],[s*.73,beltY(tail),tail]])
  }
 }
 if(estate){
  bead([[-.661,.581,tail+.002],[0,.579,tail+.002],[.661,.581,tail+.002]],.004)
  disc(0,.93,tail+.014,.021,.044,graphite)
  const blade=(t,d=.012)=>endWindow(false,-.639+t*.583,.089,d)
  bead([[0,.93,tail+.038],[-.046,.933,tail+.028],blade(.5,.033)],.009,mould)
  bead(range(10,t=>blade(t)),.006,rubber)
  bead([blade(.09),blade(.5,.033),blade(.91)],.004,graphite)
  const [x,y,z]=crown(0,.999)
  disc(x,y-.012,z,.012,.026,graphite)
 }else{
  bead([[-.604,.585,tail+.003],[0,.582,tail+.003],[.604,.585,tail+.003]],.003)
  disc(.296,.752,tail-.01,.018,.031,chrome)
  disc(.296,.752,tail+.006,.012,.005,graphite)
  box(body,.296,.752,tail+.009,.003,.014,.003,alloy)
 }
 const badgeY=estate?.656:.911
 emblem('VOLVO',estate?-.596:-.5,badgeY,tail+.003,.196,.03)
 // Both body styles were badged 940. The digits sit on individual
 // black backing pieces, with the upper face picking up the sky.
 const bx=estate?.615:.531
 const digits=[
  [[.09,.12],[.2,.06],[.8,.06],[.94,.18],[.94,.84],[.8,.94],[.18,.94],[.06,.83],[.06,.59],[.17,.48],[.94,.48]],
  [[.79,0],[.79,.93],[.71,.93],[.03,.37],[.03,.29],[1,.29]],
  [[.21,.06],[.08,.18],[.08,.82],[.21,.94],[.8,.94],[.94,.83],[.94,.18],[.8,.06],[.21,.06]]
 ]
 digits.forEach((path,i)=>{
  for(const [r,d,m] of [[.004,.003,gap],[.0026,.006,bright]])
   bead(path.map(([x,y])=>[bx+(i-1)*.045+(x-.5)*.038,badgeY+(y-.5)*.031,tail+d]),r,m)
 })
 // High stop lamp sits just inside the heated backlight.
 const [,stopY,stopZ]=endWindow(false,0,.135)
 const tilt=estate?-.172:-.973
 block(0,stopY-.013,stopZ-.063,.249,.073,.093,mould,.018,2).rotation.x=tilt
 const stop=block(0,stopY,stopZ+(gpu?-.011:.009),.204,.031,.01,brakeChamber,.005)
 stop.rotation.x=tilt;stop.userData.noBatch=true;body.userData.stop=stop
 body.userData.classicLights={
  front:[.592,.676,nose-.032],
  high:[.411,.721,nose-.032],
  rear:[estate?.779:.53,estate?.627:.832,tail+.024],
  brake:[estate?.779:.745,estate?.651:.686,tail+.024],
  reverse:[estate?.779:.47,estate?.78:.76,tail+.024]
 }

 // Charcoal dash, illuminated radio strip, seats with ribbed headrests,
 // and a four-spoke wheel on the live steering column.
 block(0,.418,.02,1.52,.146,1.934,gap,.047)
 block(0,.418,1.21,1.048,.146,.446,gap,.047)
 block(0,.831,-.676,1.536,.186,.344,vinyl,.031)
 block(-.377,.952,-.584,.458,.128,.16,vinyl,.042,2)
 block(-.377,.946,-.502,.406,.092,.012,gap,.006)
 for(const x of [-.466,-.31]){
  disc(x,.946,-.491,.042,.016,graphite)
  disc(x,.946,-.481,.037,.006,gap)
  box(body,x-.008,.956,-.476,.003,.033,.002,clear).rotation.z=.76
 }
 block(0,.799,-.481,.263,.21,.091,graphite,.013)
 block(0,.805,-.432,.197,.041,.009,gap,.004)
 box(body,0,.81,-.427,.125,.013,.002,alloy)
 const mount=new T.Group(),rs=new T.Group()
 mount.position.set(-.378,1.039,-.371);mount.rotation.x=-.56
 body.add(mount);mount.add(rs);body.userData.rs=rs
 mesh(rs,new T.TorusGeometry(.175,.016,7,36),mould)
 rounded(rs,0,0,0,.198,.113,.054,graphite,.021,2)
 for(const s of sides)for(const k of sides)
  rounded(rs,s*.123,k*.051,0,.089,.03,.027,mould,.01).rotation.z=s*k*.362
 block(0,1.287,-.166,.239,.064,.03,mould,.014)
 block(0,1.287,-.149,.222,.052,.006,alloy,.003)
 block(0,1.336,-.186,.018,.093,.017,gap,.006).rotation.x=-.36
 block(0,.573,.799,1.298,.159,.504,cloth,.054,2)
 block(0,.777,1.128,1.328,.442,.152,cloth,.045,2).rotation.x=.212
 block(0,.84,estate?(1.19+tail-.046)/2:1.442,1.47,.098,estate?tail-1.236:.718,vinyl,.024)
 for(const s of sides){
  const x=s*.387
  block(x,.541,-.062,.528,.163,.531,cloth,.052,2)
  block(x,.827,.228,.514,.543,.133,cloth,.047,2).rotation.x=.258
  block(x,.849,.153,.333,.418,.055,vinyl,.025).rotation.x=.258
  block(s*.781,.709,.173,.084,.399,1.941,vinyl,.03)
  for(const [h,z] of [[1.197,.306],[1.09,1.217]]){
   for(const k of sides){
    cyl(body,x+.076*k,h-.103,z,.007,.13,alloy,9)
    block(x+.134*k,h,z,.042,.149,.081,graphite,.017)
    block(x,h+k*.068,z,.279,.038,.084,graphite,.016)
   }
   for(let j=-1;j<=1;j++)block(x,h+j*.032,z,.261,.017,.066,graphite,.008)
  }
 }
 // Rear silencer and right hand downturned outlet in the same frame
 // as the live exhaust plume.
 const tip=[.517,.216,back-.015]
 block(.42,.266,2.012,.261,.16,.413,std(0x45464a,.67,.4),.044,2)
 bead([[.42,.25,2.157],[.438,.245,2.238],[.512,.24,back-.12],tip],.034,alloy)
 disc(...tip,.035,.01,chrome,24).rotation.x+=.216
 disc(tip[0],tip[1]-.001,tip[2]+.006,.029,.004,gap,24).rotation.x+=.216
 body.userData.outlet=new T.Vector3(...tip)
}
