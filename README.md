# Bre’ställ

Ett vinterspel för mobil och dator. Välj Volvo 244, 245, 744 eller 745, ställ in vädret och kör fritt på parkeringen vid Depot Mantorp. Varje bil har tre trimnivåer.

## Starta spelet

Version 16 är spelklar i `dist/`. Från projektets rot kan du starta en lokal webbserver med Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Öppna [spelet på din dator](http://127.0.0.1:8000/) i en modern webbläsare. WebGL 2 ger flest grafiska detaljer. Det finns också en CPU-renderare för enheter som saknar WebGL 2.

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

## Utveckling

`dist/` innehåller spelets JavaScript-moduler, grafik, ljud, teckensnitt och färdigbyggda WebAssembly-filer. I `native/` finns C-koden för reservrenderaren och skriptet som skapar snötexturen.

Bilarna är uppdelade i flera moduler:

| Modul | Innehåll |
| --- | --- |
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
