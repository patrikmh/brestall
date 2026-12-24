# Karossritningar för Volvo 940, 945, 850 och 855

[Jämför stolpar och sidorutor i samma skala](volvo-stolpar-v34.webp) · [Visa alla fyra i tre vyer](volvo-v34.webp) · [Granska fronterna](volvo-fronter-v33.webp)

## Lutning i spelmodellerna

Vinklarna är uppmätta i de färdiga 3D-modellerna. De är avrundade till hela grader från lodlinjen. Riktningen anger åt vilket håll den övre mätpunkten förskjuts. Den sista kolumnen följer sedanens lilla fasta ruta eller kombins D-stolpe.

| Modell | A · bakåt | B · bakåt | C · framåt | Sista rutkanten · framåt |
|---|---:|---:|---:|---:|
| 940 | 53° | 12° | 11° | 41° |
| 945 | 53° | 11° | 10° | 21° |
| 850 | 55° | 8° | 13° | 45° |
| 855 | 55° | 8° | 12° | 9° |

### Så mäts profilen

[Profiltestet](../tests/pillarProfile.mjs) skär varje sidoglas vid 1 025 och 1 245 mm över marken. Vid A-stolpen används framkanten av framdörrens glas. För B och C tas mittpunkten mellan två angränsande sidorutor. För sista rutkanten används bakkanten på det fasta sidoglaset. Den smala delningslisten i bakdörrarna på 940 och 945 ingår inte bland stolparna.

För varje mätpunkt delas förskjutningen i längsled med höjdskillnaden 220 mm. Vinkeln fås med arctan. På 855 förskjuts sista rutans bakkant ungefär 35 mm framåt. Det motsvarar 9° från lodlinjen. I föregående version var förskjutningen cirka 82 mm, vilket gav 20°. På 945 ändrades samma vinkel från 14° till 21°.

Dessa linjer beskriver den synliga sidoprofilen. Fabriksritningarna anger inga exakta stolpvinklar. En stolpes tvärsnitt, plåtens inåtlutning och vindrutans välvning kan inte utläsas ur samma sidovy. [Karosstesterna](../tests/classicBodywork.mjs) jämför båda sidor i båda grafiklägena. Testgränserna för avlästa riktvärden är 3,5° och 46 mm. De är valda för att upptäcka ändringar i spelet och säger inget om Volvos tillverkningstoleranser.

## Måttsatta profiler och vyer ovanifrån

