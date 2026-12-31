import * as T from './three.module.js'
import {CAST} from './yardlight.js'
import {ridingGLSL} from './fleetcoat.js'

// Start numbers for the cars in a race: a white panel on each front door and
// one across the roof. One picture and one mesh for each car.
export function startNumbers({cars,numbers,canvas}){
 const n=cars.length,map=canvas(128*n,128,(c,W,H)=>{
  numbers.forEach((word,i)=>{
   c.fillStyle='#f3f1ea';c.fillRect(i*H,0,H,H);c.fillStyle='#14161a';c.fillRect(i*H+5,5,H-10,3);c.fillRect(i*H+5,H-8,H-10,3)
   c.font='bold 88px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(word,i*H+H/2,H/2+5,H-22)
   // Mud has been thrown up along the lower edge.
   for(let k=0;k<46;k++){const x=(k*37.7+i*13)%H,y=H-((k*k*1.9)%34);c.fillStyle='rgba(92,72,50,'+(.10+.5*((k*7)%5)/5)+')';c.beginPath();c.arc(i*H+x,y,1+(k%4),0,7);c.fill()}
  })
 })
 // Each has its own, since it leans with the car it sits on.
 const skin=own=>Object.assign(new T.MeshStandardMaterial({map,roughness:.45,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),{customProgramCacheKey:()=>'start-number',onBeforeCompile(shader){
  shader.uniforms.ride=own.ride;shader.uniforms.hub=own.hub;shader.vertexShader=ridingGLSL+"\n"+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nriding(transformed,0.,1.,0.);')}})
 cars.forEach((p,i)=>{
  const m=p.car.model,w=m.half+.014,y=.60*(m.belt??.85)+.13,s=.21,z=.12,top=m.tall+.012,P=[],N=[],U=[],F=[]
  const quad=(pts,normal)=>{const o=P.length/3;pts.forEach((q,k)=>{P.push(...q);N.push(...normal);U.push((i+[.02,.98,.98,.02][k])/n,[0,0,1,1][k])});F.push(o,o+1,o+2,o,o+2,o+3)}
  quad([[w,y-s,z+s],[w,y-s,z-s],[w-.03,y+s,z-s],[w-.03,y+s,z+s]],[1,.1,0]);quad([[-w,y-s,z-s],[-w,y-s,z+s],[-w+.03,y+s,z+s],[-w+.03,y+s,z-s]],[-1,.1,0])
  quad([[-.27,top,-.62],[.27,top,-.62],[.27,top,-1.16],[-.27,top,-1.16]].reverse(),[0,1,0])
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(F)
  const o=new T.Mesh(g,skin(p.car.own));o.userData.noBatch=true;o.layers.set(1);o.matrixAutoUpdate=false;p.car.group.add(o);o.updateMatrixWorld(true)
  // They drive off, so the picture of the shadows on the snow is made without them.
  p.car.group.traverse(c=>c.layers.disable(CAST))
 })
}
