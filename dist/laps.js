// There is nothing to win on the lake. Nobody has laid out a course on it, so
// there is no line to cross and no clock. The rest of the game asks for the
// same things here as from trials.js.
const {floor}=Math
export const trials=[]
const decimal=(v,n=1)=>v.toFixed(n).replace('.',',')
export const clock=t=>{t=floor(t*10+1e-6)/10;const m=floor(t/60);return m+':'+decimal(t-m*60).padStart(4,'0')}
export const shown=(id,score)=>clock(score)
export const medal=()=>0
export function createTrials(){
 return {update:()=>[],view:()=>null,reset(){},saved:{},running:null}
}
