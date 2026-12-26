import {wingMirror} from './wingMirror.js'
import {frontWellHalfWidth} from './chassis.js'
import {lensPlaces} from './lampglass.js'
import {divide} from './optics90.js'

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
 const well=frontWellHalfWidth(model,spec)
 const front=-spec.nose,back=front+spec.length,nose=front+.101,tail=back-.136
 const roof=spec.height-.039,fw=-.76,b=spec.bPost,c=1.122
 const sideRub=std(0x252730,.57,.07,{side:T.DoubleSide})
 const cloth=std(estate?0x343338:0x433d38,.87,.01)
 const leather=std(estate?0x23252a:0x62574a,.52,.02)
 const pane=gpu?glass:sidePane
 pane.side=T.DoubleSide

 // The crease rises a little along the doors. The sill rolls under the
 // waist and a flatter section holds the rubbing strip at bumper height.
 const waist=z=>.906+.017*min(z-fw,2.77)-.132*clip((fw-z)/(fw-nose))**1.53+
  (estate?0:.062*ease((z-1.37)/.285))
 const taper=z=>.082*clip((nose+.141-z)/.141)**3+.076*clip((z-tail+.121)/.121)**3
 const section=(z,h)=>width-.009-.015*((h-.577)/.355)**2-.046*ease((.411-h)/.194)
  -.037*ease((h-waist(z)+.049)/.049)-.004*ease((h-waist(z)+.075)/.035)-taper(z)
 const side=(s,z,h,d=0)=>[s*(section(z,h)+d),h,z]
 const lip=.358,steps=gpu?28:18
 // Flatten the arch crowns without opening the joints between the
 // pressed lip, the wing and the black return into the wheel housing.
 const riseAt=u=>max(0,1-abs(u)**2.46)**(1/2.46)
 const cut=z=>{
  const k=abs(abs(z)-ax)
  if(k<=lip+1e-6)return .309+(z>0?.339:.358)*riseAt(k/lip)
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
   const arc=(t,r,d)=>side(s,z+r*cos(t*pi),.309+(r-(z>0?.019:0))*riseAt(cos(t*pi)),d)
   skin(seq(steps,t=>[[.351,-.011],[.351,.002],[.355,.008],[.364,.009],
    [.375,.008],[.392,.001],[.399,-.004]].map(([r,d])=>arc(t,r,d))))
   // Take the liner all the way to the recessed front subframe.
   const inner=z<0?well:.504
   skin(seq(steps,t=>{
    const [x,y,q]=arc(t,.352,-.048)
    return [arc(t,.352,.001),[x,y,q],[s*inner,y,q],[s*inner,.191,q]]
   }),gap)
   for(const a of sides)skin([.309,.231].map(y=>{
    const q=z+a*.352
    return [[s*inner,y,q],side(s,q,y,-.048),side(s,q,y,-.008)]
   }),gap)
   block(s*.711,.239,z+.366,.222,.212,.012,rubber,.005).rotation.x=.057
  }
  block(s*.81,.24,0,.088,.109,1.927,paint,.032,2)
  bead(seq(12,t=>side(s,mix(-.961,.96,t),.306,.002)),.003,sideRub)
  bead(seq(9,t=>side(s,mix(-.963,.955,t),.388,.002)),.004,paint)
  // Door shut lines and the notch where the rear door meets the arch.
  for(const z of [fw,b,c]){
   const path=z===c?[[.924,.304],[.931,.387],[.948,.471],[.983,.554],[1.034,.622],[1.093,.661],[c,.684]]:
    [[z-.018,.288],[z-.024,.383],[z-.025,.467],[z-.021,.574],[z-.014,.684]]
   bead([...path.map(([p,h])=>side(s,p,h,.002)),
    ...[.21,.43,.67,.78,.85,.89,.93,.97,1].map(t=>
     side(s,z-(z===c?0:.014)*(1-t),mix(.684,waist(z),t),.002))])
  }
  const rubZ=[-.962,fw-.024,b-.023,.978]
  for(let i=1;i<rubZ.length;i++){
   const a=rubZ[i-1]+.004,q=rubZ[i]-.004
   skin([a,a+.006,a+.023,q-.023,q-.006,q].map((z,j)=>{
    const y=.511+.018*z,d=j===0||j===5?-.008:0
    return [[-.036,-.006],[-.033,.008],[-.027,.014],[.021,.014],[.032,.009],[.034,-.006]]
     .map(([h,w])=>side(s,z,y+h,d+w))
   }),sideRub)
  }
  for(const z of [b-.125,c-.133]){
   const y=waist(z)-.093,x=section(z,y)
   block(s*x,y-.008,z,.014,.062,.141,sideRub,.007,2)
   for(const k of sides)block(s*(x+.006),y+.008,z+k*.084,.019,.027,.035,sideRub,.006,2)
   block(s*(x+.006),y-.005,z,.012,.042,.129,gap,.006,2)
   block(s*(x+.011),y+.008,z,.017,.028,.204,sideRub,.008,2)
   block(s*(x+.021),y+.011,z,.024,.022,.184,mould,.009,2)
   if(z<.4){
    cyl(body,s*(x+.033),y+.009,z+.086,.011,.007,alloy,12).rotation.z=pi/2
    box(body,s*(x+.037),y+.009,z+.086,.002,.013,.002,gap)
   }
  }
  // The wing repeater sits on a black rubber surround just behind the
  // front wheel opening. Keep the amber lens proud of the curved wing.
  block(...side(s,-.895,.622,.002),.012,.045,.079,rubber,.006,2)
  block(...side(s,-.895,.622,.009),.009,.033,.065,indicators[s>0?1:0],.004,2)
  if(s>0){
   bead(seq(32,t=>{
    const oval=n=>Math.sign(n)*abs(n)**.29
    return side(s,1.614+.093*oval(cos(pi*2*t)),.823+.081*oval(sin(pi*2*t)),.002)
   }).slice(1),.003,gap,true)
   bead(seq(6,t=>side(s,1.704-.007*sin(t*pi),.798+.05*t,.002)),.0025,mould)
  }
 }
 const sill=-ax+.352
 block(0,.307,(sill-1.96)/2,2*well,.197,1.96+sill,gap,.05)
 block(0,.307,(sill+2.02)/2,1.165,.197,2.02-sill,gap,.05)
 block(0,.201,-1.367,2*(well+.002),.094,.871,gap,.044,2)
 block(0,.224,1.384,1.045,.106,.774,sideRub,.042,2)
 for(const s of sides)for(const z of [-ax,ax])
  bead([[s*.376,.22,z-.143],[s*.531,.178,z],[s*.712,.237,z+.062]],.028,mould)
 block(0,.261,0,1.608,.099,1.901,rubber,.04)
 for(const s of sides)block(0,.275,s*1.927,1.554,.086,.471,mould,.035)

 // The front and rear bumpers have a broad charcoal upper band and a
 // painted apron. Bend both around the same radii, all the way to the tyres.
 for(const dir of sides){
  const end=dir>0?back:front,level=dir>0?.534:.479
  const path=[]
  for(const s of sides){
   const face=seq(12,t=>t*.724)
   if(dir>0&&s<0)face.push(.475,.482,.49,.5,.518,.55,.57,.60,.625,.641,.65,.66,.665)
   const half=[...face.sort((a,b)=>a-b).map(x=>{
    const t=x/.724
    return [s*x,end-dir*(.026*t*t+(dir<0?.016*(1-ease((t-.35)/.09)):0)),0,dir]
   }),
    ...seq(10,t=>[s*(.724+.157*sin(t*pi/2)),end+dir*(.157*cos(t*pi/2)-.183),s*sin(t*pi/2),dir*cos(t*pi/2)]).slice(1),
    [s*.88,dir*1.769,s,0],[s*.88,dir*1.731,s,0],[s*.871,dir*1.71,s,0]]
   path.push(...(s<0?half.reverse():half.slice(1)))
  }
  const sweep=(profile,m)=>skin(path.map(([x,z,n,o])=>profile.map(([h,w])=>{
   // Form an opening in the apron for the oval tailpipe, with the
   // return continuing inside to the dark heat shield behind the cut.
   const relief=dir<0?0:.092*sqrt(clip(1-((x+.57)/.091)**4))*ease((-.127-h)/.146)
   return [x+n*w,level+h+relief,z+o*w]
  })),m)
  sweep([[-.056,-.021],[-.051,-.011],[-.043,-.004],[-.036,0],[.025,0],
   [.038,-.004],[.044,-.01],[.046,-.016],[.046,-.177]],sideRub)
  const low=-.293
  if(dir<0){
   // Sport skirt: a deeply drawn waist carries the cooling apertures.
   // At the chin the pressing curls forward again into the painted lip.
   skin(path.map(([x,z,n,o])=>[
    [-.05,-.018],[-.056,-.006],[-.078,-.004],[-.128,-.005],[-.149,-.01],
    [-.16,-.024],[-.171,-.046],[-.183,-.057],[-.225,-.057],[-.238,-.05],
    [-.251,-.031],[-.267,-.012],[-.279,-.004],[-.296,0],[-.31,-.004],
    [-.322,-.019],[-.325,-.052],[-.325,-.137]
   ].map(([h,w])=>{
    const side=ease((z-front-.047)/.192)
    const d=mix(w,-.009-.016*ease((-h-.25)/.076),side)
    return [x+n*d,level+h+side*.048*ease((-h-.13)/.18),z+o*d]
   })))
  }else sweep([[-.05,-.023],[-.058,-.009],[-.073,-.005],[low+.102,-.006],[low+.071,-.011],
   [low+.057,-.024],[low+.049,-.025],[low+.016,-.025],[low+.01,-.032],
   [low,-.051],[low,-.19]])
 }
 block(-.57,.289,back-.105,.188,.107,.079,gap,.038,2)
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
  // The charcoal inset is one continuous U with swept, rounded corners.
  // Each pair follows the inside and outside edges of the plate trough.
  const surround=[[0,.64,0,.603],[.271,.64,.278,.603],[.304,.643,.326,.604],
    [.322,.65,.353,.609],[.336,.663,.373,.621],[.346,.681,.391,.643],
    [.363,.729,.408,.692],[.395,.805,.45,.805]]
  for(const s of sides){
   skin(surround.map(([x,h,u,v])=>[[x,h,.004],[x,h+.002,.011],
    [mix(x,u,.74),mix(h,v,.74),.017],[u,v,.012],[u,v,0]].map(([a,b,d])=>[a*s,b,tail+d])),sideRub)
   skin(surround.map(([x,h])=>[[x*s,h,tail+.005],[x*s,h,tail-.042]]),gap)
  }
 }
 plate(0,plateY,tail-.024)
 block(0,plateY+.098,tail+.008,estate?.741:.905,.048,.052,estate?sideRub:paint,.015,2)
 for(const s of sides){
  block(s*.166,plateY+.074,tail+.009,.064,.007,.024,alloy,.003)
 }
 const labelY=estate?.715:.874
 emblem('VOLVO',estate?-.576:-.627,labelY,tail+.006,.194,.034)
 emblem('850',estate?.615:.654,labelY,tail+.007,.133,.037)
 if(estate)block(.079,.835,tail+.036,.055,.027,.009,mould,.004)
 else {
  for(const [r,m,d] of [[.019,rubber,-.039],[.014,alloy,-.033],[.009,mould,-.03]])
   cyl(body,.297,.723,tail+d,r,.012,m,16).rotation.x=pi/2
  block(.297,.723,tail-.023,.002,.013,.002,bright,.001)
 }

 // A single curved windshield, flowing roof crown, then a short boot
 // or a nearly vertical tailgate. Screen and deck edges share a function.
 // Wheel-centre datum. Volvo's estate side elevation (1993 press kit,
 // p. 39) shows the screen extending ahead of the front door and the
 // top of the tailgate curving in much faster than the lamp base.
 const start=t=>fw+.537*t+.053*ease((t-.815)/.185)
 const end=t=>estate?tail-.073*t-.108*t*t-.024*ease((t-.87)/.13):
  1.647-.445*t-.045*ease((t-.826)/.174)
 const B=t=>mix(b,.345,t),C=t=>mix(c,1.006,t)
 const fall=u=>.037*ease(1-u/.28)+.018*ease((u-.73)/.27)+(estate?.03*ease(1-u/.49):0)
 const wall=(s,z,t,d=0)=>{
  const shoulder=waist(z),belt=section(z,shoulder),u=(z-start(t))/(end(t)-start(t))
  // The door beltline climbs up to the saloon deck. The glass itself
  // rises from a single sill, so that climb must not bend the screen.
  const low=estate?shoulder:mix(shoulder,waist(end(0)),ease(t/.18)*ease(1-(end(t)-z)/.16))
  const x=mix(belt,.688,t)+.089*t*(1-t)-.034*ease((t-.895)/.105)
  return [s*(x+d),mix(low,roof+.01*sin(pi*u)-fall(u),t),z]
 }
 const bow=(u,t,dir)=>dir*(1-u*u)*(dir<0?.196-.101*t:estate?.012*t:.054-.025*t)
 const screen=(dir,u,t,d=0)=>{
  const z=dir<0?start(t):end(t),[x,h]=wall(1,z,t)
  return [u*x,h+(1-u*u)*mix(dir>0&&estate?0:.023,.022,t),z+bow(u,t,dir)+d*dir]
 }
 const deck=(u,v,dir)=>{
  const z=mix(dir<0?nose:tail,dir<0?fw:end(0),v),h=waist(z)
  // The raised pressing over the radiator spreads towards the cowl.
  // This is a fold in the bonnet, separate from the seam at the wing.
  const rise=dir<0?(1-ease((abs(u)-.426-.222*v)/.112))*(1-v**2):0
  return [u*section(z,h),h+.023*v*(1-u*u)+.014*(1-u**6)*sin(pi*v)+.024*rise,
   z+v*bow(u,0,dir)-.015*rise*(1-v)]
 }
 for(const dir of estate?[-1]:sides){
  skin(seq(20,v=>seq(dir<0?48:26,t=>deck(2*t-1,v,dir))))
  for(const s of sides){
   if(dir<0){
    // The shoulder folds start just outside the grille and soften as
    // they run back towards the pair of washer jets.
    bead(seq(22,t=>{
     const v=.016+.832*t,[x,y,z]=deck(s*(.44+.222*v),v,-1)
     return [x,y-.001,z]
    }),.0035,paint)
   }
   bead(seq(19,t=>{
    const q=mix(nose,fw,t)
    const [x,y,z]=deck(s*(dir>0?.953:(.737-.018*t)/section(q,waist(q))),t,dir)
    return [x,y+.0015,z]
   }))
  }
 }
 const cap=(u,v)=>{
  const a=screen(-1,u,1),b=screen(1,u,1)
  return [mix(a[0],b[0],v),roof+.022*(1-u*u)+sin(pi*v)*(.017-.007*u**6)-fall(v),mix(a[2],b[2],v)]
 }
 skin(seq(18,v=>seq(28,t=>cap(2*t-1,v))))

 // Each seal follows its local opening, including the tapered quarter
 // glass and the roll at the roof. Split the dark gasket from the paint.
 function window(fn,[left,right,lo,hi],lateral=false){
  const ring=(inset,d,k=1)=>{
   const knot=(u,t)=>fn(.5+(u-.5)*k,.5+(t-.5)*k,d,inset/1.11)
   const corners=[]
   const rx=.039*inset,ry=.094*inset
   const x0=left*inset+rx,x1=1-right*inset-rx
   const y0=lo*inset+ry,y1=1-hi*inset-ry
   const centres=[[x1,y1],[x0,y1],[x0,y0],[x1,y0]]
   for(let i=0;i<4;i++){
    const [x,y]=centres[i],[qx,qy]=centres[(i+1)%4]
    for(let j=0;j<5;j++){
     const a=pi*.5*(i+j/4)
     corners.push(knot(x+rx*cos(a),y+ry*sin(a)))
    }
    const a=pi*.5*(i+1)
    for(const k of [.06,.14,.26,.38,.5,.62,.74,.86,.94]){
     corners.push(knot(mix(x,qx,k)+rx*cos(a),mix(y,qy,k)+ry*sin(a)))
    }
   }
   return [...corners,corners[0]]
  }
  const sill=ring(.82,.0015),lip=ring(.98,.0055),inner=ring(1.11,-.002)
  skin([ring(0,0),ring(.54,.001),sill])
  skin([sill,lip,inner],gap)
  // Sample the surface at each interior knot. A straight radial fan made
  // the glass reflect the sky in four wedges, most visible on the hatch.
  const open=skin([inner,...[.74,.5,.25,0].map(k=>ring(1.11,-.002,k))],pane)
  if(!gpu){
   const {position,uv}=open.geometry.attributes
   if(!lateral&&ctx.screens)open.material=new T.MeshBasicMaterial({map:fn(.5,.5,0)[2]<0?ctx.screens.front:ctx.screens.rear})
   for(let i=0;i<position.count;i++){
    const v=lateral?(position.getY(i)-.865)/.56:(position.getY(i)-.916)/(roof-.916)
    const u=lateral?(position.getZ(i)+1)/3.5:.5+position.getX(i)/1.62
    uv.setXY(i,clip(u),clip(v))
   }
  }
 }
 for(const s of sides){
  // Define the cut glass in metres, independently of the adjacent door
  // cuts. This preserves the slender B and rear-door frames even where
  // the glass becomes much narrower at the roof.
  const opening=(left,right,first,last,lo,hi)=>window((u,t,d,inset)=>{
   const frame=mix(left(t),right(t),u),glass=mix(first(t),last(t),u)
   return wall(s,mix(frame,glass,1-(1-inset)**1.63),t,d)
  },[0,0,lo,hi],true)
  opening(start,B,t=>-.694+.629*t+.035*ease((t-.747)/.155),
   t=>.2+.088*t,.046,.078)
  opening(B,C,t=>.348+.047*t,t=>1.046-.072*t,.044,.078)
  if(estate){
   opening(C,end,t=>1.183-.132*t,t=>2.033-.019*t-.063*t*t,.042,.083)
  }else{
   // The saloon's small fixed light first rises vertically off the
   // beltline, then turns into the diagonal below the rear screen.
   const quarter=t=>1.397-.412*max(0,t-.16)-.008*ease((t-.091)/.151)
   opening(C,end,t=>1.16-.129*t,quarter,.044,.101)
  }
  for(const z of [B,C])bead(seq(12,t=>wall(s,z(t*.974),t*.974,.003)))
  bead(seq(22,t=>wall(s,mix(fw+.025,estate?tail-.196:1.414,t),.027,.003)),.009,mould)
  bead(seq(14,t=>wall(s,start(t),t,.005)),.006,rubber)
  bead(seq(22,t=>wall(s,mix(start(.974),C(.974),t),.974,.002)),.003,gap)
  if(estate)bead(seq(16,t=>wall(s,end(t)-.195+.044*t,t,.003)),.0035,gap)
  bead(seq(16,t=>cap(s*.948,t)),.009,sideRub)
  // Painted mirror shell with its black plinth and recessed mirror.
  skin(seq(6,t=>[wall(s,start(t*.27)+.013,t*.27,.011),
   wall(s,mix(-.561,start(.27)+.013,t),t*.27,.011)]),sideRub)
  block(s*.818,.96,-.619,.091,.074,.144,mould,.018,2)
  block(s*.856,.972,-.601,.062,.084,.114,sideRub,.021,2)
  wingMirror(ctx,s,paint,[.945,.984,-.503],[.205,.122,.153],.32,.42,1,sideRub)
  if(estate){
   // Slim, elevated roof rails and the rubber feet at each mounting.
   for(const v of [.112,.529,.865]){
    const [x,y,z]=cap(s*.854,v)
    block(x,y+.019,z,.052,.059,.156,sideRub,.02,2)
   }
   bead(seq(22,t=>{
    const v=.064+.859*t,[x,y,z]=cap(s*.854,v)
    return [x,y+.055*ease(min(t,1-t)/.107),z]
   }),.019,mould)
  }
  const a=s<0?-.798:.024
  const pivot=screen(-1,a,.048,.013)
  block(...pivot,.033,.026,.033,mould,.011)
  const blade=(t,d=.013)=>screen(-1,a-.017+.733*t,.104+.026*t,d)
  bead([pivot,screen(-1,a+.197,.085,.025),blade(.51,.035)],.007,mould)
  bead(seq(12,t=>blade(t)),.005,rubber)
  for(const t of [.38,.64])bead([blade(t-.13),blade(t,.029),blade(t+.13)],.0035,mould)
  bead([blade(.38,.029),blade(.51,.035),blade(.64,.029)],.0045,sideRub)
  const [x,y,z]=deck(s*.407,.877,-1)
  block(x,y+.005,z,.028,.012,.029,rubber,.005)
 }
 window((u,t,d)=>screen(-1,2*u-1,t,d),[.044,.044,.058,.073])
 window((u,t,d)=>screen(1,2*u-1,t,d),estate?[.057,.057,.032,.066]:[.042,.042,.058,.072])

 // A slim rear wing on both bodies. The saloon's wing stands off its
 // deck, while the estate's lip sits directly over the opening glass.
 const bootJoint=.537
 for(const s of sides){
  if(estate){
   bead([[s*.683,.581,tail+.003],[s*.715,.596,tail+.003],[s*.724,.64,tail+.003],
    [s*.724,.796,tail+.003],[s*.72,.946,tail+.003]])
  }else{
   const [x,y,z]=deck(s*.671,.197,1)
   block(x,y+.021,z,.104,.059,.136,paint,.019,2)
   bead([[s*bootJoint,.584,tail+.003],[s*bootJoint,.606,tail+.004]])
   const upper=section(tail,waist(tail))*.953
   bead([[s*bootJoint,.827,tail+.004],[s*.726,.827,tail+.004],[s*.751,.832,tail+.004],
    [s*.756,.855,tail+.003],[s*.735,.917,tail+.003],[s*upper,waist(tail),tail+.003]])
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
  // The rear pivot sits just below the glass. The blade follows the
  // compound curve above it, including the two spring yokes and washer.
  for(const [r,m,d] of [[.027,rubber,.006],[.021,sideRub,.024],[.013,mould,.039]])
   cyl(body,0,.953,tail+d,r,.024,m,16).rotation.x=pi/2
  const swipe=(t,d=.013)=>screen(1,-.793+t*.699,.151+.019*t,d)
  bead([[0,.953,tail+.047],[-.054,.973,tail+.04],[-.122,1.008,tail+.029],swipe(.5,.034)],.009,sideRub)
  bead(seq(11,t=>swipe(t)),.0065,rubber)
  bead(seq(11,t=>swipe(t,.021)),.0045,mould)
  for(const k of [.296,.704])bead([swipe(k-.171,.021),swipe(k,.034),swipe(.5,.034)],.0045,mould)
  block(0,.953,tail+.05,.041,.027,.013,mould,.006)
  block(-.52,roof-.029,end(1)+.036,.025,.018,.024,mould,.008)
 }else{
  bead([[-bootJoint,.589,tail+.003],[0,.589,tail+.003],[bootJoint,.589,tail+.003]])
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
  const post=.726-.104*t+.021*ease((t-.65)/.35)
  const inner=aft?(estate?min(outer-.014,post):.415+.322*(y-plateY)):.723-.007*clip((y-.58)/.15)
  // The boot lid cut runs straight through all three bands. Only
  // the inside edge of the moving lamp follows the tapered plate well.
  const split=aft&&!estate
  const path=seq(3,u=>[mix(inner,split?bootJoint:outer,u),corner,0,dir])
  if(split)path.push(...seq(4,u=>[mix(bootJoint,outer,u),corner,0,dir]).slice(1))
  for(const d of [.003,.011,.025,.048,.078,.115,.141]){
   const slope=(at(d+.0001)-at(d-.0001))/.0002
   const norm=1/sqrt(1+slope*slope)
   path.push([at(d),corner-dir*d,norm,dir*slope*norm])
  }
  return path
 }
 function lens(s,dir,lo,hi,material,base=false,from=0,to=Infinity){
  const rows=[0,.061,.16,.34,.5,.66,.84,.939,1].map(t=>{
   const y=mix(lo,hi,t),path=lampPath(y,dir).slice(from,to+1)
   const row=path.map(([x,z,n,o],j)=>{
    const u=j/(path.length-1)
    const bevel=clip(min(t,1-t,u,1-u)*12)
    const d=base?.005:.009+.008*bevel+.002*sin(pi*u)
    if(dir>0&&!estate&&!base&&j+from===3)x+=from===3?.005:-.005
    return [s*(x+n*d),y,z+o*d]
   })
   return s===dir?row:row.reverse()
  })
  const glass=skin(rows,material)
  if(gpu&&!base)lensPlaces(glass,false)
  if(dir<0&&!base&&s!==dir){
   const {uv}=glass.geometry.attributes
   for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i))
  }
 }
 // The amber bulbs sit behind fluted, colourless lenses. Keep one
 // circuit for both ends and the little exposed amber side repeater.
 const clearSignal=bulb=>{
  const m=ctx.lens?ctx.lens(0xced0ce,0):std(0xced0ce,.21,.23)
  m.emissive.set(0xff8506)
  m.userData.shared=true
  Object.defineProperty(m,'emissiveIntensity',{get:()=>max(0,bulb.emissiveIntensity-.17)})
  // The software path reads diffuse colour directly, without emission.
  if(!gpu){
   const daylight=m.color,lit=new T.Color(0xffc24d)
   Object.defineProperty(m,'color',{get:()=>bulb.emissiveIntensity>.5?lit:daylight})
  }
  return m
 }
 // 1995 Volvo 850 Owner's Manual, sections 6:7–6:8, bulb carriers.
 for(const s of sides){
  const blink=indicators[s>0?1:0]
  const clear=estate&&ctx.signals?null:clearSignal(blink)
  lens(s,-1,.589,.728,gap,true)
  lens(s,-1,.595,.723,ctx.signals?.[s>0?1:0]??clear)
  if(estate){
   // Separate lamp carriers meet at the waist. They must not bridge
   // the D-pillar bend with a flat chord through the lens.
   lens(s,1,.58,.626,sideRub,true)
   lens(s,1,.626,.948,gap,true)
   lens(s,1,.948,1.072,gap,true)
   lens(s,1,1.072,roof-.005,gap,true)
   for(const [lo,hi,m] of [[.633,.684,unlitRed],[.686,.77,red],[.773,.853,backChamber],
    [.856,.942,red],[.951,1.064,brakeChamber],[1.066,1.198,blink],[1.2,roof-.013,unlitRed]])lens(s,1,lo,hi,m)
   bead(seq(18,t=>{
    const y=mix(.626,roof-.01,t),[x,z]=lampPath(y,1)[0]
    return [s*(x-.003),y,z+.008]
   }),.0045,rubber)
  }else{
   // Stop at the boot seam, then follow the outer return into the
   // quarter panel. The separate reverse lights flank the number plate.
   lens(s,1,.606,.826,gap,true)
   lens(s,1,.614,.692,unlitRed,false,0,3)
   lens(s,1,.614,.692,brakeChamber,false,3)
   // A red return wraps around the rounded end of the reverse window.
   // The clear outer lens covers the amber bulb, including the side return.
   const insert=[[.695,.474],[.698,.461],[.705,.457],[.719,.46],
    [.735,.466],[.75,.475],[.759,.485],[.765,.502]]
   for(const m of [unlitRed,backChamber]){
    const glass=skin(insert.map(([y,join],i)=>{
     const [lo,hi]=m===backChamber?[join,bootJoint-.005]:[lampPath(y,1)[0][0],join]
     const row=seq(4,u=>[s*mix(lo,hi,u),y,tail+.011+.007*sin(u*pi)*sin(i*pi/(insert.length-1))])
     return s>0?row:row.reverse()
    }),m)
    if(gpu)lensPlaces(glass,false)
   }
   lens(s,1,.695,.765,clear,false,3)
   block(s*.681,.73,tail+.007,.048,.034,.003,blink,.001)
   lens(s,1,.768,.818,red,false,0,3)
   lens(s,1,.768,.818,red,false,3)
   bead([[s*bootJoint,.606,tail+.012],[s*bootJoint,.826,tail+.012]],.004,gap)
  }
 }
 body.userData.classicLights={
  front:[.618,.654,nose-.026],
  high:[.454,.654,nose-.032],
  rear:estate?[.778,.891,tail+.022]:[.642,.791,tail+.024],
  brake:estate?[.755,1.006,tail-.001]:[.672,.651,tail+.024],
  reverse:estate?[.75,.809,tail+.022]:[.497,.73,tail+.023]
 }

 // Facelift P80. Scale the frontal reference by the width of the impact
 // strip. The bonnet center pressing rolls down *around* the grille, while
 // the actual shut lines follow the outer wings to the corner lights.
 const grille=.636,chrome=std(0xc8cccf,.23,.78,{side:T.DoubleSide})
 const grilleFace=(u,v,d=0)=>[u*(.315+.009*v),grille+.096*v+.003*(1-u*u),
  nose-.046+.009*u*u+.005*v-d]
 const frame=(f,rx,ry)=>{
  const ring=[]
  for(const [x,y,a] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]]){
   const corner=t=>[x*(1-rx)+rx*cos((a+t)*pi/2),y*(1-ry)+ry*sin((a+t)*pi/2)]
   for(const t of [0,.25,.5,.75,1])ring.push(f(...corner(t)))
   const [u,v]=corner(1)
   for(let j=1;j<=7;j++)ring.push(a%2?f(u,v*(1-j/4)):f(u*(1-j/4),v))
  }
  return [...ring,ring[0]]
 }
 const surround=(w,h,d)=>frame((u,v)=>grilleFace(w*u,h*v,d),.073,.238)
 const chin=surround(1.11,1.14,-.011)
 skin([surround(1.158,1.174,-.049),chin,surround(1.084,1.119,-.002),surround(1.026,1.052,-.001)])
 skin([surround(1.029,1.063,-.002),surround(1,1,0)],gap)
 skin([surround(1,1,0),surround(.992,.974,.004),surround(.98,.945,.006),
   surround(.968,.917,.002),surround(.962,.909,-.008)],chrome)
 skin(seq(5,v=>seq(17,u=>grilleFace(2.03*u-1.015,2.025*v-1.0125,-.011))),gap)
 // Twenty-three slim, hollow-fronted bars. The two edges of each upright
 // flare slightly at the top. The diagonal fits between the inner lips.
 for(let i=-11;i<=11;i++){
  const u=i*.082
  skin(seq(3,v=>[-.032,-.023,.023,.032].map(o=>grilleFace(u+o,1.81*v-.905,
   abs(o)>.029?-.001:-.005))),sideRub)
  for(const a of sides){
   const profile=gpu?[.018,.024,.03]:[.017,.031]
   skin(seq(4,v=>profile.map((o,j)=>
    grilleFace(u+a*o,1.83*v-.915,!gpu||j===1?.003:.0005))),chrome)
   skin([.886,.908].map(v=>[-.024,.024].map(o=>grilleFace(u+o,a*v,.002))),chrome)
  }
 }
 for(const [w,d,m] of [[.014,.006,sideRub],[.011,.01,chrome],[.004,.012,sideRub]]){
  skin(seq(12,t=>sides.map(s=>{
   const v=(t*2-1)*.924
   return grilleFace(-.546*v+s*w/.315,v,d)
  })),m)
 }
 block(0,grille+.003,nose-.061,.076,.076,.012,chrome,.005)
 if(ctx.shield){
  const badge=mesh(body,new T.PlaneGeometry(.069,.069),new T.MeshBasicMaterial({map:ctx.shield}),
   0,grille+.003,nose-.068)
  badge.rotation.y=pi
 }

 // A slim painted strip houses the washer spindle below each main lamp.
 // The return along the top joins the slightly raised leading edge.
 skin([[.46,0],[.521,0],[.531,.015],[.544,.02],[.574,.018],[.588,.013],
  [.715,.009],[.728,.018],[.739,.009]].map(([h,d])=>seq(32,t=>{
   const u=2*t-1
   return [u*section(nose,h),h,nose-d*(1-u**8)]
  })).concat([seq(32,t=>deck(2*t-1,0,-1))]))
 for(const s of sides){
  // The headlight's inner corner turns through a large radius, the
  // outer edge is almost vertical and shares a seal with the indicator.
  const optic=(u,v,pad=0,d=0)=>{
   const roll=1-sqrt(1-clip((v-.48)/.52)**2)
   const inner=.369+.022*v+.054*roll-pad,outer=.717-.007*v+pad
   const x=mix(inner,outer,u),y=.591+.125*v+.004*u+(2*v-1)*pad
   return [s*x,y,nose-.033+.013*u*u+.003*(2*v-1)**2+.004*v-d]
  }
  const lensRows=(p,d)=>seq(12,t=>{
   const v=1-(1-t)**1.55
   const row=seq(18,u=>optic(u,v,p,d))
   return s>0?row.reverse():row
  })
  skin(lensRows(.007,-.005),gap)
  for(const v of [0,1])bead(seq(18,u=>optic(u,v,.003,.001)),.0035,rubber)
  for(const u of [0,1])bead(seq(12,t=>optic(u,1-(1-t)**1.55,.003,.001)),.003,rubber)
  // A polished bevel on the one-piece glass. Its internal divider follows
  // the same UV boundary between the two H1 bowls as the optics shader.
  const rim=(p,d)=>[
   ...seq(18,u=>optic(u,0,p,d)),
   ...seq(12,t=>optic(1,1-(1-t)**1.55,p,d)).slice(1),
   ...seq(18,u=>optic(1-u,1,p,d)).slice(1),
   ...seq(12,t=>optic(0,1-t**1.55,p,d)).slice(1)]
  skin([rim(.0005,.0004),rim(-.001,.0028),rim(-.004,.001)],chrome)
  bead(seq(12,t=>optic(divide,1-(1-t)**1.55,0,.001)),.0015,alloy)
  const glassFace=skin(lensRows(0,0),headlamp)
  const uv=glassFace.geometry.attributes.uv
  // Inside edge is u=0 on either side of the car so the two reflector
  // bowls and the ridges of the outer glass mirror correctly.
  for(let i=0;i<uv.count;i++){
   const u=uv.getX(i),v=uv.getY(i)
   uv.setXY(i,s>0?1-u:u,1-(1-v)**1.55)
  }
  bead(seq(11,t=>[s*(.352+.034*t*t),.524+.173*t,nose-.033+.002*t]),.0028,gap)
  bead([[s*.737,waist(nose),nose],[s*.734,.736,nose-.009],[s*.733,.727,nose-.012]],.0025,gap)
  bead(seq(12,t=>[s*mix(.36,.772,t),.527,nose-.018+.017*t**6]),.0028,gap)

  // The pivot is on the grille end. Its crank lifts the midpoint of the
  // blade, with a separate rest under the outer end of the blade.
  const pivot=s*.46
  cyl(body,pivot,.557,nose-.036,.013,.046,mould,14).rotation.x=pi/2
  cyl(body,pivot,.557,nose-.06,.008,.003,rubber,12).rotation.x=pi/2
  block(s*.658,.586,nose-.031,.017,.016,.027,rubber,.005)
  const blade=t=>[s*(.435+.24*t),.608+.005*sin(t*pi)-.005*t,nose-.044+.012*t*t]
  bead([[pivot,.557,nose-.059],[s*.517,.596,nose-.053],[s*.555,.609,nose-.047]],.006,mould)
  bead(seq(10,blade),.005,rubber)
  for(const t of [.29,.762])bead([blade(t-.174),[s*(.435+.24*t),.616,nose-.049+.012*t*t],
    blade(t+.174)],.0026,mould)
  block(s*.555,.61,nose-.046,.027,.012,.014,sideRub,.004)
 }

 // Recessed cooling slots, a towing eye on the car's right, and round
 // inset driving lamps. All the inserts follow the bow of the bumper.
 const apron=(x,y,d)=>[x,y,front+.026*(x/.724)**2+.016*(1-ease((abs(x)/.724-.35)/.09))+d]
 const intake=(s,w,d)=>frame((u,v)=>{
  const y=.275+v*(.038+w)
  const x=s?s*(.503+(.137+w)*u-.045*clip(u)**2*(1-v)*.5):(.311+w)*u
  return apron(x,y,d)
 },s?.184:.067,.492)
 for(const s of [-1,0,1]){
  skin([intake(s,.019,.036),intake(s,.012,.021),intake(s,.006,.02),intake(s,.003,.024)])
  skin([intake(s,.003,.024),intake(s,.001,.03),intake(s,0,.035),
   intake(s,-.011,.039),intake(s,-.024,.044),intake(s,-.038,.047)],gap)
  for(let j=-2;j<=2;j++){
   const y=.275+j*.012
   const a=s?.369:-.302,b=s?.634-.044*(.5-j*.16):.302
   skin(seq(s?5:18,t=>[[-.002,.035],[.001,.032],[.003,.037]].map(([dy,d])=>
    apron((s||1)*mix(a,b,t),y+dy,d))),sideRub)
  }
  if(!s)continue
  for(const x of [.444,.525])bead([apron(x*s,.24,.034),apron(x*s,.311,.034)],.002,mould)
  if(s>0)bead([[.481,.305,front+.056],[.481,.263,front+.023],[.493,.253,front+.022],
    [.505,.263,front+.033],[.505,.294,front+.061]],.006,sideRub)
  const x=.731*s,h=.275
  for(const [r,m,d] of [[.042,rubber,.067],[.036,alloy,.059],[.032,gap,.054]]){
   const port=cyl(body,x,h,front+d,r,.012,m,24)
   port.rotation.x=pi/2
  }
  const lamp=mesh(body,new T.CircleGeometry(.0295,24),ctx.driving,x,h,front+.046)
  lamp.rotation.y=pi
 }
 plate(0,.363,front+.008,0,true)

 // The 850 had thick wraparound seat bolsters, tall padded restraints
 // and a large, squared-off steering wheel centre. Keep the steering
 // assembly separate so it can turn with the driver's hands.
 // Keep the rear cushion and the door cards ahead of the wheel wells.
 // The centre of the floor runs between them and the seat back sits
 // over their crowns. Otherwise leather shows in the gap above a tyre.
 block(0,.419,0,1.485,.157,1.93,mould,.025)
 block(0,.47,1.113,.978,.365,.36,mould,.024)
 block(0,.694,1.612,1.429,.092,.962,mould,.023)
 if(!estate)block(0,.898,1.457,1.492,.071,.55,sideRub,.02)
 block(0,.531,.748,1.375,.168,.431,leather,.056,2)
 block(0,.847,1.123,1.405,.371,.157,leather,.055,2).rotation.x=.219
 block(0,.822,-.634,1.477,.199,.351,sideRub,.057,2)
 block(-.381,.945,-.562,.458,.094,.141,mould,.042,2)
 const mount=cap(0,.036)
 block(0,mount[1]-.103,mount[2],.221,.067,.039,mould,.016)
 block(0,mount[1]-.048,mount[2]-.004,.026,.089,.038,mould,.012)
 block(0,.659,.073,.193,.191,.464,cloth,.039)
 for(const s of sides){
  const x=s*.387
  block(x,.521,-.046,.525,.179,.517,leather,.074,2)
  block(x,.821,.224,.506,.568,.14,leather,.065,2).rotation.x=.226
  block(x,.823,.157,.321,.489,.064,cloth,.031).rotation.x=.226
  block(s*.767,.721,.102,.085,.393,1.724,sideRub,.023)
  block(s*.723,.703,.156,.061,.084,1.283,leather,.027)
  for(const [y,z] of [[1.205,.305],[1.105,1.227]]){
   for(const k of sides)cyl(body,x+.081*k,y-.108,z,.006,.121,alloy,8)
   block(x,y,z,.287,.178,.117,leather,.049,2)
   block(x,y+.008,z-.046,.23,.123,.048,cloth,.023)
   if(gpu)for(const k of [-1,0,1])block(x,y+.032*k,z+.058,.219,.006,.005,cloth,.002)
  }
  bead(seq(11,t=>wall(s,B(.922*t),.922*t,-.04)),.026,sideRub)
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
 const tip=[-.57,.268,back-.023]
 block(-.468,.237,1.932,.297,.143,.415,sideRub,.062,2)
 bead([[-.457,.226,1.927],[-.562,.255,2.149],[-.57,.268,tip[2]-.033]],.036,sideRub)
 for(const [r,d,z,m] of [[.046,.12,-.06,bright],[.039,.009,0,gap]]){
  const pipe=cyl(body,tip[0],tip[1],tip[2]+z,r,d,m,24)
  pipe.rotation.x=pi/2;pipe.scale.x=1.28
 }
 body.userData.outlet=new T.Vector3(...tip)
}
