import * as T from './three.module.js'
// A shared sheet keeps the parked cars' Fresnel ridges, amber corners,
// rear prisms, grille insert and wheel centres in one batch per car.
let fleetSheet
function optics(canvas){
 if(fleetSheet)return fleetSheet
 const sheet=canvas(1024,512,c=>{
  for(let i=0;i<4;i++){
   c.save();c.translate(i%2*512,Math.floor(i/2)*216)
   const colors=[['#293746','#d8e6eb','#8392a5','#344357','#ccd8dc'],['#622906','#ffc35b','#ea8418','#8e3809','#ffaf3d'],['#290615','#de3637','#a2091b','#4a0712','#e53c3e'],['#15232c','#eaf3fb','#8998ac','#131923','#7d9bb8']][i]
   const b=c.createLinearGradient(0,0,0,216)
   colors.forEach((v,j)=>b.addColorStop([0,.17,.42,.74,1][j],v))
   c.fillStyle=b;c.fillRect(0,0,512,216)
   for(let cx of [132,368]){
    const bulb=c.createRadialGradient(cx,104,2,cx,104,104)
    bulb.addColorStop(0,'#ffffecaa');bulb.addColorStop(.14,'#f8ead244');bulb.addColorStop(.64,'#acbecc00');bulb.addColorStop(.87,'#e1eef23d');bulb.addColorStop(1,'#0f20342b')
    c.fillStyle=bulb;c.fillRect(cx-105,0,212,214)
   }
   for(let j=0;j<512;j+=i===0?10:14){
    c.fillStyle='#0c152745';c.fillRect(j,0,4,216);c.fillStyle='#fffef15d';c.fillRect(j+4,0,2,216)
   }
   for(let j=0;j<216;j+=i===0?54:15){
    c.fillStyle='#1d102340';c.fillRect(0,j,512,4);c.fillStyle='#ffffff3d';c.fillRect(0,j+4,512,2)
   }
   c.strokeStyle='#18202a';c.lineWidth=13;c.strokeRect(0,0,512,216);c.restore()
  }
  c.fillStyle='#09121d';c.fillRect(0,432,1024,80)
  for(let x=0;x<780;x+=18){c.fillStyle='#586572';c.fillRect(x,433,5,80);c.fillStyle='#101a25';c.fillRect(x+5,433,7,80)}
  for(const [x,name] of [[820,'SAAB'],[900,'T'],[980,'4WD']]){
   c.fillStyle='#142336';c.fillRect(x-40,433,80,78)
   c.strokeStyle='#b9cddd';c.lineWidth=3;c.beginPath();c.arc(x,472,36,0,2*Math.PI);c.stroke()
   c.fillStyle='#f0f3f5';c.font=name==='T'?'bold 49px sans-serif':'bold 20px sans-serif';c.textAlign='center';c.fillText(name,x,name==='T'?488:480)
  }
 })
 sheet.anisotropy=4
 return fleetSheet=new T.MeshStandardMaterial({map:sheet,emissiveMap:sheet,emissive:0x595760,roughness:.27,metalness:.18})
}

