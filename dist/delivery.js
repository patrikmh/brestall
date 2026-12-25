import {cityGross} from './retail.js'

// Hand-drawn shop signs and liveries. Each painter has one native coordinate
// system. Keep its identity stable so the whole fleet shares one set of decals.
function artwork(w,h,draw){
 return (c,W,H)=>{
  c.save()
  c.scale(W/w,H/h)
  const shape=(d,ink)=>{
   c.fillStyle=ink
   c.fill(new Path2D(d),'evenodd')
  }
  const oval=(x,y,a,b,ink)=>{
   c.fillStyle=ink
   c.beginPath()
   c.ellipse(x,y,a,b,0,0,2*Math.PI)
   c.fill()
  }
  draw(c,shape,oval)
  c.restore()
 }
}

export const sibylla=artwork(240,110,(c,shape,oval)=>{
 // Enamel outline, linked script and blue dot on the i.
 const edge=new Path2D('M5 87V50H10Q-1 20 18 4H46L49 6Q59 2 67 6L70 4H95V28H135V11Q135 4 142 4H185Q193 4 193 13V29Q212 25 220 29Q226 31 226 38V47C245 56 236 91 215 91Q205 91 201 87Q193 93 183 87Q175 94 163 87Q156 93 149 88L145 100Q144 106 138 106H113V87Q100 93 90 87Q75 94 65 87Q55 94 45 87Q25 95 5 87Z')
 c.fillStyle='#fffcf4';c.fill(edge)
 c.strokeStyle='#191819';c.lineWidth=3.5;c.lineJoin='round';c.stroke(edge)
 const red='#e00615'
 shape('M20 14H43Q27 29 40 46C59 73 39 85 16 79V61Q25 69 30 63Q32 60 25 51Q9 29 20 14',red)
 oval(58,23,10,10,'#005da7')
 shape('M50 37H65V63Q65 71 71 65V14H86V39Q104 33 104 52V65C104 85 82 84 74 75Q67 84 57 79Q50 76 50 68ZM86 48V65Q91 74 91 60V51Q91 45 86 48',red)
 shape('M107 37H122V64Q123 70 127 66V37H141V83Q141 98 127 97V77Q108 85 107 68Z',red)
 for(const x of [145,165]){
  c.save();c.translate(x,0)
  shape('M0 14H15V64Q15 70 21 65L21 74Q16 84 7 79Q0 77 0 66Z',red)
  c.restore()
 }
 shape('M214 37V65Q220 72 220 57C230 70 221 88 206 77Q188 87 184 69Q179 36 201 37ZM201 47Q194 44 196 65Q196 70 201 67Z',red)
})

export const meal=artwork(128,184,(c,shape,oval)=>{
 const text=(word,size,y,ink)=>{
  c.fillStyle=ink;c.font='900 '+size+'px Arial';c.textAlign='center'
  c.fillText(word,64,y,116)
 }
 const shade=c.createLinearGradient(0,0,0,184)
 shade.addColorStop(0,'#e91420');shade.addColorStop(1,'#850314')
 c.fillStyle=shade;c.fillRect(0,0,128,184)
 text('SUPER',26,28,'#ffe472');text('MEAL',32,55,'#fff6dd')
 oval(64,143,54,9,'#630915')
 oval(64,132,50,13,'#eba14c')
 oval(64,120,52,15,'#602714')
 shape('M8 109L62 99L122 109L94 128L61 116L29 125Z','#ffd140')
 oval(64,107,54,10,'#ff4328')
 for(let i=0;i<8;i++)oval(14+i*14,100+(i%2)*4,9,7,'#75a631')
 const bun=c.createLinearGradient(0,65,0,99)
 bun.addColorStop(0,'#ffdc8c');bun.addColorStop(.64,'#df761f');bun.addColorStop(1,'#ffbc54')
 shape('M11 96C11 53 117 53 117 96Q64 103 11 96',bun)
 for(let i=1;i<17;i++)oval(26+(i*19)%78,75+(i*7)%16,2,1,'#fff5b0')
 text('150 g',19,172,'#fff6dd')
})

