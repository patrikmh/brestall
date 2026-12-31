import {site,lampSites,station} from './site.js?v=71'
import {atLake,atDepot,skogen} from './bana.js?v=71'

// Software path for devices without WebGL2. The snow has the same grid as in
// the real renderer, with one packed surface sample per pixel. What the plan
// says about roads and lamps is worked out once into a chart of the site.
const {abs,min,max,round,floor,atan,atan2,sqrt,exp}=Math
// Cells to the metre in the chart: the plan of the lake has one, see ammern.js.
const n=atLake?1:2,origin=atDepot?128:512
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
// Bit 16 marks clear ground. The other 15 bits are available to the winter
// maps. Keep the chart the same size, since every worker gets its own copy.
export function siteChart({W,H,ground,shore=null,across,along,kind},trees=[],footing=null){
 const chart=new Uint32Array(W*H),lamps=[...lampSites.map(([x,,z,power])=>power>.9?[x,z,900,1.1]:[x,z,270,.85]),[station.x,station.z,240,.8]]
 for(let k=0;k<W*H;k++){
  let dark=0
  const lane=max(kind[k*4],kind[k*4+1])/255
  if(lane&&!skogen){
   const off=abs(across[k]),half=kind[k*4+3]/16,mid=kind[k*4+1]>kind[k*4]?off<half*.54?half*.335:half*.755:half*.5
   dark=30*lane*max(0,1-max(0,abs(abs(off-mid)-.79)-.12)/.28)
  }
  chart[k]=round(dark)<<8|(ground[k]<.4||shore?.[k]>0?1:0)<<16
  if(skogen&&lane){
   // A narrow road has one shared pair of wheel paths. Keep the signed
   // offset at 1/32 m precision so the curves survive the half-metre grid.
   const s=along?.[k]??0,side=across[k]-.13*Math.sin(.071*s+1.7)-.09*Math.sin(.19*s)
   const dry=sat((footing?.map[k]??.62)*1.62)
   chart[k]|=max(1,min(255,128+round(side*32)))<<24|round(127*dry*lane)<<17
  }else if(atLake&&shore?.[k]>0){
   // Thickness of frost over the polished racing line. Same map as the
   // tyres. Keep it separate from clear ground on the approaches.
   const polish=sat(-((footing?.map[k]??0)+.025)*4.88)
   chart[k]|=1<<17|round(255*polish)<<24
  }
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
// The lake has no loose gravel. Draw hairline fractures into the same
// byte, with a bright lip on one side and a darker submerged edge.
// The random walk continues across tile boundaries. Its forks taper
// away independently. Only the baked 8-bit channel goes to the workers.
function fissures(tex){
 let seed=6841
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 for(let i=0;i<tex.length;i++)tex[i]=tex[i]&0xffffff|128<<24
 function branch(x,z,a,length,weight,fork){
  for(let left=length;left>0;){
   a+=.68*(rand()-.5)
   const dx=Math.cos(a),dz=Math.sin(a),steps=min(left,6+(rand()*27|0))
   const fade=weight*min(1,left/43)*(.65+.35*rand())
   for(let j=0;j<steps;j++,x+=dx,z+=dz){
    const u=floor(x),v=floor(z)
    for(let b=-1;b<=2;b++)for(let c=-1;c<=2;c++){
     const d=(u+c-x)*dz-(v+b-z)*dx
     const slope=max(0,1-abs(d)*.94)-.55*max(0,1-abs(d-1.23))
     const k=((u+c)&1023)+(((v+b)&1023)<<10)
     const tone=round(124*fade*slope)
     if(abs(tone)>abs((tex[k]>>>24)-128))tex[k]=tex[k]&0xffffff|(128+tone)<<24
    }
   }
   if(fork&&rand()<.16)branch(x,z,a+(rand()<.5?1:-1)*(.49+.85*rand()),45+rand()*133|0,.55*weight,false)
   left-=steps
  }
 }
 for(let i=0;i<19;i++)branch(1024*rand(),1024*rand(),6.28*rand(),180+rand()*580|0,.45+.54*rand(),true)
}
// Bake chips once into the existing detail channel. Bright facets face the
// light, with a much darker rim where the stone meets the sand. The texture
// spans 5.5 m, giving stones from a centimetre up to about four.
function aggregate(tex){
 let seed=812
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 for(let i=0;i<19000;i++){
  const x=rand()*1024|0,y=rand()*1024|0,r=1+3*rand()**2,lean=rand()-.5,tone=70+129*rand()
  for(let j=-3;j<=3;j++)for(let k=-4;k<=4;k++){
   const u=k+lean*j,d=u*u+1.6*j*j
   if(d>r*r)continue
   const p=((y+j)&1023)*1024+((x+k)&1023)
   const shade=max(0,min(255,tone-52*(j+u*.44)/r-(d>.68*r*r?55:0)))
   tex[p]=tex[p]&0xffffff|shade<<24
  }
 }
}
// The depot photo includes boot prints. Stretching those across a drift
// produces metre-long soles. Keep only the fine grain and form a seamless
// wind crust at two scales in the same red channel, once at load time.
function windCrust(){
 let seed=9107
 const field=Float32Array.from({length:128*128},()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)-.5)
 function gust(x,z,mask){
  const i=x|0,j=z|0,a=(j&mask)*128,b=((j+1)&mask)*128,l=i&mask,r=(i+1)&mask
  const u=x-i,v=z-j,f=u*u*(3-2*u),t=v*v*(3-2*v)
  return mix(mix(field[a+l],field[a+r],f),mix(field[b+l],field[b+r],f),t)
 }
 return (j,grain)=>{
  const x=j&1023,z=j>>10
  const chop=gust(x/8+43,z/8+71,127)
  const drift=gust(1+x/32+.48*chop,1+z/32+.28*chop,31)
  const rim=max(0,1-abs(drift+.22*chop)*8)
  return 181+drift*38+chop*16+rim*12+max(-23,min(23,grain-185))*.52
 }
}
export function packMaps(pixels){
 const tex=new Uint32Array(1024*1024)
 const {snow,road,ice}=pixels
 const wind=atDepot?null:windCrust()
 for(let j=0;j<tex.length;j++){
  const i=j*4
  // Pack a second grain frequency into the unused high byte. It remains
  // attached to the world when the car rotates or slides.
  const k=4*((j*5+(j>>10)*159)&1048575)
  const crust=min(255,max(0,128+(road[k+1]-103)*1.32+(snow[k]-185)*1.12))
  tex[j]=(wind?wind(j,snow[k]):snow[i])|road[i]<<8|ice[i+1]<<16|crust<<24
 }
 if(skogen)aggregate(tex)
 if(atLake)fissures(tex)
 pixels.snow=pixels.road=pixels.ice=null
 return pixels.terrain=tex
}
export function softwareFloor(){
 let tex=null,skyX=null,grain=null,width=0,height=0,cache=null,previous=null
 return function paint(buf,W,H,eye,e,f,x,z,fx,fz,beam,reverse,brake,day,pixels,data,texture,chart,first=0,stride=1){
  if(!tex&&pixels.snow&&pixels.road&&pixels.ice)tex=packMaps(pixels)
  if(!tex&&pixels.terrain)tex=pixels.terrain
  if(W!==width||H!==height){
   skyX=new Int32Array(W)
   if(atDepot){
    grain=new Float64Array(W*Math.ceil(H/stride))
    for(let j=first,k=0;j<H;j+=stride,k++)for(let i=0;i<W;i++)grain[k*W+i]=(((i*1597+j*937+i*j)%91)/91-.5)*8
   }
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
  const light=1-.83*day,rearLight=(brake*126+66)*(atDepot?1:1-.63*day)
  if(sky)for(let i=0;i<W;i++)skyX[i]=(rot+atan((i-W/2)/f)*163)&1023
  for(let y=first,k=0;y<H;y+=stride,k++){
   const v=(H/2-y)/f,D=eye.y/(e[9]-e[5]*v),offset=W*k
   if(!atDepot&&D>150){
    // Keep a narrow strip of distant snow behind trees on the far
    // shore. The sky used to start underneath the houses.
    const mist=1350/D
    buf.fill(rgb(122+mist,141+mist,171+mist),offset,offset+W)
    continue
   }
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
   const near=sat((28-D)/22),detail=sat((15-D)/11),haze=atDepot?0:sat((D-48)/102)
   const fissureFade=atLake?sat((.065-D/f)*19)*near:0
   for(let i=0;i<W;i++,px+=dx,pz+=dz){
    const a=px-x,b=pz-z,h=a*fx+b*fz,t=abs(a*fz-b*fx)
    const sample=tex?tex[(((px+origin)*186)&1023)+1024*(((pz+origin)*186)&1023)]:0
    // Keep fine detail fixed to the ground and fade it on receding rows.
    const chips=tex&&!atLake?((sample>>>24)-113)*detail:0
    const noise=atDepot?grain[offset+i]:chips*.046
    const jag=atDepot?noise*.045:0,u=(px+jag-site.x0)*n,v=(pz-jag-site.z0)*n,ci=floor(u+.5),cj=floor(v+.5)
    const spot=ci<0||cj<0||ci>=wide||cj>=tall?0:chart[cj*wide+ci]
    const l=(spot&255)*.005*light
    const de=snowDepth(raw,px,pz)
    const slope=de>.012?(de-snowDepth(raw,px-.203,pz-.245))*302:0
    let s=1,warm=0,wear=0
    if(skogen&&(spot>>>24)){
     if(de<.075&&u>=0&&u<wide-1&&v>=0&&v<tall-1){
      // Interpolate before taking the distance to either rut, so neither
      // disappears on bends. Old wheel paths follow the actual grip map.
      const j=floor(u),k=floor(v),p=k*wide+j,A=chart[p],B=chart[p+1],C=chart[p+wide],E=chart[p+wide+1]
      const side=mix(mix(A>>>24,B>>>24,u-j),mix(C>>>24,E>>>24,u-j),v-k)
      const dry=mix(mix(A>>>17&127,B>>>17&127,u-j),mix(C>>>17&127,E>>>17&127,u-j),v-k)/127
      const rut=sat((.415-abs(abs(side-128)/32-.79)+noise*.027)*4.6)
      const sweep=sat((.036-de)*13+(185-(sample&255))*.013*near)
      wear=rut*sat((.056-de)*24)
      s=1-sat((.075-de)*19)*max(sweep,rut)*sat((109-abs(side-128))*.05)
      warm=dry*(1-s)*(.55+.45*rut)
     }else if(de<.34){
      // Stain the foot of the bank. Fade before the outer edge of the
      // road chart, or the grit ends in visible half-metre steps.
      const offset=abs((spot>>>24)-128)/32
      warm=sat((de-.075)*20)*sat((.34-de)*5)*sat((1.1-abs(offset-2.4))*1.6)*(.26+noise*.047)
     }
    }else if(de<1/24&&(spot&65536)){
     if(atLake)s=de*24
     else{
      const ix=px*4+512,iz=pz*4+512,J=atDepot?ix|0:floor(ix),K=atDepot?iz|0:floor(iz),D0=(K&511)*512,D1=((K+1)&511)*512,A=J&511,B=(J+1)&511
      const blend=mix(mix(data[D0+A],data[D0+B],ix-J),mix(data[D1+A],data[D1+B],ix-J),iz-K)
      s=max(sat((blend-108)/28),de*24)
     }
    }
    let g=(s*.59+.41)*107+min(de*117,17)-min(19,max(-19,slope*.69))+noise
    g-=spot>>>8&255
    if(atDepot&&px>-73&&px<74&&pz>-63&&pz<(px<30?-7:-23)){
     // Bays in front of the shop.
     const row=abs((px+66)-16*floor((px+66)/16)-8),b=(pz+62)/2.6
     if(row<.055||row<5&&abs(b-round(b))*2.6<.055)g+=32*(1-.83*s)
    }
    if(tex){
     let ice=0
     if(skogen){
      // Finer dark compacted grit between the coarser shoulders. A
      // slick in deep shade reflects blue through the brown aggregate.
      ice=(1-s)*(((sample>>>8&255)-90)*.53*near+21-17*wear)
      if(de<.075){
       const dust=warm
       warm=dust*1.22-.26*wear*(1-dust)
       ice+=dust*(14-4*wear)+chips*dust*.22
      }
     }else if(s<1){
      const frost=sat((data[((floor(pz*2.7+px*1.27)&511)<<9)+(floor(px*2.7-pz*1.27)&511)]-96)*.021)
      if(atLake&&(spot&131072)){
       let glaze=spot>>>24
       if(u>=0&&u<wide-1&&v>=0&&v<tall-1){
        const j=floor(u),k=floor(v),p=k*wide+j
        glaze=mix(mix(chart[p]>>>24,chart[p+1]>>>24,u-j),mix(chart[p+wide]>>>24,chart[p+wide+1]>>>24,u-j),v-k)
       }
       let crack=0
       if(fissureFade>0){
        const cx=floor(46*px-31*pz+.044*(sample&255)),cz=floor(31*px+46*pz+.037*(sample>>>16&255))
        crack=((tex[(cx&1023)+((cz&1023)<<10)]>>>24)-128)*fissureFade*(.2+.22*frost)
       }
       ice=(1-s)*(((sample>>>16&255)-89)*.61*near+27*frost-12-.089*glaze+crack)
       warm=-(.41+.00052*glaze)*(1-s)
      }else ice=(1-s)*(((sample>>>8&255)-100)*(.59-.27*frost)+((sample>>>16&255)-86)*.23+38*frost+14)
     }
     const powder=(sample&255)-190
     g+=s*powder*.49*(atDepot?1:near)+ice*.79
     if(D<28&&(!atLake||s>0)){
      // Narrow, wind-packed seams in the drifts. Use a second noise
      // direction in metres so the grain stays put as the camera moves.
      const ridge=tex[(((px*39+pz*13+8192)|0)&1023)+1024*(((pz*347-px*97+65536)|0)&1023)]&255
      if(atDepot)g+=sat(1-D/28)*(s*((ridge-184)*.24+sat((powder-28)*.12)*12)-slope*.11+((sample>>>24)-127)*.147)
      else g+=near*(s*((ridge-184)*(atLake?.48:.31)+sat((powder-26)*.12)*14)-slope*.14)+chips*(.054+.31*warm)
     }
    }
    if(skogen&&de>=.075)g-=warm*68
    if(h>2&&h<76){
     // In daylight a headlight cannot bleach the texture out of the
     // road. On ice most of the incident light goes past the driver.
     const response=atDepot?1:light*(.54+.43*s+.1*warm)
     if(h<25)g+=response*(68-h*2.5)*sat(1.9+h*.215-t)*min(1,h-2)
     if(beam)g+=response*beam*(129-h*1.69)*sat(1.3+h*.216-t)*sat((h-2)*.25)
    }
    let rear=0
    if(t<3&&abs(h)<5){
     const shadow=sat((1.77-t)*.84)*sat((3.45-abs(h))*.78)
     g=max(-31,g-142*shadow)
     warm*=1-shadow*.8
     rear=rearLight*exp(-((t-.76)*(t-.76)*3.54+(h+2.94)*(h+2.94)*.85))
    }
    if(reverse&&h< -2)g+=107*exp((h+2)*.38)*sat(2.4-t-.2*h)
    if(haze)g=mix(g,86,haze)
    buf[offset+i]=rgb(43+g+116*l+rear+32*warm,58+g+60*l+6*warm,87+g+16*l-31*warm)
   }
  }
  if(stable)cache=buf.slice()
 }
}
