// Painted locally at atlas resolution. All dimensions below are in sign space,
// so repeated prints on flags, shelters and façades use the same silhouettes.
const gold='#ffdc32',blue='#005ca4',red='#d70c22'
function path(c,d,colour){
 c.fillStyle=colour
 c.fill(new Path2D(d),'evenodd')
}
function type(c,str,x,y,w,h,ink,font='bold 100px Arial'){
 c.save()
 c.font=font;c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle=ink
 const m=c.measureText(str)
 c.translate(x,y+h);c.scale(w/m.width,h/(m.actualBoundingBoxAscent||72))
 c.fillText(str,0,0)
 c.restore()
}
// The stepped G and the long, condensed S are legible at parking-lot scale.
const letters={
 C:[52,'M51 34H35V24Q35 14 26 14Q17 14 17 24V76Q17 86 26 86Q35 86 35 76V64H51V76Q51 100 26 100Q0 100 0 75V25Q0 0 26 0Q51 0 51 24Z'],
 I:[17,'M0 1H17V99H0Z'],
 T:[50,'M0 1H50V16H33V99H17V16H0Z'],
 Y:[58,'M0 1H18L29 42L41 1H58L37 60V99H20V60Z'],
 G:[53,'M52 32H35V24Q35 14 26 14Q17 14 17 24V76Q17 86 26 86Q35 86 35 76V59H25V45H52V76Q52 100 26 100Q0 100 0 75V25Q0 0 26 0Q52 0 52 24Z'],
 R:[54,'M0 1H26Q51 1 51 25V35Q51 50 40 56L54 99H36L24 60H17V99H0Z M17 15V46H24Q34 46 34 35V26Q34 15 24 15Z'],
 O:[54,'M0 25Q0 0 27 0Q54 0 54 25V75Q54 100 27 100Q0 100 0 75Z M17 24V76Q17 86 27 86Q37 86 37 76V24Q37 14 27 14Q17 14 17 24Z'],
 S:[52,'M52 24L36 27Q35 14 26 14Q17 14 17 23C17 41 52 49 52 75Q52 100 26 100Q1 100 0 75L16 72Q17 86 26 86Q35 86 35 77C35 58 0 50 0 25Q0 0 26 0Q50 0 52 24Z']
}
export function cityGross(c,W,H){
 c.save();c.fillStyle=gold;c.fillRect(0,0,W,H)
 c.translate(W*.047,H*.136);c.scale(W*.906/519,H*.728/100)
 for(const glyph of 'CITY GROSS'){
  if(glyph===' '){c.translate(20,0);continue}
  const [stride,d]=letters[glyph]
  path(c,d,blue);c.translate(stride+8,0)
 }
 c.restore()
}
export function hours(c,W,H){
 c.save();c.scale(W/1024,H/220);c.fillStyle=blue;c.fillRect(0,0,1024,220)
 type(c,'7–21',36,27,487,166,gold)
 type(c,'ALLA',568,28,318,72,gold)
 type(c,'DAGAR',568,118,412,73,gold)
 c.restore()
}
export function pharmacy(c,W,H){
 c.save();c.scale(W/800,H/185)
 c.fillStyle='#fffcf1';c.fillRect(0,0,800,185)
 path(c,'M39 54Q46 51 53 62Q64 50 72 62C50 93 111 111 102 64Q99 58 93 56Q98 46 108 49Q114 23 122 49Q132 46 137 56Q131 58 128 64C119 111 180 93 158 62Q166 50 177 62Q184 51 191 54L167 115Q115 109 63 115Z M65 122Q115 116 165 122L162 130Q115 125 68 130Z','#f78e04')
 type(c,'APOTEK',215,45,546,96,'#292621','100px Arial')
 c.restore()
}
// Two stencil lines, right aligned, reversed out of the entrance red.
const stencil={
 T:'M0 0H44V12H0Z M15 15H29V70H15Z',
 E:'M0 0H14V70H0Z M17 0H43V12H17Z M17 28H36V40H17Z M17 58H44V70H17Z',
 A:'M0 70L17 0H34L15 70Z M35 7L52 70H37L34 60H21L24 48H31L28 35Z',
 M:'M0 70V0H15L31 36L47 0H60V70H46V30L36 52H26L14 30V70Z',
 S:'M23 0Q44 1 44 20H30Q30 12 23 12Z M20 0C-8 0 -7 33 14 40L23 43Q38 51 25 58V70C51 70 54 38 32 31L23 27Q5 20 20 12Z M0 50H14Q14 58 22 58V70Q0 70 0 50Z',
 P:'M0 0H14V70H0Z M17 0H23Q46 0 46 23Q46 46 23 46H17V34H23Q32 34 32 23Q32 12 23 12H17Z',
 O:'M23 0Q0 1 0 25V45Q0 69 23 70V58Q14 57 14 45V25Q14 13 23 12Z M26 0Q49 1 49 25V45Q49 69 26 70V58Q35 57 35 45V25Q35 13 26 12Z',
 R:'M0 0H14V70H0Z M17 0H23Q46 0 46 22Q46 36 35 41L48 70H32L21 44H17V32H23Q32 32 32 22Q32 12 23 12H17Z',
 I:'M0 0H14V70H0Z'
}
export function sportia(c,W,H){
 c.save();c.scale(W/390,H/195);c.fillStyle=red;c.fillRect(0,0,390,195)
 function row(x,y,word,widths){
  c.save();c.translate(x,y)
  for(const [i,ch] of [...word].entries()){path(c,stencil[ch],'#fffdfa');c.translate(widths[i]+6,0)}
  c.restore()
 }
 row(146,23,'TEAM',[44,44,52,60]);row(31,102,'SPORTIA',[45,46,49,48,44,14,52])
 c.restore()
}
export function recycling(c,W,H){
 c.save();c.scale(W/990,H/116);c.fillStyle='#fffef4';c.fillRect(0,0,990,116)
 type(c,'PANTA',38,35,194,44,blue);type(c,'MERA',233,35,172,44,blue)
 type(c,'TACK FÖR ATT DU PANTAR!',516,35,444,42,blue)
 c.translate(457,58)
 for(const ink of [blue,'#ffd21e']){
  path(c,'M-23 -29A37 37 0 0 1 37 0H51L30 23L8 0H24A24 24 0 0 0 -13 -19Z',ink)
  c.rotate(Math.PI)
 }
 c.restore()
}
export function postbox(c,W,H){
 c.save();c.scale(W/800,H/290);c.fillStyle='#d5dce2';c.fillRect(0,0,800,290)
 for(let x=0;x<800;x+=400){
  type(c,'postnord',x+14,12,152,23,'#009ad0')
  type(c,'Paketbox',x+264,12,115,22,'#171e26')
 }
 path(c,'M194 87A85 85 0 0 0 194 257H370V87Z M405 176A51 51 0 1 0 507 176A51 51 0 1 0 405 176Z M733 126H594A50 50 0 0 0 594 226H733Z','#00b9e8')
 for(let x=0;x<800;x+=200)for(const y of [0,39,68,99,150,197,245,289]){
  c.fillStyle='#4d5b68';c.fillRect(x,y,200,2);c.fillRect(x,0,3,290)
  c.fillStyle='#f0f3f5';c.fillRect(x+4,y+2,196,2)
 }
 c.restore()
}

