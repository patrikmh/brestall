import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'

// Import maps apply to the page only. Static imports in an AudioWorklet or a
// terrain worker must resolve to the same URLs even with a warm browser cache.
const dist=new URL('../dist/',import.meta.url)
const read=path=>readFileSync(new URL(path,dist),'utf8')
const map=read('index.html').match(/<script type="importmap">([\s\S]*?)<\/script>/)
const {imports}=JSON.parse(map[1])
const seen=new Set()
function check(path){
 if(seen.has(path))return
 seen.add(path)
 assert.match(imports[path],/\?v=\d+$/,path+' has no version in index.html')
 for(const [,url] of read(path).matchAll(/(?:\bfrom\s*|\bimport\s*)['"](\.\/[^'"]+\.js(?:\?[^'"]*)?)['"]/g)){
  const dependency=url.split('?')[0]
  assert.equal(url,imports[dependency],path+' imports '+url+' outside the document')
  check(dependency)
 }
}
check('./motor.js')
check('./terrain-thread.js')
assert.ok(read('terrain-pool.js').includes(imports['./terrain-thread.js']+'&bana='))
for(const name of ['engine','voices','around','site','bana','ammern','software']){
 assert.ok(seen.has('./'+name+'.js'),name+' missing from worker dependencies')
}
// Every module of the page needs a version, or a returning player may get an
// old copy of one file together with new copies of the others.
for(const name of readdirSync(dist).filter(n=>n.endsWith('.js')&&!/^(game|motor|terrain-thread|three)/.test(n)))if(read('game.js').includes("'./"+name+"'"))assert.match(imports['./'+name]??'',/\?v=\d+$/,name+' has no version in index.html')
console.log('PASS page and workers agree on the versions of '+seen.size+' modules')
