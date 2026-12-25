# Motorljud i Bre’ställ v41

Varje motor i garaget har ett eget ljud. Tidigare delade alla bilar en och samma simulerade fyra, så att en 850 lät som en 240. Nu räknas ljudet fram cylinder för cylinder ur motorns egen konfiguration och hålls mot inspelningar där sådana har gått att mäta.

Lyssna på alla efter varandra med `node native/audio.mjs prov.wav`. Varje bil kör samma sak i tolv sekunder: start, ett gaspådrag på tomgång, full gas genom växlarna, gassläpp, en sladd och stopp.

## Motorerna

| Bil | Motor | Cylindrar och tändföljd | Borrning × slag, mm | Kompression | Ventiler och insug | Det du hör |
| --- | --- | --- | --- | ---: | --- | --- |
| PV544 | B18A | 4: 1-3-4-2 | 84,14 × 80 | 8,5 | Stötstänger, förgasare | Raspigt smalt rör, slamrande ventiler, sug i förgasaren |
| 144, 145 | B20A | 4: 1-3-4-2 | 88,92 × 80 | 8,7 | Stötstänger, förgasare | Mörkare, med ett mullrande insug |
| 244, 245 | B230F | 4: 1-3-4-2 | 96 × 80 | 9,8 | Överliggande kamaxel, insprutning | Dovt, och en fläkt som brusar med varvet |
| 744, 745 | B230F | 4: 1-3-4-2 | 96 × 80 | 9,8 | Överliggande kamaxel, insprutning | Samma motor bakom längre rör och mer isolering |
| 940, 945 | B230FB | 4: 1-3-4-2 | 96 × 80 | 9,8 | Överliggande kamaxel, insprutning | Tystast av fyrorna, mest avgasljud |
| 850, 855 | B5254F | 5: 1-2-4-5-3 | 83 × 90 | 10,5 | 20 ventiler, insprutning | Två och en halv tändning per varv, den ojämna femman |
| 744–945 Turbo | B230FT | 4: 1-3-4-2 | 96 × 80 | 8,7 | Turbo | Dämpade pulser och turbinvissel |
| 850, 855 Turbo | B5234T | 5: 1-2-4-5-3 | 81 × 90 | 8,5 | 20 ventiler, turbo | Femman med ljusare vissel från en större turbo |
| 244, 245 Diesel | D24 | 6: 1-5-3-6-2-4 | 76,5 × 86,4 | 23 | Virvelkammare, insprutningspump | Knack i tre tändningar per varv, hårdast när motorn är kall |

En sedan och en kombi med samma motor låter nästan lika, precis som på riktigt. Kombin har ett längre slutrör och en något mörkare ton.

## Så räknas ljudet fram

`voices.js` innehåller motorernas mått och `engine.js` spelar dem.

1. **Avgaserna.** När en avgasventil öppnar släpps en puff ut, och kolven trycker ut resten. Puffens storlek följer av cylindervolym, kompression och gaspådrag, och hur snabbt den töms följer av ventilernas area. Cylindrarna tänder i motorns verkliga ordning. De yttre har längre väg till grenrörets samling, så deras puffar kommer lite för sent. Det ger de halva ordningarna som gör en motor ojämn.
2. **Rören.** Tre rörlängder ringer, med två ljuddämpare emellan. Äldre bilar släpper igenom mer.
3. **Motorn.** Förbränningen slår i blocket, ventilerna tickar, remmar och fläkt brusar.
4. **Insuget.** Förgasarmotorerna suger hörbart när du trycker gasen i botten.
5. **Turbon.** Varje turbo har ett eget register. Avlastningsventilen pyser när du släpper gasen.

Sedan version 42 vävs inspelade motorer in i det räknade ljudet. De får samma styrka som det räknade i varje frekvensband, så måtten här gäller fortfarande. [Så går det till](ljud.md).

När du stampar på gasen låter de första slagen hårdare i en tiondels sekund, innan varven har hunnit stiga. En kall diesel knackar hårdare de första sekunderna.

## Klipp

