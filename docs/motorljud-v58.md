# Ljud från de nio vinterbilarna

Motorljudet beräknas i realtid. Cylinderantal, varvtal och motorns tändföljd avgör när en puls börjar. Gas, växel, laddtryck och gasuppsläpp påverkar hur den låter. [Motorer och referenser](nya-drivlinor.md) beskriver vilken version av varje bil som valts. Frekvenser, ljudnivåer och dämpning i kupén är ljuddesign för spelet. De bygger inte på uppmätta ljudtryck i originalbilarna.

## Bensinmotorer

Fyrorna använder också befintliga inspelningar i ljudbanken. Sexorna räknas fram utan att lägga en fyr- eller femcylindrig motor ovanpå. I [voices.js](../dist/voices.js) finns en ljudprofil per bil. [engine.js](../dist/engine.js) blandar två resonanser från insuget efter varvtal och belastning. [motor.js](../dist/motor.js) dämpar ljudet olika mycket genom dörrar och glas i förarvyn.

| Bil | Vad som hörs vid gaspådrag |
| --- | --- |
| BMW 325i | Rak sexa som får en ljusare insugston när varvet passerar ungefär 3 500 r/min. |
| Ford Sierra | Tydligt ventilljud och en relativt tidig förändring i insugstonen. |
| Volvo 360 GLT | Mörkare insug och mindre dämpning från kupén än i 960. |
| Mercedes-Benz 190 E | Mjukare ventilljud och dämpat insug, särskilt från förarplats. |
| Opel Omega 3000 | Fyllig sexa med kraftigare insug vid högt varvtal. |
| Opel Ascona B | Genomträngande mekaniska ljud och tydliga pulser efter gasuppsläpp. |
| Ford Granada | V6 där de två cylinderbankerna får olika tyngd i ljudet. |
| Volvo 960 | Rak sexa med mjukare gasuppsläpp och mer dämpad kupé. |

## Model Y Standard

I framåtläge försvinner motorljudet när bilen står still. Vid låg fart hörs ett varningsljud som tonar ut kring 33 km/h. Backläget får en egen ton. [Teslas beskrivning av fotgängarvarningen](https://www.tesla.com/ownersmanual/modely/sv_se/GUID-5D8F5B42-90F9-4ED7-9B36-A54BFED1030C.html) är förebild för när ljudet hörs. Tonen är utformad för spelet.

Elmotorns tonhöjd följer rotorn. När antispinn sänker momentet dämpas drivljudet. När bilen återvinner energi förstärks en högre överton i proportion till bromsverkan. HAND aktiverar nödbroms utan klick från en mekanisk spak. Se [förarstöd](forarstod.md).

## Kontroll

Kör `node tests/winterSound.mjs` och `node tests/winterDrive.mjs`. De testar bland annat tändfrekvens, ljudprofil, kupéfilter, varningsljud och förändringen mellan frirullning och regenerering. För banornas befintliga ElevenLabs-tagningar, se [banljud](banljud.md). Version 58 innehåller inga nya inspelningar.
