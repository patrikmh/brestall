# Drivlinor i Bre’ställ v46

Varje bil i garaget har en vald förebild. Motorer och växellådor varierade med marknad, årsmodell och utrustning. I tabellen står motorns effekt i metriska hästkrafter och vridmomentet vid vevaxeln. Vikten är spelets körklara massa med en förare på 75 kg. Underlagen för vikt och axellast skiljer sig åt mellan länder. Här används avrundade typvärden.

## Original

| Bil | Referens | Motor | hk vid r/min | Nm vid r/min | Växellåda | Slutväxel | kg | Framaxel |
| --- | --- | --- | ---: | ---: | --- | ---: | ---: | ---: |
| PV544 | 1964 Special | B18A | 68 vid 4 500 | 132 vid 2 600 | M40 | 4,10 | 1 085 | 54 % |
| 144 | 1971 De Luxe | B20A | 82 vid 4 700 | 157 vid 2 300 | BW35 | 4,10 | 1 295 | 51 % |
| 145 | 1971 De Luxe | B20A | 82 vid 4 700 | 157 vid 2 300 | BW35 | 4,10 | 1 350 | 48 % |
| 244 | 1987 GL | B230F | 116 vid 5 400 | 185 vid 2 750 | AW70 | 3,73 | 1 422 | 53 % |
| 245 | 1987 GL | B230F | 116 vid 5 400 | 185 vid 2 750 | AW70 | 3,73 | 1 466 | 51 % |
| 744 | 1987 GLE | B230F | 116 vid 5 400 | 185 vid 2 750 | ZF 4HP22 | 3,91 | 1 414 | 56 % |
| 745 | 1987 GLE | B230F | 116 vid 5 400 | 185 vid 2 750 | AW70L | 3,91 | 1 472 | 53 % |
| 940 | 1994 GLE 2.3i | B230FB | 130 vid 5 500 | 185 vid 2 950 | AW71L | 4,10 | 1 459 | 54,7 % |
| 945 | 1994 GLE 2.3i | B230FB | 130 vid 5 500 | 185 vid 2 950 | AW71L | 4,10 | 1 500 | 52,3 % |
| 850 | 1994 GLT 20V | B5254F | 170 vid 6 200 | 220 vid 3 300 | AW50-42 | 2,74 | 1 440 | 60 % |
| 855 | 1994 GLT 20V | B5254F | 170 vid 6 200 | 220 vid 3 300 | AW50-42 | 2,74 | 1 493 | 60 % |

PV:n har fyra manuella utväxlingar. Spelet sköter kopplingen och växlar åt dig. 140-serien har tre automatväxlar. De övriga har fyra automatväxlar. På 850 och 855 driver framhjulen. De andra nio driver på bakhjulen.

## Diesel

| Bil | Motor | hk vid r/min | Nm vid r/min | Växellåda | Slutväxel | kg | Framaxel |
| --- | --- | ---: | ---: | --- | ---: | ---: | ---: |
| 244 GL D6 | D24 1985 | 82 vid 4 800 | 140 vid 2 800 | M46 | 3,54 | 1 462 | 55,5 % |
| 245 GL D6 | D24 1985 | 82 vid 4 800 | 140 vid 2 800 | M46 | 3,54 | 1 506 | 53,5 % |

Den raka sexan kom från Volkswagen och såldes i 240 i Sverige från 1979. Lådan har fyra växlar och överväxel, och spelet sköter kopplingen. Motorn saknar turbo, och pumpen stryper bränslet strax över 4 800 varv. Den röda delen på varvräknaren börjar därför vid 5 000.

## Turbo och Busbygge

| Bil | Motor | hk vid r/min | Nm vid r/min | Växellåda | Slutväxel | kg sedan / kombi |
| --- | --- | ---: | ---: | --- | ---: | ---: |
| 744 / 745 | B230FT 1987 | 162 vid 5 300 | 254 vid 2 900 | AW71 | 3,73 | 1 452 / 1 504 |
| 940 / 945 | B230FT 1994 | 165 vid 4 800 | 264 vid 3 450 | AW71 | 3,73 | 1 479 / 1 520 |
| 850 / 855 | B5234T T-5 | 225 vid 5 200 | 300 vid 2 000–5 200 | AW50-42 | 2,54 | 1 459 / 1 511 |

T-5 begränsar vridmomentet till cirka 259 Nm på ettan. När tvåan går i kan motorn lämna 300 Nm. Volvos tabell anger både 225 hk vid 5 200 varv och 300 Nm ända till 5 200 varv. Siffrorna är avrundade. Spelet följer momentplatån, vilket ger 163,4 kW vid 5 200 varv. Vänddiametern växer från 10,2 till 10,6 meter med T-5.

