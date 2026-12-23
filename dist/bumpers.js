// Extruded impact bar, with separate top blade, centre rubbing strip,
// folding side returns on the 700 and tapered lower valance.
export function bumpers({body,loft,rounded,box,old,wagon,paint,mould,rubber,bright,alloy,shadowTrim,gpu,std}){
 const {sin,cos,PI:pi}=Math
 const skin=std(0x2d3034,.44,.113),bead=std(0x515358,.4,.19),grey=std(0x48494a,.55,.13)
 const reach=old?2.48:2.47
 // The side returns sit higher than the bottom of the pressed body.
 // Compensate for part of its waist drop, tapering to the light recess.
 const returnLift=(z,y)=>{
  const t=Math.min(1,Math.max(0,(z-1.785)/.484))
  const k=Math.min(1,Math.max(0,(y-.25)/.207))
  return (.002+(old?-.009:.024)*t*t*(3-2*t))*(.21+.79*k)
 }
 for(const sign of [-1,1]){
  const rear=sign>0
  const side=old?.9065:.895
  const arc=old?(rear?.108:.092):(rear?.082:.074)
  const half=[[0,reach,0,0],[.312,reach,0,0],[.462,reach-.001,0,0],[.713,reach-.003,.016,0]]
  for(let i=0;i<9;i++){
   let a=i*pi/16
   half.push([side-arc+arc*sin(a),reach-.006-arc*(1-cos(a)),a,0])
  }
  half.push([side,2.351,pi/2,0])
  if(!old){
   // Compress the section on each side of a rib. The ribs turn
   // over the top of the bumper and taper out below the rubbing strip.
   for(let j=0;j<5;j++){
    const z=2.336-j*.022
    half.push([side,z,pi/2,0],[side+.0105,z-.005,pi/2,1],[side+.0115,z-.009,pi/2,1],[side,z-.015,pi/2,0])
   }
   half.push([side,2.217,pi/2,0])
  }
  const end=old?(rear?(wagon?1.943:1.914):1.952):(rear?(wagon?1.874:1.839):1.886)
  half.push([side,2.181,pi/2,0],[side-.003,end+.058,pi/2,0],[side-.005,end+.018,pi/2,0],[side-.01,end+.005,1.98,0],[side-.026,end,2.94,0],[.819,end,pi,0])
  const path=[...half.slice(1).reverse().map(([x,z,a,r])=>[-x,z,-a,r]),...half]
  const estate=rear&&wagon
  const rise=estate?(old?.025:.014):old?(rear?.012:.004):rear?-.005:0
  const pts=rear?path.reverse():path
  function wrap(profile,mat){
   loft(body,pts.map(([x,z,a,r])=>profile.map(([d,y])=>{
    const lip=Math.max(0,Math.min(1,(y-.438)*17)),cap=1-Math.max(0,Math.min(1,(2.27-z)*6))
    // Keep the side end cap snug against the quarter. The thick black
    // energy absorber on the 700 steps down below the centre rib.
    const bottom=Math.max(0,Math.min(1,(.404-y)/.098))
    const roll=rear&&!wagon?bottom*(old?.009:.022)*(.22+.78*cap):0
    const radius=rear?Math.max(0,Math.min(1,(Math.abs(x)-.54)/.354)):0
    const crown=rear?.004*(1-radius**2):0
    const height=y+rise+.008*r*lip+.006*(1-cap)-roll+crown+(estate?returnLift(z,y):0)
    return [x+sin(a)*d,height,sign*(z+cos(a)*d)]
   })),mat)
  }
  const low=estate?(old?.321:.309):old?.30:.308
  wrap([[-.095,low+.012],[-.045,low-.002],[-.023,low],[-.012,low+.006],[-.003,low+.019],
   [.002,.348],[.004,.378],[.003,.386],[-.004,.389],[-.004,.401],[.004,.403],[.005,.434],[.004,.447],[-.003,.458],[-.013,.467],[-.031,.471],[-.077,.473],[-.121,.473],[-.205,.467]],skin)
  wrap([[.001,.388],[.002,.39],[.001,.395],[-.002,.398],[-.002,.4]],rubber)
  if(gpu&&rear){
   wrap([[-.006,.455],[.002,.453],[.003,.451],[.002,.448]],bead)
   wrap([[.005,.381],[.005,.386],[.002,.388]],mould)
   wrap([[.004,.389],[.006,.39],[.006,.393],[.004,.395]],bead)
   wrap([[-.031,.472],[-.059,.476],[-.076,.476]],skin)
   if(!old)wrap([[.002,.342],[.003,.341],[.002,.338]],mould)
  }
  wrap([[.003,.399],[.006,.401],[.005,.404],[.001,.406]],bead)
  if(old){
   wrap([[.003,.452],[.002,.458],[-.005,.465],[-.019,.474],[-.026,.478],[-.051,.479],[-.058,.477],[-.062,.474]],bright)
   wrap([[-.057,.474],[-.061,.478],[-.068,.48],[-.082,.476]],rubber)
   for(let s of [-1,1])box(body,s*.657,rear?.4939:.4825,sign*(reach-.039),.008,.003,.041,rubber)
  }else{
   wrap([[-.008,.463],[-.018,.471],[-.045,.475],[-.084,.476],[-.12,.472]],mould)
   wrap([[-.002,.328],[.003,.333],[.003,.337],[0,.339]],rubber)
  }
  // Close the rail behind the seal so there are no square stubs
  // on the top surface or under the indicator.
  rounded(body,0,.378,sign*2.293,1.712,.179,.17,mould,.041,2)
  if(rear){
   // The narrow dark gap below the sill remains visible above the bar.
   wrap([[-.104,.478],[-.086,.483],[-.072,.484],[-.068,.478]],rubber)
   if(wagon){
    // Separate valance. Rolling the whole extrusion around the last
    // corner produced a triangular spike underneath each end cap.
    const bottom=old?.278:.255
    const cross=[[-.025,low+.024],[-.034,low+.002],[-.05,low-.009],
     [-.062,low-.021],[-.071,bottom+.014],[-.092,bottom+.002],[-.15,bottom]]
    const skirt=pts.filter(([x,z,a,r])=>z>=2.181&&!r)
    loft(body,skirt.map(([x,z,a])=>cross.map(([d,y])=>{
     const side=Math.max(0,Math.min(1,(2.395-z)*4.67))
     const h=y+rise+returnLift(z,y)+side*side*(low+.015-y)
     return [x+sin(a)*d,h,z+cos(a)*d]
    })),old?rubber:grey)
    if(!old)wrap([[-.004,.458],[.0005,.455],[.002,.449],[.003,.445]],rubber)
   }else wrap([[-.156,.251],[-.117,.252],[-.091,.258],[-.076,.267],[-.052,.28],[-.027,low+.009]],old?rubber:grey)
   rounded(body,0,.467,2.34,1.56,.034,.069,rubber,.009)
   rounded(body,0,wagon?.285:.254,2.127,1.336,wagon?.083:.125,.441,rubber,.035)
   if(!old&&gpu){
    rounded(body,0,.25,2.354,.79,.055,.069,shadowTrim,.011)
    for(let i=-5;i<=5;i++)box(body,i*.069,.25,2.389,.006,.046,.006,bead)
    box(body,0,.25,2.39,.773,.004,.006,bead)
   }
  }
 }

 // Actual open centre in the painted lower apron, with the grille set
 // behind its lip. The two outer sweeps run back to the wheel arches.
 const base=old?.187:.171
 const width=old?.352:.39,edge=old?.276:.293
 const outer=[
   [width,2.407,base],[width+.047,2.406,base],[.672,2.393,base+.008],[.761,2.373,base+.009],
   [.816,2.333,base+.012],[.844,2.265,base+.021],[.847,2.094,base+.039],[.827,1.946,base+.071],[.805,1.871,base+.107]]
 const apron=old||!wagon?grey:paint
 const lip=(x,z,h)=>[[x,.312,-z+.024],[x,edge,-z+.019],[x,h+.044,-z+.009],[x,h+.03,-z-.014],
   [x,h+.016,-z-.024],[x,h+.004,-z-.022],[x,h,-z+.001],[x,h+.002,-z+.046],[x,.29,-z+.14]]
 for(let side of [-1,1]){
  const samples=outer.map(([x,z,h])=>lip(side*x,z,h))
  if(side>0)samples.reverse()
  loft(body,samples,apron)
  const jamb=lip(side*width,2.407,base).slice(0,4)
  loft(body,[jamb,jamb.map(([x,y,z])=>[x-side*.012,y,z+.016]),jamb.map(([x,y])=>[x-side*.022,y,-2.323])],apron)
 }
 const bridge=[width,.244,.092,0,-.092,-.244,-width]
 loft(body,bridge.map(x=>[[x,base+.047,-2.328],[x,base+.044,-2.395],...lip(x,2.407,base).slice(3,8)]),apron)
 const y1=base+.047
 rounded(body,0,(y1+edge)/2,-2.313,width*2+.01,edge-y1+.027,.042,shadowTrim,.009)
 if(gpu){
  for(let j=-5;j<=5;j++)box(body,j*(width-.032)*.2,(y1+edge)/2,-2.353,old?.009:.013,edge-y1+.009,.035,skin)
  for(let i=1;i<=(old?1:2);i++)box(body,0,y1+(edge-y1)*i/(old?2:3),-2.37,2*width,.006,.022,bead)
  if(!old)for(const s of [-1,1]){
   const start=s*.553
   const frame=rounded(body,start,.254,-2.394,.173,.047,.009,skin,.004)
   frame.rotation.y=-s*.065
   const slit=rounded(body,start,.255,-2.398,.159,.035,.01,shadowTrim,.004)
   slit.rotation.y=-s*.065
  }
 }
}
