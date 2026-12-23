// Bolted-on fittings common to the early cars. The mechanical parts
// stay in body coordinates, including when driving with the CPU renderer.
import {badgeGeometry} from './badges.js'
export function classicTrim({body,T,model,box,rounded,gpu,mesh,canvas,std,gap,bright,mould}){
 const sheet=canvas(864,198,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  for(const [u,col] of [[0,'#93958f'],[.25,'#f3f1df'],[1,'#c7c9bd']])g.addColorStop(u,col)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.strokeStyle='#393835';c.lineWidth=7;c.strokeRect(5,5,w-10,h-10)
  c.fillStyle='#192027';c.font='bold 164px Arial';c.textAlign='center'
  c.fillText('GBG',210,157,327);c.fillText(String(model),650,157,313)
  for(const x of [30,w-30]){
   c.beginPath();c.arc(x,98,10,0,Math.PI*2);c.fill();c.fillStyle='#a1a198'
   c.beginPath();c.arc(x-1,96,7,0,Math.PI*2);c.fill();c.fillStyle='#252423'
  }
  c.fillStyle='#83652b';c.fillRect(395,38,77,122)
  c.fillStyle='#ceb25b';c.fillRect(399,42,69,114)
  c.fillStyle='#514428';c.font='bold 38px Arial';c.fillText(model===544?'64':'71',433,85)
  c.fillRect(406,94,53,3);c.fillStyle='#dad9cf';c.fillRect(407,106,52,39)
 })
 sheet.anisotropy=4
 const white=std(0xffffff,.39,.12,{map:sheet,emissiveMap:sheet,emissive:0xfff5df,emissiveIntensity:.49})
 function plate(x,y,z,angleX=0,front=false){
  if(!front)body.userData.plateY=y
  const sign=front?-1:1
  rounded(body,x,y,z,.49,.12,.012,mould,.005).rotation.x=angleX
  const p=mesh(body,new T.PlaneGeometry(.48,.11),white,x,y-.007*sign*Math.sin(angleX),z+.007*sign*Math.cos(angleX))
  p.rotation.x=angleX
  if(front)p.rotateY(Math.PI)
 }
 function emblem(text,x,y,z,width,height,front=false,angleX=0){
  const sign=front?-1:1
  const place=(g,m,offset)=>{
   const p=mesh(body,g,m,x,y,z+sign*offset)
   p.rotation.x=angleX
   if(front)p.rotateY(Math.PI)
   return p
  }
  if(gpu&&text==='VOLVO'){
   const letters=badgeGeometry(text,width,height)
   const shadow=place(letters.clone(),gap,-.001)
   shadow.position.y-=.002
   shadow.scale.y=1.1
   place(letters,bright,.002)
   return
  }
  const map=canvas(512,96,(c,w,h)=>{
   c.clearRect(0,0,w,h)
   c.font='900 83px Georgia, serif';c.textBaseline='middle';c.textAlign='center'
   c.translate(w*.5,h*.54);c.scale((w-18)/c.measureText(text).width,1)
   c.strokeStyle='#151719';c.lineWidth=9;c.strokeText(text,0,0)
   c.fillStyle='#fff9ea';c.fillText(text,0,0)
  })
  place(new T.PlaneGeometry(width,height*1.35),std(0xddddda,.33,.31,{map,alphaTest:.45}),.004)
 }
 return {plate,emblem}
}

export function classicWheel({model,s,wheel,loft,tor,rim,cyl,box,T,gpu,bright,alloy,mould,shadowTrim,std}){
 const pv=model===544
 const {sin,cos,PI}=Math
 const enamel=std(pv?0xb7b6ac:0x9b9b93,.35,.46,{side:T.DoubleSide})
 const mirror=std(0xd3dadb,.173,.84,{side:T.DoubleSide})
 const count=pv?8:10,cap=pv?.123:.103
 const sweep=(profile,m,n=gpu?40:24)=>{
  const rows=Array.from({length:n+1},(_,i)=>{
   const a=2*PI*i/n
   return profile.map(([r,d])=>[s*d,r*sin(a),r*cos(a)])
  })
  loft(wheel,s<0?rows.reverse():rows,m)
 }
 rim(.195,.183,shadowTrim)
 sweep([[.204,.091],[.201,.113],[.196,.118],[.185,.109],[.174,.096],[.166,.098],[.141,.112],[cap,.124],[.07,.126]],enamel)
 tor(.197,.006,bright,.114)
 tor(.179,.003,mould,.1)
 // Oval ventilation slots sunk into the pressed steel, and a domed cap.
 for(let i=0;i<count;i++){
  const a=2*PI*i/count
  const slot=cyl(wheel,s*.108,.151*sin(a),.151*cos(a),.014,.005,shadowTrim,12)
  slot.rotation.set(-a,0,PI*.5+s*.48)
  slot.scale.z=1.83
 }
 tor(cap,.004,mould,.126)
 tor(cap-.004,.0045,bright,.13)
 sweep([[cap,.126],[cap-.005,.135],[cap*.84,.145],[cap*.61,.155],[cap*.36,.16],[.001,.162]],mirror)
 if(pv){
  rim(.041,.004,mould,.161);tor(.041,.003,bright,.164)
  for(const side of [-1,1]){
   const stem=box(wheel,s*.164,.001,side*.009,.004,.046,.006,bright)
   stem.rotation.x=side*.41
  }
 }else if(gpu){
  tor(.06,.0019,alloy,.157)
  for(let i=0;i<5;i++){
   const a=i*PI*.4
   cyl(wheel,s*.15,.073*sin(a),.073*cos(a),.009,.004,alloy,8).rotation.z=PI*.5
  }
 }
}
