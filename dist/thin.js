import * as T from './three.module.js'

const {min,round:r}=Math
// A light copy of a parked car for when it is far away. Vertices that share a
// small cube, a direction and a material become one, and the triangles that
// collapse are dropped, as are the seats and the floor that nobody can see.
// Everything ends up in one mesh with colours per vertex.
export function thinned(root,cell){
 root.updateMatrixWorld(true)
 const back=root.matrixWorld.clone().invert(),m=new T.Matrix4,nm=new T.Matrix3,v=new T.Vector3,n=new T.Vector3,c=new T.Color
 const seen=new Map,p=[],q=[],k=[],faces=[],hidden=[],roof=new T.Box3().setFromObject(root).max.y-root.position.y-.2
 let part=0
 root.traverse(o=>{
  const g=o.geometry,mat=o.material
  if(!o.isMesh||!g?.attributes.normal||mat.isMeshBasicMaterial||o.isInstancedMesh)return
  part++;m.multiplyMatrices(back,o.matrixWorld);nm.getNormalMatrix(m)
  const at=g.attributes.position,to=g.attributes.normal,tone=mat.vertexColors&&g.attributes.color,glass=mat.transparent,own=new Int32Array(at.count)
  for(let i=0;i<at.count;i++){
   v.fromBufferAttribute(at,i).applyMatrix4(m);n.fromBufferAttribute(to,i).applyMatrix3(nm);if(!(n.lengthSq()>1e-6))n.set(0,1,0);n.normalize()
   if(tone)c.fromBufferAttribute(tone,i);else c.copy(mat.color??c.set(0x808080));if(glass)c.setRGB(.012,.017,.024)
   // Lenses and plates have pictures. Give them the colour they mostly show.
   else if(mat.map&&!tone&&Math.abs(v.x)>.3)v.z<0?c.setRGB(.16,.008,.006):c.setRGB(.42,.44,.46)
   // One number holds the cube, the direction, the part and the colour.
   const key=((((r(v.x/cell)+64)*128+r(v.y/cell)+64)*128+r(v.z/cell)+64)*27+(r(n.x*1.4)+1)*9+(r(n.y*1.4)+1)*3+r(n.z*1.4)+1)*64000+part*1000+min(9,r(c.r*9))*100+min(9,r(c.g*9))*10+min(9,r(c.b*9))
   let id=seen.get(key)
   if(id===undefined){id=p.length/3;seen.set(key,id);p.push(v.x,v.y,v.z);q.push(n.x,n.y,n.z);k.push(c.r,c.g,c.b);hidden.push(Math.abs(v.x)<.64&&(v.y<.27||v.y<roof&&v.z>-1.4&&v.z<.98))}
   own[i]=id
  }
  const count=g.index?g.index.count:at.count,get=g.index?i=>g.index.getX(i):i=>i
  for(let i=0;i<count;i+=3){const a=own[get(i)],b=own[get(i+1)],d=own[get(i+2)];if(a!==b&&b!==d&&a!==d&&!(hidden[a]&&hidden[b]&&hidden[d]))faces.push(a,b,d)}
 })
 const g=new T.BufferGeometry
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q,3));g.setAttribute('color',new T.Float32BufferAttribute(k,3));g.setIndex(faces)
 return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.12,side:T.DoubleSide}))
}
