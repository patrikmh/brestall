import * as T from './three.module.js'
export function roadField(x,z){
 const a=Math.abs(x)
 const yard=Math.max(a-89.08,z-69.08)
 const lane=Math.abs(Math.hypot(Math.max(0,a-24),Math.max(0,z-93))-23)-7.3
 const bay=Math.max(a-23,Math.abs(z-126)-16.5)
 return Math.min(yard,lane,bay)
}
export function roadside({streetBloom,scene,group,mesh,box,cyl,tube,loft,rounded,label,canvas,glow,std,flat,white,alloy,mould,rubber,obstacles,R,isTouch,snowMap,roadMap}){
 function flare(...args){const s=glow(...args);s.userData.nightBrightness=s.material.opacity;streetBloom.push(s)}
 const pi=Math.PI,snow=std(0xe4efff,.95),blue=std(0x003248,.41,.26),gold=std(0xff9826,.48),teal=flat(0x26cfbf),rail=std(0x84969d,.46,.54),concrete=std(0x878c90,.78),coal=std(0x202c31)
 const gpu=R.isWebGLRenderer,sign=(g,x,y,z,w,h,top,face=0)=>{
  const t=canvas(512,Math.max(100,Math.round(512*h/w)),(c,W,H)=>{c.scale(W/512,H/220);top(c)})
  t.anisotropy=4
  let a=mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}),x,y,z)
  a.rotation.y=face;return a
 }
 const card=(c,col='#05283a')=>{c.fillStyle=col;c.fillRect(0,0,512,220)}
 function logo(c){
  card(c)
  c.save();c.transform(1,0,-.093,1,7,0);c.fillStyle='#ffae35'
  for(let n=0;n<3;n++)c.fillRect(38+n*24,47,18,123)
  c.fillStyle='#fcfffa';c.font='900 134px Arial';c.fillText('NORD',121,158,270)
  c.fillStyle='#56efd6';c.fillText('24',398,158,108);c.restore()
 }
 const forecourt=group(scene,0,0,129)
 // Cold, ribbed acrylic diffuser above the islands.
 const frosted=gpu?new T.MeshBasicMaterial({map:canvas(256,80,(c,w,h)=>{
  c.fillStyle='#728b90';c.fillRect(0,0,w,h)
  for(let j=0;j<3;j++){
   c.fillStyle='#d2f0f8';c.fillRect(4,j*26+2,248,23)
   c.fillStyle='#ffffff';c.fillRect(7,j*26+5,242,14)
  }
  c.fillStyle='#6785a02c'
  for(let x=0;x<w;x+=5)c.fillRect(x,0,1,h)
 })}):white
 box(forecourt,0,5,0,21.7,.85,11,blue)
 box(forecourt,0,5.46,0,21.84,.151,11.12,snow)
 box(forecourt,0,4.59,0,21.74,.086,11.05,teal)
 box(forecourt,0,4.52,0,21.62,.079,10.94,rail)
 box(forecourt,0,5.315,0,21.72,.035,11.026,alloy)
 for(let s of [-1,1]){
  const face=s>0?0:pi
  if(gpu){
   // Folded gutter and a snow-streaked offset drain at the back of each column.
   const run=s*6.6
   tube(forecourt,[[run+.56,4.5,2.53],[run+.56,4.29,1.08],[run+.56,4.07,.49],[run+.56,.61,.49],[run+.56,.35,.76]],.066,rail)
   for(let y of [.68,1.77,3.07,4.02])cyl(forecourt,run+.56,y,.49,.078,.067,coal,10)
   box(forecourt,0,5.431,s*5.519,21.73,.049,.103,rail)
   flare(forecourt,0,4.577,s*5.56,21.86,.235,0x24ecd8,.34)
   for(let k=-6;k<=6;k++){
    box(forecourt,k*1.571,4.987,s*5.502,.014,.657,.017,coal)
    for(let h of [4.69,5.248])box(forecourt,k*1.571+.05,h,s*5.512,.021,.022,.021,rail)
   }
   for(let k=0;k<32;k++){
    const x=-10.64+21.28*k/31
    const l=.026+.157*Math.pow(Math.sin(5.69*k+.12*s),6)
    box(forecourt,x,5.415-l*.5,s*5.509,.041+.086*Math.abs(Math.sin(k*13.4)),l,.051,snow)
   }
  }
  sign(forecourt,5.86*s,5,5.523*s,4.63,.756,logo,face)
  label(forecourt,-6.64*s,4.973,5.517*s,4.1,.344,'AUTOMATSTATION','#a3e4ee').rotation.y=face
  sign(forecourt,10.87*s,5,0,4.48,.744,logo,s*pi/2)
  for(let x of [-8,-3.45,0,3.45,8]){
   box(forecourt,x,4.444,s*3.35,1.53,.085,.516,mould)
   box(forecourt,x,4.393,s*3.35,1.47,.051,.47,white)
   if(gpu){
    const l=mesh(forecourt,new T.PlaneGeometry(1.47,.47),frosted,x,4.365,s*3.35)
    l.rotation.x=pi/2
    for(let d of [-1,1])box(forecourt,x+.765*d,4.424,s*3.35,.034,.124,.57,alloy)
   }
   glow(forecourt,x,4.285,s*3.35,3.49,1.37,0xc3eeff,.44)
  }
  for(let j=0;j<21;j++)box(forecourt,j-10,4.462,s*2.7,.031,.047,5.48,coal)
  const px=s*6.6,g=group(forecourt,px)
  obstacles.push([px,129,2.1,.59])
  rounded(g,0,.154,0,4.63,.31,1.286,concrete,.12)
  rounded(g,0,.114,0,4.644,.1,1.298,gold,.04)
  box(g,0,2.41,0,.656,4.32,.68,blue)
  if(gpu){
   // Extinguisher, pin, pressure gauge and hose on the pump island.
   const red=std(0xb42114,.28,.22)
   const cabinet=group(g,0,.625,-.394)
   box(cabinet,0,.299,.048,.314,.695,.063,coal)
   cyl(cabinet,0,.298,-.037,.111,.51,red,16)
   cyl(cabinet,0,.553,-.037,.093,.044,red,12)
   cyl(cabinet,0,.592,-.037,.033,.072,alloy,8)
   box(cabinet,-.037,.626,-.037,.185,.021,.049,rubber)
   cyl(cabinet,0,.294,-.037,.113,.139,0xe6e1d3,16)
   cyl(cabinet,0,.583,-.076,.03,.021,white,10).rotation.x=pi*.5
   tube(cabinet,[[.048,.608,-.039],[.16,.612,-.036],[.175,.491,-.042],[.132,.28,-.087],[.141,.135,-.126]],.017,rubber)
   label(g,0,1.635,-.345,.457,.159,'BRAND','#ffffff','#b62115').rotation.y=pi
   for(let j=0;j<8;j++){
    box(g,0,2.685+j*.043,-.348,.422,.019,.018,coal)
    box(g,0,2.695+j*.043,.348,.422,.013,.018,rail)
   }
   for(let k of [-1,1]){
    for(let j=-4;j<=4;j++)box(g,.464*j,.154,.653*k,.155,.069,.009,coal)
    cyl(g,k*2.096,1.266,0,.095,.039,snow,10)
   }
  }
  box(g,0,3.683,0,.684,.123,.697,teal)
  for(let a of [-1,1]){
   const unit=group(g,a*1.044,.302,0)
   box(unit,0,.819,0,.914,1.638,.72,blue)
   box(unit,0,.41,0,.935,.78,.739,rail)
   rounded(unit,0,1.68,0,1.173,.261,.851,blue,.041)
   box(unit,0,1.565,0,1.188,.044,.862,teal)
   cyl(g,a*2.096,.628,0,.093,1.255,gold,10)
   for(let h of [.748,1.046])cyl(g,a*2.096,h,0,.096,.134,rubber,10)
   cyl(g,a*2.096,1.27,0,.099,.063,snow,10)
   for(let k of [-1,1]){
    let side=k===1?0:pi
    const no=(s>0?5:1)+(k>0?2:0)+(a>0?1:0)
    label(unit,0,1.69,.431*k,.239,.21,''+no,'#fefafb','#073044').rotation.y=side
    sign(unit,0,1.183,.377*k,.814,.614,c=>{
     card(c,'#222c34');c.fillStyle='#a5d6b7';c.fillRect(28,27,296,156)
     c.fillStyle='#18221d';c.font='bold 53px monospace';c.fillText('0.00 kr',54,91);c.fillText('0.00 L',54,157)
     c.fillStyle='#ffbd34';c.fillRect(355,30,127,33);c.fillStyle='#111';c.fillRect(369,44,98,9)
     for(let j=0;j<12;j++){c.fillStyle=j===11?'#4a9':'#a7b3b7';c.fillRect(357+j%3*46,82+28*Math.floor(j/3),35,18)}
    },side)
    if(!gpu)continue
    for(let b of [-1,1]){
     let m=b===1?rubber:std(0x06874a)
     tube(unit,[[b*.51,1.545,k*.297],[b*.6,1.37,k*.39],[b*.683,.34,k*.462],[b*.576,.107,k*.48],[b*.391,.19,k*.48],[b*.34,.504,k*.471]],.024,rubber)
     box(unit,b*.34,.608,k*.398,.155,.415,.088,coal)
     rounded(unit,b*.34,.666,k*.479,.109,.244,.09,m,.026).rotation.x=.29*k
     box(unit,b*.34,.78,k*.437,.145,.081,.148,m)
     box(unit,b*.34,.578,k*.51,.054,.143,.062,alloy)
    }
    label(unit,0,.555,.38*k,.413,.18,'95   D','#fffdf5','#00343d').rotation.y=side
   }
  }
 }
 // The freestanding price sign, curb and card reader.
 let totem=group(scene,-19.2,0,122.7)
 totem.rotation.y=.33
 obstacles.push([-19.2,122.7,1.17,1.1])
 box(totem,0,2.94,0,2.07,5.88,.587,blue)
 box(totem,0,5.91,0,2.17,.108,.69,snow)
 for(let s of [-1,1]){
  const angle=s>0?0:pi
  box(totem,s*1.023,3.3,0,.049,4.9,.61,teal)
  sign(totem,0,5.32,.307*s,1.979,.814,logo,angle)
  for(let [i,type,price] of [[0,'95','17.49'],[1,'D','18.29'],[2,'E85','14.79']]){
   const y=4.26-i*.81
   sign(totem,0,y,.309*s,1.807,.67,c=>{
    card(c,'#0c1820');c.fillStyle=i===0?'#99e698':'#eee';c.font='bold 79px Arial';c.fillText(type,16,136,106)
    c.fillStyle='#ffb850';c.font='bold 133px monospace';c.fillText(price,149,152,346)
   },angle)
   glow(totem,0,y,.34*s,3.4,1.6,0xff8826,.11)
  }
  label(totem,0,1.55,.31*s,1.488,.296,'ÖPPET 24 h','#f4f6da').rotation.y=angle
 }
 const hut=group(scene,12,0,140.8);hut.rotation.y=pi
 obstacles.push([12,140.8,3.9,1.29])
 box(hut,0,1.454,0,7.77,2.906,2.59,blue)
 box(hut,0,2.968,0,7.91,.132,2.891,snow)
 for(let i=-19;i<=19;i++)box(hut,.198*i,1.43,1.316,.033,2.86,.044,rail)
 box(hut,2.78,1.22,1.366,1.4,2.44,.14,coal)
 label(hut,2.78,1.649,1.448,.914,.217,'TEKNIK','#f9f8ef','#172228')
 box(hut,-1.69,1.1,1.629,2.28,2.19,.67,rail)
 label(hut,-1.69,1.855,1.972,2.14,.42,'LUFT & VATTEN','#efffff','#023443')
 tube(hut,[[-2.2,1.3,2],[-2.5,.51,2.1],[-2.12,.28,2.2],[-1.96,.663,2.26],[-2,1.28,2.06]],.044,rubber)
 box(hut,-1.69,2.38,1.73,2.471,.124,1.04,white)
 glow(hut,-1.69,2.32,2.014,4,2,0xe1ffff,.55)

 // Reflector posts and paired direction signs guide the two approaches.
 for(let s of [-1,1]){
  const X=47*s
  const roadSign=(x,z,title,angle)=>{
   let g=group(scene,x,0,z);g.rotation.y=angle
   obstacles.push([x,z,.126,.126])
   cyl(g,0,1.65,0,.063,3.3,rail,10)
   box(g,0,2.788,0,3.126,.925,.097,rail)
   box(g,0,3.28,0,3.16,.093,.149,snow)
   sign(g,0,2.79,.054,3.08,.88,c=>{
    card(c,'#e5eefa');c.fillStyle='#153f8a';c.fillRect(6,7,500,206);c.fillStyle='#fff'
    c.font='700 111px Arial';c.fillText(title,29,150,336)
    c.beginPath();c.moveTo(429,41);c.lineTo(487,127);c.lineTo(446,127);c.lineTo(446,185);c.lineTo(410,185);c.lineTo(410,127);c.lineTo(371,127);c.fill()
   })
  }
  roadSign(X-8.5,65.34,'NORD 24',pi)
  roadSign(X+7.82,82.39,'Depot P',0)
  const lamp=group(scene,52.8*s,0,88)
  obstacles.push([52.8*s,88,.19,.19])
  cyl(lamp,0,.565,0,.259,1.13,concrete,12)
  if(gpu){
   cyl(lamp,0,1.146,0,.242,.043,snow,12)
   for(let y of [.365,.755])cyl(lamp,0,y,0,.263,.109,y<.5?coal:gold,12)
   for(let k=0;k<4;k++)cyl(lamp,.144*Math.sin(k*1.571),1.179,.144*Math.cos(k*1.571),.02,.083,rail,6)
   box(lamp,0,1.768,-.076,.125,.391,.059,coal)
   box(lamp,0,1.768,-.107,.11,.364,.014,rail)
  }
  cyl(lamp,0,4.099,0,.088,8.2,rail,10)
  tube(lamp,[[0,8,0],[0,8.42,0],[-.38*s,8.68,0],[-1.36*s,8.69,0]],.057,rail)
  box(lamp,-1.27*s,8.61,0,1.18,.27,.54,coal)
  box(lamp,-1.27*s,8.753,0,1.13,.089,.51,snow)
  box(lamp,-1.27*s,8.44,0,1.09,.08,.51,white)
  flare(lamp,-1.27*s,8.24,0,9,8,0xff9836,.62)
  flare(lamp,-1.27*s,8.43,0,4,.21,0xffefb4,.87)
  for(let n=0;n<11;n++){
   const a=Math.max(0,n-3)*.204
   const x=s*(24+30.13*Math.cos(a)),z=93+30.13*Math.sin(a)+Math.min(0,n-3)*6
   box(scene,x,.939,z,.092,1.88,.092,0xc14717)
   cyl(scene,x,1.71,z,.072,.149,white,8)
   cyl(scene,x,1.863,z,.067,.067,snow,8)
   let dx=s*(24+15.548*Math.cos(a)),dz=93+15.548*Math.sin(a)+Math.min(0,n-3)*6
   box(scene,dx,.727,dz,.146,1.46,.146,0xe0e0d5)
   box(scene,dx,1.18,dz,.15,.29,.15,mould)
   box(scene,dx,1.184,dz,.151,.093,.151,gold)
  }
  // Galvanised W-beam barriers around the inside bends
  for(let n=0;n<12;n++){
   const a=n*.139,b=(n+1)*.139,rad=15.12
   const x=s*(24+rad*Math.cos(a)),z=93+rad*Math.sin(a)
   const x2=s*(24+rad*Math.cos(b)),z2=93+rad*Math.sin(b)
   box(scene,x,.592,z,.124,1.182,.16,rail)
   box(scene,x,1.383,z,.171,.071,.213,snow)
   if(n%3===0)box(scene,x+s*.1,1.117,z,.026,.097,.14,flat(0xffaf50))
   if(gpu){
    const mount=group(scene,x,1.106,z)
    mount.rotation.y=-s*a
    for(let y of [-.099,.074])cyl(mount,.067*s,y,0,.024,.054,alloy,6).rotation.z=pi/2
    if(n%3===0){
     box(mount,.077*s,.023,0,.074,.226,.166,mould)
     box(mount,.119*s,.018,0,.018,.166,.11,0xf6a246)
    }
   }
   for(let h of [1.01,1.174,1.303]){
    box(scene,(x+x2)/2,h,(z+z2)/2,.106,h>1.3?.064:.177,2.18,h>1.3?snow:rail).rotation.y=-s*(a+b)*.5
   }
  }
  for(let j=0;j<4;j++){
   let x=s*(56.4+3.26*j),z=78+11*j
   box(scene,x,1.54,z,5.67,3.08,9.78,j%2?0x655342:0x344c5c)
   box(scene,x,3.145,z,5.74,.155,9.83,snow)
   for(let i=-8;i<=8;i++)box(scene,x-2.85*s,1.49,z+.534*i,.067,2.94,.131,coal)
   if(gpu){
    let gate=group(scene,x,0,z-4.926)
    for(let k of [-1,1]){
     box(gate,1.384*k,1.528,0,2.674,2.827,.106,coal)
     box(gate,1.384*k,1.528,-.046,2.551,2.713,.079,j%2?0x76604a:0x3a5767)
     for(let q of [.389,2.146]){
      cyl(gate,q*k,1.497,-.135,.037,2.713,rail,7)
      for(let y of [.256,.889,2.633])box(gate,q*k,y,-.149,.139,.092,.057,alloy)
      box(gate,k*(q+.178),.981,-.188,.387,.058,.071,rail)
     }
     for(let y of [.48,1.486,2.539])box(gate,k*2.649,y,-.133,.347,.126,.081,rail)
     box(gate,k*2.433,2.739,-.127,.254,.109,.032,gold)
     box(gate,k*2.433,.317,-.127,.254,.117,.032,0xf0eee4)
    }
    label(gate,1.215,2.237,-.096,1.095,.256,'MCU  42'+(s>0?5:3)+j,'#e1e3cc').rotation.y=pi
    for(let h of [.111,2.97])box(scene,x-s*2.884,h,z,.089,.129,9.81,rail)
    for(let i of [-4.6,4.6]){
     box(scene,x-s*2.904,1.516,z+i,.086,2.904,.12,rail)
     box(scene,x-s*2.961,.623,z+i,.042,.193,.112,gold)
    }
   }
  }
 }
}
