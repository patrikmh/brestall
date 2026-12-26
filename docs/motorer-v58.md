# Drivlinor och accelerationsprov i version 58

Spelet beräknar dragkraft från motorns momentkurva, växel, slutväxel, förluster, hjulradie och roterande massa. Däckens grepp och viktöverföringen avgör sedan hur mycket kraft som når marken. Tiderna nedan används för att kontrollera utfallet. Inga tidtabeller styr hastigheten i spelet.

## Tesla Model Y Standard med bakhjulsdrift

[Teslas svenska instruktionsbok](https://www.tesla.com/ownersmanual/modely/sv_se/GUID-E414862C-CFA1-4A0B-9548-BE21C32CAA58.html) anger en synkronmotor bak, fast reduktion 9:1, 2,4 rattvarv mellan ändlägena och 12,13 m vänddiameter för grundmodellen. Dessa uppgifter ersätter de tidigare antagandena om 9,1:1, 2,1 varv och 12,1 m. Med [2 890 mm hjulbas](https://www.tesla.com/ownersmanual/modely/en_eu/GUID-1E76B638-7B12-4D9A-8767-94B7F1E92A0E.html) och [235/55 R18](https://www.tesla.com/ownersmanual/modely/en_eu/GUID-FDDB10EF-FFA9-46EB-B8CC-03614AE92B6B.html) följer styrutslaget vid fullt rattutslag av vändcirkeln. Utväxlingen nära mittläget, 11,8:1, och den belastade rullradien, 349 mm, är uppskattningar.

Modellen väger 1 906 kg plus en förare på 75 kg. Spelet begränsar vridmomentet vid start och tillgänglig effekt vid högre fart. Simulerade 220 kW och 420 Nm är [uppskattade toppvärden](https://evkx.net/models/tesla/model_y/model_y_standard/specifications/) före momentbegränsning. Tesla Sverige anger acceleration för bilen, men inga sådana motordata på modellsidan. Rotorn följer bakhjulen direkt, även under sladd. Ingen tomgång, kopplingsslirning, växlingspaus eller turbo tillkommer. Se även [förarstöd](forarstod.md).

## Växellådor och laddtryck

- PV544 och 240 Diesel har koppling och manuella växlar som spelet sköter. Samma princip används för de sju manuella vinterbilarna. En Getrag i BMW 325i och en M47R i Volvo 360 får olika växlingstid, varvtalssvar och tröghet. Volvos [pressmaterial om 360](https://volvoclub.org.uk/press/pdf/340-360PressRelease.pdf#page=3) beskriver ett brett momentregister. Spelets B200E når cirka 90 procent av toppmomentet redan kring 2 050 r/min.
- Volvo 144/145 med trestegad BW35 har längre växlingspaus än fyrväxlade 240 och 740. När föraren håller jämn gas i fyran minskar skillnaden mellan motor- och turbinvarv i 745 och 940/945 med låsbar momentomvandlare. AW70 i 240 och AW71 i turbobilarna behåller viss slirning. [Volvo Owners Club om AW-lådorna](https://www.volvoclub.org.uk/faq/FAQPDFVersions/TransmissionAuto.pdf#page=9) beskriver skillnaderna och marknadsvariationerna.
- [Volvos verkstadsdata för AW50-42](https://www.volvoclub.org.uk/tech/service/850/AutoTransDiagnosis.pdf#page=7) skiljer på 850 med sugmotor och T-5. Vid normal arbetstemperatur får sugmotorn låsning i trean och fyran, T-5 i fyran. [Volvos pressmaterial om 960](https://volvoclub.org.uk/press/pdf/presskits/960PressKitJuly1995.pdf#page=42) beskriver låsning även under högsta växeln. Spelet modellerar trean och fyran i denna bil. Vid gaspådrag öppnar kopplingen gradvis igen.
- T-5 bygger upp laddtrycket tidigare än B230FT. För ombyggda bilar styr grundmotorn hur tidigt turbon tar och hur snabbt trycket stiger. Busbygge får högre sluttryck och senare respons. Originalbilar utan turbo och D24 saknar laddtryck.

Växlingstider, svänghjulströghet, gasrespons, exakta gränser för låsning, förluster och mellanvärden på momentkurvorna är kalibreringar för spelet. Lådornas oljetemperatur simuleras inte. Motor-, vikt- och utväxlingsdata för övriga varianter finns i [de elva första bilarna](drivlinor.md) och [de nio nya bilarna](nya-drivlinor.md).

## Jämförelse på fast underlag

Kör `node tests/powertrain.mjs` från projektroten. Testet ger full gas från stillastående på plant, fast underlag, med raka hjul, originalutförande och utan snövallar. Det kontrollerar 120 och 180 fysiksteg per sekund. Tabellen visar spelets tider vid 120 steg per sekund. Underlag, last och mätmetod kan skilja sig från källorna. Exempelvis anger Mercedes-Benz Club två personer i bilen. Toleransen på fem procent i testet gäller detta accelerationsprov. Den säger inget om precisionen vid sladd på is.

| Bil och källa | 0–100 km/h i referensen | 0–100 km/h i spelet |
| --- | ---: | ---: |
| [BMW 325i E36](https://www.auto-data.net/en/bmw-3-series-sedan-e36-325i-192hp-10041), [motor enligt BMW](https://www.bmwgroup-classic.com/en/models/bmw-classics/product-description-page.ad-464-7.bmw-325i-e36.html) | 8,0 s | 7,77 s |
| [Ford Sierra 2.0i GL, femdörrars](https://www.dearcars.com/catalog/ford/sierra/43005) | 10,0 s | 10,20 s |
| [Volvo 360 GLT, tredörrars](https://www.dearcars.com/catalog/volvo/360/75614) | 10,5 s | 10,77 s |
| [Mercedes-Benz 190 E 2.0 KAT, fyra växlar](https://mbclubs.de/index.php/fahrzeugtypen/baureihen/w-201/704-190ekat) | 10,9 s | 11,19 s |
| [Opel Omega 3000 24V, manuell](https://www.opel-team-niedersachsen.de/media/files/Omega-A-1992-01-3000TechnischeDaten.pdf#page=3) | 7,6 s | 7,82 s |
| [Opel Ascona B 2.0 E](https://www.auto-data.net/en/opel-ascona-b-facelift-1979-2.0-e-110hp-2063) | 10,0 s | 10,33 s |
| [Tesla Model Y Standard](https://www.tesla.com/sv_se/modely/y) | 7,2 s | 7,25 s |
| [Ford Granada 2.8i GL](https://www.autoweek.nl/auto/68/ford-granada-2-8i-gl/) | 9,9 s | 10,01 s |
| [Volvo 960 3.0 B6304FS, sedan](https://volvoclub.org.uk/press/pdf/presskits/960PressKitJuly1995.pdf#page=53) | 9,1 s | 9,24 s |
