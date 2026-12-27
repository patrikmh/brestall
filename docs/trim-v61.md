# Gasrespons och trim i version 61

## Prova utan att ge fullgas

Börja på en raksträcka med packad snö. Välj Volvo 745 och dubbdäck. Håll ungefär 50 % gas i tre sekunder från stillastående och jämför de tre trimnivåerna. På blankis kan även originalmotorn få hjulen att spinna för fullt. Halvgas på snö gör det lättare att känna skillnaden mellan motorerna.

| Hastighet efter tre sekunder vid halvgas med dubbdäck | Original | Turbo | Busbygge |
| --- | ---: | ---: | ---: |
| Volvo 745 | 19,98 km/h | 22,99 km/h | 30,24 km/h |
| Volvo 940 | 20,16 km/h | 22,26 km/h | 30,97 km/h |
| BMW 325i | 28,75 km/h | 38,33 km/h | 41,08 km/h |
| Ford Granada | 20,25 km/h | 26,90 km/h | 37,06 km/h |

Tabellen visar spelets resultat vid 120 fysiksteg per sekund. Kör `node tests/tuning.mjs` för att upprepa provet. Testet jämför alla 19 förbränningsbilar med tre sorters däck vid både 120 och 180 fysiksteg per sekund. Det kontrollerar även pedalens ändlägen, dieselalternativen och att Teslas tre utföranden saknar turbo och avgassmällar.

## Skillnader i körning

- **Original** använder de befintliga momentkurvorna, utväxlingarna och viktuppgifterna. I delgasområdet svarar exempelvis en Ascona kvickare än en Granada. Full gas ger fortfarande samma motormoment som tidigare.
- **Turbo** bygger upp laddtryck tidigare än Busbygge. Volvo 740 och 940 har B230FT och 850 har T-5 med momentbegränsning på ettan. De behåller sina fabriksvärden. Övriga bensinbilar får turbobyggen anpassade efter grundmotorn.
- **Busbygge** har större turbo, mer grundmoment och ett senare, kraftigare pådrag. Vid korta gasuppsläpp behåller turbinen en del varv. I en 360 eller en 325i lönar det sig att hålla uppe varvtalet. Granadans V6 svarar tidigare.
- **Diesel** i 244 och 245 har en lugnare gaspedal och saknar laddtryck. Den går att välja även i den här versionen.

Mobilreglagets känslighet styr hur mycket gas eller broms du begär. Därefter räknar spelet om gaspådraget till en spjällöppning för den valda bilen. Skillnaden är störst mitt på pedalen och avtar mot ändlägena. Varvtal, tryck och motorns gasväxling avgör hur mycket vridmoment som når växellådan.

Gasrespons, turbinsvar och hemmabyggenas värden är spelparametrar. Se [drivlinor och accelerationsprov](motorer-v58.md) för de ursprungliga drivlinorna och [däck i version 61](dack-v61.md) för underlagens inverkan.
