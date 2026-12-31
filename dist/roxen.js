// Roxen north of Linköping: one wide basin with nothing at all in the middle.
// The plain lies to the south, the fault with its woods to the north, and Berg
// with the church of Vreta kloster to the west. The real lake is ten kilometres
// long, so this is what one can see of it from the ice, drawn closer together.
// Only numbers here. What is made of them is in ammern.js and lakeside.js,
// since one lake is built in the same way as the other.
const {sin,cos,PI,hypot,abs}=Math
const round=v=>Math.round(v*100)/100
// The shoreline as a distance from the middle in every direction: a rounded
// box, with bays and points of three sizes.
const heart=[14,0],half=[446,338]
function reach(a){
 const c=cos(a),s=sin(a),box=1/((abs(c)/half[0])**3.4+(abs(s)/half[1])**3.4)**(1/3.4)
 return box-7+9*sin(3*a+.7)+6*sin(7*a+2.1)+4.2*sin(13*a+.4)+2.4*sin(29*a+1.3)
}
// A place by the shore: which way from the middle in degrees, where 0 is east
// and 90 is south, and how many metres up on land.
export const by=(deg,up=0)=>{const a=deg*PI/180,r=reach(a)+up;return [round(heart[0]+cos(a)*r),round(heart[1]+sin(a)*r)]}
export const limit=Array.from({length:132},(_,i)=>by(i*360/132))
export const isles=[]
// Nobody has ploughed anything. This only says where there is room, for the
// place where the car starts and for the tests.
export const lap=Array.from({length:28},(_,i)=>{const a=(200+i*360/28)*PI/180,k=.70+.05*sin(3*a);return [round(heart[0]+cos(a)*half[0]*k),round(heart[1]+sin(a)*half[1]*k),18]})
export const startAt=58
// The road through Berg runs down to the ice at both ends.
export const detours={berg:{name:'Berg',kind:'lane',pts:[[-392,-112,8],[-416,-114,8],[-434,-108,7],[-443,-94,6.4],[-445,-70,6],[-445,-36,6],[-444,0,6],[-440,20,6.4],[-428,34,7.4],[-408,38,8],[-388,36,8]]}}
export const closed=[{kind:'lane',pts:[[-443,-94,6],[-456,-116,5.6],[-478,-126,5.6],[-508,-130,5.6]]}]
export const yards=[[[-414,-28],[-372,-30],[-366,4],[-378,24],[-414,26]]]
const away=9000
export const halls={
 depot:[away,away,1,1,1],kiosk:[away,away,3.6,6.8,3.4],
 church:[-468,-56,12.6,5.4,8.4],tower:[-483.8,-56,3.2,3.2,15.5],rectory:[-464,-88,4.2,6.4,5.2],
 farm:[-463,-22,6.4,4.2,5.2],barn:[-470,22,9.6,4.8,5],
 cabinA:[...by(262,12),4.4,3.4,3],cabinB:[...by(283,14),4.6,3.4,3],cabinC:[...by(236,15),4.4,3.4,3],cabinD:[...by(306,15),4.6,3.6,3],
 cabinE:[...by(76,13),4.4,3.4,3],cabinF:[...by(100,14),4.6,3.4,3],cabinG:[...by(4,14),3.4,4.6,3],cabinH:[...by(338,14),3.4,4.6,3],
 boatA:[away,away,2.4,3,2.5],boatB:[away,away,2.4,3,2.5],boatC:[away,away,2.4,3,2.5]
}
export const fronts={farm:[1,0],barn:[0,1],rectory:[1,0],cabinA:[0,1],cabinB:[0,1],cabinC:[0,1],cabinD:[0,1],cabinE:[0,-1],cabinF:[0,-1],cabinG:[-1,0],cabinH:[-1,0]}
// Jetties from the shore and out, each with its boathouse behind it.
export const jetties=[[268,0+PI,9],[88,0,10],[12,PI/2,9.6]].map(([deg,a,l],i)=>{
 const [x,z]=by(deg,-.6),h=halls['boat'+'ABC'[i]];h[0]=round(x+3.2*sin(a));h[1]=round(z+3.2*cos(a));if(abs(sin(a))>.5){h[2]=3;h[3]=2.4}
 return [x,z,l,a]
})
export const camp=by(222,16)
export const stage=[-40,30]
// One who fishes in peace by the south shore, and one tent far away from him.
export const tents=[[...by(116,-46),.7,1]]
export const angler=[...by(64,-24),2.4],goat=[-398,-40,.5],gnome=[...by(214,13),.5]
export const streetLamps=[[-440.6,-82,-1,0],[-440.6,-48,-1,0],[-440.4,-12,-1,0]]
export const trucks=[]
export const fences=[[-451,-78,-451,-66],[-451,-44,-451,-32],[-452,8,-452,16]]
export const mooseSpots=[[...by(250,11),.2],[...by(320,12),.8],[...by(24,12),2.9],[...by(130,12),1.4],[...by(290,12),.4]]
export const hares=[[...by(205,-22),.6],[...by(275,-30),1.2],[...by(340,-34),2],[...by(50,-26),-1],[...by(110,-20),2.4]]
export const heaps=[[-418,-32,3.6,2.6,1.6],[-417,30,3.4,2.4,1.5],[-370,-33,2.6,2.4,1.3],[-496,-129.4,4,3,1.6]]
// The ice has pushed itself up in one place only, off the north-eastern point.
export const ridges=[[by(312,-34),by(318,-40),by(324,-33)]]
export const villages=[[-462,-40,90]]
export const men=[[-406,-18,1.4,0,1],[-407,-14.6,1.7,2,.7],[-300,-120,.4,1,1.05],[-120,150,2.2,3,1.1],[60,-170,-.6,4,1],[230,90,1.9,0,1.08],[330,-120,-2.2,2,1],[20,210,.2,1,.96],[-240,130,2.7,3,1.04],[150,-30,.9,4,1.02]]
export const zones=grid=>[{name:'Berg',at:grid},{name:'Mitt på sjön',at:[20,0,-1.2]},{name:'Norra stranden',at:[...by(270,-60),-1.4]},{name:'Österviken',at:[...by(0,-70),1.5]}]
// Parked by the ice at Berg.
export const fleet=[
 {at:[-404,-4,1.5],model:'estate',name:'FALKA|2.5 T',colour:0x16304c,metallic:.8,number:'JDN 497',dirt:.65,frost:.35,snow:.5,cover:'swept',askew:.03},
 {at:[-404.4,1.4,1.62],model:'cross',name:'RIMNER|4×4',colour:0x8298a8,metallic:.8,number:'ATJ 07B',dirt:.8,frost:.05,snow:.1,awake:1},
 {at:[-404,7,1.56],model:'van',name:'KARGA|320',side:'VINTERHJÄLPEN|SNÖRÖJNING · SANDNING · TAKSKOTTNING',colour:0xdfe2e0,number:'KRT 21L',dirt:.95,frost:.3,snow:.5,cover:'swept'},
 {at:[-403.8,14,1.5],model:'saloon',name:'VIKA|1.8 GLi',colour:0x1f3a2c,metallic:.4,number:'BSE 85P',dirt:.75,frost:.5,snow:.6,cover:'swept'}]