// A small, illustrated Christmas circular. The same four prints also fit
// the poster frames beneath the canopy so we only allocate each one once.
const products=[
 ['BRYGGKAFFE','Gevalia',69,95,'450 g'],
 ['JULMUST','Apotekarnes',12,90,'1,4 l + pant'],
 ['MJÖLKCHOKLAD','Marabou',24,90,'160 g'],
 ['JULSKINKA','Scan',49,90,'/kg']
]
function advert([name,brand,kr,ore,unit],i){
 return (c,W,H)=>{
  c.save();c.scale(W/320,H/480)
  c.fillStyle=gold;c.fillRect(0,0,320,480)
  cityGross(c,320,80)
  c.fillStyle=blue;c.fillRect(12,76,296,3)
  type(c,name,24,97,272,34,blue)
  c.save();c.translate(160,226);c.rotate(-.16)
  if(i===0){
   path(c,'M-49 -76H49L58 76H-58Z','#a40c17')
   path(c,'M-48 -69H49L51 -54H-48Z M-52 36H53L56 60H-55Z','#e12c23')
   path(c,'M-49 57L-42 -76H-28L-33 42Z','#ff975835')
   type(c,brand.toUpperCase(),-43,-21,86,22,'#fff9e6','bold 100px Georgia')
   type(c,'MELLANROST',-42,41,84,11,'#ffffff')
  }else if(i===1){
   path(c,'M-18 -81H18V-62C18 -41 39 -45 39 -16V67Q36 79 0 79Q-39 79 -39 67V-16C-39 -45 -18 -41 -18 -62Z','#431b0b')
   path(c,'M-18 -84H18V-72H-18Z M-39 -15H39V48H-39Z','#bc2116')
   path(c,'M-36 37Q-8 22 38 32V48H-36Z','#fff7db')
   type(c,brand,-33,-6,66,8,'#fff','italic bold 100px Georgia')
   type(c,'Julmust',-33,9,66,14,'#fff','italic bold 100px Georgia')
   c.fillStyle='#ffedb530';c.fillRect(-31,-22,9,84)
  }else if(i===2){
   c.rotate(-.29);c.fillStyle='#784421';c.fillRect(-85,-43,183,94)
   c.fillStyle='#ffab0b';c.fillRect(-96,-46,192,92)
   c.fillStyle='#ffd846';c.fillRect(-90,-42,180,72)
   type(c,brand,-81,-27,154,31,'#ac170d','italic bold 100px Georgia')
   type(c,'Mjölkchoklad',-63,14,126,14,'#703212')
  }else{
   path(c,'M-96 40Q-109 -44 -29 -54Q95 -75 98 18Q83 77 -37 63Z','#a54c33')
   path(c,'M-96 40Q-108 -36 -35 -42Q14 -36 2 34Q-15 83 -96 40Z','#efa384')
   path(c,'M-97 37Q-103 -15 -63 -28Q-18 -48 -10 3Q-7 52 -54 48Z','#df756a')
   c.fillStyle='#b01623';c.fillRect(8,-31,68,61)
   type(c,brand,13,-12,58,18,'#fff')
  }
  c.restore()
  path(c,'M0 316L320 292V480H0Z','#c71722')
  type(c,String(kr),24,344,170,114,'#fff')
  type(c,String(ore),207,336,81,52,'#fff')
  type(c,unit,207,414,85,21,'#fff5df')
  c.restore()
 }
}
export const offers=products.map(advert)
