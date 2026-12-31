// The lake that is nothing but open: no island, no rock and no tree away from
// the shore, and a way to race anywhere.
import assert from 'node:assert/strict'
process.env.BANA='roxen'
const S=await import('../dist/site.js'),A=await import('../dist/ammern.js?v=70'),{places}=await import('../dist/clutter.js'),plan=S.survey()
let ice=0;for(let x=-500;x<500;x+=5)for(let z=-390;z<390;z+=5)if(plan.ice(x,z)>0)ice+=25
assert(ice>480000,`only ${ice} square metres`);assert.equal(A.isles.length,0)
for(const [x,z,,,kind] of S.obstacles())assert(plan.ice(x,z)<20||kind==='angler'&&plan.ice(x,z)<40||kind==='heap'||kind==='straw',`${kind} at ${x}, ${z} is out on the ice`)
for(const t of S.woods(plan))assert(plan.ice(t[0],t[1])<6)
for(const z of S.zones)assert(plan.ice(...z.at)>15&&plan.inside(...z.at)>10,z.name)
for(const [kind,x,z] of places.roxen())assert(plan.ice(x,z)>4,`${kind} at ${x|0}, ${z|0} is on land`)
// Few who fish, here and on Ämmern.
assert(A.tents.length<=2)
for(const {line} of S.lines)for(const [x,z] of line)for(const [name,[a,b,w,d]] of Object.entries(S.halls))assert(Math.abs(a-x)>w+2||Math.abs(b-z)>d+2,`${name} stands in the road`)
console.log('PASS '+Math.round(ice/1e4)+' hectares of open ice on Roxen')
