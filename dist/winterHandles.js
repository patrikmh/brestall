// The handle follows the door pressing, including the shallow crown
// of the rear quarter. All distances in metres, positive z towards the
// rear of the car on both sides. See docs/karossmatt.md for photographs.
export function doorHandles(ctx,s,{b,door,side,band,strip,silver,steel}){
 const {model,body,cyl,box,gap,bright,mould,rubber,paint}=ctx
 const bmw=model===1036,sierra=model===1089,glt=model===360,benz=model===1201,
  omega=model===1300,ascona=model===1079,granada=model===1083,volvo=model===960
 const satin=(benz||bmw||glt||sierra)&&ctx.std(0x30333a,.46,.16,{side:ctx.T.DoubleSide})
 for(const front of door?[true,false]:[true]){
  const z=(front?b:door)-(benz?.141:volvo?.15:sierra?.155:front?.133:.144)
  const drop=sierra?.032:benz?.114:glt?.112:volvo?.109:.121
  const at=(u,v,d)=>side(s,z+u,band(z+u)-drop+v,d)
  // Round the corners and roll the perimeter into the panel. Keep a
  // separate return at each end of a bridge so it meets the door.
  function pad(u,v,w,h,d,m,r=.006,bridge=false){
   const half=w*.5,edge=Math.min(r,h*.43),lip=Math.min(.002,h*.16)
   const span=half-edge
   const steps=[-half,-half+edge*.28,-span,-span*.7,-span*.4,0,
    span*.4,span*.7,span,half-edge*.28,half]
   const rows=steps.map(t=>{
    const f=Math.abs(t)/half
    const cut=Math.max(0,1-(half-Math.abs(t))/edge)
    const y=h*.5-edge*(1-Math.sqrt(Math.max(0,1-cut*cut)))
    const rise=bridge?.019*Math.min(1,(1-f*f)*1.95):0
    const depth=d+rise-.002*cut*cut
    const root=bridge?Math.max(-.002,depth-.012):-.002
    const p=(a,b)=>at(u+t,v+a,b)
    return [p(-y,root),p(-y,depth-lip),p(-y+lip,depth),p(y-lip,depth),p(y,depth-lip),p(y,root)]
   })
   // Fold the very ends under the point of contact.
   const end=t=>rows[t].map(([x,y,a])=>[x-s*d,y,a])
   const last=end(rows.length-1)
   rows.unshift(end(0));rows.push(last)
   strip(s<0?rows.reverse():rows,m)
  }
  function lock(u,v,d,colour=bright){
   if(!front)return
   const disc=(r,depth,thick,m)=>cyl(body,...at(u,v,depth),r,thick,m,16).rotation.z=Math.PI/2
   disc(.0135,d*.5,d+.002,rubber)
   disc(.0106,d+.001,.0035,colour)
   disc(.0075,d+.003,.0015,steel)
   box(body,...at(u,v,d+.004),.0014,.010,.0019,gap)
  }
  if(benz||volvo){
   const bar=volvo?paint:satin
   pad(0,0,volvo?.088:.14,.064,.003,gap,.024)
   pad(-.084,0,.033,.036,.012,bar)
   pad(.084,0,.038,.038,.013,bar)
   pad(0,.001,.169,volvo?.019:.022,.009,bar,.008,true)
   if(benz)lock(.084,0,.014)
   else lock(.044,-.061,.005)
  }else if(ascona){
   pad(.012,0,.144,.032,.004,gap)
   pad(.012,.002,.138,.023,.012,bright)
   lock(-.078,0,.006)
  }else{
   const width=granada?.135:omega?.174:glt?.151:.162
   const h=sierra?.042:granada?.046:omega?.064:.055
   pad(0,0,width,h,.005,rubber,.009)
   pad(0,-.005,width-.01,h-.019,.007,gap,.008)
   const split=front&&(bmw||glt)
   const flap=granada?bright:omega?steel:satin
   pad(split?-.014:0,h*.184,width-(split?.041:.013),h*.43,.013,flap,.004)
   if(glt)pad(split?-.014:0,.003,width-(split?.044:.017),.004,.014,silver,.001)
   if(split)lock(width/2-.019,0,.009)
   if(omega)lock(.066,-.013,.009)
   if(granada)lock(.05,-.076,.006)
   if(sierra)lock(.095,-.074,.006,mould)
  }
 }
}
