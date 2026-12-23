import {flankWidth} from './corners.js'
import {stripRise} from './coachwork.js'
import * as T from './three.module.js'

// The original 200 pull is a paddle recessed into a rubber escutcheon.
// On the 700 there is a gap under the bar and a pressed finger bowl.
export function doorFurniture(ctx){
 const {body,old,s,b,c,fw,loft,box,cyl,tube,rounded,bright,rubber,mould,alloy,gap,paint,std,gpu}=ctx
 const black=std(0x191b1d,.38,.115,{side:T.DoubleSide})
 const nickel=std(0xc0c4c6,.231,.72,{side:T.DoubleSide})
 const shade=std(0x07080b,.55,.09,{side:T.DoubleSide})
 const onWing=(y,z,d)=>[s*(flankWidth(old,z,y)+d),y,z]
 for(const front of [true,false]){
  const z=(front?b:c)-(old?.133:.144),h=old?.837:.822
  const p=(u,v,d)=>onWing(h+v,z+u,d)
  const rect=(w,r,v,d,m,e=.004,u=0)=>rounded(body,...p(u,v,d),e,r,w,m,Math.min(.005,r*.32),1)
  if(old){
   rect(.161,.064,0,.003,black,.015)
   rect(.152,.054,0,.011,nickel,.003)
   rect(.149,.051,-.001,.013,shade,.004)
   rect(.137,.024,.01,.018,bright,.012)
   if(gpu){
    rect(.139,.006,-.003,.017,black,.007)
    rect(.132,.003,.02,.025,nickel,.003)
    rect(.124,.002,-.022,.016,mould,.002)
    for(const k of [-1,1])rect(.004,.022,.01,.021,alloy,.004,.067*k)
   }
  }else{
   const ring=(w,r,d)=>Array.from({length:gpu?25:13},(_,i)=>{
    const a=2*Math.PI*i/(gpu?24:12),pow=x=>Math.sign(x)*Math.abs(x)**.61
    return p(w*pow(Math.cos(a)),r*pow(Math.sin(a)),d+.0008*Math.sin(a))
   })
   // The top of the drawn recess faces the ground, its lower lip the sky.
   const ridges=[ring(.061,.046,.001),ring(.056,.044,.005),ring(.053,.042,.008)]
   loft(body,ridges,paint)
   loft(body,[ridges[2],ring(.046,.036,.004),ring(.002,.001,.004)],paint)
   const span=.102
   for(const k of [-1,1]){
    rect(.039,.037,.001,.006,shade,.017,k*(span-.013))
    rect(.031,.031,.001,.018,black,.027,k*(span-.011))
   }
   const stations=[[-span,.014],[-.101,.027],[-.096,.036],[-.085,.039],[-.04,.04],[.04,.04],[.085,.039],[.096,.036],[.101,.027],[span,.014]]
   const bar=(profile,m)=>loft(body,stations.map(([u,x])=>profile.map(([v,d])=>p(u,v,x+d))),m)
   bar([[-.011,-.014],[-.013,-.01],[-.012,-.003],[-.009,0],[.008,0],[.012,-.002],[.013,-.011],[.011,-.016],[-.011,-.014]],black)
   if(gpu)bar([[.007,.0002],[.009,.0004],[.011,-.001]],alloy)
  }
  if(front){
   const y=old?.678:.713,u=z+(old?.065:.071)
   for(const [d,r,w,m] of [[.005,.016,.009,rubber],[.011,.0135,.007,bright],[.015,.009,.003,alloy]]){
    cyl(body,...onWing(y,u,d),r,w,m,gpu?20:10).rotation.z=Math.PI/2
   }
   box(body,...onWing(y,u,.017),.0018,.012,.0027,gap)
  }
 }
 // Sail mounted on the front door, short folding foot and a curved shell.
 // Stations around the mirror lip run from the bottom inboard corner.
 const mz=fw+(old?.199:.188),y0=old?1.008:1.021
 const sail=[[.925,.048,.254],[.967,.083,.252],[1.037,.159,.246],[1.083,.221,.243]]
 const tri=(h,u,d)=>[s*(.854-.222*(h-.917)+d),h,fw+u]
 loft(body,sail.map(([y,a,b])=>[tri(y,a,0),tri(y,a+.008,.009),tri(y,b-.012,.011),tri(y,b,0)]),shade)
 if(gpu)tube(body,sail.map(([y,a,b])=>tri(y,b,.004)),.005,rubber)
 loft(body,[[.824,.968,.065,.037],[.856,.97,.061,.041],[.884,.978,.053,.029],[.912,.983,.049,.036]].map(([x,y,d,h])=>
  [[-1,-.66],[-.72,-1],[.76,-1],[1,-.52],[.94,.72],[.58,1],[-.71,.91],[-1,.53],[-1,-.66]].map(([z,v])=>[s*x,y+v*h,mz+z*d])),black)
 const outline=old?
 [[-105,-49],[-97,-66],[-82,-72],[28,-66],[75,-61],[96,-55],[105,-46],[108,-27],[105,23],[99,45],[93,56],[81,62],[37,70],[-28,75],[-71,75],[-88,71],[-98,63],[-104,49],[-106,21],[-106,-22]]:
 [[-111,-31],[-102,-45],[-77,-51],[18,-56],[71,-54],[91,-50],[105,-40],[113,-24],[117,3],[115,19],[109,28],[97,34],[58,46],[9,57],[-49,66],[-76,67],[-93,62],[-103,53],[-110,36],[-114,1]]
 if(s<0)outline.reverse()
 const ring=(scale,depth,shift=0,tilt=0)=>{
  const out=outline.map(([u,v])=>[s*((old?.979:.988)+scale*u*.001+shift),
   y0+v*scale*.001+tilt,mz+(old?.053:.063)+depth+scale*u*.000245])
  return out.concat([out[0]])
 }
 const shell=gpu?[[.002,-.128,-.011,-.001],[.47,-.124,-.01,.003],[.758,-.111,-.012,.003],[.87,-.094,-.01,.005],[.94,-.071,-.006,.004],[.992,-.033],[1,-.009],[.991,-.004]]:[[.002,-.126],[.72,-.11],[.973,-.063],[1,-.004]]
 loft(body,shell.map(row=>ring(...row)),black)
 if(gpu)loft(body,[ring(.991,-.004),ring(.993,-.003),ring(.997,-.001)],shade)
 loft(body,[ring(.997,-.002),ring(.995,.003),ring(.978,.006),ring(.887,.005),ring(.867,.002),ring(.861,-.012)],black)
 loft(body,[ring(.861,-.012),ring(.859,-.004),ring(.82,-.006),ring(.806,-.012)],gap)
 const mirror=body.userData.wingGlass??=std(0x8198a8,.078,.907,{envMapIntensity:1.98,side:T.DoubleSide})
 mirror.userData.shared=true
 if(gpu&&s===-1){
  // Sample the existing sky and distant buildings at the glass normal.
  // This adds no cameras or extra rendering of the parking lot.
  mirror.customProgramCacheKey=()=>'silvered-wing'
  mirror.onBeforeCompile=shader=>{
   shader.uniforms.mirrorSky={value:ctx.clouds}
   shader.uniforms.mirrorLand={value:ctx.park}
   shader.uniforms.sunHeight=ctx.day
   shader.fragmentShader='uniform sampler2D mirrorSky,mirrorLand; uniform float sunHeight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 dir=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float a=atan(dir.x,-dir.z)/6.283185;
    vec3 sky=texture2D(mirrorSky,vec2(.5+a,.50+asin(clamp(dir.y,0.,.999))/3.141593)).rgb;
    vec3 buildings=texture2D(mirrorLand,vec2(.123+a,.165+clamp(dir.y*2.46,-.134,.79))).rgb;
    vec3 reflection=mix(buildings*buildings,sky*sky,smoothstep(.011,.174,dir.y));
    reflection=mix(reflection,vec3(.317,.39,.472),1.-smoothstep(-.215,-.016,dir.y));
    outgoingLight=outgoingLight*.37+reflection*vec3(.56,.73,.81)*(.18+.82*sunHeight);
    #include <opaque_fragment>`)
  }
 }
 const silver=loft(body,[ring(.834,-.004),ring(.53,-.002),ring(.002,-.001)],mirror)
 const {position,normal}=silver.geometry.attributes
 for(let i=0;i<position.count;i++){
  const n=new T.Vector3((position.getX(i)-s*(old?.979:.988))*.52-s*.245,(position.getY(i)-y0)*.62+.023,1).normalize()
  normal.setXYZ(i,n.x,n.y,n.z)
 }
 if(gpu){
  // Pivot boot at the foot of the casting.
  for(let i=0;i<3;i++)rounded(body,s*(.858+i*.008),.972,mz,.004,.071,.104,rubber,.002)
 }
}

