# Bre’ställ

Ett vinterspel för mobil och dator. Välj Volvo 244, 245, 744 eller 745, ställ in vädret och kör fritt på parkeringen vid Depot Mantorp. Varje bil har tre trimnivåer.

## Starta spelet

Version 18 är spelklar i `dist/`. Från projektets rot kan du starta en lokal webbserver med Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Öppna [spelet på din dator](http://127.0.0.1:8000/) i en modern webbläsare. WebGL 2 ger flest grafiska detaljer. Det finns också en CPU-renderare för enheter som saknar WebGL 2.

## Volvo 245 och 745

Jämför [245 GL](docs/volvo-245-v18.webp) och [745 GL](docs/volvo-745-v18.webp) före och efter ändringarna. Bilderna visar samma kameravinklar i version 17 och 18.

- **245 GL** har en högre, rundad bakruta med blank list, utanpåliggande gångjärn och ett bredare handtag under registreringsskylten.
- **745 GL** har en rakare baklucka, en bred svart kant i bakrutan och en stötfångare som följer sidolisten fram till hjulhuset.

Båda modellerna är byggda efter fotografier. Karossmåtten styr spelets grundform. Rutornas konturer och utrustningen är tolkningar av bilar från sent 1980-tal.

## Körning

| Tangent | Funktion |
| --- | --- |
| W A S D eller piltangenter | Gas, styrning, broms och back |
| Mellanslag | Handbroms |
| C | Byt mellan Nära, Följ och Överblick |
| H | Helljus |
| Q och E | Blinkers |
| V | Väder, tid, kamera, instrument och startplats |
| M | Växla mellan instrumentpanel och varvräknare |
| R | Återställ bilen |
| Esc | Tillbaka till bilval |

På mobilen kan du vrida ratten eller dra i sidled för att styra. Tryck på gasen och dra nedåt för att dosera pådraget.

## Motorljud och vinterväglag

Kör `node native/audio.mjs prov.wav` från projektets rot för att jämföra samma 745 och samma pedalrörelser med Original, Turbo och Busbygge. Varje körning är 15 sekunder. Använd ett nytt filnamn varje gång.

- Vid 5 sekunder går bakhjulen ut på is. Bakhjulens hastighet påverkar motorvarv, mätare och ljud.
- Vid 6,65 sekunder släpper föraren gasen i 200 ms. Laddtrycket styr ventilens pys. Drivlinan avgör om återpådraget ger en avgassmäll.
- Vid 10 sekunder träffar vänster och höger hjul snövallen vid olika tidpunkter.

Ljudmotorn blandar en simulerad rak fyra med korta, bearbetade [inspelningar från en Volvo 240 DL](dist/art/credits.txt). Original har dämpat avgasljud. Turbo och Busbygge har olika avgassystem, turbinljud och avlastning. Kaross och kameravstånd påverkar klangen. Profilerna är tolkningar för spelet.

`dist/art/vinter.pcm` är 16-bitars little-endian mono i 16 kHz. Den innehåller startmotor (1,00 s), tomgång (3,20 s), insug (1,14 s) och däck i snö (3,32 s). Web Audio fortsätter med enbart syntes om filen saknas. Om AudioWorklet saknas schemaläggs samma stereomix i korta buffertar. Utan Web Audio spelas en enklare varvtalsstyrd slinga per trimnivå. `node native/audio.mjs --loops` återskapar dessa tre WAV-filer.

Kör `npm test` för hela testsviten eller `node tests/audio.mjs` för ljud och hjulspinn.

## Utveckling

`dist/` innehåller spelets JavaScript-moduler, grafik, ljud, teckensnitt och färdigbyggda WebAssembly-filer. I `native/` finns C-koden för reservrenderaren och skriptet som skapar snötexturen.

Bilarna är uppdelade i flera moduler.

| Modul | Innehåll |
| --- | --- |
| `coachwork.js` | Mått, stolpar och hjulhus |
| `estate.js` | Kombimodellernas bakluckor, bakrutor och torkare |
| `coachdetails.js` | Dörrhandtag, speglar, lister och tankluckor |
| `bumpers.js` | Stötfångare och nedre karossplåtar |
| `tail.js` | Bakljus och blinkers |
| `lacquer.js` | Lack, klarlack, vägsmuts, frost, plast och rutor |
| `occlusion.js` | Skuggor från sol och stolpar samt bilens egen skymning av himlen |
| `cabin.js` | Kupé, instrument och förare |
| `tyres.js` | Vinterdäck med mönster |
| `coachfinish.js` | Fälgar och slask |
| `fleet.js` | De parkerade bilarna |

Kulörerna finns i `garage.js`. Det tredje värdet anger hur mycket metallic lacken har.

Kör testerna med Node.js 24.

```sh
npm test
```

För att bygga om WebAssembly-filerna med Zig 0.12 kör du `sh native/build.sh`. För att återskapa snötexturen kör du `node native/firn.mjs`.

## Material

Se [materialkällor](dist/art/credits.txt), [Three.js-licensen](dist/LICENSE) och licenser för [Barlow](dist/art/barlow-license.txt), [Barlow Condensed](dist/art/barlow-condensed-license.txt) och [övriga teckensnitt](dist/art/lettering-license.txt).
