# Ljuden i Bre’ställ v42

Motorer, däck, krockar, reglage och omgivning bygger på tagningar från ElevenLabs. De är AI-genererade efter korta beskrivningar. Bara tomgången på 240 är en riktig inspelning, samma som tidigare.

Lyssna på motorerna med `node native/audio.mjs prov.wav`. Skriptet behöver ffmpeg.

## Filerna

| Fil | Storlek | Innehåll | Hämtas |
| --- | ---: | --- | --- |
| `vinter.mp3` | 1 010 kB | Däck, vind, krockar, reglage, turbo, larm | Direkt |
| `b18.mp3` | 500 kB | PV544, 144, 145 | När bilen väljs |
| `b230.mp3` | 558 kB | 244 till 945, Original och Turbo | När bilen väljs |
| `busbygge.mp3` | 543 kB | Alla fyror med Busbygge | När bilen väljs |
| `femma.mp3` | 448 kB | 850, 855 | När bilen väljs |
| `diesel.mp3` | 297 kB | 244, 245 Diesel | När bilen väljs |
| `krasch.mp3` | 576 kB | Sådant som rasar och faller, asfalt, kupé, skrammel | Efter bilen |
| `trakten.mp3` | 530 kB | Parkeringen, skogen, sjön, djuren | Sist |

Första körningen behöver ungefär 1,6 MB. Tills en fil är framme hörs det räknade ljudet, och sedan glider tagningarna in.

Varje fil börjar med ett klick. Webbläsarna lägger olika mycket tystnad före en MP3, och klicket visar var ljudet egentligen börjar. Namnen i `soundbank.js` slutar med en kod för innehållet, så att en gammal fil aldrig läses med en ny tabell.

## Motorerna

`engine.js` räknar fram varje motor som i [version 41](motorljud.md). `weave.js` väver in tagningarna:

1. **Tändningarna är märkta.** Skriptet i `native/sound` har hittat varje tändning i 92 stycken av gaspådrag, gassläpp och jämna varv. Spelet går från märke till märke i takt med vevaxeln, så tonen stämmer alltid med varvtalet.
2. **Bitarna byts sällan.** `cycles.js` väljer en bit där varvet var ungefär detsamma och byter ungefär en gång i sekunden vid jämna varv. Två bitar möts med tändningarna ovanpå varandra och med samma cylinder i tur.
3. **Bilen behåller sin klang.** Båda ljuden delas i sex frekvensband, och i varje band får tagningen samma styrka som det räknade ljudet. En 940 är därför fortfarande tystare och mörkare än en PV.
4. **Pulserna läggs på varandra.** Annars skulle en fyra låta som en åtta.

På tomgång hörs mest det räknade ljudet, med slammer från tagningen.

## Däck, krockar och platsen

- **Däcken** – sju slingor per sida: packad snö i två farter, dubbar, sladd på snö och is, och spinn på snö och is. `blend()` i `road-audio.js` bestämmer hur mycket som hörs av varje.
- **Krockarna** – tabellen `recorded` i `crash-audio.js` säger vad som spelas för varje material och hur hårt det måste gå. Det finns två till fyra tagningar av de flesta, och samma spelas aldrig två gånger i rad.
- **Det stora** – tabellen `grand` i `crash-audio.js` tar över när `krasch.mp3` är framme. Den kan lägga ett ljud en stund efter ett annat, till exempel skrotet efter krocken. Tills filen är här spelas det som står i `instead`. Samma ras hörs högst två gånger i sekunden, och studsarna däremellan får de små ljuden.
- **Asfalten** – `bareL` och `bareR` säger hur mycket av marken som är bar. `blend()` byter då snöslingorna mot väta, dubbar och skrik.
- **Förarplatsen** – `inside` i `motor.js` tar bort det mesta över 1 200 Hz och lägger till fläkten.
- **Reglagen** – `mechanics()` i `motor.js`.
- **Platsen** – `around.js` räknar ut hur mycket som hörs av parkeringen, butiken, macken, skogen, sjön, stormen, flaggorna och elden där bilen står, och när nästa korp, uggla eller hund är på tur.

