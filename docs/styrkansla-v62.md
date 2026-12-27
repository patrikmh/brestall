# Styrning och sladd i version 62

Här beskrivs version 62. Se även [nästa körprov med halvgas och nytt gaspådrag](sladdkontroll.md), där dämpningen följer med en kort stund när du går på gas igen.

När du byter styrhåll går ratten snabbare förbi mittläget. Små korrigeringar får mindre av den extra hastigheten än ett fullt utslag. Styrutväxling, vändcirkel och maxutslag är oförändrade.

Vid en sladd gav spelet tidigare en extra knuff runt bilens lodaxel så länge man styrde emot. På blankis fortsatte knuffen även när bakvagnen redan var på väg tillbaka. Nu avtar den när föraren lättar på gasen och bilen börjar räta upp sig. Om rotationen är för snabb för den återstående vinkeln dämpas den gradvis. Föraren väljer fortfarande riktning. Systemet har inget mål för bilens kurs och kan inte vrida framhjulen.

Dämpningen aktiveras efter en sladd och tonar bort när bilen rätar upp sig. Den är avstängd vid minst halvgas, med dragen handbroms, vid backning, direkt efter en kraftig smäll och på torr asfalt. Det går fortfarande att växla mellan två sladdar under gas.

## Simulerade körprov

Kör `node tests/steeringFeel.mjs` från projektroten. Alla 20 bilar provades i originalutförande. Medelvärdena nedan avser 120 fysiksteg per sekund. Testet körs även vid 180 steg per sekund. Det är simuleringar, så de mäter inte fördröjningen hos en telefons pekskärm.

Vid 40 km/h och 0,30 radianers sladdvinkel byter föraren direkt från fullt vänster till fullt höger. Tiden gäller tills styrningen når 25 % av det mekaniska rattutslaget åt höger.

| Reglage | v61 | v62 |
| --- | ---: | ---: |
| Analog spak | 117 ms | 92 ms |
| Tangentbord | 161 ms | 133 ms |

I det andra provet startar bilen i en 21° sladd vid 43,2 km/h. Efter 200 ms lättar föraren på gasen och styr emot. Styrningen går sedan tillbaka med 150 ms reaktionsfördröjning. Tabellen visar största sladdvinkeln åt motsatt håll, i medeltal för de 20 bilarna. Föraren får bara ett försök att fånga sladden.

| Underlag | Däck | v61 | v62 |
| --- | --- | ---: | ---: |
| Blankis | Friktion | 31,94° | 4,53° |
| Blankis | Dubb | 7,42° | 1,28° |
| Blankis | Isdäck | 1,87° | 0,51° |
| Packad snö | Friktion | 6,95° | 2,61° |
| Packad snö | Dubb | 3,99° | 1,60° |
| Packad snö | Isdäck | 1,98° | 0,83° |

Som kontroll körs även `node tests/tyreChoice.mjs` med andra ingångsvinklar och reaktionstider, samt `node tests/chassis.mjs` för långvariga sladdar, handbroms, riktningsbyten och acceleration.
