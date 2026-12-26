// Bolted-on fittings common to the early cars. The mechanical parts
// stay in body coordinates, including when driving with the CPU renderer.
import {winterModels} from './winterModels.js'
import {badgeGeometry} from './badges.js'
import {scriptGeometry,rimStamp} from './classicBadges.js'
export function classicTrim({body,T,model,box,rounded,gpu,mesh,canvas,std,gap,bright,mould}){
 const modern=model>=850
 const makePlate=sticker=>canvas(864,198,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  for(const [u,col] of [[0,'#93958f'],[.25,'#f3f1df'],[1,'#c7c9bd']])g.addColorStop(u,col)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.strokeStyle='#393835';c.lineWidth=7;c.strokeRect(5,5,w-10,h-10)
  c.fillStyle='#192027';c.font=modern?'bold 152px Arial, DejaVu Sans, sans-serif':'bold 164px Arial';c.textAlign='center'
  c.fillText('GBG',210,157,327);c.fillText(String(model),650,157,313)
  for(const x of [30,w-30]){
   c.beginPath();c.arc(x,98,10,0,Math.PI*2);c.fill();c.fillStyle='#a1a198'
   c.beginPath();c.arc(x-1,96,7,0,Math.PI*2);c.fill();c.fillStyle='#252423'
  }
  if(!sticker)return
  c.fillStyle='#83652b';c.fillRect(395,38,77,122)
  c.fillStyle='#ceb25b';c.fillRect(399,42,69,114)
  c.fillStyle='#514428';c.font='bold 38px Arial';c.fillText(model>=850?'95':model===544?'64':'71',433,85)
  c.fillRect(406,94,53,3);c.fillStyle='#dad9cf';c.fillRect(407,106,52,39)
 })
 const plates=new Map()
 function plate(x,y,z,angleX=0,front=false){
  if(!front)body.userData.plateY=y
  const sign=front?-1:1,sticker=!modern||!front
  if(!plates.has(sticker)){
   const sheet=makePlate(sticker)
   sheet.anisotropy=4
   plates.set(sticker,std(0xffffff,.39,.12,{map:sheet,emissiveMap:sheet,emissive:0xfff5df,emissiveIntensity:.49}))
  }
  const white=plates.get(sticker)
  rounded(body,x,y,z,.49,.12,.012,mould,.005).rotation.x=angleX
  const p=mesh(body,new T.PlaneGeometry(.48,.11),white,x,y-.007*sign*Math.sin(angleX),z+.007*sign*Math.cos(angleX))
  p.rotation.x=angleX
  if(front)p.rotateY(Math.PI)
 }
 // Cast letters have a duller chrome than the bumpers, so that they can be read
 // against a dark lid as well.
 const cast=std(0xb8bdc3,.2,.82)
 function emblem(text,x,y,z,width,height,front=false,angleX=0,angleY=0){
  const orientation=new T.Euler(angleX,angleY,0,'YXZ')
  const normal=new T.Vector3(0,0,front?-1:1).applyEuler(orientation)
  function place(g,m,offset){
   const p=mesh(body,g,m,x,y,z)
   p.position.addScaledVector(normal,offset);p.rotation.copy(orientation)
   if(front)p.rotateY(Math.PI)
   return p
  }
  const hood=text==='V O L V O'
  const script=['Volvo','544','B18'].includes(text)
  if(gpu&&(text==='VOLVO'||text==='850'||hood||script)){
   const letters=script?scriptGeometry(text,width,height):badgeGeometry(text,width,height)
   if(hood){
    // Separate pins follow the slightly convex leading edge of the bonnet.
    const p=letters.attributes.position
    for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)-.011*(2*p.getX(i)/width)**2)
    letters.computeVertexNormals()
   }
   const shadow=place(letters.clone(),gap,-.0005)
   shadow.position.y-=.00135
   shadow.scale.y=1.069
   place(letters,cast,script?.0016:.002)
   if(text==='B18'){
    const enamel=place(letters.clone(),std(0xa50711,.28,.22),.0035)
    enamel.scale.set(.982,.9,.22)
   }
   if(text==='VOLVO'&&!front&&!modern)box(body,x,y+.002,z+.002,width*.98,.0024,.0032,bright)
   return
  }
  const flap=text==='mudflap'
  const label=flap?'VOLVO':text,oval=text==='Ford'&&(front||winterModels[model])
  const sierra=model===1089&&text.startsWith('SIERRA')
  const map=canvas(512,flap?248:96,(c,w,h)=>{
   c.clearRect(0,0,w,h)
   if(flap){
    c.fillStyle='#cec9b4';c.lineWidth=7;c.strokeStyle='#cec9b4'
    c.beginPath();c.arc(240,130,94,0,2*Math.PI);c.stroke()
    c.beginPath();c.moveTo(306,63);c.lineTo(351,18);c.lineTo(351,49)
    c.moveTo(351,18);c.lineTo(320,18);c.stroke()
    c.fillRect(22,82,w-44,96)
   }
   c.font=flap?'900 76px Georgia, serif':script||oval||text==='Ghia'?'italic bold 90px Georgia, serif':sierra?'italic bold 92px Arial,sans-serif':'bold 92px Arial,sans-serif'
   c.textBaseline='middle';c.textAlign='center'
   c.translate(w*.5,h*.54);c.scale((w-(flap?83:21))/c.measureText(label).width,1)
   if(script||text==='VOLVO'||text==='850'||hood||(!front&&!flap&&!oval&&winterModels[model])){
    c.lineWidth=9;c.strokeStyle='#151719';c.strokeText(label,0,0)
    c.fillStyle=text==='B18'?'#d82d23':'#fff9ea'
   }else c.fillStyle=oval?'#fffef2':'#141618'
   c.fillText(label,0,0)
   if(model===1300&&text==='24V'){
    c.fillStyle='#ff4230'
    c.fillText('V',(c.measureText(label).width-c.measureText('V').width)*.5,0)
   }
  })
  map.anisotropy=4
  place(new T.PlaneGeometry(width,height),std(0xffffff,.48,.12,{map,alphaTest:.4}),.002)
 }
 return {plate,emblem}
}

