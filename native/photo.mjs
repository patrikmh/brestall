// Opens the game for a photographer: the clock only moves when told to, and the
// inside of game.js can be reached. Used by cards.mjs and icon.mjs. Needs
// Playwright with Chromium.
import {createRequire} from 'node:module'
const require=createRequire(process.env.NODE_MODULES??import.meta.url),{chromium}=require('playwright')
export async function open({url=process.argv[2]??'http://127.0.0.1:8000/',width,height,hour,mode}){
 const browser=await chromium.launch({args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']}),page=await browser.newPage({viewport:{width,height}})
 page.on('pageerror',e=>console.log(String(e)))
 await page.addInitScript(settings=>{
  localStorage.setItem('brestall-settings-1',settings)
  let now=0,queue=[];performance.now=()=>now;window.requestAnimationFrame=f=>queue.push(f);window.tick=(n=1)=>{while(n--){now+=33;const q=queue;queue=[];for(const f of q)f(now)}}
 },JSON.stringify({hour,mode}))
 await page.route('**/game.js*',async route=>{const r=await route.fetch();await route.fulfill({response:r,body:await r.text()+'\n;globalThis.inside=s=>eval(s)\n'})})
 await page.goto(url);await page.waitForFunction(()=>globalThis.inside,null,{timeout:240000,polling:200})
 const inside=s=>page.evaluate(s=>globalThis.inside(s),s),tick=n=>page.evaluate(n=>tick(n),n)
 for(let i=0;i<60&&await inside('stage.loading');i++)await tick(1)
 return {browser,page,inside,tick}
}
