import {corner,insert,flankWidth,softwarePane} from './corners.js'
const clamp=x=>Math.min(1,Math.max(0,x)),mix=(x,y,k)=>x+(y-x)*k
const size=old=>old?.746:.722
const tip=old=>old?2.403:2.407
const rake=old=>old?.036:.028
const cap=old=>old?.809:.812
const start=old=>old?.524:.515
const along=(old,z,u)=>size(old)+.051*clamp((z+2.356)/1.603)+.002*u
// The press line defining the edge of the bonnet is reused by both wings.
function spine(old,fw){
 const z0=-tip(old)+rake(old)+.0045,base=cap(old)+.017
 const neck=old?.379:.333
 return [[z0+.014,base-.009,neck,.026],[z0,base,neck,.036],
  [z0+.002,base+.016,neck,.039],[z0+.011,base+.024,neck+.002,.04],
  [z0+.035,base+.031,neck+.004,.042],[z0+.144,.865,neck+.011,.042],[-2.13,.872,neck+.02,.042],
  [-1.824,.888,neck+.052,.042],[-1.435,.903,neck+.1,.039],[fw-.143,.918,.49,.038],
  [fw-.037,.912,.49,.028],[fw+.041,.91,.49,.028]]
}
export function bonnet({body,loft,tube,old,fw,paint,gap}){
 const stations=spine(old,fw)
 const cross=stations.map(([z,h,w,r])=>{
  const l=along(old,z,0),prow=clamp((-z-2.03)/.32),extra=(old?.049:.058)*prow
  const half=[[0,r,extra],[w-.12,r-.002,extra],[w-.035,r-.007,extra-.001*prow],[w-.011,r-.009,extra-.004*prow],
   [w+.002,r-.015,extra-.017*prow],[w+.018,.01,.013*prow],[w+.034,.007,.008*prow],[w+.061,.006,.003*prow],[l-.025,.002,0],[l,0,0]]
  return [...half.slice(1).reverse().map(([x,y,d])=>[-x,y,d]),...half].map(([x,y,d])=>[x,h+y,z-d])
 })
 loft(body,cross,paint)
 for(const s of [-1,1]){
  const hem=stations.map(([z,h])=>[s*along(old,z,0),h,z])
  tube(body,hem.slice(1).map(([x,y,z])=>[x,y+.00115,z-.0005]),.00255,gap)
 }
}
export function lensesAtWing(opts){
 const {old,s,body,loft,gw,main,amber,white,paint,gap,rubber,mould,bright,alloy,chrome,graphite}=opts
 const inner=gw*.5+.021,outer=size(old),w=outer-inner,lx=inner+.5*w
 // TP 2730 p.61 and the MY87 740 GLE brochure p.27. The GLE's
 // painted sill lifts the headlight but leaves the corner full height.
 const foot=start(old),top=cap(old),divider=foot+(top-foot)*(old?.47:.5)
 const bottom=foot+(old?0:.048),h=top-bottom,mid=(top+bottom)/2
 const sleeve=corner({...opts,x0:outer,lo:foot,hi:top,front:true})
 const {strip,section,pane,flip,returns}=sleeve
 const edgeZ=(y,u)=>-tip(old)+rake(old)*clamp((y-foot)/(top-foot))+.0046-(1-u)*(old?.021:.025)
 // Vertical and horizontal gaskets lean with the glass. The lens face
 // has a shallow crown and the outside edge shares the corner's rake.
 function face(y,u,d=0){
  const v=clamp((y-bottom)/h)
  const crown=Math.sin(Math.PI*u)*(.0055+.0024*Math.sin(Math.PI*v))
  return [s*(inner+u*w),y,edgeZ(y,u)-crown-d]
 }
 function ribbon(profile,m,us=[0,.18,.5,.82,1]){
  return insert(body,loft,profile.map(([y,d])=>us.map(u=>face(y,u,d))),m,flip)
 }
 ribbon([[bottom-.019,-.021],[bottom-.004,-.007],[top+.011,-.005],[top+.012,-.03]],rubber,[-.021,.18,.5,.82,1.016])
 ribbon([[bottom+.003,-.002],[bottom+.01,.0001],[top-.003,.0001],[top+.002,-.009]],old?chrome:alloy)
 for(const end of [0,1]){
  const edge=end?1:-1
  const across=[-.012,-.006,.002,.006,.009].map(t=>end+t*edge/w)
  const rim=[bottom,bottom+.01,mid,top-.004,top+.001].map(y=>across.map((u,k)=>face(y,u,[-.002,.002,.003,.001,-.012][k])))
  insert(body,loft,rim,old?chrome:graphite,edge<0?!flip:flip)
 }
 const glassRows=[],vs=[0,.017,.067,.21,.42,.68,.89,.978,1]
 for(const v of vs){
  const line=[]
  for(const u of [0,.013,.046,.16,.29,.45,.57,.72,.87,.954,.988,1]){
   const k=Math.min(u,v,1-u,1-v)
   const y=bottom+.011+v*(h-.018)
   line.push(face(y,(.008+u*(w-.016))/w,.0025+.0025*Math.sin(Math.PI*v)+.002*clamp(k/.014)))
  }
  glassRows.push(line)
 }
 const head=insert(body,loft,glassRows,main,flip,vs)
 const turn=pane(foot+.001,divider-.0014,amber)
 const clear=pane(divider+.0014,top-.002,white)
 if(!opts.gpu){
  softwarePane(head,'head',false,()=>opts.powerBeam.value>.5)
  softwarePane(turn,'amber',true,()=>opts.blink.value)
  softwarePane(clear,'clear',true)
 }
 sleeve.rim(divider-.0015,divider+.0015,-.001,mould)
 const topRim=[[top-.001,0],[top+.004,.001],[top+.011,.0006],[top+.015,-.005]]
 strip(topRim,old?bright:rubber)
 ribbon(topRim,old?bright:rubber)
 // Rolled metal over the corner light and the triangular end of the wing.
 const rims=spine(old,opts.fw)
 const arc=[[.012,-.006],[.018,.001],[.028,-.0006],[.037,-.006],[.046,-.017]]
 // Sweep the brow to the point where it is tangent to the side. From
 // here two connected grids run along the wing. A single rectangular
 // grid would fold back on itself at the turn above the indicator.
 const roll=arc.map(([dy,d],j)=>{
  const [z0,h]=rims[j]
  const line=section(top+dy,d).slice(0,9),f=j/4
  line[0]=[s*along(old,z0,1),h-.0013,z0]
  for(let i=1;i<line.length;i++){
   const k=i/(line.length-1)
   line[i][1]=mix(h-.0016,top+dy,clamp(k*2))
   line[i][0]-=s*.003*f*k
  }
  return line
 })
 const edge=roll.map(row=>row[8]).reverse()
 const side=[edge]
 const join=section(top+.012,-.006).at(-1)
 function under(z){
  const u=clamp((z-edge[4][2])/(join[2]-edge[4][2]))
  const v=clamp((z-join[2])/(-2.117-join[2]))
  const wx=mix(mix(s*edge[4][0],s*join[0],u),flankWidth(old,z,.822)-.004,v)
  return [s*wx,top+.012-.003*v,z]
 }
 const bridge=[edge[4],join,...[.087,.236,.53,.78,1].map(a=>under(mix(join[2],-2.163,a)))]
 const z1=rims[5][0]
 for(const p of bridge.slice(1)){
  const [x,y,z]=p,t=clamp((z-edge[4][2])/(-2.163-edge[4][2]))
  const row=edge.map(([a,b],k)=>[x+a-edge[4][0]+s*(4-k)*t*.0007,y+b-edge[4][1]+(4-k)*t*.0011,z])
  side.push(row)
 }
 const fixed=side.slice(1)
 for(const lower of fixed){
  const [x,y,z]=lower[0],l=along(old,z,1)
  const h=z<z1?mix(rims[4][1],rims[5][1],clamp((z-rims[4][0])/(z1-rims[4][0]))):mix(rims[5][1],rims[6][1],clamp((z-z1)/(rims[6][0]-z1)))
  const w=x*s-l,dy=h-y
  roll.push([0,.17,.35,.52,.67,.8,.896,.964,1].map(u=>[s*(l+w*u),h-.001*(1-u)-dy*u**4,z]))
 }
 for(const [z,h] of rims.slice(6)){
  const end=flankWidth(old,z,.822),l=along(old,z,1)
  const u=clamp((z+2.163)/.285)
  const bound=mix(top+.009,h-.066,u)
  const crest=mix(top+.047,h-.007,u),w=end-.02-l
  const row=[0,.17,.35,.52,.67,.8,.896,.964,1].map(u=>[s*(l+w*u),h-.001*(1-u)-(h-crest)*u**4,z])
  roll.push(row)
  side.push([[end-.02,crest],[end-.009,mix(crest,bound,.23)],[end-.004,mix(crest,bound,.50)],[end-.003,mix(crest,bound,.8)],[end-.006,bound]].map(([x,y])=>[s*x,y,z]))
 }
 const up=insert(body,loft,roll,paint,flip)
 const flank=insert(body,loft,side,paint,flip)
 const an=up.geometry.attributes.normal,bn=flank.geometry.attributes.normal
 function weld(a,b){
  const x=an.getX(a)+bn.getX(b),y=an.getY(a)+bn.getY(b),z=an.getZ(a)+bn.getZ(b)
  const d=Math.hypot(x,y,z)||1
  an.setXYZ(a,x/d,y/d,z/d);bn.setXYZ(b,x/d,y/d,z/d)
 }
 for(let j=0;j<5;j++)weld(9*j+8,4-j)
 for(let j=1;j<side.length;j++)weld(9*(4+j)+8,j*5)
 // Bottom strip follows the corner down into the bumper instead of
 // terminating in a squared-off cap next to the indicator.
 const low=[[.463,-.042],[.476,-.014],[foot-.012,-.007],[foot-.004,-.004],[foot-.002,-.012]]
 strip(low,paint);ribbon(low,paint,[-.052,.26,.54,.79,1.018])
 if(!old){
  ribbon([[foot-.006,-.004],[foot-.002,.002],[foot+.005,.004],
   [bottom-.012,.004],[bottom-.007,.002],[bottom-.004,-.004]],paint,[-.041,.25,.5,.75,1])
 }
 const trim=[[foot-.014,-.006],[foot-.011,-.001],[foot-.006,0],[foot-.003,-.002]]
 strip(trim,old?alloy:mould)
 ribbon([[bottom-.005,-.004],[bottom-.001,.002],[bottom+.006,.002],[bottom+.012,-.001]],old?bright:alloy)
 strip([[foot-.003,-.003],[foot+.001,-.0005]],gap)
 for(const [a,idx] of [[low,0],[[[top,0],[top+.012,-.006]],-1]]){
  const blend=a.map(([y,d],j)=>{
   if(idx===-1&&j===1)return bridge.slice(1)
   const p=section(y,d).at(-1)
   return [p,...returns.at(idx).slice(1).map(([x,,z],i)=>[x+s*d*(1-i*.25),y,z])]
  })
  insert(body,loft,blend,paint,flip)
 }
 return {lx,mid,bottom,face,section,divider,foot,top}
}
