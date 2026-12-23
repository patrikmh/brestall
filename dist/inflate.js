// Unpacks raw deflate data. Small enough to carry along, so the models load
// in browsers that cannot do this by themselves.
const base=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],more=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0]
const far=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],wide=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13]
const order=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]

// A table over the next 15 bits: symbol times 16 plus the length of its code.
function table(lengths){
 const count=new Uint16Array(16),next=new Uint16Array(16),out=new Uint16Array(32768)
 for(const l of lengths)count[l]++
 count[0]=0
 for(let l=1,code=0;l<16;l++)next[l]=code=code+count[l-1]<<1
 lengths.forEach((l,symbol)=>{
  if(!l)return
  let code=next[l]++,back=0
  for(let i=0;i<l;i++){back=back<<1|code&1;code>>=1}
  for(let i=back;i<32768;i+=1<<l)out[i]=symbol<<4|l
 })
 return out
}
let fixed=null
export function inflate(input){
 let out=new Uint8Array(input.length*4),size=0,at=0,hold=0,held=0
 const need=n=>{while(held<n){hold|=(input[at++]??0)<<held;held+=8}}
 const bits=n=>{if(!n)return 0;need(n);const v=hold&(1<<n)-1;hold>>>=n;held-=n;return v}
 const read=t=>{need(15);const v=t[hold&32767],l=v&15;hold>>>=l;held-=l;return v>>4}
 const room=n=>{if(size+n>out.length){const b=new Uint8Array(Math.max(out.length*2,size+n));b.set(out);out=b}}
 for(let last=0;!last;){
  last=bits(1);const kind=bits(2)
  if(!kind){
   // Stored as it is. Hand back the whole bytes that were read ahead.
   at-=held>>3;hold=held=0;const n=input[at]|input[at+1]<<8;at+=4
   room(n);out.set(input.subarray(at,at+n),size);size+=n;at+=n;continue
  }
  let codes,steps
  if(kind===1){
   fixed??=[table(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8)),table(Array(30).fill(5))];[codes,steps]=fixed
  }else{
   const a=bits(5)+257,b=bits(5)+1,c=bits(4)+4,small=Array(19).fill(0)
   for(let i=0;i<c;i++)small[order[i]]=bits(3)
   const t=table(small),l=[]
   while(l.length<a+b){const s=read(t);if(s<16)l.push(s);else{const v=s===16?l.at(-1):0,n=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);for(let i=0;i<n;i++)l.push(v)}}
   codes=table(l.slice(0,a));steps=table(l.slice(a))
  }
  for(;;){
   const s=read(codes)
   if(s<256){if(size===out.length)room(1);out[size++]=s;continue}
   if(s===256)break
   const n=base[s-257]+bits(more[s-257]),d=read(steps),back=far[d]+bits(wide[d])
   room(n);for(let i=0;i<n;i++,size++)out[size]=out[size-back]
  }
 }
 return out.subarray(0,size)
}
