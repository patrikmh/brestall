// A car that has been pushed slides on. Its own place among the obstacles must
// not hold it, and what is firm must.
import assert from 'node:assert/strict'
const {createCrash}=await import('../dist/crash.js'),{places,trolls,TROLLS}=await import('../dist/clutter.js')
{
 const p={x:0,z:0,yaw:0,w:.9,l:2.2,mass:1400},own=Object.assign([0,0,.9,2.2],{loose:true}),wall=[0,30,5,.5,'wall'],crash=createCrash({parked:[p],nearby:()=>[own,wall],ice:()=>1})
 Object.assign(p,{vz:14,moving:true});let before=0
 for(let i=0;i<120;i++){crash.slide(1/60);own[0]=p.x;own[1]=p.z;assert(p.z>=before-1e-6||p.z>26,'thrown back by itself');before=p.z}
 assert(p.z>14&&Math.abs(p.x)<.01,`slid to ${p.x}, ${p.z}`)
 for(let i=0;i<900;i++)crash.slide(1/60);assert(p.z<27.4,'through the wall')
}
for(const [name,list] of Object.entries(places))if(!['skogen','kisa'].includes(name))for(const [kind,x,z] of list())assert(kind&&Number.isFinite(x+z),name)
console.log('PASS pushed cars slide freely, '+Object.entries(places).filter(([n])=>!['skogen','kisa'].includes(n)).map(([n,l])=>n+' '+l().length).join(', ')+' stacks to drive into')
