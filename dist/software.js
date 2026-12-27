import {site,lampSites,station} from './site.js?v=57'
import {atLake,atDepot} from './bana.js?v=56'

// Software path for devices without WebGL2. The snow has the same grid as in
// the real renderer, with one packed surface sample per pixel. What the plan
// says about roads and lamps is worked out once into a chart of the site.
const {abs,min,max,round,floor,atan,atan2,sqrt,exp}=Math
// Cells to the metre in the chart: the plan of the lake has one, see ammern.js.
const n=atLake?1:2
export const span={w:site.w*4,h:site.h*4,x:-site.x0*4,z:-site.z0*4}
function sat(v){return max(0,min(1,v))}
function mix(a,b,r){return a+(b-a)*r}
function snowDepth(input,x,z){
 const u=x*4+span.x,v=z*4+span.z,i=floor(u),j=floor(v),w=span.w
 if(i<0||i>=w-1||j<0||j>=span.h-1)return 0
 const k=j*w+i
 return .0028*mix(mix(input[k],input[k+1],u-i),mix(input[k+w],input[k+w+1],u-i),v-j)
}
function rgb(r,g,b){
 return 0xff000000|min(255,max(0,r))|min(255,max(0,g))<<8|min(255,max(0,b))<<16
}
// Lowest byte: light from the lamps. Next: how much darker a wheel track is.
// Then whether the plough has been here at all, or on the lake if it is ice.
export function siteChart({W,H,ground,shore=null,across,kind},trees=[]){
 const chart=new Uint32Array(W*H),lamps=[...lampSites.map(([x,,z,power])=>power>.9?[x,z,900,1.1]:[x,z,270,.85]),[station.x,station.z,240,.8]]
 for(let k=0;k<W*H;k++){
  let dark=0
  const lane=max(kind[k*4],kind[k*4+1])/255
  if(lane){
   const off=abs(across[k]),half=kind[k*4+3]/16,mid=kind[k*4+1]>kind[k*4]?off<half*.54?half*.335:half*.755:half*.5
   dark=30*lane*max(0,1-max(0,abs(abs(off-mid)-.79)-.12)/.28)
  }
  chart[k]=round(dark)<<8|(ground[k]<.4||shore?.[k]>0?1:0)<<16
 }
 for(const [x,z,reach,power] of lamps){
  const r=sqrt(reach),i0=max(0,floor((x-r-site.x0)*n)),i1=min(W-1,floor((x+r-site.x0)*n)),j1=min(H-1,floor((z+r-site.z0)*n))
  for(let j=max(0,floor((z-r-site.z0)*n));j<=j1;j++)for(let i=i0;i<=i1;i++){
   const q=max(0,1-((site.x0+i/n-x)**2+(site.z0+j/n-z)**2)/reach),l=min(255,round(q*q*q*power*200)),k=j*W+i
   if(l>(chart[k]&255))chart[k]=chart[k]&~255|l
  }
 }
 // Soft contact shadows anchor trunks without per-pixel tree searches.
 for(const [x,z,height,,solid] of trees){
  if(!solid)continue
  const cx=(x-site.x0)*n,cz=(z-site.z0)*n,r=min(2.4,.4+height*.14)*n
  for(let j=max(0,floor(cz-r));j<=min(H-1,cz+r);j++)for(let i=max(0,floor(cx-r));i<=min(W-1,cx+r);i++){
   const q=max(0,1-((i-cx)**2+(j-cz)**2)/(r*r)),k=j*W+i
   const shade=max(chart[k]>>>8&255,round(46*q*q))
   chart[k]=chart[k]&~65280|shade<<8
  }
 }
 return chart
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
 return function paint(buf,W,H,eye,e,f,x,z,fx,fz,beam,reverse,brake,day,pixels,data,texture,chart,first=0,stride=1){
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
  const wide=site.w*n,tall=site.h*n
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
    // A little noise in the position hides that the chart has square cells.
    const jag=grain[offset+i]*.045,ci=floor((px+jag-site.x0)*n+.5),cj=floor((pz-jag-site.z0)*n+.5)
    const spot=ci<0||cj<0||ci>=wide||cj>=tall?0:chart[cj*wide+ci]
    const l=(spot&255)*.005*light
    const de=snowDepth(raw,px,pz)
    const slope=de>.012?(de-snowDepth(raw,px-.203,pz-.245))*302:0
    let s=1
    if(de<1/24&&spot>>>16){
     const ix=px*4+512,iz=pz*4+512,J=ix|0,K=iz|0,D0=(K&511)*512,D1=((K+1)&511)*512,A=J&511,B=(J+1)&511
     const blend=mix(mix(data[D0+A],data[D0+B],ix-J),mix(data[D1+A],data[D1+B],ix-J),iz-K)
     s=max(atLake?0:sat((blend-108)/28),de*24)
    }
    let g=(s*.59+.41)*107+min(de*117,17)-min(19,max(-19,slope*.69))+grain[offset+i]
    g-=spot>>>8&255
    if(atDepot&&px>-73&&px<74&&pz>-63&&pz<(px<30?-7:-23)){
     // Bays in front of the shop.
     const row=abs((px+66)-16*floor((px+66)/16)-8),b=(pz+62)/2.6
     if(row<.055||row<5&&abs(b-round(b))*2.6<.055)g+=32*(1-.83*s)
    }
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