// A continuous section, including the radiused corner between two
// straight edges. Coordinates are distances in the sloping door plane.
// The thin stainless insert follows the same radii as the rubber.
export function windowChannel({body,s,loft,ws,old,quarter,gpu,rubber,bright,gap},shape,metal){
 const len=shape.length,steps=gpu?6:2
 const ends=(p,q,d)=>{
  const dz=q[0]-p[0],dy=q[1]-p[1],t=d/Math.hypot(dz,dy)
  return [p[0]+t*dz,p[1]+t*dy]
 }
 const path=[]
 for(let i=0;i<len;i++){
  const p=shape[i],r=p[2]
  const a=ends(p,shape[(i+len-1)%len],r),b=ends(p,shape[(i+1)%len],r)
  for(let j=0;j<=steps;j++){
   const k=j/steps,l=1-k
   const [z,y]=[0,1].map(m=>l*l*a[m]+2*k*l*p[m]+k*k*b[m])
   const [u,v]=[0,1].map(m=>l*(p[m]-a[m])+k*(b[m]-p[m]))
   const d=Math.hypot(u,v)
   path.push([z,y,v/d,-u/d])
  }
  if(quarter){
   // A straight run in the door plane bows inwards after calibration.
   // Sample it before deformation so that the seal hugs the steel.
   const q=shape[(i+1)%len],c=ends(q,p,q[2])
   const count=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/(gpu?.069:.155))
   const [,,nz,ny]=path.at(-1)
   for(let j=1;j<count;j++)path.push([b[0]+(c[0]-b[0])*j/count,b[1]+(c[1]-b[1])*j/count,nz,ny])
  }
 }
 path.push(path[0])
 const sweep=(profile,m)=>loft(body,path.map(([z,y,nz,ny])=>profile.map(([t,h])=>{
  const q=y+ny*t
  return [s*(ws(q)+h),q,z+nz*t]
 })),m)
 const w=old?.014:.012
 if(gpu){
  sweep([[-w,.004],[-w,.016],[-w+.003,.021],[.005,.023],[w,.018],[w,.007]],rubber)
  if(metal)sweep([[.003,.0225],[.005,.024],[.009,.022]],bright)
 }else sweep([[-w,.016],[w,.016]],gap)
}

