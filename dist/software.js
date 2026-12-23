// Software path for devices without WebGL2. Use the same grid, texels and
// light equations as before, with one packed surface sample per pixel.
const {abs,min,max,round,floor,atan,atan2,sqrt,exp}=Math
function sat(v){return max(0,min(1,v))}
function mix(a,b,r){return a+(b-a)*r}
function snowDepth(input,x,z){
 const u=x*4+384,v=z*4+320,i=floor(u),j=floor(v)
 if(i<0||i>=767||j<0||j>=927)return 0
 const k=j*768+i
 return .0028*mix(mix(input[k],input[k+1],u-i),mix(input[k+768],input[k+769],u-i),v-j)
}
function rgb(r,g,b){
 return 0xff000000|min(255,max(0,r))|min(255,max(0,g))<<8|min(255,max(0,b))<<16
}
export function packMaps(pixels){
 const tex=new Uint32Array(1024*1024)
 const {snow,road,ice}=pixels
 for(let j=0;j<tex.length;j++){
  const i=j*4
  // Pack a second grain frequency into the unused high byte. It remains
  // attached to the world when the car rotates or slides.
  const k=4*((j*5+(j>>10)*159)&1048575)
  const crust=min(255,max(0,128+(road[k+1]-103)*1.32+(snow[k]-185)*1.12))
  tex[j]=snow[i]|road[i]<<8|ice[i+1]<<16|crust<<24
 }
 pixels.snow=pixels.road=pixels.ice=null
 return pixels.terrain=tex
}
export function softwareFloor(){
 let tex=null,skyX=null,grain=null,width=0,height=0,cache=null,previous=null
 return function paint(buf,W,H,eye,e,f,x,z,fx,fz,beam,reverse,brake,day,pixels,data,texture,first=0,stride=1){
  if(!tex&&pixels.snow&&pixels.road&&pixels.ice)tex=packMaps(pixels)
  if(!tex&&pixels.terrain)tex=pixels.terrain
  if(W!==width||H!==height){
   skyX=new Int32Array(W);grain=new Float64Array(W*Math.ceil(H/stride))
   for(let j=first,k=0;j<H;j+=stride,k++)for(let i=0;i<W;i++)grain[k*W+i]=(((i*1597+j*937+i*j)%91)/91-.5)*8
   width=W;height=H;cache=null;previous=null
  }
  // Invalidate on any change to the projection, compressed snow, textures
  // or lighting. The snowfall, traffic, car and exhaust are drawn afterwards.
  const key=[eye.x,eye.y,eye.z,e[0],e[2],e[4],e[5],e[6],e[8],e[9],e[10],f,x,z,fx,fz,beam,reverse,brake,day,pixels.sky,tex,texture.version]
  const stable=previous&&key.every((v,i)=>previous[i]===v)
  previous=key
  if(stable&&cache){buf.set(cache);return}
  cache=null
  const sky=pixels.sky,raw=texture.image.data,rot=512+atan2(-e[8],e[10])*163
  const light=1-.83*day,rearLight=brake*126+66
  if(sky)for(let i=0;i<W;i++)skyX[i]=(rot+atan((i-W/2)/f)*163)&1023
  for(let y=first,k=0;y<H;y+=stride,k++){
   const v=(H/2-y)/f,D=eye.y/(e[9]-e[5]*v),offset=W*k
   if(D<=0||D>150){
    const t=sat(y/H*2.7)
    if(!sky)buf.fill(rgb(18+t*84,32+t*102,65+t*105),offset,offset+W)
    else{
     const row=min(255,max(0,256-round(atan(v*e[5]-e[9])*163)))*1024
     const r=.12+t*.3,g=.15+t*.36,b=.29+t*.4
     for(let i=0;i<W;i++){
      const j=4*(row+skyX[i])
      buf[offset+i]=rgb(8+sky[j]*r,15+sky[j+1]*g,34+sky[j+2]*b)
     }
    }
    continue
   }
   let px=eye.x+D*(e[4]*v-e[8]-W/2/f*e[0]),pz=eye.z+D*(e[6]*v-e[10]-W/2/f*e[2])
   const dx=e[0]*D/f,dz=e[2]*D/f
   for(let i=0;i<W;i++,px+=dx,pz+=dz){
    const a=px-x,b=pz-z,h=a*fx+b*fz,t=abs(a*fz-b*fx)
    const U=px-58*round(px/58),Q=abs(pz)-34,q=max(0,1-(U*U+Q*Q)/633)
    let l=q*q*q*light*1.22
    const de=snowDepth(raw,px,pz)
    const slope=de>.012?(de-snowDepth(raw,px-.203,pz-.245))*302:0
    let s=1
    if(de<1/24){
     const ix=px*4+512,iz=pz*4+512,J=ix|0,K=iz|0,D0=(K&511)*512,D1=((K+1)&511)*512,A=J&511,B=(J+1)&511
     const blend=mix(mix(data[D0+A],data[D0+B],ix-J),mix(data[D1+A],data[D1+B],ix-J),iz-K)
     s=max(sat((blend-108)/28),de*24)
    }
    let g=(s*.59+.41)*107+min(de*117,17)-min(19,max(-19,slope*.69))+grain[offset+i]
    if(abs(px-3*round(px/3))<.055&&abs(pz-16*round(pz/16))<5)g+=32*(1-.83*s)
    if(tex){
     const sample=tex[(((px+128)*186)&1023)+1024*(((pz+128)*186)&1023)]
     let ice=0
     if(s<1){
      const frost=sat((data[((floor(pz*2.7+px*1.27)&511)<<9)+(floor(px*2.7-pz*1.27)&511)]-96)*.021)
      ice=(1-s)*(((sample>>>8&255)-100)*(.59-.27*frost)+((sample>>>16&255)-86)*.23+38*frost+14)
     }
     const powder=(sample&255)-190
     g+=s*powder*.49+ice*.79
     if(D<28){
      // Narrow, wind-packed seams in the drifts. Use a second noise
      // direction in metres so the grain stays put as the camera moves.
      const ridge=tex[(((px*39+pz*13+8192)|0)&1023)+1024*(((pz*347-px*97+65536)|0)&1023)]&255
      g+=sat(1-D/28)*(s*((ridge-184)*.24+sat((powder-28)*.12)*12)-slope*.11+((sample>>>24)-127)*.147)
     }
    }
    if(pz>68){
     const sx=max(0,abs(px)-24),sz=max(0,pz-93)
     const dist=abs(sqrt(sx*sx+sz*sz)-23)
     if(abs(abs(dist-3.1)-.79)<.255)g-=26
     if(abs(px)<11&&abs(pz-129)<5.5)g+=33
     if(pz>69){
      const pool=max(0,1-((abs(px)-51.53)**2+(pz-88)**2)/179)
      l=max(l,.89*pool*pool*pool)
     }
    }
    if(h>2&&h<76){
     if(h<25)g+=(68-h*2.5)*sat(1.9+h*.215-t)*min(1,h-2)
     if(beam)g+=beam*(129-h*1.69)*sat(1.3+h*.216-t)*sat((h-2)*.25)
    }
    let rear=0
    if(t<3&&abs(h)<5){
     const shadow=sat((1.77-t)*.84)*sat((3.45-abs(h))*.78)
     g=max(-31,g-142*shadow)
     rear=rearLight*exp(-((t-.76)*(t-.76)*3.54+(h+2.94)*(h+2.94)*.85))
    }
    if(reverse&&h< -2)g+=107*exp((h+2)*.38)*sat(2.4-t-.2*h)
    buf[offset+i]=rgb(43+g+116*l+rear,58+g+60*l,87+g+16*l)
   }
  }
  if(stable)cache=buf.slice()
 }
}
