// Nominal dimensions in metres. Ride height and tyre radii are tuned
// for the snow surface, with both axles centred around the origin.
// Nose is measured from the axle midpoint. FIA 5534/5512 for the
// facelift P80 shells and Swiss type sheets 1V5078/1V5079 for the 940.
const p80={fwd:true,base:2.664,width:1.761,nose:2.314,frontTrack:1.52,rearTrack:1.47,rolling:.31,year:1995,engine:'B5254',bPost:.28,tyre:.205}
const nine={fwd:false,base:2.77,width:1.75,frontTrack:1.471,rearTrack:1.46,rolling:.317,year:1995,engine:'B230',bPost:.242,tyre:.195}
export const nineties={
 940:{...nine,nose:2.378,length:4.871,height:1.41,opening:[.889,1.36],paint:14,km:276940,
  tip:'Styr in och ge ett kort gaspådrag. Fånga bakänden med lite motstyrning och håll sedan jämn gas.'},
 945:{...nine,nose:2.377,length:4.844,height:1.435,opening:[.889,1.385],paint:13,km:352945,
  tip:'Den tunga kombin behöver lite fart in i svängen. Styr emot tidigt och låt bakänden pendla tillbaka.'},
 850:{...p80,length:4.672,height:1.415,opening:[.946,1.365],paint:15,km:189850,
  tip:'Lätta på gasen när du styr in. Dra handbromsen kort och ge lite gas när du släpper den så att framhjulen drar bilen ur sladden.'},
 855:{...p80,length:4.720,height:1.445,opening:[.946,1.395],paint:12,km:246855,
  tip:'Sväng in och dra handbromsen kort. Släpp när bakänden börjar rotera. Styr mot utgången och låt framhjulen dra kombin rak.'}
}

// Volvo accessory catalogue, Adhara 6×15 and Columba 6.5×16.
// The tyre mesh is scaled for the rolling radius. Undo that scale for the
// metalwork so the 16-inch bead seat stays 406.4 mm across on both axles.
export function alloyWheel({T,fwd,s,wheel,loft,tor,rim,bright,mould,std,mesh,cyl,canvas,gpu,rear=false}){
 const {sin,cos,PI}=Math
 const k=1/wheel.scale.y,depth=1/wheel.scale.x
 const face=std(fwd?0x8c9298:0xbfc4c7,.31,.52,{side:T.DoubleSide})
 const recess=std(0x303337,.46,.24,{side:T.DoubleSide}),disc=std(0x646565,.43,.48)
 const lip=(fwd?.2032:.1905),count=fwd?5:10
 const point=(r,a,d)=>[s*d*depth,k*r*sin(a),k*r*cos(a)]
 const ring=(profile,mat,n=gpu?40:24)=>{
  const rows=Array.from({length:n+1},(_,i)=>profile.map(([r,d])=>point(r,2*PI*i/n,d)))
  loft(wheel,s<0?rows.reverse():rows,mat)
 }
 const radius=rear?(fwd?.146:.1405):.14
 rim((lip-.005)*k,.146*depth,recess,-.057*depth)
 rim(radius*k,.016*depth,disc,.045*depth)
 if(gpu){
  tor((radius-.007)*k,.0011,recess,.053*depth)
  tor((radius-.038)*k,.0014,recess,.053*depth)
 }
 // Rolled flange, inner barrel and polished rim return.
 ring([[lip-.022,.003],[lip-.022,.055],[lip-.017,.073],[lip-.011,.084],[lip,.087],
  [lip+.004,.092],[lip+.011,.094],[lip+.013,.09],[lip+.012,.075],[lip,.071]],face)
 tor((lip+.009)*k,.0022,bright,.093*depth)
 // Profile rows give radius, sweep angle, half-width and crown depth.
 const sections=fwd?
  [[.058,-.04,.628,.084],[.074,-.028,.621,.088],[.083,-.021,.535,.092],
   [.096,0,.386,.096],[.131,.103,.261,.098],[.163,.226,.183,.095],
   [.177,.277,.175,.091],[.185,.311,.224,.088],[.192,.339,.28,.085]]:
  [[.073,0,.314,.087],[.084,0,.314,.094],[.09,0,.252,.095],
   [.099,0,.181,.094],[.128,0,.119,.092],[.158,0,.1,.087],
   [.168,0,.11,.082],[.174,0,.133,.079],[.179,0,.148,.078]]
 const profile=gpu?[[-1,.032],[-1,.015],[-.91,.007],[-.7,.002],[0,0],[.7,.002],[.91,.007],[1,.015],[1,.032]]:
  [[-1,.029],[-.87,.005],[0,0],[.87,.005],[1,.029]]
 for(let i=0;i<count;i++){
  const angle=i*2*PI/count
  const rows=sections.map(([r,b,w,d])=>profile.map(([u,drop])=>point(r,angle+b+u*w,d-drop)))
  loft(wheel,s<0?rows.reverse():rows,face)
 }
 if(fwd){
  rim(.077*k,.026*depth,face,.071*depth)
  // Recesses have their own bevel and a smaller exposed hex head.
  for(let i=0;i<5;i++){
   const a=PI*(2*i+1)/5, y=k*.054*sin(a),z=k*.054*cos(a)
   const boss=(r,d,h,m,n)=>{const bolt=cyl(wheel,s*d*depth,y,z,r*k,h*depth,m,n);bolt.rotation.z=PI/2;return bolt}
   boss(.016,.084,.006,recess,14)
   boss(.011,.087,.005,mould,12)
   boss(.0095,.09,.005,disc,6).rotation.x=i*.44
  }
  rim(.033*k,.009*depth,mould,.086*depth)
 }else{
  rim(.073*k,.017*depth,recess,.079*depth)
  rim(.069*k,.012*depth,face,.084*depth)
  tor(.069*k,.0017,mould,.089*depth)
 }
 // Period circular centre cap. The 940's silver cover hides the five nuts.
 if(canvas){
  const cap=canvas(192,192,(c,w,h)=>{
   const tone=fwd?'#dce1e0':'#202327'
   c.fillStyle=fwd?'#212630':'#bfc4c7';c.fillRect(0,0,w,h)
   c.strokeStyle=tone
   for(const r of [78,84]){c.beginPath();c.arc(96,96,r,0,2*PI);c.lineWidth=3;c.stroke()}
   c.fillRect(0,72,192,48);c.fillStyle=tone
   c.font='900 48px Georgia, serif';c.textAlign='center';c.fillText('VOLVO',96,112,168)
  })
  const r=(fwd?.03:.041)*k
  const badge=mesh(wheel,new T.CircleGeometry(r,24),std(0xffffff,.37,.31,{map:cap}),s*.091*depth,0,0)
  badge.rotation.y=s*PI/2
 }
 const a=fwd?-.31:PI/10
 const stem=cyl(wheel,...point(lip-.018,a,.078),.004,.022,mould,8)
 stem.rotation.z=PI/2
}