Jag letade efter klipp på alla motorer. De som gick att mäta:

| Motor | Klipp | Använt till |
| --- | --- | --- |
| Rak femma 2,4, 83 × 90 mm, i en Volvo S60 | Arto Koivisto (el-bee), CC BY-NC 4.0: [varvsvep vid avgasröret](https://freesound.org/people/el-bee/sounds/644878/), [tomgång vid avgasröret](https://freesound.org/people/el-bee/sounds/644880/), [tomgång i motorrummet](https://freesound.org/people/el-bee/sounds/644881/) | 850 och 855, och avgaspulsens form på alla motorer |
| B230F i en 240 DL från 1990 | j_soundeffects, CC BY 4.0: [öppen huv](https://freesound.org/people/j_soundeffects/sounds/639226/), [stängd huv](https://freesound.org/people/j_soundeffects/sounds/639227/) | 240, 740 och 940. Ett kort utdrag av tomgången ligger i `b230.mp3` |
| Volkswagen 1,6 diesel i en Golf II, samma borrning och slag som D24 | Soundholder, CC BY 3.0: [start, tomgång och stopp](https://freesound.org/people/Soundholder/sounds/425862/) | Dieselknacket, omräknat från fyra till sex cylindrar |

Freesound visar ett spektrogram för varje ljud. Bilderna har räknats om till nivåer per tredjedelsoktav, och motorns okända värden har sedan ställts in tills spelets ljud gav samma spektrum. Inga av de klippen lades in i spelet.

Medelfelet per tredjedelsoktav, när bara den totala nivån har jämkats:

| Inspelning | Version 40 | Version 41 |
| --- | ---: | ---: |
| S60 vid avgasröret, 1 400–6 100 varv/min och tomgång | 11,6 dB | 5,1 dB |
| S60 i motorrummet | 7,1 dB | 4,2 dB |
| 240 DL i motorrummet | 7,3 dB | 3,1 dB |
| Golf diesel på tomgång | saknades | 3,2 dB |

Klipp som finns, men som inte gick att mäta härifrån. De är bra att jämföra med på gehör:

- **B18 och B20** – [B18 med dubbla Weber](https://www.youtube.com/watch?v=-s22wdJ_nio) och [PV544 från 1964 med B20](https://www.youtube.com/watch?v=VEnE8GCU5y0).
- **D24 i 240** – [klipp 1](https://www.youtube.com/watch?v=2i70QvCk0_U), [klipp 2](https://www.youtube.com/watch?v=zJEkKq_jyJE), [klipp 3](https://www.youtube.com/watch?v=bBn8fPUyIpA), [klipp 4](https://www.youtube.com/watch?v=8T8JBqv4jOw) och [klipp 5](https://www.youtube.com/watch?v=o5y5XHeasG0).
- **850 T-5** – [5 cylinder engine sound](https://commons.wikimedia.org/wiki/File:5_cylinder_engine_sound.ogg) av Jonas Tittmann, CC BY-SA 4.0.

## Vad som är uppskattat

- Inget mätbart klipp hittades för B18 och B20. De bygger på 240-motorn och på det som skiljer: stötstänger med ventilspel, förgasare, mindre cylindrar, smalare rör och enklare ljuddämpare.
- Längder på rör, ljuddämparnas gränser, isolering och resonanser är uppskattade för alla bilar. Att 940 har elfläkt är ett antagande.
- Ljuden är inställda efter mätvärden. Vill du ändra något på gehör ligger rör och ljuddämpare per bil i `systems` och motorns egna ljud i `kinds`, båda i `voices.js`.

## Test

`node tests/audio.mjs` kontrollerar att varje motor tänder rätt antal gånger per varv, att cylindervolymen stämmer och att ingen motor ligger närmare en annan än 1,2 dB per tredjedelsoktav. 240 och 740 är närmast varandra med 1,4 dB, eftersom de har samma motor. Testet kontrollerar också att dieseln knackar högre än bensinmotorn på tomgång, att den tystnar när den blir varm och att den saknar turboljud och avgassmäll.
