// Volvo P80: a common nose and passenger cell, then separate saloon and
// estate pressings from the back door to the bumper. The origin is midway
// between the axles, +z points aft. All the glazing sits in real apertures.
export function series850(ctx){
 const {T,model,spec,body,mesh,loft,tube,box,cyl,rounded,std,paint,glass,sidePane,
  gap,rubber,mould,alloy,bright,gpu,red,brakeChamber,backChamber,unlitRed,
  indicators,headlamp,plate,emblem}=ctx
 const {sin,cos,abs,min,max,sqrt,PI:pi}=Math
 const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
 const mix=(a,b,t)=>a+(b-a)*t,clip=t=>min(1,max(0,t))
 const ease=v=>{const t=clip(v);return t*t*(3-2*t)}
 const skin=(rows,m=paint)=>loft(body,rows,m)
 const bead=(pts,r=.003,m=gap,loop=false)=>tube(body,pts,r,m,loop)
 const block=(...v)=>rounded(body,...v),sides=[-1,1]
 const estate=model===855,ax=spec.base/2,width=spec.width/2
 const front=-2.277,back=front+spec.length,nose=front+.101,tail=back-.136
 const roof=spec.height-.039,fw=-.76,b=.31,c=1.145
 const sideRub=std(0x282a31,.57,.07,{side:T.DoubleSide})
 const mirror=std(0xc3cfdb,.14,.76),cloth=std(estate?0x343338:0x433d38,.87,.01)
 const leather=std(estate?0x23252a:0x62574a,.52,.02)
 const pane=gpu?glass:sidePane
 pane.side=T.DoubleSide

 // The crease rises a little along the doors. The sill rolls under the
 // waist and a flatter section holds the rubbing strip at bumper height.
 const waist=z=>.909+.014*(z-fw)-.139*clip((fw-z)/(fw-nose))**1.53+
  (estate?0:.048*ease((z-1.42)/.68))
 const taper=z=>.082*clip((nose+.141-z)/.141)**3+.076*clip((z-tail+.121)/.121)**3
 const section=(z,h)=>width-.009-.015*((h-.577)/.355)**2-.046*ease((.411-h)/.194)
  -.037*ease((h-waist(z)+.049)/.049)-.004*ease((h-waist(z)+.075)/.035)-taper(z)
 const side=(s,z,h,d=0)=>[s*(section(z,h)+d),h,z]
 const lip=.358,steps=gpu?28:18
 const cut=z=>{
  const k=abs(abs(z)-ax)
  if(k<=lip+1e-6)return .309+(z>0?.339:.358)*sqrt(max(0,1-(k/lip)**2))
  return abs(z)>ax?.258:.212
 }
 const stations=[0,.004,.012,.024,.048,.077,.102,.141,.205].map(d=>nose+d)
 for(const z of [-ax,ax]){
  stations.push(z-.39,z-.374,...seq(steps,t=>z-lip*cos(t*pi)),z+.374,z+.39)
  if(z<0)stations.push(-.827,fw,-.404,-.06,b,.613,.877)
 }
 stations.push(1.81,1.94,2.025,...[.121,.086,.055,.033,.015,.006,0].map(d=>tail-d))
 for(const s of sides){
  skin(stations.map(z=>{
   const h=waist(z),low=cut(z)
   return [...[0,.12,.28,.52,.73,.91,1].map(t=>mix(low,h-.076,t)),
    h-.055,h-.048,h-.041,h-.024,h-.009,h-.003,h].map(y=>side(s,z,y))
  }))
  for(const z of [-ax,ax]){
   const arc=(t,r,d)=>side(s,z+r*cos(t*pi),.309+(r-(z>0?.019:0))*sin(t*pi),d)
   skin(seq(steps,t=>[[.351,-.011],[.351,.002],[.355,.008],[.364,.009],
    [.375,.008],[.392,.001],[.399,-.004]].map(([r,d])=>arc(t,r,d))))
   skin(seq(steps,t=>[arc(t,.352,.001),arc(t,.352,-.048),arc(t,.352,-.352)]),gap)
   block(s*.516,.466,z,.026,.29,.492,gap,.013)
   block(s*.711,.239,z+.366,.222,.212,.012,rubber,.005).rotation.x=.057
  }
  block(s*.81,.24,0,.088,.109,1.927,paint,.032,2)
  // Door shut lines and the notch where the rear door meets the arch.
  for(const z of [fw,b,c]){
   const path=z===c?[[.934,.304],[.939,.387],[.96,.471],[1.015,.554],[1.103,.629],[c,.68]]:
    [[z,.288],[z,.383],[z,.467],[z,.574],[z,.68]]
   bead([...path.map(([p,h])=>side(s,p,h,.002)),
    ...[.21,.43,.67,.78,.85,.89,.93,.97,1].map(t=>side(s,z,mix(.68,waist(z),t),.002))])
  }
  const rubZ=[-.958,fw,b,.924]
  for(let i=1;i<rubZ.length;i++){
   const a=rubZ[i-1]+.004,q=rubZ[i]-.004
   skin([a,a+.006,a+.023,q-.023,q-.006,q].map((z,j)=>{
    const y=.501+.012*z,d=j===0||j===5?-.008:0
    return [[-.036,-.006],[-.033,.008],[-.027,.014],[.021,.014],[.032,.009],[.034,-.006]]
     .map(([h,w])=>side(s,z,y+h,d+w))
   }),sideRub)
  }
  for(const z of [b-.121,c-.124]){
   const y=waist(z)-.108,x=section(z,y)
   block(s*x,y,z,.014,.069,.151,gap,.007)
   block(s*(x+.009),y+.002,z,.017,.041,.208,sideRub,.008)
   block(s*(x+.021),y+.006,z,.024,.023,.174,mould,.009,2)
   if(z<.4)cyl(body,s*(x+.02),y,z+.09,.009,.006,alloy,12).rotation.z=pi/2
  }
  block(s*.872,.622,-.898,.01,.043,.071,rubber,.005)
  block(s*.879,.622,-.898,.009,.034,.064,indicators[s>0?1:0],.004)
  if(s>0)bead(seq(32,t=>{
   const oval=n=>Math.sign(n)*abs(n)**.29
   return side(s,1.71+.089*oval(cos(pi*2*t)),.791+.079*oval(sin(pi*2*t)),.002)
  }).slice(1),.003,gap,true)
 }
 block(0,.307,.03,1.165,.197,3.98,gap,.05)
 block(0,.261,0,1.608,.099,1.901,rubber,.04)
 for(const s of sides)block(0,.275,s*1.927,1.554,.086,.471,mould,.035)

 // The front and rear bumpers have a broad charcoal upper band and a
 // painted apron. Bend both around the same radii, all the way to the tyres.
 for(const dir of sides){
  const end=dir>0?back:front,level=dir>0?.534:.479
  const path=[]
  for(const s of sides){
   const half=[...seq(12,t=>[s*.724*t,end-dir*(.026*t*t+(dir<0?.016*(1-ease((t-.35)/.09)):0)),0,dir]),
    ...seq(10,t=>[s*(.724+.157*sin(t*pi/2)),end+dir*(.157*cos(t*pi/2)-.183),s*sin(t*pi/2),dir*cos(t*pi/2)]).slice(1),
    [s*.88,dir*1.769,s,0],[s*.88,dir*1.731,s,0],[s*.871,dir*1.71,s,0]]
   path.push(...(s<0?half.reverse():half.slice(1)))
  }
  const sweep=(profile,m)=>skin(path.map(([x,z,n,o])=>profile.map(([h,w])=>[x+n*w,level+h,z+o*w])),m)
  sweep([[-.056,-.021],[-.051,-.011],[-.043,-.004],[-.036,0],[.025,0],
   [.038,-.004],[.044,-.01],[.046,-.016],[.046,-.177]],sideRub)
  const low=dir>0?-.293:-.278
  sweep([[-.05,-.023],[-.058,-.009],[-.073,-.005],[low+.102,-.006],[low+.071,-.011],
   [low+.057,-.024],[low+.049,-.025],[low+.016,-.025],[low+.01,-.032],
   [low,-.051],[low,-.19]])
 }
 // The shallow transverse recess just above the lower rear lip.
 const recess=(x,h,d)=>[x,.307+h,back-.026*(x/.724)**2+d]
 skin(seq(18,t=>{
  const u=t*2-1,k=1-.73*abs(u)**10
  return [[.025,-.017],[.02,-.008],[.012,-.007],[-.008,-.01],[-.018,-.015],[-.021,-.023]]
   .map(([h,d])=>recess(.502*u,h*k,d))
 }))
 // Press the plate well into the flattish rear skin. The sedan has a
 // dark inset between the lamp clusters, flared under the boot lid.
 const plateY=estate?.735:.71
 const rearRows=[[.435,0],[.58,0],[plateY-.111,0],[plateY-.103,.34],
  [plateY-.087,.88],[plateY-.081,1],[plateY+.079,1],[plateY+.096,.58],
  [plateY+.107,0],[waist(tail)-.035,0],[waist(tail),0]]
 skin(rearRows.map(([h,k])=>{
  const radius=estate?.367:.415+(h-plateY)*.322
  const half=[[0,1],[radius-.056,1],[radius-.037,.92],[radius-.019,.48],[radius-.004,.03],
   [radius,0],[.608,0],[section(tail,h),0]]
  return [...half.slice(1).reverse().map(([x,d])=>[-x,d]),...half].map(([x,d])=>[x,h,tail-.047*k*d])
 }))
 if(!estate){
  for(const s of sides)skin(rearRows.slice(2,9).map(([h,k])=>{
   const x=.415+(h-plateY)*.322
   return [[x-.056,1],[x-.038,.93],[x-.011,.26],[x,.01],[x+.026,0]].map(([u,d])=>[s*u,h,tail-.047*k*d+.005])
  }),gap)
  for(const s of sides)bead(rearRows.slice(2,9).map(([h])=>[s*(.415+(h-plateY)*.322),h,tail+.003]),.008,gap)
 }
 plate(0,plateY,tail-.024)
 block(0,plateY+.098,tail+.008,estate?.741:.905,.048,.052,estate?sideRub:paint,.015,2)
 for(const s of sides){
  block(s*.166,plateY+.074,tail+.009,.064,.007,.024,alloy,.003)
 }
 const labelY=estate?.703:.902
 emblem('VOLVO',estate?-.585:-.449,labelY,tail+.006,.204,.039)
 emblem('850',estate?.605:.482,labelY,tail+.007,.138,.049)
 if(estate)block(.079,.835,tail+.036,.055,.027,.009,mould,.004)
 else cyl(body,.297,.723,tail-.033,.015,.014,alloy,16).rotation.x=pi/2

 // A single curved windshield, flowing roof crown, then a short boot
 // or a nearly vertical tailgate. Screen and deck edges share a function.
 const start=t=>fw+.64*t-.018*sin(pi*t)
 const end=t=>estate?tail-.199*t+.019*sin(pi*t):1.739-.569*t+.024*sin(pi*t)
 const B=t=>b-.08*t,C=t=>c-.085*t
 const wall=(s,z,t,d=0)=>{
  const low=waist(z),belt=section(z,low),u=(z-start(t))/(end(t)-start(t))
  const x=mix(belt,.688,t)+.089*t*(1-t)-.034*ease((t-.895)/.105)
  return [s*(x+d),mix(low,roof,t)+.01*sin(pi*u)*t,z]
 }
 const bow=(u,t,dir)=>dir*(1-u*u)*(dir<0?.088-.053*t:estate?.012*t:.054-.025*t)
 const screen=(dir,u,t,d=0)=>{
  const z=dir<0?start(t):end(t),[x,h]=wall(1,z,t)
  return [u*x,h+(1-u*u)*mix(dir>0&&estate?0:.023,.022,t),z+bow(u,t,dir)+d*dir]
 }
 const deck=(u,v,dir)=>{
  const z=mix(dir<0?nose:tail,dir<0?fw:end(0),v),h=waist(z)
  return [u*section(z,h),h+.023*v*(1-u*u)+.014*(1-u**6)*sin(pi*v),z+v*bow(u,0,dir)]
 }
 for(const dir of estate?[-1]:sides){
  skin(seq(20,v=>seq(26,t=>deck(2*t-1,v,dir))))
  for(const s of sides){
   const k=dir>0?.771:.824
   bead(seq(19,t=>{
    const [x,y,z]=deck(s*k,t,dir)
    return [x,y+.0015,z]
   }))
   if(dir<0)bead(seq(18,t=>deck(s*.793,t,dir)),.005,paint)
  }
 }
 const cap=(u,v)=>{
  const a=screen(-1,u,1),b=screen(1,u,1)
  return [mix(a[0],b[0],v),mix(a[1],b[1],v)+sin(pi*v)*(.017-.007*u**6),mix(a[2],b[2],v)]
 }
 skin(seq(18,v=>seq(28,t=>cap(2*t-1,v))))

 // Each seal follows its local opening, including the tapered quarter
 // glass and the roll at the roof. Split the dark gasket from the paint.
 function window(fn,[left,right,lo,hi],lateral=false){
  const ring=(inset,d)=>{
   const corners=[]
   const rx=.039*inset,ry=.094*inset
   const x0=left*inset+rx,x1=1-right*inset-rx
   const y0=lo*inset+ry,y1=1-hi*inset-ry
   const centres=[[x1,y1],[x0,y1],[x0,y0],[x1,y0]]
   for(let i=0;i<4;i++){
    const [x,y]=centres[i],[qx,qy]=centres[(i+1)%4]
    for(let j=0;j<5;j++){
     const a=pi*.5*(i+j/4)
     corners.push(fn(x+rx*cos(a),y+ry*sin(a),d))
    }
    const a=pi*.5*(i+1)
    for(const k of [.06,.14,.26,.38,.5,.62,.74,.86,.94]){
     corners.push(fn(mix(x,qx,k)+rx*cos(a),mix(y,qy,k)+ry*sin(a),d))
    }
   }
   return [...corners,corners[0]]
  }
  const sill=ring(.82,.0015),lip=ring(.98,.0055),inner=ring(1.11,-.002)
  skin([ring(0,0),ring(.54,.001),sill])
  skin([sill,lip,inner],gap)
  const centre=fn(.5,.5,-.001)
  const open=skin([inner,...[.68,.34,0].map(t=>inner.map(p=>p.map((x,j)=>mix(centre[j],x,t))))],pane)
  if(!gpu){
   const {position,uv}=open.geometry.attributes
   for(let i=0;i<position.count;i++){
    const t=clip((position.getY(i)-.916)/(roof-.916))
    const u=lateral?(position.getZ(i)-start(t))/(end(t)-start(t)):.5+position.getX(i)/1.62
    uv.setXY(i,clip(u),t)
   }
  }
 }
 for(const s of sides){
  const opening=(left,right,margin)=>window((u,t,d)=>wall(s,mix(left(t),right(t),u),t,d),margin,true)
  opening(start,B,[.072,.048,.045,.093])
  opening(B,C,[.052,.049,.043,.095])
  opening(C,end,estate?[.049,.135,.048,.091]:[.093,.326,.059,.12])
  for(const z of [B,C])bead(seq(12,t=>wall(s,z(t),t,.002)))
  bead(seq(18,t=>wall(s,mix(fw+.025,estate?tail-.137:1.55,t),.027,.001)),.01,mould)
  bead(seq(14,t=>wall(s,start(t),t,.005)),.006,rubber)
  bead(seq(16,t=>cap(s*.948,t)),.009,sideRub)
  // Painted mirror shell with its black plinth and recessed mirror.
  block(s*.836,.966,-.609,.076,.085,.157,mould,.018,2)
  block(s*.923,.986,-.58,.198,.117,.127,paint,.043,3).rotation.y=.24*s
  block(s*.935,.985,-.533,.189,.111,.042,mould,.02,2).rotation.y=.24*s
  block(s*.942,.985,-.514,.166,.087,.013,mirror,.006).rotation.y=.24*s
  if(estate){
   // Slim, elevated roof rails and the rubber feet at each mounting.
   for(const v of [.074,.525,.868]){
    const [x,y,z]=cap(s*.854,v)
    block(x,y+.019,z,.052,.059,.156,sideRub,.02,2)
   }
   bead(seq(22,t=>{
    const v=.034+.876*t,[x,y,z]=cap(s*.854,v)
    return [x,y+.055*ease(min(t,1-t)/.107),z]
   }),.019,mould)
  }
  const pivot=screen(-1,.47*s,.058,.013)
  bead([pivot,screen(-1,.47*s-.184,.094,.021),screen(-1,.47*s-.305,.116,.022)],.007,mould)
  bead(seq(8,t=>screen(-1,.47*s-.618+.618*t,.116,.025)),.006,rubber)
 }
 window((u,t,d)=>screen(-1,2*u-1,t,d),[.044,.044,.058,.073])
 window((u,t,d)=>screen(1,2*u-1,t,d),estate?[.057,.057,.032,.066]:[.042,.042,.058,.072])

 // A slim rear wing on both bodies. The saloon's wing stands off its
 // deck, while the estate's lip sits directly over the opening glass.
 for(const s of sides){
  if(estate){
   bead([[s*.683,.581,tail+.003],[s*.715,.596,tail+.003],[s*.724,.64,tail+.003],
    [s*.724,.796,tail+.003],[s*.72,.946,tail+.003]])
  }else{
   const [x,y,z]=deck(s*.671,.197,1)
   block(x,y+.021,z,.104,.059,.136,paint,.019,2)
   bead([[s*.59,.584,tail+.003],[s*.59,.676,tail+.006],[s*.59,.838,tail+.007],[s*.565,waist(tail),tail+.003]])
  }
 }
 const wingZ=estate?end(1)+.055:tail-.078
 const wingY=estate?roof+.016:waist(tail)+.069
 const wing=(u,h,z)=>[u*(estate?.699:.732),wingY+h-(estate?.015:.024)*u*u,wingZ+z-.036*u*u]
 skin(seq(24,t=>{
  const u=t*2-1,k=1-.91*abs(u)**18
  return [[-.012,-.099],[-.021,-.08],[-.016,.062],[-.009,.095],[.003,.097],
   [.015,.071],[.022,.03],[.013,-.064],[.004,-.091],[-.012,-.099]].map(([h,z])=>wing(u,h*k,z*k))
 }))
 const stop=block(0,wingY-.011,wingZ+.097,.276,.023,.009,brakeChamber,.004)
 stop.userData.noBatch=true
 body.userData.stop=stop
 if(estate){
  bead([[-.685,.58,tail+.006],[0,.58,tail+.006],[.685,.58,tail+.006]],.004,gap)
  block(0,.985,tail+.031,.044,.036,.055,sideRub,.014)
  bead([[0,.985,tail+.054],[-.119,.991,tail+.039],[-.294,.982,tail+.033]],.008,mould)
  bead(seq(9,t=>screen(1,-.731+t*.64,.09,.049)),.006,rubber)
 }else{
  bead([[-.59,.589,tail+.003],[0,.589,tail+.003],[.59,.589,tail+.003]])
  block(0,.954,1.495,.242,.051,.131,sideRub,.013)
 }

 // A swept path along the outside corner, shared by every colour in the
 // light cluster. Follow the D post up to its header on the estate.
 function lampPath(y,dir){
  const aft=dir>0,z=aft?tail:nose
  const t=clip((y-waist(z))/(roof-waist(z)))
  const corner=aft&&estate&&t>0?end(t):z
  const at=d=>{
   const q=corner-dir*d
   // Carry the lamp through the rolled waist into the D-post with
   // no step at the split between upper and lower lens housings.
   if(aft&&estate){
    const lower=section(q,min(.889,y))
    const upper=wall(1,q,t)[0]+.009*(1-t)
    return mix(lower,upper,ease((y-.886)/.18))
   }
   return section(q,y)
  }
  const outer=at(0)
  const inner=aft?(estate?min(outer-.023,.726-.104*t):.415+.322*(y-plateY)):.684
  const path=seq(aft&&!estate?7:3,u=>[mix(inner,outer,u),corner,0,dir])
  for(const d of [.003,.011,.025,.048,.078,.115,.141]){
   const slope=(at(d+.0001)-at(d-.0001))/.0002
   const norm=1/sqrt(1+slope*slope)
   path.push([at(d),corner-dir*d,norm,dir*slope*norm])
  }
  return path
 }
 function lens(s,dir,lo,hi,material,base=false){
  const rows=[0,.061,.16,.34,.5,.66,.84,.939,1].map(t=>{
   const y=mix(lo,hi,t),path=lampPath(y,dir)
   const row=path.map(([x,z,n,o],j)=>{
    const u=j/(path.length-1)
    const bevel=clip(min(t,1-t,u,1-u)*12)
    const d=base?.005:.009+.008*bevel+.002*sin(pi*u)
    return [s*(x+n*d),y,z+o*d]
   })
   return s===dir?row:row.reverse()
  })
  skin(rows,material)
 }
 for(const s of sides){
  const blink=indicators[s>0?1:0]
  lens(s,-1,.558,.722,gap,true)
  lens(s,-1,.565,.716,blink)
  if(estate){
   // Separate lamp carriers meet at the waist. They must not bridge
   // the D-pillar bend with a flat chord through the lens.
   lens(s,1,.626,.948,gap,true)
   lens(s,1,.948,1.072,gap,true)
   lens(s,1,1.072,roof-.005,gap,true)
   for(const [lo,hi,m] of [[.633,.69,unlitRed],[.692,.774,brakeChamber],[.777,.838,backChamber],
    [.841,.942,red],[.951,1.064,unlitRed],[1.066,1.198,blink],[1.2,roof-.013,red]])lens(s,1,lo,hi,m)
  }else{
   lens(s,1,.606,.826,gap,true)
   lens(s,1,.613,.699,red)
   lens(s,1,.701,.758,backChamber)
   lens(s,1,.761,.818,blink)
   // Inner stop lens is fitted to the boot rather than the rear wing.
   const rows=[.614,.62,.661,.711,.759,.807,.817].map(y=>{
    const line=seq(6,u=>[s*mix(.415+.322*(y-plateY),.586,u),y,tail+.022-.004*(2*u-1)**2])
    return s>0?line:line.reverse()
   })
   skin(rows,brakeChamber)
   bead([[s*.59,.607,tail+.022],[s*.59,.823,tail+.022]],.004,gap)
  }
 }
 body.userData.classicLights={
  front:[.515,.641,nose-.03],
  rear:estate?[.778,.891,tail+.022]:[.622,.659,tail+.024],
  brake:estate?[.778,.733,tail+.022]:[.485,.715,tail+.024],
  reverse:estate?[.75,.809,tail+.022]:[.669,.73,tail+.023]
 }

 // Rectangular headlamps, narrow vertical grille slats, iron mark, headlamp
 // wipers and the twin lower intakes of the facelifted 850.
 skin([.451,.544,.641,.708,waist(nose)].map(y=>seq(16,t=>[(2*t-1)*section(nose,y),y,nose])))
 const grille=.637
 block(0,grille,nose-.006,.624,.214,.046,rubber,.02,2)
 block(0,grille,nose-.018,.612,.202,.04,bright,.019,2)
 block(0,grille,nose-.028,.59,.181,.025,gap,.012,2)
 for(let i=-16;i<=16;i++){
  box(body,i*.0176,grille,nose-.043,.006,.173,.006,sideRub)
  box(body,i*.0176,grille,nose-.047,.002,.171,.002,alloy)
 }
 block(0,grille,nose-.05,.605,.021,.006,mould,.003).rotation.z=-.292
 block(0,grille,nose-.054,.604,.014,.006,bright,.003).rotation.z=-.292
 block(0,grille,nose-.061,.08,.08,.012,bright,.006)
 if(ctx.shield){
  const badge=mesh(body,new T.PlaneGeometry(.073,.073),new T.MeshBasicMaterial({map:ctx.shield}),
   0,grille,nose-.068)
  badge.rotation.y=pi
 }
 for(const s of sides){
  const x=s*.502
  block(x,.641,nose-.008,.381,.166,.024,gap,.012,2)
  // The lens front has a slight crown and a raked outer edge.
  const rows=seq(7,v=>{
   const line=seq(14,u=>[s*(.325+.355*u+.012*v),.57+.141*v,
    nose-.032+.004*(2*u-1)**2+.003*(2*v-1)**2+.002*u])
   return s>0?line.reverse():line
  })
  skin(rows,headlamp)
  const pivot=s*.626
  block(pivot,.552,nose-.037,.032,.021,.046,mould,.008)
  bead([[pivot,.552,nose-.062],[s*.548,.571,nose-.054],[s*.501,.58,nose-.046]],.005,sideRub)
  bead([[s*.361,.581,nose-.044],[s*.661,.581,nose-.044]],.005,rubber)
  block(s*.519,.294,front+.021,.261,.079,.04,gap,.019,2)
  block(s*.524,.294,front+.012,.172,.062,.025,alloy,.012,2)
  block(s*.524,.294,front+.005,.159,.05,.01,ctx.driving,.005,2)
 }
 block(0,.302,front+.016,.723,.089,.023,gap,.011,2)
 for(let i=-1;i<=1;i++)box(body,0,.302+i*.019,front+.001,.701,.006,.007,sideRub)
 plate(0,.416,front+.008,0,true)

 // The 850 had thick wraparound seat bolsters, tall padded restraints
 // and a large, squared-off steering wheel centre. Keep the steering
 // assembly separate so it can turn with the driver's hands.
 block(0,.419,.101,1.485,.157,2.526,mould,.025)
 block(0,.694,1.612,1.429,.092,.962,mould,.023)
 if(!estate)block(0,.898,1.457,1.492,.071,.55,sideRub,.02)
 block(0,.531,.785,1.375,.168,.505,leather,.056,2)
 block(0,.801,1.113,1.405,.467,.157,leather,.055,2).rotation.x=.219
 block(0,.822,-.634,1.477,.199,.351,sideRub,.057,2)
 block(-.381,.945,-.562,.458,.094,.141,mould,.042,2)
 block(0,roof-.082,-.212,.221,.067,.039,mould,.016)
 block(0,roof-.031,-.216,.026,.089,.038,mould,.012)
 block(0,.659,.073,.193,.191,.464,cloth,.039)
 for(const s of sides){
  const x=s*.387
  block(x,.521,-.046,.525,.179,.517,leather,.074,2)
  block(x,.821,.224,.506,.568,.14,leather,.065,2).rotation.x=.226
  block(x,.823,.157,.321,.489,.064,cloth,.031).rotation.x=.226
  block(s*.767,.721,.158,.085,.393,1.837,sideRub,.023)
  block(s*.723,.703,.156,.061,.084,1.283,leather,.027)
  for(const [y,z] of [[1.205,.305],[1.105,1.227]]){
   for(const k of sides)cyl(body,x+.081*k,y-.108,z,.006,.121,alloy,8)
   block(x,y,z,.287,.178,.117,leather,.049,2)
   block(x,y+.008,z-.046,.23,.123,.048,cloth,.023)
   if(gpu)for(const k of [-1,0,1])block(x,y+.032*k,z+.058,.219,.006,.005,cloth,.002)
  }
  bead(seq(11,t=>wall(s,B(t),t,-.034)),.026,sideRub)
  if(estate)bead([[s*.646,.774,tail-.129],[s*.601,roof-.078,tail-.247]],.008,rubber)
 }
 const column=new T.Group(),rs=new T.Group()
 column.position.set(-.378,.989,-.342)
 column.rotation.x=-.381
 column.add(rs);body.add(column);body.userData.rs=rs
 mesh(rs,new T.TorusGeometry(.17,.015,7,32),mould)
 for(const s of sides)rounded(rs,s*.09,0,0,.063,.239,.032,mould,.013).rotation.z=-s*.828
 rounded(rs,0,0,.011,.197,.132,.066,sideRub,.028)
 rounded(rs,0,.019,.045,.076,.026,.004,mould,.002)

 // The oval outlet is offset to the left, below the painted bumper.
 // Store the actual centre so cold exhaust and overrun flashes follow it.
 const tip=[-.57,.196,back-.027]
 block(-.468,.237,1.932,.297,.143,.415,sideRub,.062,2)
 bead([[-.457,.216,1.927],[-.562,.212,2.149],[-.57,.196,tip[2]-.033]],.036,alloy)
 for(const [r,d,z,m] of [[.046,.12,-.06,bright],[.039,.009,0,gap]]){
  const pipe=cyl(body,tip[0],tip[1],tip[2]+z,r,d,m,24)
  pipe.rotation.x=pi/2;pipe.scale.x=1.28
 }
 body.userData.outlet=new T.Vector3(...tip)
}
