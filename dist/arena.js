import {barriers} from './forestplan.js'
import {paint,paints as P} from './yardkit.js'

export function flag(c,w,h){
 c.fillStyle='#192532';c.fillRect(0,0,w,h)
 c.fillStyle='#ffbb41';c.fillRect(w*.27,0,w*.46,h)
 c.fillStyle='#192532';c.font='italic 900 '+h*.73+'px sans-serif';c.textAlign='center'
 c.fillText('KISA  •  FOLKRACE',w*.5,h*.76,w*.42)
 c.fillStyle='#f9f8f2'
 for(let j=0;j<4;j++)for(let i=0;i<16;i++)if((i+j)%2)for(const x of [0,.737])c.fillRect(w*(x+i*.0164),j*h/4,w*.0164,h/4)
}

export function arena(kit,text,sign){
 const red=paint(0xbd3219,.65),white=paint(0xe4e1ce,.68),steel=P.zinc,black=paint(0x191f24,.84)
 const bridge=kit.at(-90,0,56)
 for(const s of [-1,1]){
  bridge.box(s*9,2.7,0,.24,5.4,.28,steel)
  for(let i=0;i<5;i++)bridge.cyl(s*9,.14+i*.26,0,.59,.245,i%2?white:black,{n:12})
  bridge.print(0,5,s*.19,18.4,1.22,1024,flag,{ry:s>0?0:Math.PI,glow:.26,night:.7})
 }
 bridge.box(0,5,0,18.45,1.26,.36,black)
 for(const [x,a,b] of barriers){
  const g=kit.at(x,0,a)
  for(let i=0;i<b-a;i+=2){
   g.box(0,.39,i+1,.34,.78,1.99,i%4?red:white)
   g.box(0,.805,i+1,.38,.06,2,P.snow)
  }
 }
 // Infield grandstand, facing the grid behind the inner wall.
 const stand=kit.at(-74,0,57)
 for(let row=0;row<6;row++){
  const h=.55+row*.43
  stand.box(-3+row,h/2,0,1,h,22,black)
  stand.box(-3+row,h,0,1,.08,22,steel)
  for(let i=-12;i<=12;i++)if(Math.abs(i)>1)stand.box(-3.2+row,h+.16,i*.83,.46,.24,.68,row%3?red:white)
 }
 for(const z of [-10.8,-5.4,0,5.4,10.8])stand.box(2.45,2.6,z,.16,5.2,.16,steel)
 stand.box(-.4,5.15,0,7,.19,22.6,red)
 stand.box(-.4,5.27,0,7,.08,22.6,P.snow)
 for(const z of [22,34,46,58,70]){
  const g=kit.at(-124,0,z)
  for(const s of [-1,1])for(const t of [-1,1])g.box(s*3,1.55,t*3,.075,3.1,.075,steel)
  g.box(0,3.12,0,6.6,.36,6.6,z%8===2?red:white)
  g.box(0,3.33,0,6.62,.08,6.62,P.snow)
 }
 for(const [x,z,r,label] of [[-101,93,.7,'DEPÅ'],[-100,10,-.5,'UT'],[-81,-51,.25,'›  ›  ›'],[111,-26,-1.7,'›  ›  ›'],[83,115,-2.5,'›  ›  ›']])
  sign(x,z,r,[{w:2.9,h:.88,y:2.3,px:384,draw:text(label,'#171c24','#ffc542')}])
}