// Swept against the real quarter instead of straight boxes. Break each
// door moulding at its shut line and use short rolled ends at the gaps.
export function estateStrips({body,s,old,fw,b,c,ax,loft,bright,alloy,gap,mould}){
 const arch=ax+.358
 const cut=old?[-2.2,fw+.018,b,c,2.218]:[-2.211,-arch,-ax+.35,fw+.018,b,ax-.35,arch,2.239]
 for(let j=1;j<cut.length;j++){
  if(!old&&(j===2||j===6))continue
  const rear=j===cut.length-1
  const start=cut[j-1]+.003,end=cut[j]-.003
  const steps=Math.ceil((end-start)/(old?.19:rear?.075:.21))
  const sections=[start,start+.004,start+.008]
  for(let i=1;i<steps;i++)sections.push(start+(end-start)*i/steps)
  sections.push(end-.008,end-.004,end)
  const sweep=(profile,mat)=>{
   const rows=sections.map(z=>{
    const f=Math.min(1,(z-start)/.008,(end-z)/.008)
    const h=old?.769:.503+(rear?stripRise(z,true):0)
    const d=old?.016:.024
    return profile.map(([a,x])=>{
     const y=h+a*d*(.83+.17*f)
     const outer=flankWidth(old,z,y)-.002
     return [s*(outer+x*f),y,z]
    })
   })
   loft(body,s<0?rows.reverse():rows,mat)
  }
  sweep([[-1,-.005],[-1,.009],[-.81,.015],[-.6,.017],[.59,.017],[.87,.014],[1,.005],[1,-.008]],gap)
  sweep([[.24,.017],[.39,.018],[.62,.017],[.73,.014]],old?bright:alloy)
 }
 if(old)return
 // The 700's ribbed bumper terminates in a tapered black shield. Its
 // top follows the rub strip, the lower edge runs into the mud flap.
 for(const end of [-1,1]){
  const stations=[arch+.006,arch+.022,arch+.051,1.851,1.878,1.916,2.056,2.128,2.169,2.202,2.217,2.237,2.253,2.278]
  const rows=stations.map(q=>{
   const z=q*end,rise=end>0?stripRise(q,true):0
   const inset=.008*Math.max(0,Math.min(1,(q-2.227)/.051))
   const sweep=(h,d)=>[s*(.891+d-inset),h,z]
   const top=.494+rise-(end<0?.028:.041)*Math.min(1,Math.max(0,(q-2.223)/.028)),bottom=.258+rise*.57
   // Follow the last few degrees of the arch, including its fillet.
   const lip=Math.max(0,1-(q-arch-.006)/.053)
   return [sweep(bottom+.019,-.05),sweep(bottom+.003,-.024),sweep(bottom+.007,-.009),
    sweep(bottom+.026,-.002),sweep(top-.094,.001),sweep(top-.024,.002),
    sweep(top,.001),sweep(top,-.029)].map(([x,y,z])=>[x,y,z+end*lip*.047*Math.max(0,(top-y)/.235)])
  })
  loft(body,end*s<0?rows.reverse():rows,mould)
 }
}