export function classicWheel({model,s,wheel,loft,tor,rim,T,gpu,bright,mould,shadowTrim,std,coat}){
 const pv=model===544
 const {sin,cos,PI}=Math
 const enamel=coat||std(0xbabbb9,.336,.49,{side:T.DoubleSide})
 const mirror=std(0xdde1e0,.16,.85,{side:T.DoubleSide})
 const cap=pv?.123:.096
 const point=(r,a,d)=>[s*d,r*sin(a),r*cos(a)]
 const surface=(rows,m)=>loft(wheel,s<0?rows.reverse():rows,m)
 const sweep=(profile,m,n=gpu?48:24)=>{
  surface(Array.from({length:n+1},(_,j)=>profile.map(([r,d])=>point(r,2*PI*j/n,d))),m)
 }
 // Rolled bead and the deep return immediately inside the rim. The
 // background barrel remains visible through the 140's punched slots.
 rim(.192,.149,shadowTrim)
 sweep([[.204,.102],[.201,.12],[.196,.121],[.19,.114],[.188,.106],[.18,.096],[.166,.098]],enamel)
 tor(.201,.0032,bright,.118)
 tor(.189,.002,mould,.107)
 if(pv){
  // The earlier, body-colour 15-inch steel, narrow beauty ring and
  // smooth cap with the red roundel seen on the 1964 B18 reference.
  sweep([[.167,.098],[.155,.095],[.142,.1],[.132,.115],[.125,.126],[.115,.12]],enamel)
  tor(.183,.0037,bright,.106)
  tor(.153,.002,shadowTrim,.096)
 }else{
  // Each punched opening is bounded by the two lips and the rounded
  // shoulders of the next bridge. There are ten real open apertures.
  sweep([[.167,.098],[.161,.098],[.157,.092]],enamel)
  sweep([[.126,.101],[.125,.114],[.112,.119],[.101,.129],[.091,.127]],enamel)
  const pitch=PI/5
  for(let i=0;i<10;i++){
   const bridge=[]
   for(const [r,arc,d] of [[.166,.102,.098],[.16,.145,.098],[.155,.166,.101],[.148,.174,.104],[.141,.163,.107],[.131,.144,.111],[.125,.094,.114]]){
    const row=[]
    for(const [t,recess] of [[-1,.011],[0,.001],[.17,0],[.5,0],[.83,0],[1,.001],[2,.011]]){
     const u=t===-1?-.083:t===2?1.083:t
     row.push(point(r,pitch*i+arc+(pitch-2*arc)*u,d-recess))
    }
    bridge.push(row)
   }
   surface(bridge[0].map((p,j)=>bridge.map(row=>row[j])),enamel)
  }
 }
 tor(cap,.0035,mould,.126)
 tor(cap-.004,.003,bright,.131)
 if(pv){
  sweep([[.123,.125],[.119,.135],[.111,.143],[.097,.151],[.078,.159],[.057,.165],[.041,.167],[.001,.168]],mirror)
  rim(.043,.003,std(0xc40b10,.22,.21),.168)
  tor(.043,.0018,bright,.17);tor(.033,.0015,bright,.171)
  // Two tapered arms, meeting precisely at the lower point of the V.
  for(const sign of [-1,1]){
   const rows=[[[s*.172,-.022,0],[s*.172,-.007,0]],[[s*.172,.012,sign*.028],[s*.172,.024,sign*.022]]]
   surface(rows,mirror)
  }
 }else{
  sweep([[cap,.127],[.092,.137],[.084,.141],[.073,.146],[.061,.152],[.049,.157],[.043,.164],[.035,.166],[.021,.17],[.012,.168],[.001,.167]],mirror)
  tor(.043,.0014,bright,.164)
  rim(.0085,.004,shadowTrim,.169)
  if(gpu)for(const phase of [0,PI]){
   const letters=new T.Mesh(rimStamp(s,phase),std(0x9ea5a8,.24,.71,{side:T.DoubleSide}))
   wheel.add(letters)
  }
 }
}
