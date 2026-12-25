// What the engine, the tyres and the rest of the sound share: a filter and a
// limit.
export const clip=x=>Math.max(0,Math.min(1,x))
const tau=Math.PI*2
export class Band{
 constructor(hz,q,rate){
  const w=tau*Math.min(hz/rate,.45),a=Math.sin(w)/(2*q)
  this.b=a/(1+a);this.c=2*Math.cos(w)/(1+a);this.d=(a-1)/(1+a)
  this.x1=this.x2=this.y1=this.y2=0
 }
 step(x){
  const y=this.b*(x-this.x2)+this.c*this.y1+this.d*this.y2
  this.x2=this.x1;this.x1=x;this.y2=this.y1;this.y1=y
  return y
 }
}