På PV544, 144, 145, 244 och 245 är Turbo ett tänkt eftermonterat turbokit på den valda originalmotorn. Busbygge är ett fiktivt bygge för alla elva bilar. Båda använder grundbilens låda och slutväxel. Vridmomentet vid fullt laddtryck blir 1,42 respektive 1,94 gånger grundmotorns. Dessa byggen saknar verifierade bänkvärden och får därför inga effektsiffror i garaget.

## Så påverkar siffrorna körningen

1. Motorns varvtal bestämmer vridmomentet. Mellan kända punkter interpolerar spelet och begränsar effekten till märkdata. Turbon behöver tid för att bygga laddtryck.
2. Växel, slutväxel, momentomvandlare och förluster ger vridmomentet vid hjulen. Hjulens rullradie omvandlar det till kraft. Trögheten hos roterande delar märks mest på låga växlar.
3. Viktfördelning och lastförskjutning avgör hur mycket varje däck kan överföra på den aktuella snön eller isen. När ett drivhjul spinner ökar motorvarvet. I en kurva måste däcken samtidigt överföra kraft i sidled.
4. Motorn bromsar mer på låg växel. Automaten väger ihop gaspådrag, fordonets fart och drivhjulens varvtal. Ett kraftigt gaspådrag ger kickdown direkt, också på PV:n. Lådan håller kvar den låga växeln en dryg sekund efter ett gassläpp. Vid jämn fullgas undviker den att pendla mellan två växlar på is.
5. Vid små rattutslag används styrutväxlingen. Vid fullt rattutslag följer ytterdäcket bilens vänddiameter. Ratten i bilen gör 3,25 varv mellan ändlägena i PV:n, 4 i 140, 3,5 i 240, 740 och 940 samt 3,2 i 850.

Motorernas mellanliggande kurvpunkter, varvtalsgränser, vissa växlingspunkter och utväxlingar för motsvarande lådor, effektiv rullradie, drivlineförluster, tröghet, luftmotstånd och vintergrepp är uppskattningar. Fjädring och bromsar beskrivs i [chassin.md](chassin.md). Däckens visuella radie kan skilja sig från rullradien. Sladdhjälp och styrfilter finns kvar för spakar och tangentbord. Laddtrycksmätaren är en spelindikator. Alla 3D-modeller behåller sina tidigare karosser.

## Jämför bilarna

Kör `node tests/specifications.mjs` i projektroten. Testet håller full gas på plan packad snö med raka hjul, utan hinder, snödrivor eller vind. Det testar samtliga trim och jämför Original vid 120 och 180 fysiksteg per sekund. Nedan visas ett test vid 120 steg per sekund. Tiderna avser spelets snöbana och går inte att jämföra direkt med fabrikstider på torr asfalt.

| Original | 0–40 km/h | 0–80 km/h | 0–100 km/h |
| --- | ---: | ---: | ---: |
| PV544 | 3,59 s | 10,53 s | 17,06 s |
| 144 | 4,25 s | 12,21 s | 20,23 s |
| 145 | 4,39 s | 12,74 s | 21,46 s |
| 244 | 3,92 s | 9,80 s | 14,85 s |
| 245 | 4,16 s | 10,18 s | 15,78 s |
| 744 | 3,78 s | 9,88 s | 14,47 s |
| 745 | 3,92 s | 9,98 s | 14,93 s |
| 940 | 3,81 s | 9,47 s | 13,62 s |
| 945 | 3,86 s | 9,57 s | 13,89 s |
| 850 | 3,28 s | 7,85 s | 10,98 s |
| 855 | 3,38 s | 8,07 s | 11,38 s |
| 244 Diesel | 4,09 s | 12,92 s | 21,46 s |
| 245 Diesel | 4,20 s | 13,34 s | 23,13 s |

## Underlag och avgränsningar