// Separate stamped sections, glass openings, lamp layouts and wheels for the three silhouettes.
// Positive Z faces the shop forecourt, in metres.
export function parked({g,type,x,col,weather,std,flat,mesh,tube,cyl,box,loft,rounded,label,canvas,fuse,alloy,bright,mould,rubber,R,isTouch}){
 const {abs,sin,cos,sqrt,PI}=Math,saab=type==='Saab',lc=type==='Toyota',ev=type==='Tesla'
 const half=saab?.849:.934,ax=lc?1.365:saab?1.268:1.438,tyre=lc?.394:ev?.339:.318,f=lc?2.264:saab?2.253:2.324
 const coat=weather(std(col,ev?.213:.362,.25,{side:T.DoubleSide,envMapIntensity:1.36})),glass=weather(std(0x243849,.166,.61,{side:T.DoubleSide,envMapIntensity:1.7}),true)
 const red=std(0xa01113,.24,.25),ice=std(0xd8e6ee,.77,.02,{side:T.DoubleSide}),orange=std(0xe78416,.3),smoke=std(0x354053,.25,.5),head=std(0xbcced3,.14,.56),chrome=std(0xcfd4d8,.22,.59),shadow=std(0x0b121a,.7,.04,{side:T.DoubleSide})
 g.rotation.y=([-65,-24,-61,1.6].includes(x)?PI:0)+sin(x)*.088
 // Belt, roofline, width at the drip rail.
 const points=lc?[[-f,.985,1.12,.84],[-2.192,1.08,1.31,.84],[-2.133,1.09,1.789,.775],[-2.052,1.09,1.852,.77],[-1.95,1.09,1.87,.77],[.54,1.09,1.87,.77],[.699,1.09,1.841,.76],[1.179,1.088,1.126,.805],[2.125,1.064,1.124,.788],[f,1.006,1.067,.742]]:
 saab?[[-f,.76,.852,.68],[-2.08,.827,.948,.72],[-1.76,.856,1.043,.717],[-1.34,.88,1.236,.672],[-.906,.897,1.396,.674],[-.724,.901,1.432,.669],[-.4,.903,1.449,.665],[.26,.905,1.436,.66],[.457,.901,1.386,.667],[.836,.89,.953,.721],[1.053,.869,.935,.743],[1.89,.81,.875,.733],[2.12,.757,.835,.71],[f,.715,.788,.645]]:
 [[-f,.845,.943,.675],[-2.188,.929,1.023,.713],[-1.924,.964,1.059,.717],[-1.609,.978,1.122,.722],[-1.175,.959,1.295,.706],[-.704,.93,1.421,.675],[-.349,.901,1.462,.667],[.022,.88,1.462,.659],[.291,.874,1.432,.653],[.559,.86,1.335,.679],[1.072,.819,.934,.779],[1.27,.787,.855,.804],[1.66,.765,.813,.772],[1.997,.701,.758,.708],[2.205,.645,.704,.652],[f,.559,.605,.535]]
 function profile(z){
  let b=points.findIndex(e=>e[0]>=z)
  if(b<1)return (b?points[points.length-1]:points[0]).slice(1)
  let a=points[b-1],r=(z-a[0])/(points[b][0]-a[0])
  return a.slice(1).map((v,i)=>v+(points[b][i+1]-v)*r)
 }
 let zs=new Set(points.map(e=>e[0]))
 let radius=tyre+(lc?.076:.042)
 for(let s of [-1,1])for(let i=0;i<=22;i++)zs.add(s*ax-radius*cos(PI*i/22))
 let Z=[...zs].sort((a,b)=>a-b)
 const w=z=>half-(ev?.231:.083)*Math.max(0,(abs(z)-1.77)/(f-1.77))**2+(ev?.014:0)*cos(4*z)
 function arch(z){let diff=abs(abs(z)-ax);return diff>radius+.0001?(lc?.358:ev?.176:.232):tyre+sqrt(Math.max(0,radius**2-diff**2))}
 const cabin=lc?[-2.19,1.179]:saab?[-1.76,.836]:[-1.924,1.072]
 for(let s of [-1,1]){
  loft(g,Z.map(z=>{
   let [h]=profile(z),y=arch(z),b=w(z),shelf=Math.max(y+.004,h-.086)
   return [[s*(b-.054),y,z],[s*(b-.008),y+.015,z],[s*b,(shelf+y)/2,z],[s*b,shelf,z],[s*(b-.021),h-.022,z],[s*(b-.055),h+.009,z],[s*(b-.088),h+.017,z]]
  }),coat)
  const frame=(z,k,offset=.0)=>{
   let [h,t,q]=profile(z),b=w(z)
   return [s*((b-.073)*(1-k)+(q+.006)*k+offset),h+.011+(t-h-.036)*k,z]
  }
  let cabinZ=Z.filter(z=>z>=cabin[0]&&z<=cabin[1])
  loft(g,cabinZ.map(z=>[frame(z,0),frame(z,.37,.009),frame(z,1)]),glass)
  tube(g,cabinZ.map(z=>frame(z,0,.002)),.014,ev?chrome:mould)
  tube(g,cabinZ.map(z=>frame(z,1)),ev?.023:.036,coat)
  for(let [a,b,width,mat] of lc?[[1.17,.71,.043,coat],[.19,.17,.052,coat],[-.817,-.78,.052,coat],[-2.19,-2.05,.08,coat]]:saab?[[.834,.454,.037,coat],[-.468,-.385,.057,mould],[-1.733,-.85,.103,coat]]:[[1.07,.318,.04,coat],[.027,-.224,.043,mould],[-1.913,-1.099,.062,coat]]){
   tube(g,[frame(a,0),frame((a+b)*.5,.5,.006),frame(b,1)],width,mat)
  }
  if(R.isWebGLRenderer){
   // Weather seals, A-pillar drainage and wiper arms against the cowl.
   const end=cabin[1],zp=lc?1.157:saab?.799:.974,hp=profile(zp)[1]+.016
   tube(g,[[s*.063,hp,zp],[s*.17,hp+.009,zp-.009],[s*.619,hp-.019,zp+.009]],.011,rubber)
   tube(g,[[s*.549,hp-.009,zp+.022],[s*.369,hp+.018,zp],[s*.307,hp+.012,zp-.003]],.008,rubber)
   if(ev){
    tube(g,[frame(1.05,0),frame(.55,.834),frame(.23,.94),frame(-.3,.97),frame(-.7,.949),frame(-1.06,.821),frame(-1.835,.06)],.017,chrome)
    tube(g,[frame(-1.858,0),frame(-1.412,.482),frame(-1.061,.841)],.042,coat)
   }
  }
  let handles=saab?[-.315]:lc?[.303,-.648]:[.185,-.849]
  for(let a of handles){
   let [h]=profile(a)
   rounded(g,s*(w(a)+.002),h-.094,a,.032,ev?.022:.051,ev?.214:.148,ev?chrome:mould,.01)
   if(!ev)box(g,s*(w(a)+.02),h-.085,a,.014,.016,.119,alloy)
   const z=a-.135
   tube(g,[[s*(w(z)-.016),h-.02,z],[s*(w(z)+.006),h-.18,z-.011],[s*(w(z)+.002),arch(z)+.026,z]],.0048,mould)
  }
  let m=lc?.991:saab?.648:.914
  rounded(g,s*(half+.052),profile(m)[0]+.109,m,.188,lc?.21:.122,.172,ev?coat:mould,.047)
  box(g,s*(half-.039),profile(m)[0]+.054,m,.117,.075,.097,mould)
  rounded(g,s*(half+.052),profile(m)[0]+.109,m-.087,.15,lc?.17:.082,.012,alloy,.004)
  if(!ev){
   box(g,s*half,lc?.579:.48,0,.036,.103,2*(ax-radius),mould)
   box(g,s*half,lc?.635:.539,0,.041,.013,2*(ax-radius),lc?0xc0ad62:alloy)
  }
  box(g,s*(half-.052),lc?.283:.192,0,.132,.114,2*(ax-radius),lc?alloy:mould)
  for(let side of [-1,1]){
   const z=ax*side
   const tire=(r,d,o,m,n=24)=>{cyl(g,s*o,tyre,z,r,d,m,n).rotation.z=PI*.5}
   tire(radius,.182,half-.161,shadow,28)
   tire(tyre,.221,half-.101,rubber,32)
   tire(tyre*.78,.042,half-.002,mould,32)
   tire(tyre*(lc?.537:ev?.733:.599),.049,half+.003,alloy)
   tire(tyre*(lc?.49:ev?.689:.55),.022,half+.025,ev?smoke:shadow)
   let n=ev?10:saab?3:6
   if(R.isWebGLRenderer)for(let k=0;k<n;k++){
    const a=2*PI*k/n,rad=ev?.147:saab?.117:.132
    let spoke=box(g,s*(half+.039),tyre+rad*cos(a),z+rad*sin(a),.019,ev?.161:.137,ev?(k%2?.042:.08):lc?.046:.13,ev?mould:chrome)
    spoke.rotation.x=a+(ev?.18:saab?.24:0)
   }
   tire(lc?.071:saab?.113:.078,.041,half+.037,ev?0x353c44:chrome)
   tire(.048,.019,half+.057,mould)
   if(R.isWebGLRenderer){
    for(let j=0;j<(saab?4:ev?5:6);j++){
     const a=j*PI*2/(saab?4:ev?5:6)
     cyl(g,s*(half+.062),tyre+.064*sin(a),z+.064*cos(a),.011,.016,ev?shadow:alloy,6).rotation.z=PI*.5
    }
    const ring=mesh(g,new T.TorusGeometry(tyre*.85,.006,4,22),mould,s*(half+.011),tyre,z)
    ring.rotation.y=PI*.5
   }
   const lip=[]
   for(let j=0;j<=16;j++){let a=PI*j/16,u=z+radius*cos(a);lip.push([s*w(u),tyre+radius*sin(a)+.004,u])}
   tube(g,lip,lc?.034:saab?.024:.014,lc?mould:coat)
  }
 }
 // Glass, roof pressing, frost caps, windscreen seals.
 function hood(z,rise=0){
  let [h,t,q]=profile(z)
  return [[-q-.012,t-.026+rise,z],[-q*.89,t+rise,z],[0,t+.021+rise,z],[q*.89,t+rise,z],[q+.012,t-.026+rise,z]]
 }
 for(let i=0;i<points.length-1;i++){
  let a=points[i][0],b=points[i+1][0],center=(a+b)*.5
  let clear=(a>=cabin[0]&&b<=cabin[1])&&(ev||center<(lc?-2.05:-.875)||center>(lc?.69:.448))
  loft(g,[hood(a),hood(b)],clear?glass:coat)
  if(!clear&&(lc||center<.55||center>1.3)&&Math.abs(center)<f-.2)loft(g,[hood(a,.012),hood(b,.012)],ice)
  if(a<cabin[0]||a>=cabin[1]){
   for(let s of [-1,1])loft(g,[a,b].map(z=>{
    let [h,t,q]=profile(z)
    return [[s*(q-.006),t-.014,z],[s*(w(z)-.068),h+.012,z]]
   }),coat)
  }
 }
 for(let s of [-1,1]){
  let z=f*s,[h,t,q]=profile(z)
  rounded(g,0,(t+.257)/2,z-s*.062,w(z)*2-.059,t-.237,.171,coat,.052)
  if(!ev)rounded(g,0,lc?.407:.346,z+s*.038,2*w(z)+.062,.172,ev?.1:.19,ev?coat:lc?chrome:mould,.044)
 }
 box(g,0,lc?.368:.251,0,half*1.76,.188,f*1.89,shadow)

 if(R.isWebGLRenderer){
  for(let k of [-1,1]){
   const y=lc?1.121:saab?.939:.927,z=lc?1.165:saab?.844:1.074
   const dy=lc?.063:saab?.039:.024,dx=lc?.302:.279
   const stem=k*dx
   tube(g,[[stem-.152,y+.009,z],[stem+.07,y+dy,z-.031],[stem+.178,y+dy+.024,z-.051]],.012,mould)
   tube(g,[[stem-.272,y+dy-.024,z-.018],[stem+.009,y+dy+.009,z-.034],[stem+.268,y+dy+.042,z-.058]],.011,rubber)
   if(!ev){
    let l=lc?.688:.538
    for(let ht of lc?[.617,.833]:[.625]){
     for(let j=-5;j<=5;j++)box(g,k*l+j*.019,ht,f+(lc?.119:.084),.005,lc?.127:.184,.004,chrome)
     box(g,k*l,ht+.025,f+(lc?.12:.085),lc?.217:.288,.007,.004,smoke)
    }
    const y=lc?.855:.645,zz=lc?1.84:1.919
    box(g,k*w(zz),y,zz,.023,.052,.121,orange)
    box(g,k*.729,.354,-f-.141,.079,.12,.028,shadow)
    box(g,k*.729,.369,-f-.161,.048,.037,.018,red)
   }
  }
  if(saab){
   box(g,0,.631,f+.103,.019,.176,.015,mould)
   for(let k of [-1,1]){
    box(g,k*.382,.633,f+.099,.012,.22,.02,chrome)
    box(g,k*.767,.625,f+.091,.012,.201,.019,rubber)
    for(let j=0;j<6;j++)box(g,k*.724,.548+.031*j,f+.086,.074,.006,.007,0xf5a445)
   }
   box(g,0,.839,-f-.057,.228,.029,.045,mould)
   tube(g,[[.06,1.055,-1.757],[.081,1.121,-1.626],[.437,1.177,-1.501]],.014,rubber)
   cyl(g,-.597,.186,-f-.063,.039,.219,chrome,10).rotation.x=PI*.5
   cyl(g,-.597,.186,-f-.173,.034,.01,shadow,10).rotation.x=PI*.5
  }
  if(lc){
   box(g,0,1.145,-f-.036,1.476,.023,.025,rubber)
   tube(g,[[-.62,1.212,-f-.043],[-.317,1.269,-f-.045],[.132,1.285,-f-.047]],.017,mould)
   cyl(g,.606,1.113,-f-.265,.083,.045,mould,14).rotation.x=PI*.5
  }
 }
 if(lc){
  rounded(g,0,.79,f+.036,1.688,.386,.079,mould,.026)
  for(let n=-2;n<=2;n++)box(g,0,.768+.067*n,f+.084,1.053,.019,.016,chrome)
  label(g,0,.783,f+.098,.557,.131,'TOYOTA','#f6f7ee','#17202a')
  for(let s of [-1,1]){
   for(let h of [.617,.833]){
    rounded(g,s*.688,h,f+.082,.263,.173,.045,chrome,.016)
    rounded(g,s*.688,h,f+.106,.231,.142,.023,head,.012)
   }
   box(g,s*.689,.414,f+.142,.261,.084,.014,orange)
   box(g,s*.876,.756,f-.155,.036,.124,.206,orange)
   for(let j=0;j<3;j++)box(g,s*.733,.63+.147*j,-f-.036,.195,.133,.066,[red,head,orange][j])
   tube(g,[[s*.787,1.875,-2],[s*.787,1.974,-2],[s*.787,1.974,.38],[s*.787,1.875,.38]],.021,alloy)
   box(g,0,1.987,s*.921-.789,1.62,.049,.107,mould)
  }
  rounded(g,0,1.412,-f+.078,1.473,.568,.155,glass,.056)
  cyl(g,.606,1.113,-f-.108,.393,.229,rubber,30).rotation.x=PI/2
  cyl(g,.606,1.113,-f-.226,.21,.062,alloy).rotation.x=PI/2
  label(g,-.244,.883,-f-.05,.72,.127,'LAND CRUISER','#f7f2e3','#292d35').rotation.y=PI
 }else if(saab){
  rounded(g,0,.627,f+.051,.774,.227,.072,mould,.027)
  for(let i=-3;i<=3;i++)box(g,0,.634+.025*i,f+.096,.727,.008,.01,chrome)
  for(let s of [-1,1]){
   rounded(g,s*.538,.625,f+.049,.308,.21,.068,head,.018)
   box(g,s*.725,.62,f+.052,.087,.208,.063,orange)
   box(g,s*.528,.568,f+.091,.24,.017,.021,rubber)
   for(let i=0;i<3;i++)rounded(g,s*(.35+.158*i),.641,-f-.057,.154,.172,.051,[head,red,orange][i])
   box(g,s*.51,.51,-f-.072,.481,.081,.047,red)
  }
  rounded(g,0,1.007,-2.066,1.56,.075,.271,mould,.024).rotation.x=.1
  label(g,.552,.812,-f-.056,.338,.085,'SAAB','#ede2da','#26232c').rotation.y=PI
  label(g,-.529,.812,-f-.056,.379,.078,'900 turbo','#ede2da','#26232c').rotation.y=PI
  cyl(g,0,.819,f-.069,.054,.022,smoke).rotation.x=.274
 }else{
  // Rounded nose and rear valance with a continuous return to the wheel
  // openings. The corners wrap back under the lamp housings.
  const graphite=std(0x151d27,.287,.36,{side:T.DoubleSide})
  const reflector=std(0x94091a,.193,.18,{side:T.DoubleSide})
  const crystal=std(0x536579,.18,.52,{side:T.DoubleSide})
  for(const end of [-1,1]){
   const rows=end===1?
    [[.152,.049,.956],[.175,.105,.986],[.244,.113,1],[.346,.115,1],[.429,.088,1],[.529,.041,.991],[.561,.028,.988],[.585,.009,.965],[.605,-.004,.916]]:
    [[.155,.017,.936],[.19,.084,.962],[.288,.114,.99],[.338,.124,.997],[.452,.138,1],[.491,.125,1],[.533,.076,1],[.683,.045,1],[.819,.035,.998],[.91,.02,.97],[.936,-.004,.935]]
   loft(g,rows.map(([yy,d,scale])=>[-1,-.923,-.84,-.77,-.714,-.651,-.56,-.39,0,.39,.56,.651,.714,.77,.84,.923,1].map(u=>{
    const a=abs(u),corner=Math.max(0,(a-.618)/.382)
    return [u*.932*scale,yy+corner*Math.max(0,yy-.39)*.14,end*(f+d*(1-corner**2)-.033*a*a-.353*corner**2)]
   })),coat)
   // Under the rolled corner, close the tapered lip up to the arch.
   for(const side of [-1,1]){
    loft(g,[.162,.184,.236,.34,.411].map(y=>{
     const tuck=Math.max(0,.248-y)
     return [[side*(.785-tuck*.35),y,end*(f-.069)],
      [side*(.883-tuck*.49),y,end*(f-.24)],
      [side*(.917-tuck*.44),y,end*(f-.369)],
      [side*(.926-tuck*.51),y,end*(f-.448)],
      [side*(.912-tuck*.49),y,end*(f-.487)]]
    }),coat)
   }
   const z=end*(f+.075)
   rounded(g,0,.169,z,1.31,.048,.118,graphite,.019)
  }
  rounded(g,0,.258,f+.111,1.046,.101,.039,graphite,.032)
  for(const s of [-1,1]){
   // Tapered daytime light guides around two dark projector barrels.
   const band=[[.355,.561,.044,.024],[.485,.628,.016,.105],[.582,.682,-.005,.148],[.671,.719,-.012,.151],[.745,.741,-.052,.106],[.79,.766,-.118,.071],[.862,.777,-.264,.007]]
   const optic=band.map(([x,y,d,h])=>[[s*x,y,f+d],[s*(x+.007),y-h*.42,f+d+.037],[s*(x+.004),y-h,f+d+.056]])
   loft(g,optic,graphite)
   tube(g,optic.map(k=>k[0]),.0095,alloy)
   tube(g,optic.map(k=>k[2]),.011,mould)
   tube(g,band.map(([x,y,d,h])=>[s*x,y-.018,f+d+.026]),.0125,head)
   for(let [x,y,d] of [[.552,.589,.044],[.656,.623,.037]]){
    cyl(g,s*x,y,f+d,.041,.047,alloy,14).rotation.x=PI/2
    cyl(g,s*x,y,f+d+.026,.032,.01,graphite,14).rotation.x=PI/2
    cyl(g,s*x,y+.003,f+d+.032,.022,.005,head,12).rotation.x=PI/2
   }
   tube(g,[[s*.589,.275,f+.108],[s*.69,.284,f+.069],[s*.77,.334,f-.008]],.024,graphite)
   tube(g,[[s*.631,.293,f+.117],[s*.728,.306,f+.052],[s*.764,.333,f+.021]],.006,chrome)
   const tail=[[.256,.856,.051,.056],[.412,.851,.058,.094],[.59,.861,.059,.145],[.686,.864,.045,.147],[.767,.875,.012,.124],[.839,.895,-.08,.085],[.89,.907,-.205,.013]]
   const path=(h,off)=>tail.map(([x,y,d,height])=>[s*(x+off*.27),y-h*height,-f-d-off])
   loft(g,[path(0,0),path(.33,.009),path(.91,.011),path(1,.004)],reflector)
   tube(g,path(0,0),.009,mould)
   tube(g,path(.18,.014),.012,red)
   tube(g,path(1,.003),.011,rubber)
   loft(g,[path(.46,.018).slice(1,-1),path(.72,.018).slice(1,-1)],graphite)
   tube(g,path(.58,.021).slice(1,-1),.009,crystal)
   tube(g,[[s*.568,.922,-f-.021],[s*.589,.856,-f-.07],[s*.605,.711,-f-.075],[s*.59,.552,-f-.068],[s*.518,.523,-f-.093],[0,.524,-f-.102]],.005,graphite)
   tube(g,[[s*.432,.343,-f-.122],[s*.603,.346,-f-.121],[s*.701,.36,-f-.081]],.017,reflector)
   for(const z of [f+.062,-f-.074]){
    const y=z>0?.524:.835
    tube(g,[[0,y,z],[s*.049,y+.006,z],[s*.081,y+.006,z]],.008,chrome)
    tube(g,[[0,y-.062,z],[s*.012,y-.015,z],[s*.059,y-.01,z]],.006,chrome)
   }
  }
 }
 if(R.isWebGLRenderer){
  const lenses=optics(canvas)
  function detail(x,y,z,width,height,i,yaw=0){
   const disc=i>4
   const geo=disc?new T.CircleGeometry(width/2,16):new T.PlaneGeometry(width,height)
   const uv=geo.attributes.uv
   const [u,v,du,dv]=disc?[782+80*(i-5),434,76,76]:i===4?[4,436,765,72]:[512*(i%2)+3,Math.floor(i/2)*216+3,506,210]
   for(let j=0;j<uv.count;j++)uv.setXY(j,(u+uv.getX(j)*du)/1024,1-(v+(1-uv.getY(j))*dv)/512)
   const piece=mesh(g,geo,lenses,x,y,z)
   piece.rotation.y=yaw
   return piece
  }
  const a=lc?.7:saab?.458:.368
  const b=lc?1.179:saab?.836:1.072
  const edge=(z,k,d)=>{let [,y,q]=profile(z);return [q*k,y+.021-.022*Math.abs(k)+d,z]}
  for(const z of [a,b])tube(g,[-.95,-.5,0,.5,.95].map(k=>edge(z,k,.006)),.014,rubber)
  for(let s of [-1,1]){
   for(let t of [-1,1])detail(s*(half+.068),tyre,t*ax,.079,.079,saab?5:ev?6:7,s*PI*.5)
   const rails=points.map(p=>p[0]).filter(z=>z>=cabin[0]&&z<=cabin[1])
   tube(g,rails.map(z=>edge(z,s*.968,-.002)),.014,mould)
   tube(g,rails.map(z=>[s*(w(z)-.059),profile(z)[0]+.022,z]),.006,ev?chrome:alloy)
   const seam=ev?[b,1.27,1.66,1.997,2.205]:[b,b+.08,1.4,1.67,1.899,f-.086,f-.017]
   tube(g,seam.map(z=>edge(z,s*(ev?.72:.873),.004)),.0052,mould)
   const sill=lc?.332:saab?.267:.241
   tube(g,[[s*(w(b)-.015),profile(b)[0],b],[s*(half+.004),profile(b)[0]-.156,b+.015],[s*(half+.004),sill+.131,ax-radius-.097],[s*(half-.018),sill,ax-radius-.143]],.0048,mould)
   if(saab){
    detail(s*.538,.625,f+.087,.292,.197,0)
    detail(s*.724,.622,f+.089,.083,.198,1)
    rounded(g,s*.799,.621,f-.055,.043,.194,.214,orange,.018)
    detail(s*.822,.619,f-.057,.186,.181,1,s*PI/2)
    rounded(g,s*.811,.352,f-.178,.092,.153,.579,mould,.036)
    tube(g,[[s*.013,.447,f+.103],[s*.686,.443,f+.104],[s*.804,.432,f+.049],[s*.843,.433,f-.134],[s*.847,.436,f-.444]],.011,chrome)
    tube(g,[[s*.078,.738,f+.084],[s*.707,.739,f+.084],[s*.788,.73,f-.003],[s*.821,.704,f-.18],[s*.855,.692,1.847],[s*.854,.708,1.201],[s*.849,.734,.872]],.011,mould)
    for(let i=0;i<3;i++)detail(s*(.35+.158*i),.641,-f-.084,.144,.158,[0,2,1][i],PI)
    detail(s*.51,.51,-f-.097,.471,.075,2,PI)
    tube(g,[[s*.42,.57,f+.106],[s*.493,.555,f+.106],[s*.559,.559,f+.107]],.0095,alloy)
    tube(g,[[s*.823,.679,f-.177],[s*.828,.643,f-.178],[s*.828,.515,f-.172]],.008,rubber)
    tube(g,[[s*.471,.762,-f-.019],[s*.687,.762,-f-.018],[s*.768,.771,-f+.006],[s*.808,.783,-2.097]],.009,alloy)
   }else if(lc){
    for(const ht of [.617,.833])detail(s*.688,ht,f+.122,.228,.139,0)
    detail(s*.689,.414,f+.151,.24,.076,1)
    for(let i=0;i<3;i++)detail(s*.733,.63+.147*i,-f-.07,.181,.126,[2,0,1][i],PI)
    tube(g,[[s*.041,.985,f+.049],[s*.79,.988,f+.032],[s*.879,.981,f-.104]],.014,alloy)
    tube(g,[[s*.488,.295,f+.038],[s*.657,.31,f+.046],[s*.851,.337,f-.039],[s*.9,.367,f-.21]],.018,mould)
   }
  }
  if(saab){
   detail(0,.633,f+.089,.743,.2,4)
   for(let ht of [.524,.744])box(g,0,ht,f+.101,.772,.012,.014,chrome)
   detail(0,.82,f-.067,.088,.088,5).rotation.x=-1.291
   rounded(g,0,.243,f+.011,1.365,.069,.112,mould,.023)
   detail(0,.243,f+.069,.86,.047,4)
   for(let x of [-.38,.38])detail(x,.963,1.054,.302,.09,4).rotation.x=-1.508
  }
  if(ev)detail(0,.258,f+.132,1.009,.079,4)
 }
 const number=({'-65':'BRG 164','-61':'CJT 900','-28':'MTP 883','-24':'LWX 24B','9':'BSE 85P','29':'CRT 628','1.6':'ATJ 073'})[x]||'KDL 516'
 for(let s of [-1,1]){
  const y=s===1?(lc?.396:ev?.402:.369):(lc?.642:ev?.633:.594)
  let a=lc&&s<0?-.228:0
  const mount=ev?(s<0?.069:.124):.162
  rounded(g,a,y,s*(f+mount),.537,.126,.041,mould,.008)
  label(g,a,y,s*(f+mount+.023),.498,.108,number,'#09111c','#e1e6e3').rotation.y=s<0?PI:0
 }
 fuse(g)
}
