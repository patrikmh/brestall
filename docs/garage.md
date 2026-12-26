# Alla 20 bilar i Bre’ställ

Bilderna här visar genomgången fram till version 52. Se [version 55 med uppdaterade överhäng, hjulhus och dörrhandtag](karossmatt.md) för de senaste ändringarna.

De två första kolumnerna visar samma bil från samma kameravinkel i [den förra versionen](https://github.com/patrikmh/brestall/commit/e990930625e0952b9f0185b8a8977320d0174dcf) och efter genomgången. De två sista visar den uppdaterade bilen i profil och snett bakifrån. Bilderna kommer från spelets CPU-renderare. Öppna en bild i full storlek för att se lyktglas, fälgar och fönsterlister.

## De nio nya vinterbilarna

[Öppna bilden i full storlek](garage-vinter.webp) · [Fälgar i närbild](vinterhjul.md) · [Stolpar och dörröppningar](stolpar.md) · [Bakljus](bakpartier.md)

![BMW 325i, Sierra, 360 GLT, 190 E, Omega, Ascona, Model Y, Granada och 960 i fyra bildkolumner](garage-vinter.webp)

Titta på Asconans bakre hjulhus och på övergången mellan skärm, stötfångare och list på 360 GLT. På de åtta bensinbilarna möter innerskärmen nu den vikta skärmkanten och baksätet ryms mellan hjulhusen. Model Y har en separat kaross och en täckt hjulkåpa.

## De elva tidigare Volvomodellerna

[Öppna bilden i full storlek](garage-volvo.webp) · [Karossmått och ritningar](volvo-karosser.md) · [Förarplatser](volvo-interior.md)

![745, 244, 245, 744, 144, 145, PV544, 940, 945, 850 och 855 i fyra bildkolumner](garage-volvo.webp)

På 144 och 145 syntes tidigare samma motiv i vindrutan som på sidan. Nu syns säten, ratt och motstående stolpar genom glaset. Strålkastarna har räfflade glas, liksom på PV544. På 240 och 740 följer lister, tanklucka och dörrskarvar plåten. Speglarnas fästen följer respektive dörr eller skärm.

## Glas och ljus

CPU-läget ritar kupén först och sedan rutorna från den bortre till den närmaste. Torkare och andra detaljer framför glaset behåller sitt djup. Reflexerna i glas och lack följer kameran och belysningen på parkeringen. En skymd ljuskälla bakom bilen ska inte ge en lysande fläck på dörren.

WebGL använder vindrutans och bakrutans höjd och avsmalning för frost och torkarsvep. Mercedes 190 E har ett centralt torkarsvep. Även Sierra och 360 GLT har torkare bak. PV544 saknar värmetrådar.

## Kontroller och underlag

Kör `npm test` från projektets rot. De här testerna går också att köra var för sig.

| Test | Vad det kontrollerar |
| --- | --- |
| [coachlight.mjs](../tests/coachlight.mjs) | Rutornas avsmalning, värmefält, överlappande glas, säten och torkare |
| [winterBody.mjs](../tests/winterBody.mjs) | Karossmått, stolpar, hjul, lyktor och 2 112 siktlinjer mot de åtta nya bensinbilarnas innerskärmar |
| [classicBodywork.mjs](../tests/classicBodywork.mjs) och [bodywork.mjs](../tests/bodywork.mjs) | Volvo-karosser, hjulhus och passning i front och bakparti |
| [cockpit.mjs](../tests/cockpit.mjs) | Sikt från förarplatsen, instrument, varningslampor och torkare |

En längdenhet i spelet motsvarar en meter. [Yttermått och bildreferenser](vinterbilar.md), [Model Y](model-y.md) och [kupéerna](nya-interiorer.md) redovisar underlaget. Fälgarnas djup, radier i plåten, rattar och flera infästningar är uppskattade från bilder. Måttkontrollerna jämför spelgeometrin med värdena i projektet. De ersätter inte en fysisk uppmätning av originalbilarna.
