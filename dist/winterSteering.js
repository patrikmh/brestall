import * as T from './three.module.js'
import {winterModels} from './winterModels.js'

// Body coordinates shared by the low-detail cabin, the driver and the
// cockpit. The wheel centre is measured at the rim plane. The diameter
// includes both grips. Dimensions are visual estimates, not factory specs.
function column(id,x,diameter,grip=.015,tone=0x222326){
 const ev=id===2026
 const panelY=ev?1.012:id===960?.893:Math.max(.865,winterModels[id].opening[0]+.004)
 const panelZ=ev?-.667:id===1036?-.477:id===1079?-.435:-.461
 const y=ev?.943:panelY-(id===1089?.048:.036)
 const z=ev?-.412:panelZ+.243
 return {x,y,z,tilt:ev?-.393:-.24,diameter,r:diameter*.0005-grip,grip,tone,panelY,panelZ}
}
export const winterColumns={
 1036:column(1036,-.350,392,.017),
 1089:column(1089,-.348,406,.015,0x41444b),
 360:column(360,-.339,406,.015,0x35363a),
 1201:column(1201,-.352,418),
 1300:column(1300,-.367,406),
 1079:column(1079,-.335,396,.012),
 2026:column(2026,-.390,380,.0195),
 1083:column(1083,-.378,406,.015,0x48423f),
 960:column(960,-.365,406,.015,0x74736f)
}

// Use the same centreline in both views, with fewer subdivisions when
// viewed through glass. Sample the cardinal points even on the flat rim.
export function steeringRim(id,steps){
 const {r,grip}=winterColumns[id]
 if(id!==2026)return new T.TorusGeometry(r,grip,8,steps)
 const loop=Array.from({length:80},(_,i)=>{
  const a=i*Math.PI/40
  return new T.Vector3(Math.sin(a)*r,Math.max(-.158,Math.cos(a)*r),0)
 })
 const rim=new T.TubeGeometry(new T.CatmullRomCurve3(loop,true,'catmullrom',.4),steps*2,grip,steps>48?16:12,true)
 // Arc-length sampling on a D shape need not land exactly at nine and three.
 rim.computeBoundingBox()
 return rim.scale((r+grip)/rim.boundingBox.max.x,1,1)
}

export function spokes(id,sign){
 const {r}=winterColumns[id]
 const side=outline=>outline.map(([u,v])=>[u*sign,v])
 const arm=side([[.022,.044],[.11,.023],[r-.012,.034],[r,-.011],[.107,-.016],[.04,-.055]])
 if(id===1079||id===1036)return [arm]
 if(id===2026)return [arm,side([[.025,-.034],[.055,-.029],[.027,-.154],[.005,-.157]])]
 const end=id===1300?.124:id===1089?.09:.104
 return [arm,side([[.029,-.024],[.079,-.025],[end+.019,-.128],[end-.013,-.155],[.037,-.08]])]
}

// The shaft is fixed to the dashboard. Only the rim, spokes and centre
// pad turn. Trim, button legends and the stitched seam are cockpit-only.
export function exteriorSteering({body,model,mesh,cyl,rounded,std},parent){
 const {x,y,z,tilt,r,tone}=winterColumns[model]
 const mount=new T.Group(),rs=body.userData.rs=new T.Group()
 mount.position.set(x,y,z);mount.rotation.x=tilt
 parent.add(mount);mount.add(rs)
 const hub=std(tone,.69,.02),rubber=model===960?std(0x121315,.71,.02):hub
 const bright=model===1079||model===2026?std(0xa6a6a4,.41,.62):hub
 cyl(mount,0,0,-.125,.045,.244,rubber,12).rotation.x=Math.PI/2
 mesh(rs,steeringRim(model,40),rubber)
 const arm=(outline,m)=>{
  const shape=new T.Shape(outline.map(([u,v])=>new T.Vector2(u,v)))
  mesh(rs,new T.ExtrudeGeometry(shape,{depth:.021,bevelEnabled:false}),m,0,0,-.01)
 }
 for(const sign of [-1,1]){
  const [upper,lower]=spokes(model,sign)
  arm(upper,model===1079?bright:hub)
  if(lower)arm(lower,bright)
 }
 if(model===1079||model===1036)arm([[-.047,-.022],[.047,-.022],[.019,-r],[-.019,-r]],bright)
 if([1036,1079,1089].includes(model)){
  cyl(rs,0,0,.009,model===1079?.052:.072,.048,hub,20).rotation.x=Math.PI/2
 }else{
  const w=model===2026?.162:model===1201?.226:model===1083?.172:.194
  rounded(rs,0,-.01,.012,w,.14,.054,hub,.02,2)
 }
}