// Thin return on the filler door, with a folded edge and a finger recess.
// Follow the changing camber of the wing under the door.
export function fillerDoor({body,s,old,wagon,loft,paint,gap}){
 const z=old?(wagon?1.768:1.856):wagon?1.825:1.812,h=old?(wagon?.68:.624):.709
 const w=old?.084:wagon?.071:.091,a=old?.073:wagon?.089:.07
 const ring=(inset,d)=>{
  let points=[]
  for(let i=0;i<4;i++)for(let j=0;j<=4;j++){
   const angle=Math.PI*(i+j/4)*.5
   const r=Math.max(.005,.014-inset*.43)
   const l=z+(i===0||i===3?1:-1)*(w-r-inset)+r*Math.cos(angle)
   const y=h+(i<2?1:-1)*(a-r-inset)+r*Math.sin(angle)
   points.push([s*(flankWidth(old,l,y)+d),y,l])
   if(i===3&&j===4){
    const lip=Math.max(0,1-Math.abs(inset-.004)/.009)
    for(const dy of [-.017,-.011,0,.011,.017]){
     const notch=lip*(1-(dy/.017)**2)
     points.push([s*(flankWidth(old,l,h+dy)+d-.002*notch),h+dy,l-.006*notch])
    }
   }
  }
  return points.concat([points[0]])
 }
 loft(body,[ring(-.003,.0001),ring(-.001,.002),ring(.004,.0024),ring(.008,.0001)],gap)
 if(wagon){
  // Vertical catch and fingernail relief on the trailing edge.
  const pad=(v,u,d)=>[s*(flankWidth(old,z+u,h+v)+d),h+v,z+u]
  const edge=w-.012
  loft(body,[-.021,-.014,.014,.021].map(t=>[pad(t,edge-.005,.009),pad(t,edge+.003,.009)]),gap)
  loft(body,[-.016,-.011,.011,.016].map(t=>[pad(t,edge-.006,.008),pad(t,edge-.002,.013),pad(t,edge+.001,.009)]),paint)
 }
 const inner=ring(.048,.006)
 loft(body,[ring(.002,.0022),ring(.003,.004),ring(.007,.005),ring(.02,.005),inner,
  inner.map(([x,y,l])=>[s*(flankWidth(old,z,h)+.006),h,l])],paint)
}