- **PV544.** [Volvos verkstadshandbok B18A, s. 2–44](https://volvo1800pictures.com/document/servicemanual/servicemanual_part_2a_engine_b18a_2.pdf#page=17) ger DIN-värdena. [Svenska PV-broschyren, s. 11](https://www.solhem9.se/Broschyrbank_ovrigt_2013/Volvo_PV_544.pdf#page=11) ger styrning, mått och utväxlingar. [Volvos försäljarhandbok](https://volvo1800pictures.com/document/sales_handbook/sales_handbook.pdf#page=88) anger 1 010 kg utan förare och 3¼ rattvarv för 544 Special. Framaxelns andel är uppskattad.
- **144 och 145.** [Svenska 140-broschyren 1971, s. 18–19](https://www.240.se/litteratur/RSP50058.pdf#page=18) och [145-broschyren, s. 6](https://www.240.se/litteratur/RSP50154_2.pdf#page=6) anger motor, styrning och slutväxel. [BW35, s. 3](https://www.240.se/litteratur/tp11470.pdf#page=3) anger utväxlingar och ungefär 60 och 95 km/h vid kickdown. Vikterna utgår från mittpunkterna i [engelska broschyren 1971, s. 8](https://www.240.se/litteratur/RSP50104.pdf#page=8). Axelandelarna är uppskattade med stöd av [Volvos tekniska genomgång 1970, s. 5](https://www.240.se/litteratur/eng70.pdf#page=5).
- **244 till 745.** [Volvo Cars of North America 1987, s. 28–35](https://volvoclub.org.uk/press/pdf/presskits/1987MY-PressKit.pdf#page=28) anger motorer, växellådor, däck, vikter och balans. Spelet använder mittpunkter i viktintervallen, 3,91 på båda GLE och omräknade SAE-nettovärden i hk. [240-instruktionsboken, s. 110](https://volvotips.com/brochures/240-260/instruction-books/Volvo-240-owners-manual-USA-Canada-1987.pdf#page=110) anger 85 kW och 185 Nm. [Volvos senare B230F-diagram](https://www.240.se/litteratur/MSPV5580.pdf#page=9) ger kurvans ungefärliga form. [740-handboken](https://manualzz.com/doc/8573060/volvo-740-car-owner-s-manual) och [Volvos verkstadsdata, avsnitt 4](https://www.scribd.com/document/497984450/Volvo-940-Workshop-Manual-1990-1998) kompletterar med backväxlar, momentomvandlare och växlingspunkter.
- **244 och 245 Diesel.** [D24](https://en.wikipedia.org/wiki/Volkswagen_D24_engine) ger cylindermått, effekt och vridmoment. Utväxlingar, slutväxel och kompression kommer från svenska registreringsuppgifter för två 245 med D24 på car.info. [Svenska Wikipedia](https://sv.wikipedia.org/wiki/Volvo_240) anger 18,1 sekunder till 100 km/h och 150,6 km/h i toppfart för 244 GL D6. I spelet tar det längre tid eftersom banan är packad snö. Massa och axelandel är uppskattade från bensinbilen med en 40 kg tyngre motor längst fram. Kurvans form mellan de kända punkterna är också uppskattad.
- **940 och 945.** [Volvos motordata, grupp 20](https://volvoclub.org.uk/tech/data/700-900DataSheet91_94-Sec2a.pdf#page=1), schweiziska typintyg för [sedan](https://typenscheine.ch/de/Info/1V5078-VOLVO940) och [kombi](https://typenscheine.ch/de/Info/1V5079-VOLVO940) samt AutoWeek för [sedan](https://www.autoweek.nl/auto/9495/volvo-940-gle-2-3i/) och [kombi](https://www.autoweek.nl/auto/9502/volvo-940-estate-gle-2-3i/). Den nederländska 2.3i-automatens vikt kombineras med typintygets axelandelar och slutväxel. AW71L bygger på [Volvos 940-data](https://volvoclub.org.uk/press/pdf/presskits/1995MY-PressKit.pdf#page=26). [940 Turbo](https://www.volvoclub.org.uk/faq/FAQPDFVersions/Driveline.pdf#page=26) har 3,73. För turboversionerna används ett uppskattat vikttillägg på 20 kg.
- **850 och 855.** [Volvos T-5-presentation, s. 7–8 och 12](https://volvoclub.org.uk/press/pdf/presskits/850T5PressKit1993.pdf#page=7) innehåller motorer, vänddiameter, momentbegränsning och slutväxel. [Volvos specifikationer för 850, s. 28–29](https://volvoclub.org.uk/press/pdf/presskits/1995MY-PressKit.pdf#page=28) kompletterar styrning och växellåda. Vikterna kommer från AutoWeeks uppgifter för [GLT](https://www.autoweek.nl/auto/8414/volvo-850-glt-2-5i-20v/), [GLT kombi](https://www.autoweek.nl/auto/9488/volvo-850-glt-2-5i-20v-estate/), [T-5](https://www.autoweek.nl/auto/9481/volvo-850-t-5-2-3i-turbo-20v/) och [T-5 kombi](https://www.autoweek.nl/auto/9490/volvo-850-t-5-2-3i-20v-turbo-estate/). Spelet använder cirka 60 procent på framaxeln även för T-5.
