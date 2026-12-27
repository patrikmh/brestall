// Stable garage IDs. Measure at the unladen sill, in metres from axle midpoint.
// Catalogue dimensions and the estimated coachwork datums are documented in
// docs/vinterbilar.md. The tyre inscription and wheel mesh use the same size.
export const winterOrder=[1036,1089,360,1201,1300,1079,2026,1083,960]
function car(name,kind,year,paint,km,dimensions,tyres,shape,tip,manners){
 const [length,width,height,base,frontTrack,rearTrack]=dimensions.map(n=>n/1000)
 const [section,aspect,inches]=tyres,tyre=section/1000,rolling=inches*.0127+tyre*aspect/100
 // Use the published front overhang rather than a guessed distance
 // from the axle midpoint. The shell, lights and collision hull all use
 // the same nose datum. See docs/karossmatt.md for trim differences.
 const [overhang,bPost,sill,header,arch]=shape.map(n=>n/1000)
 const nose=base/2+overhang
 return {name,kind,year,paint,km,length,width,height,base,frontTrack,rearTrack,tyre,rolling,inches,
  size:section+'/'+aspect+' R'+inches,nose,bPost,opening:[sill,header],arch,tip,manners,fwd:false}
}
export const winterModels={
 1036:car('BMW 325i E36','Sedan',1993,5,218325,[4433,1698,1393,2700,1408,1421],[205,60,15],[747,345,882,1328,355],
  'Låt sexan varva upp på tvåan. Håll jämnt pådrag och minska gasen en aning när vinkeln ökar.',
  ['Varvvillig sexa, följsam i sladd','Laddtrycket skjuter ut bakänden','Små gasrörelser räcker']),
 1089:car('Ford Sierra 2.0i','Halvkombi',1989,0,193289,[4425,1694,1407,2608,1452,1468],[185,65,14],[801,294,874,1344,344],
  'Släpp upp gasen kort när du styr in. Fånga upp med mjukt pådrag så att bakvagnen hinner sätta sig.',
  ['Mjuk bakvagn, svarar på gasuppsläpp','Håll jämn gas genom svängen','Styr emot tidigt när turbon tar']),
 360:car('Volvo 360 GLT','Tredörrars',1986,3,156360,[4320,1660,1392,2400,1380,1405],[175,65,14],[944,466,870,1322,336],
  'Den korta hjulbasen gör riktningsbyten snabba. Håll kvar lite gas och räta upp ratten tidigt.',
  ['Kort, växellådan bak ger bra fäste','Kvick vid riktningsbyten','Korta gasstötar, snabba kast']),
 1201:car('Mercedes-Benz 190 E','Sedan',1990,10,210190,[4448,1690,1375,2665,1441,1421],[185,65,15],[768,326,862,1303,352],
  'Ta med fart in i svängen. Låt bilen börja rotera innan du gasar på igen.',
  ['Lugn bakvagn, trivs i långa bågar','Stadig även med lite laddtryck','Behåll farten mellan svängarna']),
 1300:car('Opel Omega 3000 24V','Sedan',1991,6,188300,[4742,1772,1425,2730,1462,1484],[205,65,15],[908,312,900,1363,370],
  'Ge sexan lite plats. Lätta på gasen i god tid innan du vill byta riktning.',
  ['Stark sexa, tung i snabba byten','Kraftigt pådrag på mellanvarv','Långa sladdar med små rattutslag']),
 1079:car('Opel Ascona B','Tvådörrars',1979,9,172079,[4321,1670,1380,2518,1380,1375],[185,70,13],[738,525,873,1320,342],
  'Styr in med ett litet gasuppsläpp. Var snabb med ratten när den lätta bakänden släpper.',
  ['Lätt och livlig med stel bakaxel','Liten bil med snabb respons','Styr emot redan vid gaspådrag']),
 2026:car('Tesla Model Y','Crossover',2026,4,1026,[4794,1920,1621,2890,1655,1655],[235,55,18],[893,320,1020,1560,411],
  'Antispinn reglerar gasen. Släpp pedalen för att återvinna energi. Blått visar drivning och grönt visar återvinning. Håll HAND eller mellanslag för att nödbromsa med alla fyra hjulen.',
  ['Direktdrift, antispinn och antisladd','Två motorer, drar ur kurvan','Rappare styrning, mer kraft bak']),
 1083:car('Ford Granada 2.8i','Sedan',1983,11,231283,[4767,1800,1416,2769,1515,1532],[195,70,14],[880,298,893,1357,365],
  'Börja svänga tidigt och låt vikten flytta sig. Håll sexan på jämn gas genom långa svängar.',
  ['Mjuk fjädring och långa pendlingar','Stort vrid, ta ut svängarna','Fånga pendeln innan den vänder']),
 960:car('Volvo 960 3.0','Sedan',1996,14,286960,[4871,1750,1420,2770,1500,1520],[195,65,15],[992,257,885,1355,364],
  'Låt automaten dra igång sexan innan du ställer ut bakänden. Ge den långa bilen tid att räta upp sig.',
  ['Mjuk automat, stadig i bred sladd','Laddtryck efter nedväxling','Styr emot mjukt och tidigt'])
}