| Modell | Volvos underlag | Detaljer att jämföra |
|---|---|---|
| 940 sedan och 945 kombi | [940, nederländsk broschyr 1993, PDF-sida 23](https://autocatalogarchive.com/wp-content/uploads/2019/07/Volvo-940-1993-NL.pdf#page=23) och [940 Polar 1995, PDF-sida 41](https://autocatalogarchive.com/wp-content/uploads/2019/07/Volvo-940-1995-NL.pdf#page=41) | Vänster kolumn visar sedanens bakruta och bagagelucka. Höger kolumn visar kombins takbåge och baklucka. Planvyerna visar hur karossen smalnar av i ändarna. |
| 850 sedan och 855 kombi | [850 Turbo, brittiskt pressmaterial 1993, PDF-sida 13](https://volvoclub.org.uk/press/pdf/presskits/850T5PressKit1993.pdf#page=13) | Jämför vindrutans fot, takets rundning och övergången till bakrutan i de båda profilerna. |
| 855 kombi | [850 Estate, brittiskt pressmaterial 1993, PDF-sida 39](https://www.volvovic.org.au/wp-content/uploads/2014/05/850_Estate_Press_Kit_1993.pdf#page=39) | Förstorad sidovy och planvy. Följ dörrarnas överkant, den fasta lastrutans form och bakluckans välvning. |

### Kontrollpunkter för sidovyn

Utgå från [verkstadsbladens mått i millimeter](volvo-referenser-v33.md#mått-för-modellering). Broschyrerna avrundar till centimeter. Verkstadsbladet för 700/900 visar en 740 sedan som måttexempel. Använd 940-broschyrens konturer för 940 och 945.

Tabellen visar **uppskattade längdlägen i meter** avlästa i ritningarna. Noll ligger mitt mellan axlarna och positiv riktning är bakåt. Med fronten åt vänster mäts avståndet i bilden från axlarnas mittpunkt till detaljen. Multiplicera det med verklig hjulbas och dela med avståndet mellan hjulnaven i samma bild.

| Modell | Vindrutans fot | Vindrutans överkant | Takets bakkant | Bakre mätpunkt |
|---|---:|---:|---:|---:|
| 940 | −0,87 | −0,28 | +1,21 | +1,75 |
| 945 | −0,87 | −0,25 | +2,21 | +2,38 |
| 850 | −0,96 | −0,29 | +1,14 | +1,70 |
| 855 | −0,97 | −0,27 | +2,06 | +2,25 |

Den bakre mätpunkten är mötet mellan bakruta och bagagelucka på sedanen. På kombin används bakluckans ytterkant i höjd med sidorutornas nederkant. Avrundade övergångar, linjetjocklek och skanning gör att lägena kan avvika flera centimeter.

På [en fotograferad 945 i profil](https://d1d5up1bxajdjs.cloudfront.net/1800x1199/object/Y5XNozlLdr8xROCvVUsEpHaIij41JKBg.JPG) ligger B-stolpens mitt ungefär +0,25 m vid fönsterlisten och +0,31 m vid taket. Fotot är en extra kontroll av stolpens lutning.

Som komplettering finns [850 sedan fotograferad från sidan](https://s.auto.drom.ru/i24274/c/photos/fullsize/volvo/850/volvo_850_1096257.jpg), [855 i fyra vyer](https://drawingdatabase.com/wp-content/uploads/2015/01/volvo-850-estate-1994.png) och [945 med tydlig bakre dörrbåge](https://www1.garaget.org/archive/59/58590/418528/418528-3939000.jpg). Fotoperspektiv, hjul och fjädring kan påverka en jämförelse.

## Sprängskisser över tak och dörröppningar

Classic Volvo Restoration återger skisserna från Volvo Genuine Parts. I [Volvos svenska reservdelskatalog för 850](https://weblisher.textalk.se/gcp/20160129-023/paper.pdf) börjar grupp 81, karosseristomme, på sidan 773 och grupp 83, dörrar och luckor, på sidan 807. Skisserna visar vilka plåtar som bildar en öppning. Avstånden mellan isärtagna delar saknar måttskala.

| Modell | Karossida | Tak och anslutningar |
|---|---|---|
| 940 | [PV 811 67048](https://classicvolvorestoration.de/explosionszeichnungen-volvo/940_960/67048) visar dörröppningarna och det lilla fasta glaset bakom bakdörren. | [PV 811 67038](https://classicvolvorestoration.de/explosionszeichnungen-volvo/940_960/67038) visar takplåt, tvärbalkar och hatthylla. |
| 945 | [PV 811 57886](https://classicvolvorestoration.de/explosionszeichnungen-volvo/940_960/57886) visar bakdörrens båge, hjulhus och lastruta. | [PV 811 67040](https://classicvolvorestoration.de/explosionszeichnungen-volvo/940_960/67040) visar det förlängda taket och bakre tvärbalken. |
| 850 | [PV 810 69627](https://classicvolvorestoration.com/exploded-diagrams-volvo/850/69627) visar A- och B-stolpar, bakre sidoruta och bagageöppning. | [VolvoPartsGiant, takdelar 1995](https://www.volvopartsgiant.com/parts-list/1995-volvo-850/body-hardware/roof-components) visar sedantakets sidobalk och anslutning till vindrutan. |
| 855 | [PV 810 68780](https://classicvolvorestoration.com/exploded-diagrams-volvo/850/68780) visar bakdörrens utskärning, lastrutans ram och hela bakluckeöppningen. | [Volvos pressmaterial om 850 Estate](https://www.volvoclub.org.uk/press/pdf/presskits/850EstatePressKit1993.pdf) beskriver hur taket lasersvetsas mot den pressade karossidan. |

En exakt kontroll av alla krökningar kräver uppmätta tvärsnitt eller originalets tredimensionella ytdata. Måttskisserna och reservdelsbilderna räcker till att jämföra silhuetter, proportioner och skarvar.

## Äldre bilar som jämförelse

- [PV544 med B18, PDF-sida 11](https://www.solhem9.se/Broschyrbank_ovrigt_2013/Volvo_PV_544.pdf#page=11)
- [144 i 140-broschyren, PDF-sida 19](https://www.240.se/litteratur/RSP50058.pdf#page=19) och [145, PDF-sida 6](https://www.240.se/litteratur/RSP50154_2.pdf#page=6)
- [244 och 245, verkstadsblad med tre vyer, PDF-sida 8](https://www.240.se/litteratur/tp30176_6.pdf#page=8)
- [744 och 745, verkstadsblad med måttabell, PDF-sida 12](https://volvoclub.org.uk/tech/data/700-900DataSheet91_94-Sec0.pdf#page=12)