## Balansen i version 43

Ett fel gjorde att mixern vid varje bild trodde att spelet just vaknat ur en paus. Däck och vind nollställdes hela tiden, och handbroms, växel, blinkers och dumpventil hördes aldrig. När det var rättat ställdes nivåerna in på nytt. Värdena är K-viktade, i dB mot det som hörs samtidigt i en 745, först i fulla högtalare och sedan i en telefon.

| Ljud | Fulla högtalare | Telefon |
| --- | ---: | ---: |
| Väg och vind mot motorn, 30 km/h | 0 | +6 |
| Väg och vind mot motorn, 60 km/h | 0 | +9 |
| Sladd mot motorn | +1 | +6 |
| Handbroms i 30 km/h | −3 | −1 |
| Växel på fullgas, manuell | −12 | −13 |
| Dumpventil Turbo | −5 | +3 |
| Nytt märke under en sladd | −2 | 0 |
| Krock med plåt i 2, 6 och 12 m/s | −3, +7, +15 | −5, +6, +17 |
| Parkeringen på tomgång | −9 | −2 |

Skillnaden mellan den starkaste och den svagaste bilen på fullgas är 7 dB med dieseln och 4 dB utan. Musiken ligger på −20 LUFS, lite svagare än en bil i 30 km/h (−18).

## Balansen i version 51

Mätt över 150 Hz mot en 745 i 25 km/h: starkaste tiondelen, och hur länge smällen hörs över bilen.

| Ljud | Förut | Nu |
| --- | ---: | ---: |
| Skyltfönster | +9 dB, 0,3 s | +11 dB, 1,2 s |
| Lyktstolpe som viker sig | +12 dB, 0,2 s | +11 dB, 1,3 s |
| Lyktstolpe som slår i marken | +12 dB, 0,2 s | +12 dB, 0,7 s |
| Elstolpe som knäcks | +10 dB, 0,1 s | +11 dB, 0,5 s |
| Hög snövall | +10 dB, 0,4 s | +10 dB, 0,8 s |
| Halmbocken | +8 dB, 0,3 s | +10 dB, 0,9 s |

I 43 km/h är asfalten 5 dB starkare än snön mellan 2 och 8 kHz och lika stark längre ner. På förarplatsen är samma område 10 dB svagare än utanför.

## Ändra eller byta ut ett ljud

`native/sound/build.py` klipper, jämnar ut och packar. Överst står vilka tagningar som används och var i dem klippet finns. `takes.json` har beställningen och id för varje tagning. Själva tagningarna ligger i flödet ”Bre'ställ – ljud” i ElevenLabs, inte i repot.

```sh
python3 native/sound/build.py MAPP            # bygger alla filer
python3 native/sound/build.py MAPP vinter     # bara en av dem
node native/audio.mjs --loops                 # reservslingorna
node tests/recordings.mjs
```

`MAPP` ska innehålla tagningarna som `namn-nummer.mp3`. Skriptet behöver numpy och ffmpeg.

## Mätt

- I version 42 skilde motorns styrka högst 1,6 dB från version 41, och i snitt mindre än 3,6 dB per frekvensband. `tests/recordings.mjs` kontrollerar åtta bilar i fyra lägen.
- 240 och 740 är fortfarande de två motorer som ligger närmast varandra, med 1,4 dB per tredjedelsoktav.
- Ljudtråden tar 3 till 5 procent av en processorkärna på testdatorn. Version 41 tog 2 procent.
- Uppackning, ljudtråd och byte mellan bilar är körda i Chrome.

## Inte kontrollerat

- Ingen har lyssnat igenom hela spelet. Tagningarna är valda med hjälp av en AI-modell som fick beskriva vad den hörde utan att veta vad det skulle vara. Balansen mellan ljuden är inställd efter mätvärden.
- Safari, Firefox och riktiga telefoner är inte provade.
