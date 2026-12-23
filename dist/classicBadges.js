import * as T from './three.module.js'
import {badgeGeometry} from './badges.js'

// The PV carries three small, linked die-cast scripts. A narrow web runs
// through the letters, unlike the individually pinned upright bonnet caps.
export function scriptGeometry(word,width,height){
 const glyphs=[]
 function plate(points){
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  glyphs.push(shape)
  return shape
 }
 function bar(x,y,end,h){
  plate([[x,y],[end,y],[end,y+h],[x,y+h]])
 }
 function loop(x,y,w,h,dx,dy){
  const outline=new T.Shape(),cut=new T.Path()
  outline.absellipse(x,y,w,h,0,Math.PI*2,false,0)
  cut.absellipse(x,y,dx,dy,0,Math.PI*2,true,0)
  outline.holes.push(cut);glyphs.push(outline)
 }
 if(word==='Volvo'){
  plate([[-.24,.98],[.34,.98],[.52,.16],[.905,.985],[1.08,.985],[.581,.02],[.271,.02],[.04,.843],[-.24,.868]])
  bar(.716,.361,5.595,.09)
  for(const x of [1.357,5.092])loop(x,.306,.441,.31,.169,.207)
  plate([[2.16,.01],[2.43,.973],[2.779,1.05],[2.496,.148],[2.733,.164],[2.627,.02]])
  plate([[3.205,.564],[3.541,.565],[3.595,.117],[3.976,.584],[4.15,.571],[3.654,.01],[3.32,.002]])
 }else if(word==='544'){
  bar(-.34,.37,4.14,.083)
  plate([[1.16,.965],[.198,.965],[.067,.46],[.621,.451],[.748,.35],[.595,.125],[.14,.117],[.042,.178],[-.04,.063],[.097,.008],[.73,0],[1.04,.169],[1.13,.377],[1.033,.523],[.475,.596],[.493,.74],[1.12,.761]])
  for(const x of [1.25,2.658]){
   const shape=plate([[x,.284],[x+.663,.938],[x+1.013,.938],[x+.905,.373],[x+1.1,.373],[x+1.1,.234],[x+.863,.234],[x+.83,.02],[x+.462,.02],[x+.512,.234],[x,.234]])
   const hole=new T.Path()
   hole.moveTo(x+.239,.373);hole.lineTo(x+.649,.771);hole.lineTo(x+.545,.373);hole.closePath();shape.holes.push(hole)
  }
 }else if(word==='B18'){
  bar(-.16,.218,2.537,.071)
  bar(.02,.012,.16,.965)
  loop(.311,.724,.326,.27,.189,.16)
  loop(.326,.284,.365,.282,.206,.167)
  plate([[.976,.422],[1.23,.56],[1.347,.56],[1.345,.025],[1.18,.025],[1.18,.42],[.98,.342]])
  loop(1.945,.424,.255,.158,.112,.084)
  loop(1.945,.152,.287,.167,.122,.098)
 }else throw new Error('Unsupported script: '+word)
 const depth=.065
 const geo=new T.ExtrudeGeometry(glyphs,{curveSegments:5,depth,bevelEnabled:true,bevelSegments:1,bevelSize:.014,bevelThickness:.02})
 geo.applyMatrix4(new T.Matrix4().makeShear(0,0,word==='B18'?.49:.34,0,0,0))
 geo.computeBoundingBox()
 const size=geo.boundingBox.getSize(new T.Vector3())
 geo.center().scale(width/size.x,height/size.y,.0034/size.z)
 geo.clearGroups()
 return geo
}

// Chromed 140 covers have VOLVO struck twice into the ring around the boss.
// Bend the text onto the dome. A common height field keeps it seated when
// viewed edge on, even midway through the wheel's rotation.
export function rimStamp(side,phase){
 const g=badgeGeometry('VOLVO',.127,.020)
 const p=g.attributes.position
 for(let j=0;j<p.count;j++){
  const a=phase+p.getX(j)/.066,r=.067+p.getY(j)
  p.setXYZ(j,side*(.1532-(r-.061)*.48+p.getZ(j)*.46),Math.cos(a)*r,-side*Math.sin(a)*r)
 }
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
 return g
}
