import {wingMirror} from './wingMirror.js'
import {frontWellHalfWidth} from './chassis.js'
import {lensPlaces} from './lampglass.js'

// PV544, B18. All dimensions in metres. The arch centres are the axle datums.
// Bonnet, passenger cell, projecting wings and boot are separate pressings.
export function pv544(ctx){
 const {T,body,mesh,loft,tube,box,cyl,rounded,std,paint,glass,sidePane,gap,rubber,mould,alloy,bright,gpu,red,brakeChamber,backChamber,unlitRed,indicators,headlamp,plate,emblem}=ctx
 const {sin,cos,PI,abs,sqrt,max,min}=Math
 const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
 const join=(a,b,t)=>a+(b-a)*t
 const lerp=(a,b,t)=>a.map((v,i)=>join(v,b[i],t))
 const clamp=t=>min(1,max(0,t))
 // Read a table of sections between its rows. The curve passes through every
 // row, never swings past one and has no corners, so the pressings are round
 // between the measured stations as well.
 const slopes=new Map()
 const bends=rows=>{
  if(!slopes.has(rows)){
   const step=rows.slice(1).map((b,i)=>b.map((v,k)=>(v-rows[i][k])/(b[0]-rows[i][0]))),run=rows.slice(1).map((b,i)=>b[0]-rows[i][0])
   slopes.set(rows,rows.map((row,i)=>row.map((_,k)=>{
    if(!i||i===rows.length-1)return step[i?i-1:0][k]
    const l=step[i-1][k],r=step[i][k],a=run[i-1],b=run[i]
    return l*r<=0?0:3*(a+b)/((2*b+a)/l+(b+2*a)/r)
   })))
  }
  return slopes.get(rows)
 }
 const sample=(rows,u)=>{
  let i=1
  while(i<rows.length-1&&u>rows[i][0])i++
  const a=rows[i-1],b=rows[i],d=b[0]-a[0],t=clamp((u-a[0])/d),m=bends(rows)
  if(t===0||t===1)return t?b:a
  const q=t*t,c=q*t
  return a.map((v,k)=>k?v*(2*c-3*q+1)+b[k]*(3*q-2*c)+d*(m[i-1][k]*(c-2*q+t)+m[i][k]*(c-q)):u)
 }
 // More rows where they stand far apart.
 const dense=(rows,gap)=>gpu?rows.flatMap((b,i)=>{
  if(!i)return [b]
  const a=rows[i-1],n=Math.ceil((b[0]-a[0])/gap-.2)
  return [...Array.from({length:max(0,n-1)},(_,k)=>sample(rows,a[0]+(b[0]-a[0])*(k+1)/n)),b]
 }):rows
 // A soft curve through flat points, with n steps between each pair.
 const flow=(pts,n)=>gpu?new T.CatmullRomCurve3(pts.map(([a,b])=>new T.Vector3(a,b)),false,'centripetal').getPoints(n*(pts.length-1)).map(p=>[p.x,p.y]):pts
 const shell=[]
 let joining=true
 const draw=(rows,mat=paint,flip=false)=>{
  const panel=loft(body,flip?rows.reverse():rows,mat)
  if(joining&&mat===paint)shell.push(panel.geometry)
  return panel
 }
 // Small beads and seals already have densely sampled centre lines.
 // Keep their longitudinal curvature and simplify the circular section.
 const line=(pts,r,m=bright,loop=false)=>{
  if(r>.014||pts.length<4||m===gap&&r<.0049)return tube(body,pts,r,m,loop)
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),loop,'catmullrom',.16)
  const radial=gpu&&r>.006?5:4,n=pts.length
  const steps=n>20?Math.ceil(n*1.5):n*2
  return mesh(body,new T.TubeGeometry(path,steps,r,radial,loop),m)
 }
 const block=(x,y,z,w,h,d,m,r=.012)=>rounded(body,x,y,z,w,h,d,m,r)
 function oval(x,y,z,a,b,c,m,tilt=0){
  const fine=gpu&&max(a,b,c)>.07
  const o=mesh(body,new T.SphereGeometry(1,fine?20:12,fine?12:7),m,x,y,z)
  o.scale.set(a,b,c);o.rotation.x=tilt;return o
 }
 const face=(x,y,z,r,d,m,tilt=0)=>{
  const o=cyl(body,x,y,z,r,d,m,gpu?32:16)
  o.rotation.x=PI/2+tilt;return o
 }
 const sides=[-1,1]
 const black=std(0x121418,.69,.14,{side:T.DoubleSide})
 const nickel=std(0xc8cbcc,.22,.85,{side:T.DoubleSide,envMapIntensity:1.55})
 const ivory=std(0xc1ac8d,.51,.08),vinyl=std(0x47211b,.54,.06)
 const glassSide=gpu?sidePane:glass
 const vertical=[0,.03,.095,.18,.3,.44,.58,.72,.84,.93,.98,1]
 // The window openings need more levels where their corners turn.
 const closer=gpu?[0,.006,.02,.042,.068,.095,.125,.18,.3,.44,.58,.72,.84,.885,.915,.944,.968,.988,.997,1]:vertical
 // Each deck section is z, centre height, width to shoulder, roll-off.
 const prow=[
  [-1.889,.425,.343,.054],[-1.883,.566,.378,.043],[-1.861,.678,.416,.036],
  [-1.821,.731,.441,.047],[-1.778,.774,.465,.05],[-1.749,.804,.477,.047],
  [-1.732,.852,.48,.088],[-1.698,.902,.486,.126],[-1.634,.943,.49,.16],
  [-1.538,.968,.501,.176],[-1.346,.997,.514,.194],[-1.036,1.017,.537,.204],
  [-.828,1.036,.569,.208],[-.747,1.043,.608,.14],[-.699,1.052,.641,.079],[-.648,1.062,.656,.036]]
 const nose=dense(prow,.07)
 const pressed=[
  [1.73,1.062,.611,.061],[1.815,1.011,.597,.059],[1.91,.947,.581,.056],
  [2.019,.875,.559,.056],[2.114,.793,.537,.053],[2.189,.699,.521,.063],
  [2.239,.604,.517,.069],[2.269,.506,.509,.071],[2.272,.396,.506,.027],[2.251,.325,.487,.012]]
 const tail=[...dense(pressed.slice(0,-1),.045),pressed.at(-1)]
 const boot=tail.slice(0,-1)
 const deck=(row,u,offset=0)=>{
  const [z,y,w,b]=row
  return [u*w,y-b*(z<0?.29*u*u+.28*u**6+.43*u**20:.48*u*u+.52*u**6)+offset,z]
 }
 for(const rows of [nose,tail])draw(rows.map(r=>seq(24,t=>deck(r,t*2-1))),paint,true)
 const widths=dense([[-.648,.656],[-.566,.681],[-.444,.69],[-.19,.695],[.19,.696],[.49,.693],[.78,.682],[1.12,.661],[1.45,.638],[1.73,.611]],.14)
 const section=(z)=>z<-.648?sample(nose,z):z>1.73?sample(boot,z):[z,1.062,sample(widths,z)[1],join(.036,.061,clamp((z-.53)/1.2))]
 const opening=z=>{
  const d=abs(abs(z)-1.3)
  return d<.375?.345+sqrt(max(0,.375**2-d*d)):z>1.63?.326:z< -1.6?.335:.238
 }
 const waist=(z,t,s)=>{
  const [,y,w,b]=section(z),h=join(y-b,opening(z),t)
  return [s*(w+.025*sin(PI*t)-.026*t**7),h,z]
 }
 const zs=[...new Set([...widths,...nose,...tail.slice(0,-1)].map(p=>p[0]).concat([-.925,-.924,.924,.925,-1.675,1.675,-1.676,1.676]))].sort((a,b)=>a-b)
 const well=frontWellHalfWidth(544,{...ctx.spec,tyre:.2234*.785})
 block(0,.256,-1.3,2*(well+.002),.091,.748,black,.038)
 block(0,.256,.474,1.015,.091,2.8,black,.038)
 block(0,.349,2.135,1.05,.144,.233,paint,.041)
 block(0,.281,1.911,1.044,.088,.558,black,.043)
 for(const s of sides)draw([[1.691,.293,.534,.752],[1.79,.279,.528,.746],[1.91,.275,.51,.725],[2.104,.273,.501,.682],[2.19,.281,.466,.611],[2.231,.291,.441,.556]].map(([z,y,i,w])=>
  [[s*i,y+.104,z],[s*i,y,z],[s*(w-.036),y,z],[s*(w-.014),y+.008,z],[s*w,y+.039,z],[s*w,y+.105,z]]),paint,s<0)
 block(0,.367,-1.813,1.115,.098,.14,paint,.031)
 block(0,.335,0,1.307,.188,1.807,paint,.067)
 for(const s of sides)draw(zs.map(z=>vertical.map(t=>waist(z,t,s))),paint,s>0)
 for(const [row,front] of [[nose[0],true],[tail[tail.length-2],false]]){
  draw([seq(24,t=>deck(row,t*2-1)),seq(24,t=>[(t*2-1)*row[2],.323,row[0]])],paint,!front)
 }
 // Passenger cell. The same horizontal sections generate the pillars,
 // the curved single windscreen, both side openings and the backlight.
 // y, leading and trailing centre points, half beam, shoulder radii.
 const cell=dense([
  [1.004,-.648,1.73,.682,0,0],[1.032,-.646,1.697,.682,.043,.039],
  [1.062,-.628,1.659,.678,.047,.067],[1.118,-.58,1.59,.67,.053,.111],
  [1.211,-.493,1.442,.654,.07,.155],[1.295,-.418,1.286,.638,.093,.159],
  [1.371,-.352,1.126,.62,.115,.176],[1.42,-.299,1.015,.602,.125,.194],
  [1.458,-.246,.915,.58,.133,.195],[1.488,-.177,.818,.535,.138,.19],
  [1.515,-.091,.708,.448,.135,.172],[1.54,.02,.591,.336,.118,.145],
  [1.552,.119,.481,.21,.084,.093],[1.559,.202,.392,.091,.069,.061],
  [1.56,.312,.313,.001,.0001,.0001]],.034)
 const chord=(y,z)=>{
  const [,f,b,w,l,r]=sample(cell,y),t=clamp((z-f-l)/(b-r-f-l))
  // Fade the roof crown into the actual door shoulder. Anchor both
  // ends to the same width as the adjoining bonnet and boot sections.
  return join(section(z)[2],w+.023*w*4*t*(1-t),clamp((y-1.004)/.271))
 }
 // The curved edges of the backlight wrap down the shoulders. Remap
 // the surface coordinate on both sides of the seal so that the painted
 // surround, seal and glass share the same crown, even in a rear view.
 const backlightY=(y,u)=>{
  const fall=clamp(min((y-1.004)/.151,(1.515-y)/.146))
  const edge=clamp((1-abs(u))/.095)
  return y+(.019-.084*u*u-.004*u**6)*fall*edge
 }
 const pane=(y,u,rear,d=0)=>{
  if(rear)y=backlightY(y,u)
  if(y===1.004)return deck(rear?tail[0]:nose[nose.length-1],u)
  const [,f,b,,l,r]=sample(cell,y)
  const a=abs(u),q=.23*a*a+.77*a**6
  const spring=.058*(1-q)*(1-clamp((y-1.004)/(rear?.151:.072)))
  return [u*chord(y,rear?b-r:f+l),y+spring,rear?b-r*q+d:f+l*q-d]
 }
 const side=(y,z,s,d=0)=>{
  if(y===1.004)return waist(z,0,s)
  return [s*(chord(y,z)+d),y,z]
 }
 const beltZ=zs.filter(z=>z>=-.648&&z<=1.73)
 const fillSide=(y,s)=>{
  const [,f,b,,l,r]=sample(cell,y)
  return beltZ.map(z=>side(y,join(f+l,b-r,(z+.648)/2.378),s))
 }
 // Common knots keep the rounded corners watertight, even at the
 // trailing end of the C-pillar where the boot starts to turn down.
 const ranges=[[1.045,1.389],[1.074,1.392],[1.155,1.369]]
 const heights=[...new Set([...cell.map(r=>r[0]),...ranges.flatMap(([l,h])=>closer.map(t=>join(l,h,t)))])].sort((a,b)=>a-b)
 const slices=(lo,hi)=>heights.filter(y=>y>=lo&&y<=hi).map(y=>(y-lo)/(hi-lo))
 const surround=(fn,m=.011)=>{
  const turn=gpu?t=>.5-.5*cos(PI*t):t=>t,n=gpu?26:16
  const edge=[...seq(n,t=>fn(0,turn(t))),...seq(12,t=>fn(t,1)).slice(1),...seq(n,t=>fn(1,1-turn(t))).slice(1),...seq(12,t=>fn(1-t,0)).slice(1,-1)]
  line(edge,m,rubber,true)
  if(gpu)line(edge.map(([x,y,z])=>[x*1.012,y,z+.007*Math.sign(z)]),.0035,bright,true)
 }
 for(const rear of [false,true]){
  const [lo,hi]=ranges[rear?2:1],strips=slices(lo,hi)
  const extent=t=>{
   const r=rear?.177:.126
   const level=clamp(min(t,1-t)/r),cut=(1-sqrt(1-(1-level)**2))*(rear?.089:.076)
   return (rear?join(.817,.9,t):.932)-cut
  }
  const screen=(t,u,d=0)=>pane(join(lo,hi,t),(2*u-1)*extent(t),rear,d)
  // Share all edge samples with both the aperture and the end panels.
  const whole=y=>{
   const t=clamp((y-lo)/(hi-lo)),w=join(2/3,extent(t),clamp((y-1.004)/(lo-1.004)))
   return [...seq(4,u=>pane(y,join(-1,-w,u),rear)).slice(0,-1),
    ...seq(16,u=>pane(y,(2*u-1)*w,rear)),
    ...seq(4,u=>pane(y,join(w,1,u),rear)).slice(1)]
  }
  draw([...heights.filter(y=>y<lo),lo].map(whole),paint,!rear)
  draw([hi,...heights.filter(y=>y>hi)].map(whole),paint,!rear)
  draw(strips.map(t=>seq(16,u=>screen(t,u))),glass,!rear)
  for(const s of sides)draw(strips.map(t=>{
   return seq(6,u=>pane(join(lo,hi,t),s*join(extent(t),1,u),rear))
  }),paint,rear?s<0:s>0)
  surround((t,u)=>screen(t,u,.004),rear?.0105:.012)
 }
 for(const s of sides){
  const [lo,hi]=ranges[0],strips=slices(lo,hi)
  const openingEdge=(t,u,rear=false,d=0)=>{
   const y=join(lo,hi,t)
   const [,f,,,l]=sample(cell,y)
   const arc=n=>1-sqrt(1-(1-clamp(n))**2)
   const clip=.053*(arc(t/.159)+arc((1-t)/.158))
   const a=rear?.595+.005*t+clip:f+l+.057+clip
   const b=rear?1.236-.038*t-.176*t*t-.067*arc(t/.26)-.309*arc((1-t)/.78):.479+.005*t-clip
   return side(y,join(a,b,u),s,d)
  }
  draw([...heights.filter(y=>y<lo),lo].map(y=>fillSide(y,s)),paint,s>0)
  draw([hi,...heights.filter(y=>y>hi)].map(y=>fillSide(y,s)),paint,s>0)
  for(let i=0;i<3;i++)draw(strips.map(t=>{
   const y=join(lo,hi,t),[,f,b,,l,r]=sample(cell,y)
   const a=i===0?f+l:openingEdge(t,1,i===2)[2],e=i===2?b-r:openingEdge(t,0,i===1)[2]
   return seq(i===2?8:3,u=>side(y,join(a,e,u),s))
  }),paint,s>0)
  for(const rear of [false,true]){
   draw(strips.map(t=>seq(7,u=>openingEdge(t,u,rear))),glassSide,s>0)
   surround((t,u)=>openingEdge(t,u,rear,.004))
  }
  // Hinged vent window, bright channel and rain gutter.
  line(seq(7,t=>side(join(lo,hi,t),-.061+.015*t,s,.005)),.013,rubber)
  line(seq(7,t=>side(join(lo,hi,t),-.061+.015*t,s,.016)),.006)
  line([side(1.032,-.562,s),side(1.143,-.46,s),side(1.334,-.279,s),side(1.418,-.192,s),side(1.435,-.101,s),side(1.444,.18,s),side(1.436,.461,s),side(1.414,.715,s),side(1.371,.92,s),side(1.295,1.114,s),side(1.177,1.32,s,.006),side(1.074,1.509,s,.008)],.009,alloy)
 }
 // Weld shading only along actual shared vertices of the passenger cell.
 // The boot, quarters, roof and pillars form one continuous pressing. Keep
 // panel seams, glass and the four bolt-on wings out of this smoothing pass.
 joining=false
 const joints=new Map(),normal=new T.Vector3()
 for(const g of shell){
  const {position:p,normal:n}=g.attributes
  for(let i=0;i<p.count;i++){
   const key=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*1e5)).join(',')
   let list=joints.get(key)
   if(!list)joints.set(key,list=[])
   list.push([n,i])
  }
 }
 for(const list of joints.values())if(list.length>1){
  const sum=new T.Vector3()
  for(const [a,i] of list)sum.add(normal.fromBufferAttribute(a,i))
  if(sum.lengthSq()<.001)continue
  sum.normalize()
  for(const [a,i] of list)a.setXYZ(i,sum.x,sum.y,sum.z)
 }
 // The front wings end on a vertical flange just ahead of the doors.
 // Each long side spear follows the curvature of its own pressing.
 const fore=dense([
  [-1.864,.547,.294,.533,.637],[-1.843,.675,.347,.556,.687],[-1.799,.742,.389,.576,.731],
  [-1.736,.782,.415,.586,.76],[-1.619,.802,.455,.605,.783],[-1.442,.808,.476,.62,.794],
  [-1.194,.805,.484,.629,.795],[-.96,.795,.499,.638,.795],[-.773,.782,.524,.644,.795],
  [-.649,.773,.628,.689,.79],[-.579,.758,.656,.706,.782],[-.532,.731,.67,.708,.774],
  [-.497,.677,.674,.705,.766],[-.48,.581,.679,.7,.756],[-.466,.407,.678,.694,.727],[-.461,.271,.677,.691,.703]],.05)
 const aft=dense([
  [.777,.26,.656,.685,.695],[.79,.511,.655,.685,.729],[.813,.647,.652,.698,.75],
  [.861,.731,.646,.705,.772],[.93,.783,.647,.705,.788],[1.027,.822,.636,.692,.795],
  [1.158,.852,.619,.678,.795],[1.331,.868,.602,.663,.795],[1.54,.872,.58,.656,.792],
  [1.744,.859,.554,.651,.781],[1.938,.822,.519,.64,.762],[2.063,.778,.486,.625,.74],
  [2.151,.714,.474,.605,.71],[2.207,.63,.466,.595,.678],[2.232,.52,.458,.574,.642],
  [2.238,.389,.439,.548,.612],[2.244,.321,.428,.52,.565]],.05)
 const spear=(pts,s,h=.009)=>{
  const rows=pts.map(([x,y,z],i)=>{
   const a=i===0||i===pts.length-1?.16:1
   return [[-.012,-.002],[-h,.004],[0,.008],[h,.005],[.011,-.002]].map(([dy,r])=>[s*(x+r*a),y+dy*a,z])
  })
  draw(rows,nickel,s<0)
  line(rows.map(r=>r[1]),.0033,gap)
 }
 for(const s of sides){
  for(const rear of [false,true]){
   const rows=rear?aft:fore,z0=rear?1.3:-1.3
   const arc=seq(gpu?32:20,t=>z0-.371*cos(PI*t))
   const stations=[...new Set([...rows.map(r=>r[0]),...arc,z0-.394,z0+.394,z0-.436,z0+.436])].sort((a,b)=>a-b)
   const profile=z=>{
    const [,h,inner,ridge,width]=sample(rows,z)
    const a=abs(z-z0)
    const innerHem=rear?join(.235,.32,clamp((z-.86)/.92)):join(.318,.226,clamp((z+1.78)/.71))
    const crown=a<=.371001?.327+.322*sqrt(max(0,1-((z-z0)/.371)**2)):join(.312,innerHem,clamp((a-.371)/.073))
    const hem=rear&&z>1.675?join(.321,.279,clamp((z-1.674)/.178)):crown
    const span=h-hem,roll=min(.157,span)
    const wing=[[inner-.029,h-.052],[inner,h-.024],[join(inner,ridge,.38),h-.004],
     [join(inner,ridge,.76),h],[ridge,h-.003],[join(ridge,width,.38),h-.096*roll],
     [join(ridge,width,.73),h-.284*roll],[join(ridge,width,.914),h-.521*roll],
     [width-.005,h-.81*roll],[width,h-.904*roll-.22*(span-roll)],
     [width-.003,hem+.022],[width-.008,hem+.005],
     [width-.023,hem-.003],[width-.052,hem+.002],[min(inner,.513),hem+.007]]
    return wing.map(([x,y])=>[s*x,y,z])
   }
   // Add intermediate samples on the rolled shoulder only. Preserve
   // the measured outer width and the exact opening over the tyre.
   const rolled=stations.map(z=>{
    const row=profile(z)
    const shoulder=row.slice(2,10).map(([x,y])=>new T.Vector3(x,y,z))
    const roll=new T.CatmullRomCurve3(shoulder,false,'centripetal')
    const crown=roll.getPoints(gpu?21:14).map(p=>[s*min(abs(p.x),abs(row[9][0])),p.y,z])
    return [...row.slice(0,2),...crown,...row.slice(10)]
   })
   draw(rolled.slice(),paint,s>0)
   for(const row of [rolled[0],rolled.at(-1)]){
    const z=row[0][2],h=row.at(-4)[1]
    draw([row,row.map(([x,y])=>[x*.913,h,z+(z<z0?.037:-.037)])])
   }
   line(arc.map(z=>profile(z)[11]),.005,paint)
   draw(arc.map(z=>{
    const h=profile(z)[11][1]
    const inner=rear?.505:well
    return [[s*inner,.244,z],[s*inner,h,z],[s*.744,h,z]]
   }),black)
   const p=rear?[.919,.937,1.037,1.243,1.431,1.623,1.779,1.904,1.94]:[-1.746,-1.729,-1.628,-1.452,-1.26,-1.071,-.837,-.639,-.61]
   spear(p.map(z=>[sample(rows,z)[4]-.001,rear?.683-.012*(z-1.1)**2:.691-.012*(z+1.6)**2,z]),s)
   // Wing piping accentuates the joint between separate panels.
   line(rows.slice(1,-1).map(([z,h,i,r])=>[s*join(i,r,.52),h+.0004,z]),.0043,gap)
   const mud=z0+.396
   draw([[[s*.532,.301,mud],[s*.766,.301,mud]],[[s*.532,.063,mud+.074],[s*.766,.063,mud+.074]]],black)
  }
  if(gpu)emblem('mudflap',s*.649,.146,1.751,.179,.089,false,-.302)
  // Ribbed stone guard ahead of the rear arch. The shallow flutes are
  // pressed into the guard, ending just below the lower wing moulding.
  const pad=[[.253,.743,.797,.899],[.285,.751,.799,.902],[.441,.761,.803,.896],[.532,.764,.808,.881],[.597,.762,.823,.859],[.609,.762,.837,.846]]
  const ply=(r,t,d=0)=>[s*(r[1]+.021*t+.009*sin(t*PI)+d),r[0],join(r[2],r[3],t)]
  draw(pad.map(r=>seq(5,t=>ply(r,t))),black)
  if(gpu)for(let i=0;i<20;i++){
   const r=sample(pad,.268+i*.016)
   line(seq(3,t=>ply(r,.025+.92*t,.0015)),.002,mould)
  }
  spear([[.504,.863,-1.431],[.506,.864,-1.406],[.519,.879,-1.259],[.54,.885,-1.016],[.567,.899,-.821],[.616,.912,-.735],[.672,.92,-.65],[.698,.926,-.55],[.707,.932,-.376],[.709,.937,-.146],[.71,.938,.181],[.708,.936,.477],[.697,.933,.791],[.682,.929,.962],[.67,.927,1.117],[.65,.917,1.327],[.647,.916,1.353]],s)
  const shut=[[.235,.355],[-.331,.355],[-.392,.363],[-.421,.374],[-.441,.401],[-.448,.448],[-.448,.727],[-.448,.955],[-.446,1.022]].map(([z,y])=>{
   const t=(1.026-y)/.787
   const p=waist(z,t,s);p[0]+=s*.0027;return p
  })
  // Slim window surrounds and a one-piece door shell around the vent.
  line([...shut,side(1.087,-.478,s,.008),side(1.292,-.321,s,.009),
   side(1.395,-.191,s,.011),side(1.416,-.081,s,.012),side(1.417,.341,s,.009),
   ...seq(9,t=>side(join(1.414,1.05,t),.544,s,.006)),...[.027,.19,.41,.69,.796].map(t=>{const p=waist(.544,t,s);p[0]+=s*.0028;return p}),
   waist(.526,.837,s),waist(.493,.847,s),waist(.452,.851,s),waist(.23,.851,s)],.003,gap)
  block(s*.692,.251,.129,.024,.024,1.19,mould,.009)
  line([[s*.718,.86,.348],[s*.742,.862,.409],[s*.748,.865,.472],[s*.725,.867,.494]],.01,nickel)
  oval(s*.726,.865,.486,.015,.017,.021,alloy)
  oval(s*.718,.802,.485,.01,.012,.012,bright)
  oval(s*.726,.802,.485,.005,.009,.006,black)
  // Slender pedestal, convex pressed cap and radiused rectangular glass.
  const foot=waist(-.375,.036,s)[0]
  rounded(body,foot,1.003,-.375,.037,.023,.079,nickel,.009,2)
  line([[foot,1.005,-.366],[s*.764,1.036,-.372],[s*.798,1.083,-.378]],.009,nickel)
  oval(s*.798,1.078,-.386,.014,.014,.017,nickel)
  wingMirror(ctx,s,nickel,[.803,1.093,-.348],[.117,.094,.056],.24,.54)
 }
 // The lock, pull and script sit on the door, not the number plinth.
 const lid=pressed.slice(0,8).map((r,i)=>deck(r,[.853,.866,.877,.887,.884,.87,.845,.703][i],.002))
 const shutBottom=[[.411,.523,2.257],[.397,.503,2.265],[.381,.487,2.268],[.359,.474,2.27],[.331,.466,2.271],[.3,.463,2.272],[.163,.463,2.275],[0,.463,2.276]]
 const shut=[...lid.slice(0,-1),[.426,.548,2.249],...shutBottom].map(([x,y,z])=>[x,y,z+.004])
 const lidSeam=[...seq(24,t=>pane(1.076,(2*t-1)*.801,true,.004)),
  ...shut,...shut.slice(0,-1).reverse().map(([x,y,z])=>[-x,y,z])]
 line(lidSeam,.002,gap,true)
 face(0,.662,2.214,.019,.013,nickel,-.49)
 face(0,.665,2.221,.009,.009,mould,-.49)
 oval(0,.617,2.243,.022,.023,.024,bright)
 draw([[.63,.011,2.248],[.622,.017,2.257],[.591,.014,2.27],[.542,.01,2.282],[.483,.005,2.292],[.476,.002,2.29]]
   .map(([y,w,z])=>seq(10,t=>[w*cos(t*PI*2),y,z+w*sin(t*PI*2)])),nickel)
 // Each row of lettering rests on its own tangent of the rolled boot lid.
 emblem('Volvo',-.236,.615,2.231,.187,.041,false,-.47,-.035)
 emblem('544',-.236,.574,2.247,.105,.024,false,-.298,-.021)
 emblem('B18',.247,.594,2.241,.102,.04,false,-.381,.032)
 // The stamped bonnet lip curves back over a recessed radiator core.
 line(nose.filter(r=>r[0]>=prow[5][0]).map(([z,y])=>[0,y+.004,z]),.005,alloy)
 line(seq(32,t=>deck(prow[5],t*2-1,.011)),.011,nickel)
 draw([[-.064,.8,-1.76],[0,.799,-1.771],[.064,.8,-1.76]].map(([x,y,z])=>[[x,y,z],[x*.45,y+.021,z+.009],[x*.083,y+.029,z+.025]]),nickel)
 // Roof-mounted aerial and a chrome pivot immediately above the screen.
 oval(0,1.461,-.237,.017,.013,.024,black)
 line([[0,1.457,-.244],[0,1.489,-.192],[0,1.715,.197],[0,1.803,.36]],.0024,alloy)
 oval(0,1.804,.361,.0045,.0045,.006,rubber)
 for(const s of sides){
  line(nose.filter(r=>r[0]>=prow[4][0]).map(row=>deck(row,s*.995,.001)),.003,gap)
  // Two individual blades park low and follow the curved lower seal.
  line(seq(8,t=>pane(1.082+.032*t,(.063+.658*t)*s,false,.017)),.006,rubber)
  line(seq(6,t=>pane(1.089+.032*t,(.089+.616*t)*s,false,.023)),.003,bright)
  line([pane(1.064,.142*s,false,.017),pane(1.094,.309*s,false,.029),pane(1.101,.416*s,false,.026)],.005,alloy)
  const base=pane(1.065,.142*s,false,.016)
  oval(...base,.015,.013,.012,mould)
 }
 // PV544 E: the black core is recessed behind a broad, gently bowed
 // egg-crate grille. See CVI PV parts drawings pp. 19, 20 and 37.
 // The two lamp centres and the grille span are estimates from the B18
 // front photograph. Keep the reflector centres and beam origins together.
 const beamX=.588,beamY=.615,grilleHalf=.409
 const grille=(a,r=1,z=-1.928)=>{
  const curve=t=>Math.sign(t)*abs(t)**.348
  return [grilleHalf*curve(cos(a))*r,.564+.119*curve(sin(a))*r,z+.016*(r*curve(cos(a)))**2]
 }
 const loop=(r,d)=>seq(gpu?56:28,t=>grille(2*PI*t,r,d))
 draw([loop(1,-1.928),loop(1.027,-1.92),loop(1.062,-1.895),loop(1.124,-1.849),loop(1.13,-1.806)],paint)
 draw([loop(.001,-1.901),loop(.97,-1.901),loop(.968,-1.924)],black)
 draw([loop(.946,-1.924),loop(.955,-1.935),loop(.995,-1.943),loop(1.043,-1.94),loop(1.07,-1.922),loop(1.061,-1.897)],nickel)
 line(loop(.966,-1.928).slice(1),.007,rubber,true)
 const grilleDepth=x=>-1.924+.016*(x/grilleHalf)**2
 for(let i=-6;i<=6;i++){
  const h=i*.017,w=grilleHalf*.96*(1-(abs(h)/.115)**5.75)**.174
  draw(seq(8,t=>{
   const x=w*(2*t-1),y=.564+h,z=grilleDepth(x)
   return [[x,y-.002,z+.009],[x,y-.002,z],[x,y+.001,z-.001],[x,y+.002,z+.009]]
  }),nickel)
 }
 for(let i=-7;i<=7;i++){
  const x=i*.05
  box(body,x,.564,grilleDepth(x)+.004,.005,.226-.025*(i/7)**8,.016,bright)
 }
 // Negative X is the driver's left, to the right when viewed head-on.
 // B18 was moved off the grille after MY64. The 544 scripts also occur
 // on the two sides of the bonnet, just below the long stainless strip.
 emblem('B18',-.261,.613,-1.922,.131,.046,true,0,.05)
 emblem('V O L V O',0,.733,gpu?-1.832:-1.822,.504,.032,true,.753)
 const clear=gpu&&std(0xe2e3db,.17,.17,{transparent:true,opacity:.56,depthWrite:false})
 const silver=std(0xd8d6c6,.29,.34)
 for(const s of sides){
  const turn=indicators[s>0?1:0],x=s*beamX
  emblem('544',s*(gpu?.5415:.545),.854,-.906,.1,.023,false,-.402,s*(PI/2+.198))
  // Rolled bezel, rubber gasket, inner retainer and the single bottom
  // fixing screw. Taper the painted bowl back into the wing.
  const rimAt=(cx,cy,rows,m,n=gpu?36:20)=>draw(rows.map(([r,z])=>
   seq(n,t=>[cx+r*cos(2*PI*t),cy+r*sin(2*PI*t),z])),m)
  rimAt(x,beamY,[[.094,-1.877],[.119,-1.872],[.128,-1.842],[.143,-1.775],[.148,-1.711]],paint)
  rimAt(x,beamY,[[.089,-1.894],[.108,-1.887],[.119,-1.879],[.12,-1.866]],rubber)
  rimAt(x,beamY,[[.092,-1.899],[.095,-1.901],[.101,-1.899],[.111,-1.893],[.116,-1.886],[.117,-1.875]],nickel)
  face(x,beamY,-1.895,.094,.009,mould)
  oval(x,beamY,-1.898,.09,.09,.022,headlamp)
  if(gpu){
   rimAt(x,beamY,[[.089,-1.901],[.091,-1.904],[.093,-1.9]],bright)
   face(x,beamY-.106,-1.897,.005,.006,alloy)
   box(body,x,beamY-.106,-1.9005,.006,.001,.001,rubber)
  }
  // Clear 658184 glass over the live amber filament. The smaller amber
  // core and light-coloured annulus are also visible in the CPU renderer.
  const ix=s*.68,iy=.469
  oval(ix,iy,-1.812,.051,.051,.074,rubber)
  rimAt(ix,iy,[[.034,-1.888],[.039,-1.893],[.044,-1.89],[.046,-1.881],[.046,-1.849],[.043,-1.836]],nickel,20)
  face(ix,iy,-1.884,.038,.013,silver)
  lensPlaces(oval(ix,iy,-1.89,gpu?.034:.024,gpu?.034:.024,.022,turn))
  if(gpu){
   oval(ix,iy,-1.89,.037,.037,.029,clear)
   for(const r of [.019,.027,.033]){
    const z=-1.89-.029*sqrt(1-(r/.037)**2)
    rimAt(ix,iy,[[r-.001,z],[r,z-.0015],[r+.001,z]],silver,20)
   }
  }
  const tx=s*.565
  // The lens is a narrow tapered oval with a red upper indicator.
  const profile=[[-.099,.003],[-.096,.018],[-.087,.031],[-.067,.041],[-.043,.044],
    [-.026,.045],[-.004,.045],[.042,.042],[.066,.036],[.084,.03],[.096,.022],[.101,.012],[.102,.003]]
  // A round outline through the measured points.
  const fine=gpu?4:1,outline=flow(profile,fine)
  const local=(x,y,d)=>[tx+s*x,.566+y,2.268-.074*y+d]
  const arc=(a,b,m)=>lensPlaces(draw(outline.slice(a*fine,(b-1)*fine+1).map(([v,w])=>seq(12,t=>{
   const k=2*t-1
   return local(w*k,v,.013*(1-k*k)*w/.045)
  })),m,s<0))
  arc(0,6,brakeChamber);arc(5,7,red);arc(6,13,turn)
  // Ruby glass over the flasher. Keep the amber chamber live underneath.
  if(gpu){
   const ruby=std(0x9c0012,.22,.07,{transparent:true,opacity:.66,side:T.DoubleSide,depthWrite:false})
   ruby.forceSinglePass=true
   draw(outline.slice(6*fine).map(([v,w])=>seq(12,t=>{
    const k=2*t-1
    return local(w*k,v,.001+.013*(1-k*k)*w/.045)
   })),ruby,s<0)
  }
  const rim=[...outline.map(([v,w])=>local(w,v,0)),...outline.slice().reverse().map(([v,w])=>local(-w,v,0)),local(.003,-.099,0)]
  const ring=(w,h,d)=>rim.map(([x,y,z])=>[tx+(x-tx)*w,.566+(y-.566)*h,z+d])
  // The housing is a handed part. Mirror the winding too, or one side
  // loses its polished edge when the front-facing surfaces are batched.
  draw([rim,ring(1.045,1.014,.002),ring(1.123,1.04,-.003),ring(1.196,1.075,-.011),ring(1.23,1.09,-.017)],nickel,s>0)
  draw([ring(1.19,1.08,-.013),ring(1.31,1.147,-.023),ring(1.436,1.213,-.052),ring(1.61,1.28,-.091),ring(1.66,1.286,-.138)],paint)
  line(ring(1.46,1.22,-.058).slice(1),.0027,rubber,true)
  line(rim.slice(1),.0025,rubber,true)
  line(seq(8,t=>local((2*t-1)*.045,-.004,.013*(1-(2*t-1)**2))),.0021,rubber)
  if(gpu)for(const y of [-.017,.012,.022,.034,.045,.055]){
   const w=sample(profile,y)[1]
   line(seq(6,t=>local((2*t-1)*w,y,.013*(1-(2*t-1)**2)*w/.045)),.001,unlitRed)
  }
  // The lower section of lens 658399 has a recessed grid of prisms.
  // Mould it onto the curved glass, leaving the two fixing holes clear.
  const steps=gpu?14:4
  lensPlaces(draw(seq(steps,(t,i)=>{
   const y=join(-.077,-.021,t),w=.031-.005*(2*t-1)**6
   const glassW=sample(profile,y)[1]
   return seq(steps,(u,j)=>{
    const x=w*(2*u-1),rib=gpu&&(i&1)&&(j&1)?.0017:0
    return local(x,y,.002+rib+.013*(1-(x/glassW)**2)*glassW/.045)
   })
  }),brakeChamber,s<0))
  for(const y of [-.086,.086]){
   const [x,h,z]=local(0,y,.013*sample(profile,y)[1]/.045)
   face(x,h,z+.001,.006,.003,rubber)
   face(x,h,z+.003,.0045,.003,bright)
   if(gpu)box(body,x,h,z+.0047,.005,.001,.0008,mould).rotation.z=s*.72
  }
  // The game's reversing pair remains under the bumper on short brackets.
  const rx=s*.287
  box(body,rx,.285,2.293,.024,.064,.012,mould)
  face(rx,.257,2.298,.037,.047,nickel)
  face(rx,.257,2.322,.033,.005,rubber)
  lensPlaces(oval(rx,.257,2.323,.03,.03,.011,backChamber))
 }
 // The skirts of the blade return below the brackets. Bright overriders
 // surround the number plate and carry a thin rubber isolator at their base.
 for(const sign of [-1,1]){
  const y=sign>0?.359:.368,tip=sign>0?2.36:-1.987
  const path=flow([[0,0],[.205,.005],[.327,.011],[.489,.022],[.602,.036],[.691,.058],[.741,.089],[.764,.123],[.773,.164],[.764,.239],[.751,.282]],3)
  const bumper=[...path.slice(1).reverse().map(([x,z])=>[-x,z]),...path].map(([x,d],i,A)=>{
   const a=A[max(0,i-1)],b=A[min(i+1,A.length-1)]
   const ang=Math.atan2(b[1]-a[1],b[0]-a[0])
   return flow([[-.052,-.057],[-.058,-.023],[-.052,.002],[-.035,.013],[.003,.017],[.038,.009],[.053,-.007],[.055,-.04],[.043,-.063]],2)
    .map(([h,e])=>[x+sin(ang)*e,y+h,tip+sign*(e*cos(ang)-d)])
  })
  draw(bumper,nickel)
  for(const s of sides){
   const x=s*.316,z=tip-sign*.015
   block(x,y,z-sign*.082,.053,.044,.219,black)
   draw([[-.106,.013,.028],[-.096,.024,.044],[-.071,.026,.057],[.012,.025,.066],[.085,.024,.057],[.119,.022,.039],[.129,.012,.01]]
    .map(([h,w,d])=>seq(14,t=>[x+w*cos(2*PI*t),y+h,z+sign*(d*(1+sin(PI*t*2))*.61-.013)])),nickel)
   for(const u of [.442,.634])oval(s*u,y,z+sign*(u<.51?.012:-.014),.012,.012,.007,bright)
   if(sign>0){
    // Upright plate lights recessed into the inner faces of the guards.
    const side=x-s*.033
    block(side,y+.019,z+.015,.026,.092,.035,rubber,.011)
    block(side,y+.019,z+.021,.024,.087,.032,nickel,.009)
    block(side,y+.019,z+.027,.019,.075,.025,silver,.008)
    if(gpu)for(const h of [-.03,-.018,-.006,.006,.018,.03])
     box(body,side,y+.019+h,z+.0385,.015,.0014,.002,ivory)
   }
  }
 }
 plate(0,.366,2.386,-.036)
 plate(0,.362,-2.018,0,true)
 // Filler neck on the left rear wing, canted to its curved shoulder.
 const cap=(r,d,m,e)=>{
  const o=cyl(body,-.696-.62*e,.781+.77*e,1.874,r,d,m,24)
  o.rotation.z=.737
 }
 cap(.062,.063,rubber,0);cap(.057,.014,bright,.035);cap(.05,.006,nickel,.045)
 // Cabin, two low-back front seats, a pleated bench and a thin horn ring.
 block(0,.478,.02,1.228,.091,1.745,black)
 block(0,.882,-.533,1.191,.208,.198,mould,.07)
 block(0,.951,-.514,1.192,.044,.218,paint,.02)
 block(0,.937,1.258,1.201,.099,.654,black,.038)
 block(0,.591,.759,1.181,.177,.48,vinyl,.077)
 block(0,.818,.995,1.177,.454,.156,vinyl,.063).rotation.x=.168
 for(const s of sides){
  const x=s*.321
  block(x,.583,.028,.518,.153,.477,vinyl,.065)
  block(x,.855,.236,.524,.581,.132,vinyl,.056).rotation.x=.181
  block(x,.855,.189,.408,.481,.073,ivory,.034).rotation.x=.181
  block(s*.637,.754,.139,.035,.477,1.284,vinyl,.017)
  block(s*.622,.79,.036,.059,.046,.263,ivory)
  if(gpu)for(let i=-3;i<=3;i++)
   line([[x+i*.049,.635,.929],[x+i*.049,.939,.978]],.0033,ivory)
 }
 const column=new T.Group(),rs=new T.Group()
 column.position.set(-.316,.92,-.316);column.rotation.x=-.738
 body.add(column);column.add(rs);body.userData.rs=rs
 const wheel=(a,r)=>[r*cos(a),r*sin(a),0]
 tube(rs,seq(32,t=>wheel(t*2*PI,.186)).slice(1),.013,ivory,true)
 tube(rs,seq(24,t=>wheel(t*2*PI,.119)).slice(1),.005,alloy,true)
 for(const a of [0,PI,1.5*PI])tube(rs,[wheel(a,0),wheel(a,.182)],.009,alloy)
 line([[-.316,.77,-.577],column.position.toArray()],.021,black)
 oval(-.316,.921,-.316,.046,.035,.038,mould)
 line([[0,.522,-.254],[0,.734,-.114]],.009,alloy)
 oval(0,.734,-.114,.029,.029,.029,black)
 block(0,1.333,-.291,.198,.064,.03,mould)
 line([[0,1.358,-.286],[0,1.435,-.253]],.007,alloy)
 // Exhaust end is kept in body space for the cold-start plume.
 line([[-.327,.23,1.321],[-.331,.238,1.878],[-.392,.225,2.108],[-.437,.211,2.272]],.028,alloy)
 face(-.437,.211,2.273,.023,.005,black)
 body.userData.outlet=new T.Vector3(-.437,.211,2.279)
 body.userData.classicLights={front:[beamX,beamY,-1.92],rear:[.565,.551,2.281],reverse:[.287,.257,2.334]}
}
