import * as T from './three.module.js'

// Fixed fittings are baked into the sector meshes. The wire carts share a single prototype.
export function buildDepot({streetBloom,scene,shop,group,mesh,box,cyl,tube,loft,rounded,label,canvas,glow,std,flat,white,alloy,mould,rubber,batchSolids,obstacles,poles,R,isTouch}){
 const gpu=R.isWebGLRenderer, tau=2*Math.PI
 let sequence=16967
 const rand=()=>((sequence=(Math.imul(sequence,1664525)+1013904223)>>>0)/4294967296)
 const patina=gpu?canvas(512,512,(c,w,h)=>{
  c.fillStyle='#b8b8b8';c.fillRect(0,0,w,h)
  for(let n=0;n<20000;n++){
   c.fillStyle=n%2?'#fffb':'#38383877'
   c.fillRect(rand()*w,rand()*h,rand()*3,rand()*1.7)
  }
  for(let n=0;n<410;n++){
   c.fillStyle=n%2?'#fffb':'#16161688'
   c.fillRect(rand()*w,rand()*h,rand()*.78,rand()**3*139)
  }
 }):null
 if(gpu){patina.colorSpace=T.NoColorSpace;patina.wrapT=patina.wrapS=T.RepeatWrapping}
 function flare(...args){const s=glow(...args);s.userData.nightBrightness=s.material.opacity;streetBloom.push(s)}
 const zinc=std(0xb8c1c6,.35,.47),iron=std(0x454954,.42,.3),blue=std(0x1d437c,.4),yellow=std(0xf4ba2f),red=std(0xab2513),snow=std(0xdce9ff,.9,0,{side:T.DoubleSide})
 const nickel=std(0xdfe7ec,.225,.44)
 const face=(g,x,y,z,w,h,m)=>mesh(g,new T.PlaneGeometry(w,h),m,x,y,z)
 const pole=gpu?std(0xb7c3d2,.34,.54,{roughnessMap:patina,bumpMap:patina,bumpScale:.0018}):zinc
 pole.userData.shared=true
 const base=gpu?std(0x9a9287,.89,0,{bumpMap:patina,bumpScale:.011}):iron
 base.userData.shared=true
 // A rolled, two-sided enamel parking sign, mounted on the existing
 // pole. The small snow cap and clamps remain part of the static batch.
 const parkingArt=canvas(256,320,(c,w,h)=>{
  c.fillStyle='#192532';c.fillRect(0,0,w,h)
  c.fillStyle='#e2e8e4';c.fillRect(4,4,w-8,h-8)
  const blue=c.createLinearGradient(0,0,w,h)
  blue.addColorStop(0,'#1b67af');blue.addColorStop(1,'#0c3577')
  c.fillStyle=blue;c.fillRect(13,13,w-26,h-26)
  c.font='900 260px Arial';c.fillStyle='#f8fcff';c.textAlign='center'
  c.fillText('P',130,253,202)
  for(const x of [22,234])for(const y of [26,294]){
   c.fillStyle='#49556a';c.beginPath();c.arc(x,y,4,0,tau);c.fill()
  }
  for(let i=0;i<320;i++){
   c.fillStyle=i%2?'#b8e3ff2a':'#0a1e3528'
   c.fillRect((i*15.22)%w,(i*45.9)%h,.67,11+(i%60))
  }
 })
 const enamel=new T.MeshBasicMaterial({map:parkingArt,color:0xd9e4f3})
 let count=0
 for(const {x,y:z} of poles){
  const g=group(scene,x,0,z)
  mesh(g,new T.CylinderGeometry(.076,.137,15.46,12),pole,0,8.22,0)
  mesh(g,new T.CylinderGeometry(.357,.476,.79,16),base,0,.395,0)
  cyl(g,0,.806,0,.349,.052,snow,16)
  cyl(g,0,.87,0,.244,.09,iron,10)
  for(const [h,r] of [[1.24,.146],[7,.121],[12.15,.101],[15.81,.171]])cyl(g,0,h,0,r,.12,iron,12)
  for(const y of [.36,.58])cyl(g,0,y,0,.49-.153*y,.114,y<.5?mould:yellow,16)
  for(const s of [-1,1]){
   face(g,0,3.015,s*.176,.586,.744,enamel).rotation.y=s<0?Math.PI:0
   box(g,0,3.019,s*.155,.594,.754,.033,iron)
   box(g,0,3.413,s*.156,.607,.043,.058,snow)
   if(gpu)for(const y of [2.782,3.278])box(g,0,y,s*.122,.359,.04,.055,zinc)
  }
  if(gpu){
   label(g,0,1.966,.146,.207,.121,'P 0'+(++count),'#181f2a','#fdc344')
   for(let v=0;v<23;v++){
    const a=rand()*tau,y=.091+rand()*.61,r=.477-.15*y
    box(g,Math.sin(a)*r,y,Math.cos(a)*r,.015+rand()*.034,.012+rand()*.033,.022,v%4?0x6f685c:0xdbd6c6)
   }
   for(let i=0;i<6;i++)cyl(g,.191*Math.cos(tau*i/6),.938,.191*Math.sin(tau*i/6),.027,.073,zinc,6)
   for(let s of [-1,1]){
    box(g,.141*s,1.113,0,.022,.104,.073,iron)
    box(g,.155*s,1.115,0,.011,.061,.052,0xe68c17)
   }
   for(let h of [2.115,2.462])cyl(g,0,h,0,.144,.016,nickel,16)
   cyl(g,0,.912,0,.155,.078,mould,14)
   box(g,0,1.66,.127,.144,.45,.045,iron)
   box(g,0,1.66,.154,.117,.423,.012,zinc)
   for(let h of [1.476,1.84])box(g,0,h,.163,.019,.019,.014,mould)
   cyl(g,0,2.38,0,.137,.14,red,12)
   cyl(g,0,2.21,0,.139,.174,0xf5ebd6,12)
  }
  for(let i=0;i<4;i++){
   let a=group(g,0,15.95,0);a.rotation.y=tau*i/4
   box(a,0,0,.57,.11,.099,1.13,iron)
   box(a,0,-.198,.455,.053,.056,.97,zinc).rotation.x=-.44
   let b=group(a,0,0,1.06);b.rotation.x=-.29
   box(b,0,0,0,.88,.226,.668,iron)
   if(gpu){
    box(b,0,.127,0,.858,.052,.548,snow)
    for(let k=-3;k<=3;k++)box(b,k*.114,-.013,0,.035,.16,.71,mould)
    box(b,0,-.139,0,.915,.082,.748,zinc)
    box(b,0,-.189,0,.912,.044,.743,mould)
    for(let j of [-1,0,1])box(b,0,-.223,.188*j,.735,.039,.159,white)
    flare(b,0,-.31,0,2.64,2,0xffd695,.79)
   }else box(b,0,-.135,0,.85,.065,.63,white)
  }
  flare(g,0,15.73,0,19,17,0xff7926,.54)
  flare(g,0,15.5,0,7,5.1,0xffbf6a,.52)
  flare(g,0,15.45,0,13,.173,0xffd09b,.34)
  flare(g,0,12,0,11,21,0xffc475,.047)
 }
 const stops=[[-75,-31],[-75,31],[75,-31],[75,31],[-35,-55],[4,-55]]
 const places=new Map()
 const cart=new T.Group()
 if(gpu){
  // Converging rails, raised folding gate and four pivoting castors.
  for(let s of [-1,1]){
   tube(cart,[[s*.21,.19,-.38],[s*.26,.19,.32],[s*.26,.22,.38],[s*.258,.57,.369],[s*.253,.936,.503],[s*.23,1,.553]],.021,zinc)
   tube(cart,[[s*.235,.185,.16],[s*.225,.50,-.22],[s*.231,.51,-.36]],.013,zinc)
   for(let t of [-1,1]){
    let k=t>0?.257:.212
    cyl(cart,s*k,.129,t*.317,.025,.089,iron,6)
    cyl(cart,s*k,.07,t*.317+.024,.07,.043,rubber,10).rotation.z=1.57
    cyl(cart,s*k,.07,t*.317+.024,.035,.05,zinc,8).rotation.z=1.57
   }
   for(let j=0;j<=12;j++){
    let p=j/12
    box(cart,s*(.206+.042*p),.678,-.39+.756*p,.009,.344+p*.05,.008,nickel).rotation.x=.095*(p*2-1)
   }
  }
  for(let j=0;j<6;j++){
   let h=j/5
   for(let s of [-1,1]){
    let w=.21+.022*h,o=.246+.028*h
    box(cart,0,.51+.342*h,-.38-.043*h,.42+.045*h,.01,.01,zinc)
    box(cart,0,.483+.402*h,.36+.025*h,.493+.045*h,.01,.012,nickel)
    box(cart,s*(w+o)/2,.496+.369*h,-.01,j===5?.021:.009,j===5?.024:.009,.75+.08*h,nickel).rotation.y=s*.049
   }
  }
  for(let j=-4;j<=4;j++){
   box(cart,j*.046,.681,-.401,.009,.351,.009,zinc).rotation.x=-.126
   box(cart,j*.055,.68,.371,.008,.406,.008,nickel)
  }
  box(cart,0,.827,.4,.338,.123,.035,blue)
  cyl(cart,0,1,.56,.027,.577,red,9).rotation.z=1.57
  for(let s of [-1,1])box(cart,s*.26,1,.56,.064,.067,.077,yellow)
  // Coin slot, short chain, child seat, lower basket and snow on the protected ends.
  box(cart,.167,.989,.604,.112,.085,.134,blue)
  box(cart,.167,.994,.674,.077,.014,.006,rubber)
  for(let i=0;i<8;i++)box(cart,.205+.008*i,.988-.093*Math.sin(i*.312),.641-i*.025,.016,.018,.024,i%2?nickel:iron)
  box(cart,0,.688,.299,.343,.031,.217,red)
  for(let i=-3;i<=3;i++)box(cart,i*.056,.502,0,.009,.009,.731,nickel)
  for(let side of [-1,1])box(cart,side*.26,1.037,.56,.056,.013,.067,snow)
  for(let s of [-1,1]){
   box(cart,s*.221,.839,-.412,.041,.087,.047,blue)
   box(cart,s*.221,.86,-.417,.043,.027,.049,yellow)
   for(let j=0;j<4;j++)cyl(cart,s*(.092+j*.012),1,.56,.028,.004,iron,9).rotation.z=1.57
   box(cart,s*.102,.519,-.144,.169,.026,.419,snow).rotation.z=s*.054
   box(cart,s*.226,.148,-.315,.017,.041,.081,nickel)
  }
  batchSolids(cart)
 }
 const panel=new T.MeshBasicMaterial({map:canvas(1024,128,(c,w,h)=>{
  c.fillStyle='#153979';c.fillRect(0,0,w,h);c.fillStyle='#ffcb24';c.fillRect(0,h-12,w,12)
  c.strokeStyle=c.fillStyle;c.lineWidth=7;c.beginPath();c.moveTo(119,19);c.lineTo(140,19);c.lineTo(166,82);c.lineTo(233,82);c.moveTo(147,34);c.lineTo(247,34);c.lineTo(237,66);c.lineTo(159,66);c.stroke()
  for(let x of [173,223]){c.beginPath();c.arc(x,96,7,0,tau);c.fill()}
  c.font='900 83px Arial';c.fillStyle='#fff9d8';c.fillText('KUNDVAGNAR',292,91,626)
 }),color:0xd9e1eb,side:T.DoubleSide})
 const cover=std(0x8cabc2,.2,.27,{transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide})
 if(gpu){
  cover.roughnessMap=patina;cover.bumpMap=patina;cover.bumpScale=.00115
  cover.alphaMap=patina;cover.opacity=.357
  cover.envMapIntensity=1.48
  cover.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 co=vAlphaMapUv;
    float foot=1.-smoothstep(.0,.43,co.y);
    float seal=1.-smoothstep(.008,.066,min(co.x,1.-co.x));
    float speck=texture2D(alphaMap,co*2.7).g;
    float frost=clamp(foot+.72*seal,0.,1.)*smoothstep(.49,.86,speck);
    outgoingLight+=vec3(.18,.22,.28)*frost;
    diffuseColor.a=min(.86,diffuseColor.a+.56*frost+.112*seal);
    #include <opaque_fragment>`)
  }
 }
 const shade=new T.MeshBasicMaterial({map:canvas(128,96,(c,w,h)=>{c.fillStyle='#0a1524';c.filter='blur(8px)';c.fillRect(14,17,100,62)}),transparent:true,opacity:.42,depthWrite:false})
 for(let [x,z] of stops){
  const g=group(scene,x,0,z)
  const row=[];places.set(g,row)
  if(gpu){
   for(let j=0;j<21;j++){
    let p=-2.6+rand()*5.2,h=.055+rand()**2*.318
    mesh(g,new T.ConeGeometry(.012+rand()*.023,h,6),std(0xbcd1e6,.24,.25),p,2.351-h*.5,1.51).rotation.z=Math.PI+.069*rand()
   }
   for(let j=0;j<4;j++)box(g,-1.7+1.14*j,.368,1.354,.091,.057,.118,yellow)
   if(x===4||x===-75&&z===31){
    row.push([3.67,.035,2.26,-.517])
    obstacles.push([x+3.67,z+2.26,.39,.45])
   }
  }
  obstacles.push([x,z,2.68,1.44])
  const ridge=t=>2.295+.558*(1-t*t)
  const span=(u,y=0)=>Array.from({length:15},(_,j)=>[u,ridge(j/7-1)+y,1.52*(j/7-1)])
  // Panels roll over the short span. Each frame has a seam under the snow cap.
  loft(g,[-2.75,2.75].map(t=>span(t)),std(0x48576c,.61,.16,{side:T.DoubleSide}))
  loft(g,[-2.76,-1.62,-.54,.55,1.66,2.76].map(t=>span(t,.066+.024*Math.sin(t*5))),snow)
  if(gpu){
   // The front rail catches compacted snow between trolley wheels.
   for(let k=0;k<8;k++){
    const u=-2.43+.695*k
    rounded(g,u,.083,1.36,.213+.024*Math.sin(k*31),.058,.253,snow,.024)
    box(g,u,.115,1.354,.025,.012,.124,zinc)
   }
   for(let j=0;j<7;j++){
    const u=-2.165+j*.716
    box(g,u,2.537,1.536,.387+.071*Math.sin(j),.068,.064,0xaabdcf)
    if(j!==4)box(g,u,.251,-1.232,.52,.034,.099,mould)
   }
   for(let s of [-1,1]){
    let a=s*2.59
    for(let k of [-1,1]){
     box(g,a,1.38,k*1.235,.064,1.91,.039,rubber)
     box(g,a,.516,k*.625,.087,.033,1.19,iron)
     box(g,a,.541,k*.625,.096,.024,1.194,snow)
    }
   }
  }
  const srf=face(g,0,.076,0,6.65,4.35,shade);srf.rotation.x=-Math.PI/2
  for(let s of [-1,1]){
   for(let k of [-1,1]){
    const a=2.61*s,b=1.325*k
    box(g,a,1.21,b,.082,2.42,.082,zinc)
    box(g,a,.106,b,.155,.212,.155,iron)
    box(g,a,.971,b,.086,.16,.086,yellow)
   }
   if(gpu)for(let k of [-1,1]){
    const a=2.61*s,b=1.325*k
    for(let h of [.164,.9,1.153,2.274])cyl(g,a,h,b+k*.044,.014,.024,iron,6).rotation.x=1.57
    box(g,a,.882,b,.089,.031,.091,blue)
    box(g,a,.218,b,.17,.031,.168,snow)
   }
   box(g,0,2.298,s*1.48,5.55,.161,.138,iron)
   box(g,0,2.398,s*1.504,5.55,.06,.147,snow)
   box(g,2.6*s,.335,0,.075,.084,2.66,zinc)
   box(g,2.6*s,1.129,0,.076,.178,2.66,blue)
   box(g,2.6*s,1.22,0,.077,.034,2.66,yellow)
   if(gpu){
    face(g,2.59*s,1.37,0,2.61,2.01,cover).rotation.y=s*Math.PI/2
    box(g,2.6*s,1.374,0,.056,2.16,.045,zinc)
    tube(g,span(s*2.744,.029),.053,zinc)
   }
  }
  box(g,0,2.268,1.54,3.98,.49,.075,iron)
  face(g,0,2.268,1.583,3.91,.473,panel)
  for(let u of [-2.54,-1.284,0,1.284,2.54]){
   if(gpu){
    tube(g,span(u,-.033),.033,zinc)
    box(g,u,.496,-1.317,.066,.996,.071,iron)
    box(g,u,.725,-.138,.052,.055,2.447,zinc)
   }
  }
  box(g,0,.71,-1.313,5.21,.075,.089,zinc)
  if(gpu){
   for(let k of [-1,1]){
    box(g,k*1.21,2.57,.28,1.52,.092,.203,iron)
    box(g,k*1.21,2.518,.28,1.48,.027,.192,white)
    flare(g,k*1.21,2.45,.29,3.78,1.89,0xffe6b6,.51)
   }
   for(let j=0;j<7;j++){
    let n=1+Math.abs(Math.floor(z*x+j*1.3)%5)
    if(j===4&&x!==75)continue
    for(let k=0;k<n;k++)row.push([-2.168+j*.716,.041,-.743+k*.321,.026*Math.sin(x+j)])
   }
  }else for(let j=-3;j<=3;j++){
   box(g,j*.73,.713,0,.481,.328,.877,zinc);box(g,j*.73,.974,.536,.566,.052,.066,red)
   for(let t of [-1,1])box(g,j*.73+t*.227,.277,.29,.061,.55,.084,iron)
  }
 }
 if(!gpu)return
 // Group instances by shelter so off-screen rows cost no triangles. At a
 // distance the subpixel wire grid reduces to a few horizontal strips.
 const distant=new T.Group()
 for(let s of [-1,1]){
  box(distant,s*.23,.466,.304,.034,.834,.051,mould)
  box(distant,s*.24,.369,-.284,.03,.663,.073,iron)
 }
 box(distant,0,.996,.552,.574,.048,.056,red)
 box(distant,0,.846,.022,.525,.042,.766,zinc)
 box(distant,0,.68,.007,.5,.082,.761,iron)
 box(distant,0,.529,0,.47,.057,.745,zinc)
 box(distant,0,.819,.397,.328,.124,.031,blue)
 batchSolids(distant)
 for(const [g,row] of places){
  const lod=new T.LOD()
  for(const [proto,dist] of [[cart,0],[distant,isTouch?22:34]]){
   const variant=new T.Group()
   for(const m of proto.children){
    const set=new T.InstancedMesh(m.geometry,m.material,row.length)
    m.updateMatrix()
    row.forEach(([x,y,z,a],i)=>set.setMatrixAt(i,new T.Matrix4().makeRotationY(a).setPosition(x,y,z).multiply(m.matrix)))
    variant.add(set)
   }
   lod.addLevel(variant,dist,.11)
  }
  g.add(lod)
 }
 // Zinc flashing, seals and a second line of posts in front of the glazing.
 const sill=std(0x293443,.45,.32),cream=std(0xe4ddca)
 for(let [a,w] of [[-55,11.4],[-26,27],[15.4,55.6],[57.5,6.6]]){
  box(shop,a,.203,.47,w,.391,.413,0x939599)
  box(shop,a,.41,.536,w,.063,.361,snow)
  box(shop,a,7.99,.284,w,.17,.48,iron)
  box(shop,a,8.118,.286,w,.083,.517,snow)
 }
 for(let a=-12;a<42;a+=3){
  box(shop,a+1.5,1.66,.434,.039,2.52,.059,sill)
  box(shop,a+1.5,3.54,.42,2.97,.027,.059,iron)
  for(let y of [1.01,2.98,4.14,7.84])box(shop,a,y,.563,.158,.15,.046,zinc)
  if(a%9===0){
   box(shop,a,3.88,.59,.229,7.77,.263,iron)
   box(shop,a,3.88,.734,.267,7.77,.052,zinc)
   for(let h of [1.57,3.3,4.4,6.6])box(shop,a,h,.762,.17,.06,.021,iron)
  }
 }
 // Repeated printed film and paper posters, behind the outside rail.
 let print=new T.MeshBasicMaterial({map:canvas(1536,256,(c,w,h)=>{
  c.fillStyle='#153465';c.fillRect(0,0,w,h);c.fillStyle='#f9c12b';c.fillRect(0,10,w,6)
  c.fillRect(0,h-14,w,6);c.font='900 100px Arial';c.fillText('CITY GROSS',36,164,674)
  c.fillStyle='#fdf7df';c.font='bold 77px Arial';c.fillText('MANTORP',974,153,507)
 }),color:0xc2bdb3})
 for(let a of [-10.5,1.5,13.5,25.5,37.5]){
  box(shop,a,1.48,.46,2.976,.529,.042,iron)
  box(shop,a,1.768,.48,2.987,.05,.101,snow)
  face(shop,a,1.48,.492,2.86,.43,print)
 }
 for(let [i,info] of [['CLEMENTINER','19','90','/kg'],['KAFFE','69','95','/st'],['JULMUST','12','90','/st']].entries()){
  const m=new T.MeshBasicMaterial({map:canvas(320,480,(c,w,h)=>{
   c.fillStyle='#f2e7c7';c.fillRect(0,0,w,h);c.fillStyle='#ba290c';c.fillRect(9,8,302,78)
   c.font='900 48px Arial';c.fillStyle='#fff4d8';c.textAlign='center';c.fillText('VECKANS',160,64,270)
   c.fillStyle='#273448';c.font='bold 42px Arial';c.fillText(info[0],160,155,278)
   c.fillStyle='#ffc427';c.beginPath();c.arc(160,303,133,0,tau);c.fill()
   c.fillStyle='#bb2915';c.font='900 151px Arial';c.fillText(info[1],116,350,152)
   c.font='900 62px Arial';c.fillText(info[2],226,288);c.font='bold 31px Arial';c.fillStyle='#233756';c.fillText(info[3],221,343)
   c.fillRect(51,451,218,3);c.fillRect(114,461,92,3)
  }),color:0xc4b698})
  for(const a of [-37.5,-21.5,6.75]){
   const u=a+i*1.5
   box(shop,u,1.927,.487,1.038,1.549,.065,mould)
   face(shop,u,1.927,.527,.983,1.476,m)
  }
 }
 for(let u of [-26, -8,12,32]){
  for(let s of [-1,1]){
   const start=u+s*4.76
   for(let j of [-2,2]){
    let t=start+j*1.62
    cyl(shop,t,.856,3.72,.046,.071,red,8)
    cyl(shop,t,.767,3.72,.046,.076,white,8)
    cyl(shop,t,1.019,3.72,.062,.032,snow,8)
   }
   for(let t=-2;t<=2;t++){
    cyl(shop,start+t*1.62,.49,3.72,.041,.978,zinc,8)
    cyl(shop,start+t*1.62,.123,3.72,.087,.24,sill,8)
   }
   for(let h of [.46,.955])cyl(shop,start,h,3.72,h>.6?.048:.027,6.53,zinc,8).rotation.z=1.57
  }
 }
 for(let u of [-45,49]){
  for(let s of [-1,1]){
   box(shop,u+s*4.46,5,1.572,.083,10,.143,iron)
   box(shop,u+s*4.134,.25,1.57,.571,.5,.142,sill)
   for(let i=0;i<5;i++)box(shop,u+s*(2.08+i*.18),.783,2.124,.115,.068,.025,cream)
  }
  for(let dx of [-3,0,3]){
   box(shop,u+dx,8.123,1.79,.641,.134,.51,iron)
   box(shop,u+dx,8.057,1.918,.509,.048,.207,white)
  }
  box(shop,u,4.861,2.289,7.11,.095,3.155,snow)
  label(shop,u,2.655,2.046,1.004,.17,'7 – 22','#fff3b7')
 }
 box(shop,-26.2,7.441,.46,27.12,.068,.567,snow)
 for(let [u,caption] of [[-55,'PANT'],[39,'HÄMTA']]){
  box(shop,u,1.3,1.123,3.19,2.6,.982,iron)
  box(shop,u,2.187,1.665,3.125,.714,.166,blue)
  label(shop,u,2.19,1.761,2.18,.53,caption,'#ffcb18')
  for(let j=0;j<4;j++)for(let k=0;k<4;k++){
   let x=u+(j-1.5)*.753
   box(shop,x,k*.421+.288,1.637,.731,.395,.039,j===2?yellow:zinc)
   box(shop,x+.256,k*.421+.29,1.658,.06,.067,.017,mould)
  }
  box(shop,u,2.639,1.123,3.256,.08,1.113,snow)
 }
 // Low logistics buildings beyond the ploughed perimeter.
 for(let [x,z,r] of [[-112,0,1.57],[118,24,-1.57],[18,162,3.14159]]){
  let g=group(scene,x,0,z);g.rotation.y=r
  for(let j=-1;j<=1;j++){
   let a=35*j,b=Math.cos(j*12+x)*5,h=5.1+1.52*Math.cos(2.4*j+z)
   box(g,a,h*.5,b-9,34.96,h,18,0x3e4959)
   box(g,a,h,b-9,35,.23,18.3,snow)
   box(g,a,h-.37,b,35,.35,.23,0x374051)
   for(let k of [-14,-8,8,14]){
    box(g,a+k,h+.311,b-6.946,1.576,.689,1.211,iron)
    box(g,a+k,h+.696,b-6.946,1.73,.11,1.363,snow)
    for(let j=0;j<3;j++)box(g,a+k,h+.16+j*.166,b-6.329,1.31,.082,.07,rubber)
   }
   for(let k of [-16,16])cyl(g,a+k,h*.463,b+.224,.102,h*.926,zinc,8)
   for(let k of [-6,6]){
    box(g,a+k,2.36,b+.139,5.14,1.094,.12,iron)
    for(let i=-2;i<3;i++){
     box(g,a+k+i*.996,2.36,b+.215,.911,.924,.059,(i+2*j+k)%7===0?0xc99758:0x1e3448)
    }
    box(g,a+k,1.81,b+.278,5.25,.102,.349,snow)
   }
   for(let k=-15;k<16;k+=3)box(g,a+k,h*.474,b+.04,.113,h*.96,.133,0x64707b)
   for(let k of [-12,0,12]){
    box(g,a+k,1.52,b+.16,3.35,3.04,.184,sill)
    box(g,a+k,1.42,b+.264,3.03,2.81,.049,iron)
    for(let u=0;u<6;u++)box(g,a+k,.285+.466*u,b+.313,2.985,.025,.013,mould)
    for(let i=-1;i<=1;i++)box(g,a+k+i*.937,1.96,b+.322,.81,.34,.05,i===0&&j===0?flat(0xffc68c):mould)
    box(g,a+k,3.26,b+.41,.698,.12,.43,flat(0xffda8a))
    glow(g,a+k,3.2,b+.739,4.12,3.78,0xffb762,.45)
   }
  }
 }
}
