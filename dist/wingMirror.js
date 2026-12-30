// Exterior mirror housings. The origin is at the
// rear lip. Each successive section rolls from the cap into its bezel,
// then back into the gasket supporting the slightly convex mirror.
export function wingMirror({body,gpu,loft,gap,wing,alloy},s,finish,
 [x,y,z],[width,height,depth],angle,roundness,taper=0,edge=finish){
 const {sin,cos,abs,sign,PI}=Math
 const n=gpu?36:24,c=cos(angle),a=sin(angle)
 const curve=t=>sign(t)*abs(t)**roundness
 const rim=(scale,d)=>Array.from({length:n+1},(_,i)=>{
  const t=(i%n)*s*2*PI/n
  const u=scale*curve(cos(t)),v=scale*curve(sin(t))
  // Carry the cap inboard as it approaches the folding joint.
  const h=width*(u*.5+.09*d/depth*taper)
  const k=height*(v*(1+taper*.135*u)*.5+taper*.03*u)
  return [s*(x+c*h+a*d),y+k,z-a*h+c*d]
 })
 const lip=rim(1,-.005),rimTop=rim(.928,0),seat=rim(.845,-.004)
 const mirrorStart=body.children.length
 loft(body,[rim(0,-depth),rim(.38,-depth*.96),rim(.72,-depth*.81),
  rim(.898,-depth*.607),rim(.977,-depth*.36),lip],finish)
 loft(body,[lip,rim(.989,-.001),rim(.97,0),rimTop],edge)
 loft(body,[rimTop,rim(.89,-.001),rim(.861,-.002),seat],gap)
 loft(body,[seat,rim(.64,-.0025),rim(.33,-.0014),rim(0,-.001)],wing??alloy)
 for(const part of body.children.slice(mirrorStart))part.userData.mirrorSide=s
}

// Width, height and depth at the housing, sweep in radians, corner
// profile, inboard taper, and distance aft of the front glass corner.
const mirrors={
 1036:[.184,.105,.127,.319,.46,.88,.118],
 1089:[.183,.112,.129,.288,.408,.84,.111],
 360: [.169,.108,.096,.244,.301,.31,.095],
 1201:[.193,.111,.111,.232,.298,.36,.106],
 1300:[.196,.107,.146,.326,.455,.975,.123],
 1079:[.156,.098,.067,.202,.374,.18,.128],
 1083:[.177,.114,.1,.235,.284,.28,.112],
 960: [.199,.121,.137,.279,.33,.68,.119]
}
export function winterMirror(ctx,s,{start,sill,half,rail,block,strip,pipe,charcoal}){
 const {model,spec,paint,mould,bright,gap}=ctx
 // On LHD 190s the right mirror has a shorter, taller housing.
 const short=model===1201&&s>0,classic=model===1079
 const [width,h,depth,sweep,shape,taper,aft]=short?[.138,.127,.107,.212,.31,.32,.107]:mirrors[model]
 const colour=[1036,1201,1300,960].includes(model)?paint:charcoal
 const z=start+aft,level=sill(z)
 const x=spec.width*.5+width*.395,y=level+h*.5+(classic?.043:.014)
 if(classic){
  // The Ascona pivots on the top of the door rather than the glass.
  const foot=half(z)+.021
  block(s*foot,level-.012,z-.033,.052,.025,.091,gap,.009)
  pipe([[s*foot,level-.007,z-.033],[s*(foot+.028),level+.025,z-.04],
   [s*(x-.033),y-.023,z-.044]],.012,bright)
 }else{
  // Triangular plinth following the taper of the A post. Use the same
  // transverse crown as the side glass at each height.
  const widthAt=t=>half(z)+(rail-half(z))*t+.022*Math.sin(t*Math.PI)
  const mount=(t,u)=>{
   const q=.016+.285*t
   return [s*(widthAt(q)+.011),level+(spec.opening[1]-level)*q,start-.026+.144*t+.158*(1-t)*u]
  }
  strip([0,.27,.54,.81,.99].map(t=>[mount(t,0),mount(t,1)]),charcoal)
  const hinge=z-depth*.55
  block(s*(half(z)+.027),level+.053,hinge,.084,.071,.121,mould,.018)
  block(s*(x-width*.409),y-.016,hinge,.069,.077,depth*.77,charcoal,.019)
 }
 wingMirror(ctx,s,colour,[x,y,z],[width,h,depth],sweep,shape,taper,classic?bright:charcoal)
}
