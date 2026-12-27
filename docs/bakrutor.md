# Bakrutor och stolpar i version 60

[Öppna jämförelsen i full storlek](bakrutor.webp) · [Fler kameravinklar och detaljlistor](karossdetaljer.md)

Bilden visar samma utsnitt i [version 59](https://github.com/patrikmh/brestall/commit/23faa6c4abf80e1543ae0cdf1c2c968a9f6c0de5) och version 60. Till höger syns den nya modellen rakt bakifrån. Alla bilder kommer från spelets mjukvarurenderare på parkeringen. I WebGL tillkommer bland annat finare värmetrådar, reflexer och skuggor.

![De nio bilarnas bakrutor före och efter, med en rak bakvy av varje bil](bakrutor.webp)

## Hur sitter glaset i karossen?

För åtta av bilarna utgår [rutorna](../dist/glazing.js) från övergången mellan tak, stolpar och baklucka i [karossen](../dist/winterBody.js). I stället för en rak nederkant kan glaset nu sträcka sig längre bak i mitten. Glaset, gummilisten och plåten delar sina kantpunkter. C-stolpen rundas mot bakrutan först sedan sidorutan tagit slut. På Sierran går skarven runt bakluckan vidare längs den bakre stolpen, utanför den fasta sidorutan.

[Model Y](../dist/modelY.js) har ett eget tak och en egen lucka. Glaset är längre och smalnar av nedåt. Den lackerade kanten blir bredare fram mot bakluckans läpp. Svart takfält, taksidor och glas möts vid samma tvärsnitt.

### Mått i spelet

Tabellen visar millimeter i de färdiga 3D-modellerna. Bredden är avståndet mellan **hörnpunkterna** på den nedersta respektive översta raden av transparent glas. Mätningen sker innanför listen. Den bredaste delen kan ligga högre upp när hörnen är rundade. Höjd och längdled mäts längs bilens mittlinje mellan glasets över- och underkant.

| Modell | Bredd nere → uppe | Höjdskillnad | Avstånd i längdled | Detalj att jämföra |
|---|---:|---:|---:|---|
| BMW 325i E36 | 1 276 → 1 032 | 308 | 620 | Nederkantens båge mot den korta bakluckan |
| Ford Sierra 2.0i | 1 148 → 918 | 335 | 716 | Avrundad halvkombilucka med egen skarv och torkare |
| Volvo 360 GLT | 1 244 → 964 | 345 | 613 | Mörk ram, bred nedre kant och spoiler på tre stöd |
| Mercedes-Benz 190 E | 1 262 → 1 006 | 295 | 581 | Små hörnradier, tunn metallist och hög bakstam |
| Opel Omega 3000 24V | 1 382 → 1 022 | 322 | 693 | Rundade övre hörn och bredare, svept nederkant |
| Opel Ascona B | 1 368 → 1 004 | 367 | 518 | Hög ruta och bred lackerad stolpe bakom sidoglaset |
| Tesla Model Y Standard | 814 → 1 084 | 255 | 682 | Smalare nedre hörn och fortsatt linje från taket |
| Ford Granada 2.8i | 1 418 → 1 110 | 376 | 569 | Kantigare övre hörn och bredare blanklist |
| Volvo 960 3.0 | 1 324 → 1 094 | 291 | 472 | Kortare, brantare glas och kraftigare mörk tätning |

## Underlag och kontroll

[Stolparnas bildkällor och ritningar](stolpar.md), [karossmått](karossmatt.md), [bakvyer för alla nio](bakpartier.md#bild--och-funktionsunderlag) och [Model Y i flera vinklar](model-y.md) ligger till grund för proportionerna. För Omega och 960 finns även konturunderlag i [Venus, sidan 50](https://kneifel.eu/dcc/Venus-DXF.pdf#page=50) och [sidan 99](https://kneifel.eu/dcc/Venus-DXF.pdf#page=99).

Fotografierna har olika perspektiv och visar ibland närliggande årsmodeller. Hörnradier, lutningar och pressdjup är uppskattningar. Måtten ovan gör det möjligt att upprepa granskningen i spelet. De är inte fabriksmått på reservglas.

Kör `node tests/winterBody.mjs` för att bygga båda detaljnivåerna och kontrollera rutornas symmetri, kantpunkter, triangelriktning och bromsljusens synlighet. [Testet](../tests/winterBody.mjs) läser den byggda geometrin, så även fel i hur måtten används kan upptäckas.