const dhl=artwork(224,40,(c,shape)=>{
 const red='#d40511'
 shape('M32 14L39 4H83Q99 4 89 21H66L70 15Q71 14 69 14Z M28 35L41 17H62L56 25H88Q82 35 67 35Z',red)
 shape('M93 22L106 4H126L119 14H128L135 4H155L142 22Z M84 35L91 25H112L105 35Z M113 35L120 25H140L133 35Z M146 22L159 4H181L168 22Z M144 25H191L184 35H148Q137 35 144 25',red)
 for(let i=0;i<3;i++){
  c.fillStyle=red;c.fillRect(1,25+i*4,33-i*3,2);c.fillRect(194-i*3,25+i*4,29+i*3,2)
 }
})
const dsv=artwork(166,52,(c,shape)=>{
 shape('M2 12V6Q2 2 6 2H36Q46 2 53 10Q57 2 67 2H105Q115 2 118 9L132 38L149 2H164L143 46Q141 50 137 50H126Q122 50 120 46L105 15Q104 12 100 12H72C66 12 66 20 72 20H90C111 20 111 50 92 50H65Q62 50 62 47V39H86C92 39 92 31 86 31H68Q61 31 57 28Q55 50 31 50H2V20H14Q18 20 18 24V39H29C46 39 46 12 30 12Z','#0a2454')
})
const postNord=artwork(209,42,(c,shape,oval)=>{
 const ink='#ffffff'
 c.fillStyle=ink
 for(const x of [30,130]){
  oval(x+14,21,14.4,13.3,ink)
  // Punch out a round counter without assuming a background colour.
  c.globalCompositeOperation='destination-out'
  oval(x+14,21,6,6,ink)
  c.globalCompositeOperation='source-over'
 }
 const p='M2 40V8H10V11C16 4 30 8 30 21C30 34 17 38 11 31V40Z M11 21C11 29 21 29 21 21C21 13 11 13 11 21Z'
 shape(p,ink)
 c.save();c.translate(209,42);c.rotate(Math.PI);shape(p,ink);c.restore()
 shape('M80 9L79 15Q65 12 69 17Q84 18 82 27Q81 37 59 33L60 26Q74 30 73 26Q73 25 66 24Q56 22 60 13Q63 5 80 9Z M85 4H94V9H102L100 16H94V34H85Z M104 34V8H112V11Q128 2 129 19V34H120V20Q120 12 113 17V34Z M160 34V8H168V11Q174 6 180 9L178 17Q172 14 169 19V34Z',ink)
})
const arla=artwork(160,110,(c,shape,oval)=>{
 oval(80,67,79,42,'white')
 oval(80,67,77,40,'#00a437')
 const green=c.createRadialGradient(80,52,2,80,54,57)
 green.addColorStop(0,'#00a635');green.addColorStop(1,'#005415')
 oval(80,66,69,34,green)
 shape('M26 84Q33 61 47 45L53 44L60 80Q53 84 51 74H38L34 83Z M40 68H51L49 54Z M65 82L68 55H74L75 61Q80 52 86 55L84 64Q74 60 73 82Z M86 82L93 42H100L94 82Z M129 56L125 82H119L118 77Q100 93 101 73Q103 50 129 56Z M121 61Q111 59 109 71C108 82 120 75 121 61Z','white')
 const yellow=c.createLinearGradient(60,4,91,49)
 yellow.addColorStop(0,'#f9a700');yellow.addColorStop(1,'#ffdd34')
 const petals=new Path2D('M79 22Q66 27 69 37Q64 45 54 38Q48 33 51 23L61 25Q45 21 58 8Q75 -7 79 22Z M81 22Q86 15 80 7Q76 -1 90 2Q101 5 97 15Q108 6 104 19Q97 38 81 22Z M79 29Q98 39 82 47Q66 54 73 39Z')
 c.strokeStyle='white';c.lineWidth=4;c.lineJoin='round';c.stroke(petals)
 c.fillStyle=yellow;c.fill(petals)
})

// One entry per parked vehicle in site.trucks. Both halves of a road train
// use the same paint and mark. The aspect is also used for the rear doors.
const post={cab:0x008ed0,box:0x009fd6,draw:postNord,aspect:5},
 express={cab:0xffcb00,box:0xffcb00,draw:dhl,aspect:5.6},
 haul={cab:0xf0f0ef,box:0xeef1f4,draw:dsv,aspect:3.2},
 market={cab:0x154d92,box:0xffdc32,draw:cityGross,aspect:3.9},
 dairy={cab:0xf0efea,box:0xc2cbce,draw:arla,aspect:1.46}
export const freight=[post,express,haul,market,post,express,dairy,market,haul]

export const trolleySign=artwork(1024,115,(c,shape,oval)=>{
 c.fillStyle='#103a79';c.fillRect(0,0,1024,115)
 c.save();cityGross(c,414,106);c.restore()
 const yellow='#ffcc22'
 c.fillStyle=yellow;c.fillRect(0,106,1024,9)
 c.strokeStyle=yellow;c.lineJoin='round';c.lineWidth=6
 c.stroke(new Path2D('M439 22H454L473 72H521M461 34H531L521 59H468'))
 for(const u of [478,512])oval(u,85,6,6,yellow)
 c.font='900 58px Arial';c.fillStyle='#fff9eb';c.textAlign='left';c.fillText('KUNDVAGNAR',552,74,447)
})
export const pennants=[0,1].map(n=>artwork(192,512,c=>{
 c.fillStyle=n?'#ffdc32':'#123f87';c.fillRect(0,0,192,512)
 c.fillStyle=n?'#123f87':'#ffcd21';c.fillRect(6,0,5,512);c.fillRect(181,0,5,512)
 c.translate(33,502);c.rotate(-Math.PI/2)
 cityGross(c,492,126)
}))
