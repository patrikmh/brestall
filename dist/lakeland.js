import * as T from './three.module.js'
import {site,cell,heaps,masts,flagpoles,halls} from './ammern.js'

// The lie of the land round the lake, for terrain.js. The large shapes come
// from the plan and are worked out on the processor, since the car drives on
// them. What the ice, the plough and the wind have piled up is drawn on top.
const list=(rows,n)=>`vec${n}[${rows.length}](${rows.map(r=>`vec${n}(${r.map(v=>v.toFixed(2)).join()})`).join()})`
const near=Object.values(halls).filter(([x])=>x<site.x0+site.w).map(([x,z,w,d])=>[x,z,w,d])
// Called with the same tools at hand as the one for the car park: noise, fbm,
// the plan of the place and heap.
export const lakeSurface=`
vec2 surface(vec2 p){
 vec4 map=texture2D(plan,planUV(p));
 float s=map.y,h=0.,slabs=0.;
 float slow=noise(p*.031),mid=noise(p*.17),edge=fbm(p*.7,ivec2(0),2)-.5;
 // Ice that has been pushed ashore and broken along the waterline.
 float push=smoothstep(.34,.62,noise(p*.055+3.))*exp(-pow((s+.5+1.3*(mid-.5))/.85,2.));
 h=push*(.16+.42*mid+.3*edge);slabs=push*.9;
 // On land the plough throws up a bank that marks where the road ends.
 float shoreward=1.-smoothstep(-2.4,-.4,s),d=map.x-1.1+.9*(mid-.5)+.8*edge;
 float inner=smoothstep(-.2,1.5,d),bank=inner*(1.-smoothstep(2.6,6.,d))*shoreward;
 h=max(h,bank*(.42+.5*slow+.34*mid)+.12*edge*smoothstep(0.,.3,bank));
 slabs=max(slabs,smoothstep(0.,.7,4.*inner*(1.-inner))*.8*shoreward);
 vec4 H[${heaps.length}]=${list(heaps.map(([x,z,w,k])=>[x,z,w,k]),4)};
 float top[${heaps.length}]=float[${heaps.length}](${heaps.map(q=>q[4].toFixed(2)).join()});
 for(int i=0;i<${heaps.length};i++){
  vec2 q=p-H[i].xy;
  if(dot(q,q)>120.)continue;
  float s=heap(p,H[i].xy,H[i].zw*1.06,top[i]);
  s=max(s,heap(p,H[i].xy+H[i].zw*vec2(.5,-.4),H[i].zw*.62,top[i]*.74));
  h=max(h,s*(.95+.2*edge));slabs=max(slabs,smoothstep(.03,.3,s)*(.72+.4*mid)*(1.-smoothstep(.45,1.,s/top[i]+.5*edge)*.62));
 }
 vec2 M[${masts.length}]=${list(masts,2)};
 for(int i=0;i<${masts.length};i++){
  vec2 q=p-M[i];float r=length(q);
  if(r<2.){float turn=atan(q.y,q.x);h=max(h,(.15+.3*noise(vec2(turn*1.9+9.,M[i].x+M[i].y)))*(1.-smoothstep(.86,1.42,r+.35*edge)));}
 }
 vec2 F[${flagpoles.length}]=${list(flagpoles,2)};
 for(int i=0;i<${flagpoles.length};i++)h=max(h,.2*(1.-smoothstep(.12,.95,length((p-F[i])*vec2(.8,1.))+.4*edge)));
 // Drifts along the walls, and a hollow right against them.
 vec4 B[${near.length}]=${list(near,4)};
 for(int i=0;i<${near.length};i++){
  vec2 q=abs(p-B[i].xy)-B[i].zw;float r=length(max(q,vec2(0.)))+min(0.,max(q.x,q.y));
  if(r<-.4||r>2.4)continue;
  h=max(h,(.16+.3*noise(p*.24))*exp(-pow((r-.62)/.5,2.))*(1.-.75*(1.-smoothstep(-1.4,.2,map.x))));
 }
 // The ground shader is told by the second value that snow lies here at all.
 return vec2(h,max(slabs,.42*smoothstep(.04,.14,h)));
}`

// Height and slope of the land as a texture, one texel to a cell of the plan.
export function landTexture({W,H,land}){
 const data=new Uint16Array(W*H*4),half=T.DataUtils.toHalfFloat,zero=half(0)
 for(let j=0,k=0;j<H;j++)for(let i=0;i<W;i++,k++){
  const y=land[k],a=land[i?k-1:k],b=land[i<W-1?k+1:k],c=land[j?k-W:k],d=land[j<H-1?k+W:k]
  if(!y&&!a&&!b&&!c&&!d){data[k*4]=data[k*4+1]=data[k*4+2]=zero;continue}
  data[k*4]=half(y);data[k*4+1]=half((b-a)/2/cell);data[k*4+2]=half((d-c)/2/cell)
 }
 return Object.assign(new T.DataTexture(data,W,H,T.RGBAFormat,T.HalfFloatType),{minFilter:T.LinearFilter,magFilter:T.LinearFilter,needsUpdate:true})
}
