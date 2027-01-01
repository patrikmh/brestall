# Bre’ställ

Ett vinterspel för mobil och dator. Välj bland 20 bilar och kör fritt på parkeringen och vägarna runt Depot Mantorp, på grusvägarna i trollskogen norr om Ulrika eller på isen på Ämmern. På Roxen är hela sjön öppen, och i Kisa kör du folkrace mot fem andra.

[Karossmått och passning i version 55](docs/karossmatt.md) · [Hela garaget före och efter](docs/garage.md) · [De nio nya bilarnas fälgar](docs/vinterhjul.md)

## Fem banor i version 73

| Bana | Vad du gör där |
|---|---|
| **Kisa folkrace** | Tre varv på en grusbana, 910 m runt, mot fem andra bilar. Stanna på startplattan så släcks lamporna. Den som genar får inget varv. Nio master lyser upp banan på kvällen, och snögubbarna på läktaren hoppar när bilarna kör förbi. Alla bilar lämnar spår i snön och lyser upp banan framför sig. Du kan också köra ett varv på tid genom 16 kontroller. Det packade spåret ger bäst grepp. Banans form är påhittad för spelet |
| **Roxen** | Sjön i sin verkliga form, i skala ungefär 1:4,4. Det är nästan sex kilometer från Berg till Norsholm och 535 hektar is. Längs vägen finns slussarna i Berg, Stjärnorps slottsruin och Linköping med domkyrkan. Solen står i söder som i verkligheten. Klara dagar har den en halo med vädersolar, och vinden driver snön över isen. Strandlinjen kommer från kartdata i GSHHG |
| **Trollskogen** | Bredare vägar med ljus mellan granarna. I **Trolljakten** kör du omkull femton troll så fort du kan |
| **Ämmern** | Två fisketält i stället för sex |
| **Parkeringen** | Som förut, med mer att köra sönder |

På alla banor finns nya saker som går sönder: däckstaplar, tunnor, lådor, lastpallar, snömurar, skyltar, stockar, rundbalar och skjul. Bilar som knuffas glider vidare och slår i andra saker. Var sakerna står bestäms i `clutter.js` och hur de går sönder i `breakables.js`.

På en telefon ritas spegelbilden i isen varannan bild, och skuggor och omgivning i bilden emellan. Spelet tar också mindre minne. Om webbläsaren ändå stänger sidan mitt i en körning sänker spelet upplösningen lite på just den telefonen nästa gång. Det sköts i `release.js`.

### Bildfrekvensen

Målet är minst 30 bilder i sekunden på alla banor. Det sköts på tre sätt.

- **Världen ritas med färre punkter än skärmen har.** Sista steget förstorar bilden med en kurva som håller kanterna skarpa, se `enlarged()` i `film.js`. På en telefon är det 16 % färre punkter än i version 72, med i stort sett samma skärpa.
- **Farthållaren i `pace.js` mäter bildtiden.** Blir bilden långsammare än 30 per sekund sänker den punkterna inom någon sekund, och höjer dem igen när det finns marginal. Hjälper det inte att sänka går den tillbaka till full skärpa. Menyn och körningen har var sin nivå, och varje bana minns sin till nästa gång.
- **Ljudet räknas ut i en egen tråd.** Det tog tidigare en tredjedel av processorns tid i varje bild om webbläsarens ljudtråd kom igång för sent.

Välj **Visa** vid **Bildfrekvens** under V för att se bildfrekvensen och hur stor del av punkterna som används. På dator går det också med P. Det är bildfrekvensen på din egen enhet som räknas. Med `?quality=full` ändras punkterna aldrig. Kör `node tests/pace.mjs` när du har ändrat farthållaren.

Provkör reglerna med `node tests/kisa.mjs`, `tests/kisaTrack.mjs`, `tests/roxen.mjs` och `tests/clutter.mjs`.

## Styrning i version 67

Välj **Styrning på pekskärm** under väderknappen. **Normal** ger mer utrymme för små korrigeringar. **Precision** har längst rörelse och **Direkt** kortast. Tryck på en pil för fullt spakutslag. Mätaren ovanför vänster tumme visar hur långt framhjulen svängt. Inställningen för gas och broms sparas separat.

Prova att vända en Volvo 144 och en Tesla Model Y mellan samma två linjer. Teslan reagerar snabbare på spaken men behöver mer plats för att vända. [Styrdata, källor och mätningar för hela garaget](docs/styrning-v67.md)

## Motorljud och körkänsla i version 62

Prova samma Volvo 745 med Original, Turbo och Busbygge. Lyssna vid gasuppsläpp och jämför med Model Y när den går från drivning till regenerering. [Motorer och ljudprov](docs/motorljud-v62.md) · [Referensklipp för vinterbilarna](docs/vinterljud-referenser-v62.md)

[Motstyrningen](docs/styrkansla-v62.md) svarar snabbare när du byter håll. När du lättar på gasen dämpas rotationen om bakvagnen redan är på väg tillbaka för fort. En liten skakning i tummen påverkar gas och broms mindre, samtidigt som ett tydligt utslag eller släpp går igenom direkt.

## Körkänsla och banor i version 61

Välj **Tesla Model Y** och växla mellan **Standard**, **Dual Motor** och **Performance**. Standard driver bak. De båda andra driver på alla fyra hjulen. Performance har fastare fjädring och skickar mer kraft bakåt i kurvor. Kraftfördelningen är kalibrerad för spelet. Bilarna delar kaross.

Prova [däckvalen](docs/dack-v61.md) på samma kurva på Ämmern. Jämför sedan [trimnivåerna](docs/trim-v61.md) med halvgas på packad snö. På mobilen markerar ett streck när backen är på väg att läggas i.

[Parkeringens 64 nya detaljer](docs/parkeringen-v61.md) · [Trollskogens 73 nya detaljer](docs/trollskogen-v61.md) · [Ämmerns 60 nya detaljer](docs/ammern-v61.md)

Fysiken körs i fasta steg på 1/120 sekund. Tryck **P** för att visa faktisk bildfrekvens. Lägg till `?test=30` i speladressen för att köra ett 20 sekunder långt test med snöyra och helljus på parkeringen. Testet behåller full renderingsskala och visar även bildtider och webbläsarens takt utan spelrendering.

## Nio omarbetade bilar i version 60

[Jämför bakrutorna före och efter](docs/bakrutor.md) · [Se bilarna från tre håll och läs detaljlistorna](docs/karossdetaljer.md)

## Däckval i version 59

Tryck på däcknamnet vid banväljaren eller öppna **Körmiljö** med **V**. Du kan byta däck även under en körning. Valet gäller alla bilar på den aktuella banan och sparas separat för varje bana i webbläsaren.

| Däck | Känsla | Förvalt på |
|---|---|---|
| Friktion | Samma hala grepp som i version 57. Bakänden kan slå tillbaka rejält. | Väljs manuellt |
| Dubbdäck | Mer sidgrepp och mindre pendling när du lättar på gasen. | Parkeringen |
| Isdäck | Mest fäste på blankis. På bilar med vanlig handbroms kan ett kort ryck få ut bakänden. | Trollskogen och Ämmern |

Skillnaden är störst på blankis och tonar bort på bar asfalt. När du lättar på gasen och styr emot dämpas bilens kvarvarande rotation. Du styr fortfarande själv. Dämpningen kopplas bort med handbromsen dragen och vid full gas.

[Sladdprovet](tests/tyreChoice.mjs) börjar vid 43 km/h med 23 graders sladdvinkel. Samma simulerade förare lättar på gasen och börjar motstyra efter 175 ms i samtliga 20 originalbilar. På blankis blev den största vinkeln åt motsatt håll i genomsnitt 27,5° med friktionsdäck, 3,6° med dubbdäck och 1,5° med isdäck. Det är mätningar i spelets fysikmodell. Kör provet med `node tests/tyreChoice.mjs`.

## Körkänsla och ljud i version 58

Prova samma sväng med en 745, en 850 och en Model Y. På 745 kan bakhjulen låsa sig när du drar handbromsen. På 850 kan TRACS bromsa ett spinnande framhjul. I Model Y begränsar antispinn gaspådraget och antisladd hjälper dig när bakvagnen går ut. Släpp pedalen för att återvinna energi. Blått visar drivning och grönt visar återvinning. Kilowattvärdet är beräknad effekt vid hjulen.

De nio nya bilarnas motorljud följer belastning och varvtal. I Trollskogen och på Ämmern blandas befintliga ElevenLabs-inspelningar efter underlag och omgivning. Versionen innehåller inga nya tagningar.

[Utrustning och förarstöd](docs/forarstod.md) · [Drivlinor och accelerationsprov](docs/motorer-v58.md) · [Motorljud](docs/motorljud-v58.md) · [Banljud](docs/banljud.md)

## Nio nya vinterbilar

Öppna garaget med **G** eller tryck på bilnamnet. BMW 325i E36, Ford Sierra, Volvo 360 GLT, Mercedes-Benz 190 E, Opel Omega 3000, Opel Ascona B, Tesla Model Y, Ford Granada och Volvo 960 står först i listan. Bensinbilarna har tre trimnivåer. 244 och 245 finns även med diesel. Model Y har eldrift med fast utväxling.

[De nio bilarna framifrån, i profil och bakifrån](docs/garage-vinter.webp) · [Bakpartier och bakljus](docs/bakpartier.md) · [Stolpar och sidorutor före och efter](docs/stolpar.md) · [Fronterna före och efter](docs/fronter.md) · [Ritningar och referensbilder](docs/vinterbilar.md) · [Förarplatser](docs/nya-interiorer.md) · [Körfysik och källor](docs/nya-drivlinor.md)

## De elva tidigare Volvomodellerna

[Foton, ritningar och mått](docs/volvo-karosser.md) · [Fronter och bakljus](docs/volvo-fram-bak.webp) · [Profil och planvy](docs/volvo-profil-plan.webp)

[Förarplatserna i alla elva bilar](docs/volvo-forarplats.webp) · [Interiörbilder, mått och ritningar](docs/volvo-interior.md)

## Starta spelet

Version 71 är spelklar i `dist/` med [alla 20 bilarna](docs/garage.md) och fem banor. På mobilen kan du nu [ställa in känsligheten för gas och broms](#dubbla-spakar). Instrumenten har mindre reflexer i dagsljus. Spelet laddar nu samma version av modulerna för [Ämmern](#ämmern-i-version-56) och de andra banorna i både huvudsidan, ljudtråden och reservrenderaren. Tidigare versioner lade till [Trollskogen](#trollskogen-i-version-54), [större ljud när något går sönder](#större-ljud-i-version-51), [skyltfönster som krossas och elstolpar som faller](#skyltfönster-och-elstolpar-i-version-49) och [snöhögar du kan plöja igenom](#mer-att-förstöra-i-version-48). Från version 47 kommer tre nyheter: [ett eget chassi för varje bil och trimnivå](#chassin-i-version-46), [två kameror från förarplatsen](#förarplatsen-i-version-46) och [skador som syns på omgivningen](#skador-på-omgivningen-i-version-46), med tätare hinder och starkare helljus. Från projektets rot kan du starta en lokal webbserver med Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Öppna [spelet på din dator](http://127.0.0.1:8000/) i en modern webbläsare. WebGL 2 ger flest grafiska detaljer. Det finns också en CPU-renderare för enheter som saknar WebGL 2.

## Grus och snö i Trollskogen och på Ämmern

**Trollskogen.** Prova Skuggebo i dagsljus. I hjulspåren ligger mörkt, fuktigt fingrus. Större stenar samlas längs kanterna. Mellan spåren ligger en sträng av snö. Prova att lägga ett hjul på den och ett på gruset. På hårt grus kastar hjulet ut små stenar längs marken. På snö reser sig en högre plym.

**Ämmern.** Snön blåser i stråk tvärs över körbanan. Där isen ligger bar syns repor efter plogen, luftbubblor och frost kring sprickorna. Vrid kameran för att se hur sprickans undre kant förskjuts. På blankis syns hjulspåren bäst som matta stråk i speglingarna. På läsidan av vallarna lyfter vinden lössnö från krönet.

På båda banorna har vallarna en brant plogkant, skikt av hårt packad snö och en lägre rygg bakom krönet. I WebGL 2 syns också kantiga snöklumpar nedanför krönet och löst grus längs hjulspåren i skogen. Kör ett hjul över kanten och vänd tillbaka för att se var snön har tryckts ihop.

**Jämför däckspåren.** Rulla sakta från gruset ut i snön. Lås bakhjulen en kort stund med handbromsen. Mönstret följer varje hjuls rotation och smetas ut när hjulet glider. Prova friktionsdäck, dubbdäck och isdäck på samma ställe. På blankis är det lättast att se dubbarnas repor i lågt ljus.

## Ämmern i version 56

[Se banan från ovan](docs/ammern-karta-v56.webp) och [bilder därifrån](docs/ammern-v56.webp). Välj **Ämmern** under loggan i menyn, eller under V. Sidan laddas om vid bytet och bilen följer med. Med `?bana=ammern` i adressen kommer du direkt dit.

Stränderna är ritade efter kartan över sjön Ämmern, i ungefär en niondels skala. Banan är 2,1 km lång. Den går från Opphem, genom sundet och runt ett par trånga kurvor i sydost, och tillbaka förbi Stora ön. Den är utstakad med orange käppar och smågranar.

| Väg utanför isen | Vad som finns där |
| --- | --- |
| Opphem | Grusvägen mellan gårdarna bakom grillkiosken |
| Stora ön | Rakt över ön, uppför backen och genom granskogen |
| Kyrkan | En slinga runt kyrkan i väster |
| Skogsvägen | Längs södra stranden, i stället för en bit av banan |
| Väg 134 | Plogad asfalt med räcken, förbi de trånga kurvorna |

- **Två varv på tid** – Ämmern runt ger guld under 3:05, silver under 3:35 och brons under 4:15. Stora ön runt går över Genvägen och ger guld under 0:48, silver under 0:56 och brons under 1:06. Klockan startar när du kör genom porten. Vägarna i land räknas också, så länge du passerar de fyra numrerade flaggorna.
- **Isen** – är blank och hal där den är mörk. Där banan är vit ligger packad snö, och där fäster däcken bättre. Väg 134 fäster bäst.
- **Backarna** – marken i land är inte platt. Bilen lutar med vägen och lättar lite om du tar ett krön för fort.
- **Kartan** – uppe till vänster visar var du är.
- **Käpparna** – viker sig när du kör på dem och reser sig igen. Skyltar, flaggor och tält går att köra omkull.
- **Från parkeringen** – halmbocken, grillkiosken, snögubbarna, de parkerade bilarna, älgen och pimplaren finns här också.

Varvtiderna sparas för sig. Märkena är gemensamma för alla banor, och snögubbarna vid sjön räknas med.

## Trollskogen i version 54

[Se bilderna](docs/trollskog-v54.webp). De är tagna i spelet med körkameran.

Byt bana med **Parkeringen** och **Trollskogen** under loggan i menyn, eller under V. Sidan laddas om vid bytet och spelet minns vad du valde. Med `?bana=skogen` i adressen kommer du direkt dit.

- **Vägarna** – ett varv på 1,7 km från Ulrika förbi Kävarp, Ingvastebo och Skuggebo. De är ritade efter en satellitkarta över de riktiga vägarna, i ungefär en tiondels skala, och har fått fler svängar. De är knappt sex meter breda.
- **Underlaget** – hjulspåren är nerkörda till gruset, med en sträng av snö i mitten. I skuggan ligger is.
- **Utanför vägen** – vid gläntor, åkrar, gårdar och på Trollmossen är plogvallen öppen, och där går det att köra ut i lössnön mellan träden. Fyra stigar går tvärs genom skogen.
- **Skogen** – gamla granar med skägglav, döda knotiga träd, mossiga block, rotvältor och stormfällen som hänger över vägen. Dimman ligger tätare än på parkeringen. När det är mörkt är du inte ensam.
- **Ulrikarundan** – ett varv på tid, åt vilket håll du vill, förbi åtta kontroller. Brons får du under 3:15, silver under 2:45 och guld under 2:25. Nästa varv börjar direkt.

Älgen, tomten, haren, julbocken och bilen som blev kvar finns även här. Pimplaren finns inte här, och de fyra andra utmaningarna och kägelbanan finns bara vid parkeringen. Märkena är gemensamma.

Kartan finns i `ulrika.js` och valet av bana i `bana.js`. Alla andra filer läser platsen genom `site.js`, som ger dem den bana som är vald. Kör `node tests/skogen.mjs` när du har ändrat något där.

## Chassin i version 46

Varje bil kör nu efter sin egen hjulbas, spårvidd, fjädring, sina däck och bromsar. Trimnivåerna ändrar chassit, inte bara motorn.

- **Original** – mjuk och lutande på de äldre bilarna, stramare på 740, 940 och 850. PV:n har trumbromsar och 940 och 850 har ABS.
- **Turbo** – lutar mindre, svarar snabbare i ratten och bromsar kortare.
- **Busbygge** – sänkt och hård med svetsad diff. Den trycker rakt fram på lätt gas och vill ha gas för att vrida. 850 och 855 får en hård bakaxel i stället.

[Se siffrorna för varje bil, före och efter, och vad som är uppskattat](docs/chassin.md).

## Förarplatsen i version 46

[Se alla elva förarplatser](docs/forarplats-v46.webp) och [vilka bilder de bygger på](docs/forarplats.md). Tryck på C eller kameraknappen för att byta vinkel.

- **Förarplats** – hela instrumentbrädan, ratten, dörren och backspegeln.
- **Vid rutan** – nära vindrutan, med mer av vägen. Spelets egna instrument visas också.
- **Instrumenten** – hastighet, varv, klocka, vägmätare, laddtryck och lampor följer bilen. De lyser i mörker.
- **Ratten och torkarna** – ratten följer styrningen. Torkarna går när det snöar.

Förarplatsen kräver WebGL 2.

## Underlag i version 44

Marken har fem sorters underlag, och de syns:

| Underlag | Ser ut som | Så får du sladd |
| --- | --- | --- |
| Blank is | Svart och speglande | Lite ratt och en gnutta gas |
| Polerad snö | Skimrande, med is som lyser igenom | Lite ratt och gas |
| Packad snö | Vit | Tydligt rattutslag och gas |
| Nerkört | Snö med mörka spår: vägarna och huvudslingan runt parkeringen | Handbroms eller kast, och gas |
| Bar asfalt | Matt och mörk | Kraftigt kast eller handbroms, och gas för att hålla den |

Handbromsen vrider bilen mer ju halare det är. Håller du i den på is snurrar bilen runt. Partierna ligger i `dist/footing.js`, som både fysiken och bilden läser.

## Musik i version 43

Musiken i titeln och menyn är gjord med ElevenLabs. Klippen i titelfilmen följer takten. Tryck på noten uppe till höger, eller N, för att stänga av eller slå på den. Webbläsaren släpper oftast fram ljud först när du har rört skärmen. Musiken tonar ut när du börjar köra.

## Större ljud i version 51

- **Stort låter stort** – ett skyltfönster rasar, en lyktstolpe gnisslar på väg ner och dånar i marken, en elstolpe knäcks så att linorna piskar och det slår gnistor. Träd, halmbocken, väderskydden, bensinpumpen, vägräcket och de höga snövallarna har också egna ljud. Efter en hård krock skramlar delarna iväg.
- **Asfalt** – däcken väser i vätan, dubbarna rasslar och gummit skriker när du sladdar. Du hör var snön tar slut.
- **Bilen** – en krockad bil skramlar, mest där det är ojämnt. Plåt längs en vägg är ett enda långt skrap.
- **Förarplatsen** – därinne är ljudet dovt och fläkten går.

## Ljud i version 42

Nästan allt som hörs har nu tagningar från ElevenLabs i botten. De är AI-genererade och alltså inte inspelade på riktiga Volvo, utom tomgången på 240. Av 467 tagningar är 234 med i spelet. [Läs hur ljuden är gjorda och hur du ändrar dem](docs/ljud.md).

- **Motorerna** – den räknade motorn från version 41 bestämmer fortfarande varv, styrka och klang för varje bil. Nu vävs tagningarna in i den, en tändning i taget, och ger de ojämnheter som en riktig motor har. PV och 140, 240 till 940, Busbygge, femman och dieseln har egna tagningar och varsin startmotor.
- **Däcken** – packad snö knastrar när du kryper och brusar när du kör. Dubbarna hörs på is, en sladd låter olika på snö och is, och snöklumpar slår i hjulhusen när hjulen spinner.
- **Krockarna** – en lätt knuff och en hård smäll är olika ljud. Stolpe, träd, skylt, väderskydd, kundvagn, glas och snögubbe låter var för sig. Plåt som skrapar längs en vägg hörs så länge det varar. En del av de parkerade bilarna tutar och andra har siren.
- **I bilen** – handbroms, växelspak, blinkers, helljus, dumpventil och avgassmällar.
- **Platsen** – parkeringen, butiken, macken, skogen och sjön har egna ljud. Isen sjunger, linorna slår mot flaggstängerna, korpen hörs på dagen och ugglan på natten. Hunden finns vid gården och hästen vid stallet. Älgen, tomten, abborren och julbocken hörs också.
- **Krockar bryter inte sönder motorn** – mixen sänks av sin egen styrka i stället för att klippas.

Spelet hämtar ungefär 1,6 MB ljud innan första körningen och resten efter hand. Tills en fil är framme hörs det räknade ljudet.

## Motorljud och diesel i version 41

[Se dieseln i menyn, vid start, i en sladd och på natten](docs/diesel-v41.webp). Bilderna är tagna i mobilformat, med spelets egen grafik.

**Motorljuden**

Alla bilar delade tidigare en simulerad fyra. Nu har varje motor ett eget ljud, som räknas fram ur cylindrar, tändföljd, borrning, slag, kompression, ventiler och rör.

- **PV544, 144 och 145** – stötstänger som slamrar, förgasare som suger och enkla ljuddämpare.
- **240, 740 och 940** – samma röda motor. 240 har mest fläktbrus, 740 ligger bakom längre rör och 940 är tystast.
- **850 och 855** – en femma med två och en halv tändning per varv. T-5 visslar ljusare än de andra turbobilarna.
- **Gaspådraget** – de första slagen hugger fortfarande innan varven har stigit, på varje motors eget sätt.

Tre av motorerna är jämförda med inspelningar av en Volvo S60, en 240 DL och en Golf diesel. Medelfelet mot dem är 3 till 5 dB per tredjedelsoktav, mot 7 till 12 i version 40. Till B18 och B20 hittades inget klipp som gick att mäta, så de bygger på 240-motorn och det som skiljer. [Läs hur ljuden är gjorda, vilka klipp som finns och vad som är uppskattat](docs/motorljud.md).

**Dieseln**

Välj 244 eller 245 och tryck på Diesel, eller bläddra med T. Motorn är den raka sexan D24 på 82 hk, med fyrväxlad låda och överväxel.

- **Röken** – är svart. Den kommer som en puff när du trycker ner gasen, blir tätast när motorn får dra från låga varv och ligger kvar så länge du ger full gas. När lådan växlar blir det ett hål i den. På tomgång syns bara vanlig vit ånga.
- **Snön** – svartnar bakom avgasröret där bilen står och gasar. Omstart gör den ren.
- **Ljudet** – knackar, hårdast de första sekunderna efter start.
- **Körningen** – bilen är trögare och tyngre i nosen. Den röda delen på varvräknaren börjar vid 5 000. Dieseln har varken turbo eller avgassmäll.
- **Märket** – D6 på bakluckan.

Röken ställer du in i `soot.js`. Kör `node tests/soot.mjs` när du har ändrat något där.

## Skog, sjö, snöiga bilar och påskägg i version 40

[Se de parkerade bilarna i version 39 och 40](docs/parkerade-v40.webp) och [utkanterna i version 39 och 40](docs/utkanter-v40.webp). Bilderna i varje par är tagna från samma plats en klar eftermiddag. Vill du leta själv ska du vänta med [bilderna på påskäggen](docs/paskagg-v40.webp).

**De parkerade bilarna**

- **Snön** – ligger tjockt på tak, huvar, speglar, takräcken och kofångare, och har glidit eller borstats av på olika sätt. På en suv som nyss har kommit fram har huven smält ren. Hos bilhandlaren står sex bilar som inte har rörts på hela veckan.
- **Drivor** – snön har blåst ihop runt hjulen och längs sidorna. Den är tunnare i lä under bilen.
- **Detaljer** – alla sju modeller har fått nya strålkastare, emblem och modellnamn. Kombin och skåpbilen har dragkrok. Terrängbilen har snorkel och extraljus på taket, och skåpbilen har stege och text på sidorna.
- **Krockar** – bilarna går att knuffa undan som förut. Snön rasar av vid en smäll, och drivorna ligger kvar där bilen stod.

**Utkanterna**

- **Sjön** – norr om macken ligger blank is med sprickor på djupet. Du kan köra på den, och greppet är därefter.
- **Skogen** – har fått tallar, stubbar, vindfällen och stenblock, och fortsätter över kullarna bortom vallen i stället för att ta slut.
- **Gården** – en röd stuga med adventsljusstakar, ladugård och en snölykta i nordost.
- **Vägkanterna** – timmervältor, ensilagebalar, gärdsgårdar, stenmurar, ett jakttorn, en brygga och torrt gräs. Balar och halm tar emot mjukt, timmer och sten hårt. Skyltarna, brevlådorna och sparken går att köra omkull.

**Påskäggen**

Det finns sju. Tryck V för att se hur många du har hittat och få en ledtråd till resten. Webbläsaren sparar dem. Ingen i skogen kommer till skada, hur du än kör.

Platserna finns i `site.js` och beteendet i `surprises.js`. Kör `node tests/wild.mjs` när du har ändrat något där. Testet jagar älgen med en simulerad bil från varje plats och kontrollerar att han kommer undan.

## Titel, logga och huvudmeny i version 38

[Se menyn i version 35 och 38, titelsekvensen, garaget och utmaningarna](docs/meny-v38.webp). Bilderna är tagna i mobilformat, med spelets egen grafik.

Medan spelet laddas växer två hjulspår fram under loggan och blir till fyra när bilen ställer ut. Sedan står loggan i snöiga bokstäver över parkeringen. Prickarna i Ä:t är två extraljus. Bilen sladdar runt under bokstäverna och kameran klipper mellan fem platser. Tryck någonstans, på en tangent eller på A så tänds extraljusen rakt in i bilden och du kommer till menyn.

- **Bilen** – står skarp mot en suddig bakgrund. Dra med fingret för att gå runt den och nyp för att zooma. Den bil och den trim du hade senast är kvar nästa gång.
- **Siffrorna** – effekt, vridmoment och vikt visas på skalor som är lika för alla bilar, så att nålarna går att jämföra. Värdena för hemmabyggena räknas fram ur samma motorkurva som driver bilen.
- **Välj bil** – tryck på bilnamnet eller G. Varje bil visas i den lack den har just nu.
- **Utmaningar** – tryck på knappen ovanför KÖR eller U. Prickarna visar dina medaljer. Välj en utmaning så flyttas bilen dit.
- **Vädret** – knappen högst upp visar vad som är inställt och öppnar inställningarna.
- **Handkontroll** – bläddra bland bilarna med vänsterspaken och kör med A.
- **Hemskärmen** – lägg till spelet på hemskärmen så öppnas det i helskärm med egen ikon. På iPhone har en sådan app ett eget minne, så märken och medaljer från Safari följer inte med.

Med minskad rörelse i systemet står bilden stilla i titeln och kameran byter plats direkt. Utan WebGL 2 öppnas menyn utan titelbild.

Loggan är ritad i `native/logo.mjs`. Ändra kurvorna där, kör `node native/logo.mjs` och sedan `node tests/menu.mjs`.

## Gas, lyktor och speglingar i version 37

[Se bilarna i version 34 och 37](docs/bilar-v37.webp). Bilderna i varje par är tagna från samma plats.

Gasen svarar direkt på alla elva bilarna:

- **Kickdown** – ge full gas i fart, så växlar lådan ner i samma ögonblick. Med 745 Original i 45 km/h har varvet gjort två tredjedelar av språnget från 2 300 till 5 000 efter 0,06 sekunder, mot 0,2 i version 34. Bilen drar nästan 40 procent bättre den första kvartssekunden.
- **Lite gas räcker** – bilen drar framåt så snart du nuddar gasen, även i fart. Tidigare behövdes ungefär en femtedels gas för att hålla 45 km/h.
- **Efter ett gassläpp** – lättar du en kort stund ligger växeln kvar och turbon snurrar vidare. Gasar du igen drar 745 Original 80 procent bättre i första ögonblicket.
- **Från stillastående** – nästan all dragkraft finns där efter 0,04 sekunder, mot 0,08 tidigare.
- **Ljud och kamera** – motorn hugger till och kameran släpper efter i samma stund som du gasar.
- **Gasspaken på mobilen** – har du dragit tummen förbi full gas räcker det att vända den för att gasen ska börja släppa.

Bilarna har kvar sina mått och märken men har fått nya ytor och lyktor:

- **Speglingar** – lack, glas, krom och navkapslar speglar platsen där bilen står. Bilden följer med när du kör.
- **Lyktor** – bakom det räfflade glaset finns en spegelskål och en glödlampa. Du ser in i dem, och glöden flyttar sig med kameran.
- **Plåt** – springorna runt dörrar, luckor och skärmar är skarvar där kanten viker in. Ytorna är jämna, så att speglingarna löper mjukt.
- **Tak** – lågt solljus lägger inte längre en orange slöja över lacken.

Speglingarna och lyktorna kräver WebGL 2. Värdena för gasen finns i `answer` i `chassis.js`. Kör `node tests/throttle.mjs` när du har ändrat något där, och `node tests/finish.mjs` efter ändringar i ytor, skarvar eller speglingar.

## Skyltfönster och elstolpar i version 49

[Se bilderna](docs/skador-v49.webp).

- **Skyltfönster** – kör in i en butik, kiosken, macken eller bilhallen så går rutan sönder. Sprickorna löper ut från hålet, glaset rasar och du ser rakt in.
- **Elstolpar** – längs stora vägen knäcks de i ungefär 45 km/h. Ledningarna följer med ner, det gnistrar och gatlyktorna intill slocknar.
- **Halmbocken** – rasar i sina knippen om du kör på den.
- **Mjukare krockar** – bilens plåt bucklas under några bilder i stället för på en gång, så att spelet inte hackar till vid en smäll.

## Mer att förstöra i version 48

[Se bilderna](docs/skador-v48.webp).

- **Snöhögarna** – bilen plöjer in och lämnar ett dike med branta kanter. Snö och klumpar yr, och ju högre fart desto längre in kommer du. Genom den största högen krävs runt 90 km/h, eller flera försök i samma spår. Vallarna vid banans slut och drivorna längs väggarna går också att köra sönder.
- **Lyktstolpar** – knäcks i ungefär 35 km/h och faller åt sidan. De höga masterna kräver runt 55 km/h och tar med sig ljuset på sin del av parkeringen. Flaggstänger faller vid 25 km/h. Varje smäll gör stolpen svagare. Det som står där de landar får sig en törn, även parkerade bilar.
- **Balar och båten** – går att knuffa och välta.
- **Stenmurar** – öppnar sig där du kör igenom, och stenarna flyger.
- **Timret** – stockar rullar ut ur stapeln.
- **Macken** – pumpar välter och slocknar, och prisskylten lutar.
- **Räcket vid affären och häcken** – läggs platt.

En stolpe eller ett träd som ligger på marken känns när du kör över det. Startar du om blir allt helt igen.

## Skador på omgivningen i version 46

[Se skadorna](docs/skador-v46.webp). Bilderna är tagna i spelet efter en krock i runt 50 km/h.

- **Inget att flyta igenom** – vägräcken, pollare vid lastkajen, båten vid sjön, soptunnorna vid macken, kioskens disk, timmerstöden och staketens ändar syntes men saknade hinder. Nu stoppar de bilen. I ett hörn mellan två saker trycks bilen ut från båda.
- **Lyktstolpar, pollare och flaggstänger** – lutar mer ju hårdare du kör på dem. Gatlyktan blinkar till, och efter en hård smäll slocknar den och marken under blir mörk. De höga masterna rör sig bara lite. Från version 48 kan de också falla.
- **Hus, lastbilar och maskiner** – plåt veckas, sten spricker och flisas och trä splittras. Lacken från din bil sitter kvar, och skrapar du längs en vägg blir det en lång rand.
- **Räcken** – bågnar där du träffar och står kvar böjda.
- **Staket** – knäcks mellan två störar i mer än cirka 12 km/h. Slanorna flyger och lägger sig i snön.
- **Träd** – tunna träd faller åt sidan. De höga skakar, tappar snön och får barken avriven. Buskar och småträd böjer sig under bilen, bromsar den lite och reser sig aldrig helt.
- **Helljuset** – når längre, är starkare och tänder reflexer på längre håll.

Startar du om blir allt helt igen.

## Krockar, snögubbar och kägelbana i version 36

[Se krockarna, kägelbanan och bucklorna](docs/krockar-v36.webp). Bilderna är tagna i spelets mobilläge.

Nästan allt löst på banan går nu att köra sönder, och bilen får märken av det. Den går alltid att köra vidare med. En omstart lagar bilen och ställer tillbaka allt.

- **Bilen** – plåten bucklas där den träffas. En stolpe lämnar en djup grop och en vägg trycker in hela fronten. Lyktor går sönder och slocknar, stötfångare och backspeglar kan lossna och kylaren kan börja koka. Står du still efter en krock går kameran runt och visar skadan.
- **Studs och snurr** – en smäll på hörnet snurrar bilen, och tar den bara i en stolpe med kanten glider den förbi med sladd. Väggar tar emot hårt, snöhögar och häckar mjukt.
- **Löst på banan** – kundvagnar, skyltar, snöpinnar, bänkar, bord, lastpallar och avspärrningar välter eller flyger i väg. Väderskydden för kundvagnar rasar om du kör in i dem i mer än 18 km/h. Kameran går då över taket, så att du ser bilen. Hus, lastbilar och höga träd står kvar, men får märken.
- **Parkerade bilar** – knuffas undan, får bucklor och tappar sin snö. Några har larm.
- **Snögubbar** – 26 stycken står utspridda, även bakom affären och ute på fälten.
- **Kägelbanan** – tio snögubbar står uppställda som käglor vid startplatsen Lastbilarna. Kör eller sladda in i dem och försök ta alla i ett svep. De reser sig igen när du har kört därifrån.

Fysiken räknar bara med siffror och går att testa utan grafik. Kör `node tests/crash.mjs` när du har ändrat något i den. Hur hårt saker sitter fast anger du som `hold` där de byggs, i meter per sekund. Hur mycket bilen tål finns i `caps` och `depthOf` i `damage.js`. Utan WebGL 2 studsar bilen och snögubbarna går sönder, men bucklor och lösa saker saknas.

## Vinterljus och snö i version 34

Välj **Kväll** och **Snöyra** under **V**. Låt bilen stå i tio sekunder och kör sedan i väg. Färsk snö lossnar från taket i fart och driver åt sidan när du sladdar. Frosten sitter kvar längre längs listerna. På bilar med elbakruta växer de klara strimmorna ut från värmetrådarna. PV544 har vanligt glas.

Prova att blinka med **Q** eller **E** och bromsa på blankis. Varje lykta lyser upp snön från sin plats på karossen. Reflexerna i isen följer både bilen och kameran. Jämför särskilt 850 och 855. På 850 sitter bromsljusen närmare nummerskylten och på 855 längre ut i stolparna.

Zooma in i bilvalet för att se präglade tecken, skruvskallar, kontrollmärke, skyltbelysning och snökanten på stötfångaren. Skyltarnas utformning är en fri tolkning av äldre svenska skyltar. Värme och avsmältning går snabbare än i verkligheten.

WebGL 2 visar hela effekten. Reservrenderaren använder enklare belysning och fasta skylttexturer. Kör `node tests/lamps.mjs`, `node tests/patina.mjs` och `node tests/registration.mjs` för att testa detaljerna.

## Motorer och körkänsla i version 33

Öppna bilvalet med **G** eller tryck på bilnamnet för att jämföra effekt och vridmoment. Byt trim med **T**. Under **V → Spakar, handkontroll och körtips** ser du också motor, växellåda och vikt med förare.

Prova först en 144 och sedan en 850 med Original. B20-motorn drar bäst på låga varv och har tre växlar. Femman i 850 fortsätter dra över 6 000 varv. Prova därefter 850 med Turbo. T-5 begränsar vridmomentet på ettan och släpper fram hela vridet på tvåan.

[Alla specifikationer, källor och uppmätta tider på packad snö](docs/drivlinor.md) finns samlade för elva originalbilar, två dieslar och sex fabriksbaserade turbovarianter. Övriga turbobyggen och Busbygge är egna trimningar. Kör `node tests/specifications.mjs` för att jämföra dem.

## Volvo 940, 945, 850 och 855 i version 34

[Se stolparnas vinklar](docs/volvo-stolpar-v34.webp) · [Ritningar och sprängskisser](docs/volvo-ritningar-v34.md) · [Tre vyer per bil](docs/volvo-v34.webp) · [Fronter](docs/volvo-fronter-v33.webp) · [Referensbibliotek](docs/volvo-referenser-v33.md)

Version 34 justerar takbågar, vindrutor, dörröppningar, stolpar och fasta sidorutor. Jämför särskilt lastutrymmets sidoruta på 945 och 855. Bakkanten är brantare på 855. I ritningsbladet anges vinklarna från lodlinjen, mätta i spelmodellen.

I startvyn kan du dra för att rotera bilen och nypa med två fingrar för att zooma. Tryck på helljusknappen eller **H** för att vända fram fronten från startläget. Tryck igen för att se halvljuset i samma vinkel.

På 940 sitter en svart rutgrill. På 945 sitter en grill med stående kromribbor. Båda har den europeiska lyktan med inbyggt dimljus och delade hörnglas. 850 och 855 har den senare, lägre strålkastaren med två reflektorer bakom ett glas. De har också klara blinkersglas och en lackad spoiler med runda dimljus.

De fyra karosserna följer Volvos längd, bredd, höjd, hjulbas och spårvidder. Detaljer mellan dessa mått bygger på foton och reservdelskataloger. Grillarna och fälgarna är valda exempel på tidstypisk utrustning.

Tryck på bilnamnet i startvyn eller använd **G** för att välja direkt bland elva bilar. Du kan också bläddra med vänster och höger pil. Varje bil har egen lack och kan köras med Original, Turbo eller Busbygge.

| Modell | Kaross | Drivning | Prova på parkeringen |
| --- | --- | --- | --- |
| 940 | Sedan | Bak | Styr in och ge ett kort gaspådrag för att få ut bakänden. |
| 945 | Kombi | Bak | Ta med lite mer fart in i svängen och börja motstyra tidigt. |
| 850 | Sedan | Fram | Lätta på gasen, sväng och dra handbromsen kort. Släpp och gasa mjukt för att räta upp bilen. |
| 855 | Kombi | Fram | Ge bakänden tid att rotera och styr sedan mot utgången med lite gas. |

På 850 och 855 drar framhjulen även när handbromsen låser bakhjulen. Hjulspinn, spår, snösprut och vibrationer följer den drivande axeln. Kombibilarna har 945 respektive 855 på registreringsskylten och 940 respektive 850 på bakluckan. Karosser, viktfördelning och fjädring är tolkningar för spelet.

## Märken i version 31

[Se märkena, snögubbarna och julgranen](docs/marken-v31.webp). Bilderna är tagna i spelet på mobil.

Det finns 30 märken att låsa upp medan du kör fritt. Ingenting behöver startas, spelet ser vad du gör. Högst upp i bild ser du hur långt du har kommit, till exempel ”3 av 5 varv”.

- **Se alla** – tryck på märket i startmenyn, på B eller på **Märken** under V. Där står hur du klarar vart och ett. Två är hemliga.
- **Bakrutan** – varje märke du har klarat sitter som klistermärke på bilens bakruta, i den ordning du tog dem.
- **Krockar** – fem märken handlar om att köra på saker, till exempel strike på kägelbanan och femtio kundvagnar på en runda.
- **Julgranen** – stanna vid granarna framför affären, så lastas en på taket. Krockar du ramlar den av. Kommer den fram till macken får den stå kvar där med belysning.

| Sladdar | Konster | Utflykter | Krockar | För samlare |
| --- | --- | --- | --- | --- |
| Första sladden, Cirkeln, Åttan, Karusellen, Stora ringen, Pendeln, Bre’ställ, Långdans, Is i magen | Agenten, Fel håll, Snyggt parkerat, Rundpingis, Smällkaramell | Runt knuten, Blixthalka, Snöplogen, Full tank, Sista granen, Busväder, Norrsken | Strike, Töväder, Vagnsamlaren, Rivningskontoret, Skrotbilen | Hela familjen, Fyra guld |

Webbläsaren sparar märkena. Reglerna finns i `feats.js` och bilderna i `stickers.js`. Kör `node tests/feats.mjs` när du har ändrat något där.

## Snörök, spår och oväder i version 30

[Se version 29 och 30](docs/effekter-v30.webp). Bilderna i varje par är tagna från samma plats med samma körning. [Se norrskenet, granarna och de plogade högarna](docs/norrsken-v30.webp).

- **Snörök** – röken virvlar, tunnas ut och driver med vinden. Solen, lyktstolparna och bilens egna lampor lyser på den från rätt håll. När bilen kör fort hänger röken ihop till en slöja längs vägen. Framför bilen är den tunnare, så att du alltid ser vart du är på väg.
- **Hjulspår** – spåren har djup. Snön längs kanterna är ljusare och kastar skugga i låg sol.
- **Oväder** – i storm sveper snöridåer över parkeringen, och lös snö ringlar fram över marken. Flingorna blir streck i farten, och molnen rör sig.
- **Ljus i luften** – strålkastarna syns som ljuskäglor när det snöar. Under lyktstolparna glittrar flingorna.
- **Avgaser** – kylan ger vita moln bakom bilen. En avgassmäll ger en låga som lyser upp snön.
- **Hjul** – fälgar och däckmönster flyter ihop när hjulen snurrar.
- **Norrsken** – välj **Natt** och **Klart** under V. Då syns det som ett svagt band lågt i norr, över affären, så som det brukar se ut från Östergötland. Ibland reser sig några strålar ur det.
- **Granar** – grenarna bär snö, och skotten hänger ner så att träden är täta från sidan.
- **Plogade högar** – de består av brutna block i alla storlekar.
- **Kameran** – den håller sig utanför väggar och lastbilar. Med en vägg bakom bilen flyttar den in och tittar fram över taket. Snöhögar ser den över.

Bilden är samtidigt lättare att rita. I en sladd tar den knappt en tredjedel kortare tid än i version 29, mätt med webbläsarens programvarurenderare SwiftShader. Lägg till `?fps=1` i adressen för att se bildfrekvensen på din egen enhet.

Molnen är uträknade i förväg i en liten vindtunnel, se `native/powder`. Kör `node tests/effects.mjs` när du har ändrat något i effekterna.

## Fyra utmaningar i version 29

[Se de fyra utmaningarna](docs/utmaningar-v29.webp). Bilderna är tagna under körning på mobil.

Kör fram till en gul skylt. Högst upp i bild står vad du ska göra, och försöket startar när du sätter i gång. Du kan alltid köra därifrån.

| Utmaning | Så gör du | Brons | Silver | Guld |
| --- | --- | ---: | ---: | ---: |
| Rutan | Kör över linjen, bromsa med HAND och stanna baklänges mellan de fyra pinnarna. Den ligger rakt fram från startplatsen. | 50 poäng | 70 poäng | 88 poäng |
| Runt stolpen | Sladda runt lyktstolpen, innanför ringen på snön. Rätar bilen upp sig är försöket slut. | 1 varv | 2 varv | 3 varv |
| Portarna | Sladda genom fem portar, från valfritt håll. Nuddar du en pinne räknas inte porten. Tiden skiljer lika resultat åt. | 3 av 5 | 4 av 5 | 5 av 5 |
| Plogvallen | Håll bakvagnen intill vallen genom kurvan på Hedvägen. | 12 m | 22 m | 34 m |

- **Resultat** – webbläsaren sparar ditt bästa. Tryck V för att se det och för att flytta bilen till en utmaning.
- **Försök igen** – tryck på resultatet, omstartsknappen, R eller B på handkontrollen. Då börjar samma utmaning om. Fortsätter du att sladda runt stolpen eller längs vallen startar nästa försök efter ett par sekunder.
- **Pinnarna** – viker sig när bilen kör på dem och fjädrar upp igen.

Reglerna och platserna finns i `trials.js`. Kör `node tests/trials.mjs` när du har ändrat något där.

## Gas, sladd och fartkänsla i version 28

[Se version 27 och 28 i drygt 40 km/h](docs/fart-v28.webp). Bilderna är tagna från samma plats med spelkameran på mobil.

- **Gasen** – ge full gas i en lätt sväng i 35 km/h. Bakvagnen släpper efter knappt 0,2 sekunder, mot ungefär 0,3 tidigare. På is drar bilen bättre från stillastående, och grund snö bromsar mindre.
- **Sladden** – med halvt rattutslag och full gas ställer sig bilen i en sladd på ungefär 30 grader och håller farten kring 35 km/h. Snön som packas mot däcken gör att den svänger runt i sladden. Fullt utslag ger en snurr. Släpper du allt rätar bilen upp sig.
- **Byta sida** – styr emot ordentligt och gasa igen, så går bilen från en sladd åt vänster till en åt höger på drygt en sekund.
- **Rakt fram** – med ratten i mitten håller bilen kursen, även på full gas över isfläckar. En sladd börjar när du rör ratten.
- **Munkar** – fullt utslag och full gas från stillastående. Bilen går runt på drygt fyra sekunder.
- **Kameran** – ligger lågt och nära när bilen står still. När du gasar drar bilen ifrån, linsen vidgas och marken rusar förbi. Lösa snökorn blir till streck.
- **Ljudet** – dubbar, snö och vind växer med farten och hörs även i en mobilhögtalare.

Fartkänslan går att stänga av eller förstärka under V. Värdena för bakvagnen finns i `rear` och `setup` i `chassis.js`, kamerans i `follow` i `optics.js`.

## Parkerade bilar i version 27

[Se parkeringen i version 26 och 27](docs/parkerade-v27.webp). Bilderna i varje par är tagna från samma plats i skymning.

De parkerade bilarna är nu sju egna modeller utan riktiga märken: småbil, kombi, suv, elbil, äldre vardagsbil, terrängbil och skåpbil. De ersätter de tidigare bilarna framför affären och vid macken.

- **Snö och frost** – några bilar har stått sedan dagen innan och är täckta av snö. Andra har borstats av i hast, och ett par har nyss kommit.
- **Lyktor och skyltar** – baklyktor och nummerskyltar reflekterar när du lyser på dem. En suv nära entrén går på tomgång med ljuset tänt.
- **Skarvar, rutor och smuts** – dörrar, luckor och lister har egna skarvar. Isen växer in från rutornas kanter och slask samlas bakom hjulen.

## Banan, snön och ljuset i version 26

[Se parkeringen och macken i version 25 och 26](docs/omgivning-v26.webp). Bilderna är tagna med spelkameran i skymning.

Banan är nu ungefär 420 × 520 meter. Du kan köra hela varvet runt Depot på Runvägen, Bygdevägen, Hedvägen och den stora vägen i söder. Fälten går också att köra på, men den djupa snön bromsar bilen. Tryck V och välj startplats: Parkeringen, Lastbilarna, Macken eller Baksidan.

- **Hjulspår** – däckmönstret pressas ner i snön och lös snö skjuts upp längs kanterna. Spåren ligger kvar ungefär 40 meter runt bilen på dator och 28 meter på mobil.
- **Snörök** – hjulspinn och sladdar river upp snö som lyses av bromsljus, helljus och lyktstolpar. Klumparna som slungas iväg blir liggande bredvid spåren.
- **Ljus** – ljuset på marken, diset vid horisonten och reflexerna i isen följer himlen. Varje lampa kastar egna skuggor.
- **Omgivning** – affären, macken, grannhusen och skogen är nya. Skyltarna på grannhusen är påhittade.

## Hjulspinn och körkänsla i version 25

Prova en stående start med 745 Original på blankis. Ge full gas, lyssna på varvet och titta på hastighetsmätaren. När bakhjulen spinner tänds den gula lampan med sladdspår. Ett till tre streck visar hur mycket snabbare hjulen går än bilen. Lätta på gasen tills bara ett streck lyser. Bilen drar nästan lika bra, men bakvagnen är lättare att hålla i. På packad snö kan du ge mer gas. En ren sidledssladd eller låst bakaxel tänder inte lampan.

Spinnet hörs som ett rasp på is och ett dovare knaster i snö. Snön skjuter ut bakom drivhjulen, även från stillastående. På enheter med vibrationer tätnar pulserna när spinnet ökar. När däcken får grepp under färd kommer en kort, tyngre puls. Vindbruset och kameran följer bilens fart över marken.

| Modell | Körkänsla | 0–40 km/h med Original |
| --- | --- | ---: |
| PV544 | Snabb styrning och kraftig motorbroms | 3,62 s |
| 144 | Mjuk fjädring, bakänden går ut vid gaslyft | 4,34 s |
| 145 | Lugn styrning, kränger mer i kurvor | 4,44 s |
| 244 | Direkt styrning, lätt att ställa ut | 3,96 s |
| 245 | Stadigare bakvagn än 244 | 4,25 s |
| 744 | Fast fjädring, snabbast iväg och kortast bromssträcka | 3,73 s |
| 745 | Lätt motorbroms, håller långa sladdar | 3,97 s |

Tiderna är mätta i version 37 från startplatsen Parkeringen rakt mot affären, med fullgas och 120 fysiksteg per sekund. Körprofilerna är anpassade för spelet. Snödjup och isfläckar påverkar resultatet.

## Dubbla spakar

- **Vänster spak** styr i sidled. Dra från mitten för små korrigeringar eller tryck direkt på en pil för stort utslag. När du släpper återgår spaken till mitten.
- **Höger spak** ger gas uppåt och bromsar nedåt. Börja i mitten för att dosera med tummen. Mätaren ovanför spaken visar utslaget i procent. Tryck direkt på en pil för fullt utslag.
- **Backa på mobilen** genom att hålla minst 50 % broms i 0,4 sekunder när bilen står still. Lätta sedan för att backa långsamt. Med lätt broms kan du stå still utan att börja backa.
- **På dator** syns inga reglage på skärmen. De kommer fram när du rör en pekskärm och försvinner igen när du använder tangentbord eller mus.
- **HAND** drar handbromsen. På Model Y nödbromsar du med alla fyra hjulen. Du kan också glida från gasspaken till HAND med höger tumme och tillbaka igen. Då kan du styra med vänster tumme hela tiden.

Öppna väderknappen och välj **Gas och broms på pekskärm** under **Körmiljö**. **Mjuk** är förvalt och ger extra precision nära mitten. **Normal** har kortare slag och **Direkt** är kortast med jämn respons hela vägen. Valet sparas i webbläsaren och påverkar bara pekskärmen.

Styrningen blir lugnare nära mitten när farten ökar. När bakänden släpper kan du snabbare styra emot. Kameran följer färdriktningen genom sladden. Öppna inställningarna med V eller väderknappen och välj Av, Normal eller Stark under **Fartkänsla**.

## Handkontroll och vibrationer

Öppna väderknappen eller tryck V. Under **Vibrationer** kan du välja Av, Svag, Normal eller Stark. Valet sparas i webbläsaren. Tryck **Prova** för att känna en kort puls på enheten som visas. Vid första besöket är Normal förvalt, eller Av om du har valt minskad rörelse i systemet.

- **Handkontroll** – anslut den till enheten, öppna spelet och tryck på en knapp. Spelet använder webbläsarens standardlayout. På en Xbox-kontroll styr du med vänsterspaken eller styrkorset. För högerspaken uppåt för gas och nedåt för broms och back. RT och LT fungerar fortfarande och har företräde framför högerspaken. A drar handbromsen, Y växlar helljus och B återställer bilen. Meny startar, pausar och återupptar körningen. I huvudmenyn byter du bil med vänsterspaken och kör med A.
- **Telefon** – styr på skärmen för att välja telefonen om den stöder [Vibration API](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate). Chrome på Android stöder funktionen. Safari på iPhone kan använda en [kompatibel handkontroll](https://webkit.org/blog/14445/webkit-features-in-safari-17-0/) men saknar stöd för telefonens egen vibrationsmotor.
- **Under körning** – hjulspinn, förlorat och återvunnet grepp, snödrivor, handbroms, växling, avgassmällar och kollisioner ger olika pulser. Telefonen varierar längden. Handkontroller med två motorer använder den snabba för däck och den tyngre för snö och stötar. Ljudet kan stängas av separat.

Stödet beror på webbläsare, anslutning och hårdvara. Om Prova är grå, välj en styrka över Av och tryck på en knapp på handkontrollen. Om du kan styra men saknar vibrationer, kontrollera även systemets vibrationsinställningar.

## Volvo PV544, 144 och 145 i version 22

[Se karosserna före och efter ändringarna](docs/volvo-form-v22.webp). Bilderna i varje rad har samma kamerainställningar.

| Modell | Längd × bredd × höjd i mm | Hjulbas i mm | Spårvidd fram / bak i mm |
| --- | --- | --- | --- |
| PV544 B18, 1964 | 4 450 × 1 590 × 1 560 | 2 600 | 1 295 / 1 315 |
| 144, 1971 | 4 640 × 1 735 × 1 440 | 2 620 | 1 350 / 1 350 |
| 145, 1971 | 4 640 × 1 735 × 1 440 | 2 620 | 1 350 / 1 350 |

På PV:n följer bakrutans list takets välvning. Skärmar, huv, baklucka, navkapslar och emblem har fått nya former. På 144 och 145 skiljer sig nu bland annat takavslut, baklyktor och handtag åt. De två extraljusen på 144 tänds med helljuset. Även hjulens kontaktpunkter i körfysiken följer de nya måtten.

Måtten kommer från [Volvos försäljarhandbok, PDF-sida 19](https://volvo1800pictures.com/document/sales_handbook/sales_handbook.pdf#page=19), [PV544 med B18, PDF-sida 11](https://www.solhem9.se/Broschyrbank_ovrigt_2013/Volvo_PV_544.pdf#page=11), [140-serien 1971, PDF-sida 19](https://www.240.se/litteratur/RSP50058.pdf#page=19) och [145, PDF-sida 6](https://www.240.se/litteratur/RSP50154_2.pdf#page=6). Längden mäts över stötfångarna, bredden över plåten och höjden till taket. Konturer, överhäng och placering av smådelar är uppskattade från ritningar och fotografier. Kör `node tests/classicBodywork.mjs` för att kontrollera geometrin på båda detaljnivåerna.

Några fotoförlagor är [PV544 hos ClassiCarGarage](https://www.classicargarage.com/archives/volvo-pv-544-b18-1964), [144 De Luxe hos Bidders Highway](https://www.biddershighway.com/sv/auctions/1971-volvo-144-aaz889-1/albums/51aa725e-480b-4085-ac6f-77dea5da4f53) och [145 S hos ERclassics](https://www.erclassics.com/volvo-145s-1971-v2384/). Enskilda bilar kan ha annan extrautrustning än spelmodellerna.

## Tre klassiker i version 21

Tryck vänster från 745 för att välja PV544. Fortsätt åt vänster för 145 och 144. Välj mellan Original, Turbo och Busbygge med T eller trimknappen. Spelet sparar lacken per bil. De nya modellerna byggs i minnet första gången du väljer dem.

[Se alla tre snett bakifrån och framifrån i spelet](docs/volvo-klassiker-v21.webp).

| Förebild | Motor i originalutförande | Så känns den på snön |
| --- | --- | --- |
| [Volvo PV544](https://www.volvocars.com/se/cars/legacy-models/pv544/) från 1964 | B18 | Lättast av de tre. Små rattutslag räcker för att fånga sladden. |
| [Volvo 144](https://www.volvocars.com/se/cars/legacy-models/144/) från 1971 | B20 | Sedanen roterar lättare än kombin när du lättar på gasen. |
| [Volvo 145](https://www.volvocars.com/se/cars/legacy-models/145/) från 1971 | B20 | Mer tyngd över bakhjulen ger ett lugnare insteg i sladden. |

Alla tre växlar automatiskt i spelet. PV:n har fyra utväxlingar framåt och 140-serien har tre. Motorljuden är simulerade. Körkänsla, trim och instrument är anpassade för spelet. PV:n visar hastighet med ett rött band och 140-serien har en liggande skala med en röd visare. M växlar till varvräknaren. Laddtrycksmätaren syns även i det läget med Turbo och Busbygge.

## Tak och bakstolpar i version 20

[Se alla fyra bilarna före och efter ändringen](docs/volvo-tak-v20.webp). Vänster och höger bild i varje par har samma spelkamera och ljus.

På 245 och 745 delar tak och D-stolpar samma kant. Bakrutornas lutning är kvar från version 19. På 245 sträcker sig sidorutan längre bak och gångjärnen följer taket. På 745 smalnar stolparna av mer upptill och antennen sitter mitt på vänster stolpe.

Alla fyra bilar har fått nya takprofiler och takrännor. Reflexer i direkt solljus tonas ned så att lackens färg syns även ovanifrån.

## Volvo 245 och 745 i version 19

Jämför [245 GL](docs/volvo-245-v19.webp) och [745 GL](docs/volvo-745-v19.webp) i version 18 och 19. Spelkameran har samma position och bildvinkel i båda kolumnerna. Den andra raden förstorar bakpartiet från sidan.

| Modell | Bakruta v18 | Bakruta v19 | Ändrad utrustning i spelet |
| --- | ---: | ---: | --- |
| 245 GL | 28,7° | 19,9° | Ventilerade hjulsidor, hel ruta i bakdörren och bakparti utan dragkrok |
| 745 GL | 18,7° | 13,7° | Tak utan reling, antenn på vänster D-stolpe och draguttag till vänster om kulan |

Vinklarna mäts från lodlinjen mellan bakrutans nedre och övre mittpunkt efter karossens slutliga skalning. De beskriver spelmodellerna. Kameran har passats in mot fotografier med hjälp av hjulcentrum, lyktor och stötfångare. Referensbilarnas utrustning varierar. I spelet har 745 GL kvar stålfälgarna och extraljusen.

Fotoreferenser för [245 i profil](https://driventowrite.com/2020/03/29/rh-placeholder-3/), [snett bakifrån](https://topclassiccarsforsale.com/volvo/382453-1987-volvo-240-wagon-manual-128000-miles-1-owner-from-04081987-2017.html) och [rakt bakifrån](https://www.goo-net-exchange.com/usedcars/VOLVO/240_WAGON/700017569930251211001/). Motsvarande vyer för [745 i profil](https://www.motor1.com/news/730520/volvo-740-1984-1992-history/), [snett bakifrån](https://www.mithosmarket.com/en/volvo-cars/740-gl-10510) och [rakt bakifrån](https://www.alltagsklassiker.de/fahrzeuge/volvo-740-gl-kombi).

## Körning

| Tangent | Funktion |
| --- | --- |
| G | Öppna listan över bilar i startvyn |
| W A S D eller piltangenter | Gas, styrning, broms och back |
| Mellanslag | Handbroms |
| C | Byt mellan Nära, Följ, Överblick, Förarplats och Vid rutan |
| H | Helljus |
| Q och E | Blinkers |
| V | Väder, tid, kamera, instrument, utmaningar och startplats |
| M | Växla mellan instrumentpanel och varvräknare |
| R | Börja om, eller försök igen i en utmaning |
| Esc | Tillbaka till bilval |

## Motorljud och vinterväglag

Kör `node native/audio.mjs prov.wav` från projektets rot för att höra tio motorer efter varandra med samma pedalrörelser, tolv sekunder var. Lägg till modell och trim för att välja själv, till exempel `node native/audio.mjs prov.wav 244 244:3 850:1`. Trim 0 är Original, 1 Turbo, 2 Busbygge och 3 Diesel.

- Vid 2,1 sekunder gasar föraren kort på tomgång.
- Vid 3 sekunder börjar en körning med full gas genom växlarna. Vid 4,6 sekunder går bilen över en isfläck, och drivhjulens hastighet hörs i motorn.
- Vid 7,6 sekunder släpps gasen. Laddtrycket styr ventilens pys.
- Vid 8,7 sekunder kommer en sladd, och sedan bromsar bilen till stopp.

Motorn räknas fram cylinder för cylinder, se [docs/motorljud.md](docs/motorljud.md), och vävs ihop med inspelningar, se [docs/ljud.md](docs/ljud.md). Turbo och Busbygge har andra avgassystem, turbinljud och avlastning. Kaross och kameravstånd påverkar klangen. Profilerna är tolkningar för spelet.

Ljudfilerna är åtta MP3-filer i `dist/art/`, och `soundbank.js` säger var i dem allting ligger. Saknas en fil spelar Web Audio vidare med bara det räknade ljudet. Om AudioWorklet saknas schemaläggs samma stereomix i korta buffertar. Utan Web Audio spelas en enklare varvtalsstyrd slinga för motorns typ. `node native/audio.mjs --loops` återskapar dessa sex WAV-filer. Skripten behöver ffmpeg.

Kör `npm test` för hela testsviten, `node tests/audio.mjs` för mixern och hjulspinn eller `node tests/recordings.mjs` för inspelningarna.

## Utveckling

`dist/` innehåller spelets JavaScript-moduler, grafik, ljud, teckensnitt och färdigbyggda WebAssembly-filer. I `native/` finns C-koden för reservrenderaren, skriptet som skapar snötexturen, simuleringen bakom snöröken, verktygen som formar de parkerade bilarna, djuren och människorna, och skripten för loggan, ikonen och garagets bilder.

Bilarna är uppdelade i flera moduler.

| Modul | Innehåll |
| --- | --- |
| `nineties.js`, `series940.js`, `series850.js` | Mått, hjul, karosser och inredning till 940, 945, 850 och 855 |
| `coachwork.js` | Mått, stolpar och hjulhus |
| `estate.js` | Kombimodellernas bakluckor, bakrutor och torkare |
| `coachdetails.js` | Dörrhandtag, speglar, lister och tankluckor |
| `bumpers.js` | Stötfångare och nedre karossplåtar |
| `front.js`, `tail.js`, `optics90.js` | Grill och strålkastare, bakljus och blinkers |
| `lampglass.js` | Lyktglas med räfflor, spegelskålar och glödlampor |
| `lamps.js` | Var lyktorna sitter, glödtrådarna och ljuset på marken |
| `skin.js`, `seams.js` | Jämna ytor, och skarvarna runt dörrar, luckor och skärmar |
| `nearby.js` | Bilden av omgivningen som lack, glas och krom speglar |
| `registration.js` | Registreringsskyltar, skyltlyktor och snö på stötfångaren |
| `lacquer.js` | Lack, klarlack, vägsmuts, frost, plast och rutor |
| `occlusion.js` | Skuggor från sol och stolpar samt bilens egen skymning av himlen |
| `cabin.js` | Kupé, instrument och förare |
| `tyres.js` | Vinterdäck med mönster |
| `coachfinish.js` | Fälgar och slask |
| `fleet.js`, `fleetcoat.js` | De parkerade bilarna: placering, lack, glas, frost och smuts |
| `inflate.js` | Packar upp modellerna i `art/fleet.bin` och `art/wild.bin` |
| `specifications.js`, `chassis.js`, `driveline.js` | Motorkurvor, vikter och växellådor, däck och fjädring, turbo och avgassmällar |
| `engine.js`, `voices.js` | Motorljudet, och måtten som gör varje motor till sig själv |
| `weave.js`, `cycles.js` | Väver in den inspelade motorn och väljer bitar ur inspelningarna, en tändning i taget |
| `motor.js`, `road-audio.js`, `redblock.js` | Mixern i ljudtråden, däck och vind, filter |
| `sampler.js`, `around.js` | Slingor och enstaka ljud, och hur platsen låter där bilen står |
| `sounds.js`, `soundbank.js` | Hämtar och packar upp ljudfilerna, och tabellen över vad som finns i dem |
| `soot.js` | Hur svart dieseln ryker, och sotet på snön |

Kulörerna finns i `garage.js`. Det tredje värdet anger hur mycket metallic lacken har.

Omgivningen byggs av de här modulerna.

| Modul | Innehåll |
| --- | --- |
| `bana.js` | Vilken bana sidan laddas med |
| `site.js` | Kartan: vägar, byggnader, hinder, lampor och startplatser. I skogen kommer allt från `ulrika.js` och på sjön från `ammern.js`, under samma namn |
| `ulrika.js` | Kartan över Trollskogen |
| `ammern.js`, `outline.js` | Kartan över Ämmern: stränder, bana, vägar i land, höjder och skog |
| `lakesnow.js`, `lakeland.js` | Snön och fästet på sjön, och marken i land |
| `lakeside.js`, `roadside.js` | Käppar, port, hus, kyrka, bryggor, tält och räcken runt sjön |
| `laps.js`, `minimap.js`, `contests.js` | Varvtiderna, kartan i hörnet och vilka tävlingar varje bana har |
| `terrain.js`, `groundmesh.js` | Plogvallar, snöhögar och marknätet |
| `snowfield.js`, `snowtex.js` | Snö, is och asfalt med sina texturer |
| `tracks.js` | Hjulspår |
| `air.js` | Allt som hänger i luften, ritat i halv storlek: ljuskäglor, snörök, avgaser och snödrev |
| `powder.js`, `spindrift.js`, `snowlight.js` | Snörök, avgaser och klumpar i snön, snö som vinden lyfter, och ljuset på den |
| `cockpit.js`, `dashboards.js`, `fittings.js` | Förarplatsen: kameror och kupé, instrumentbräda för varje serie och delarna de byggs av |
| `snowfall.js`, `grains.js` | Snöfall och snökorn från däcken, ritade sist och närmast kameran |
| `daylight.js`, `yardlight.js` | Himmel och dis, lampor och skuggor |
| `film.js`, `optics.js` | Exponering och glöd, kamera, rörelseoskärpa och ljuskäglor |
| `storefront.js`, `rooms.js`, `fuelstation.js` | Affären, rummen bakom glaset och macken |
| `surroundings.js`, `props.js`, `forest.js` | Grannhus och gården, föremål på parkeringen och skog |
| `outskirts.js` | Det som står längs kanterna: balar, timmer, stenar, staket, brygga och torn |
| `wild.js`, `surprises.js` | Djuren och människorna, och alla påskägg |
| `trials.js`, `courses.js`, `scoreboard.js` | Utmaningarna: regler, skyltar och pinnar, och resultatet högst upp i bild |
| `feats.js`, `stickers.js`, `album.js` | Märkena: regler, bilder, meddelandet i bild och sidan med alla |
| `snowmen.js`, `spruce.js`, `decals.js` | Snögubbarna, julgranen på taket och klistermärkena på bakrutan |
| `crash.js`, `collide.js`, `damage.js` | Krockarna: vad bilen kör in i, hur den studsar och hur plåten böjs |
| `ruin.js` | Skadorna på det som står kvar: bucklor, skrap, stolpar som lutar eller faller, släckta lampor, staket, murar och träd |
| `drifts.js`, `terrain.js` | Bilen mot djup snö: motståndet, och höjdkartan som grävs ur |
| `breakables.js`, `bodies.js` | Allt som går att köra loss och hur det flyger, välter och lägger sig |
| `shards.js`, `blots.js`, `crash-audio.js` | Skärvor, mjuka skuggor under det som rör sig och ljudet av krockar |
| `boot.js`, `stage.js`, `marquee.js`, `logotype.js` | Laddningsbilden, titeln, kameran i menyn och vägen därifrån, bokstäverna över parkeringen och loggans kurvor |
| `menu.js`, `garage.js`, `cards.js`, `menu.css` | Texterna och skalorna i menyn, garaget och inställningarna, bilderna på korten och hela utseendet |
| `yardkit.js`, `scenery.js` | Gemensamma byggdelar, material och skyltar, och det som sätter ihop allt |
| `reserve.js`, `lakereserve.js`, `software.js` | Förenklad omgivning för CPU-renderaren |

Flyttar du något i `site.js` kan du köra `node tests/site.mjs`. Testet kontrollerar att startplatserna är fria, att vägarna är öppna och att alla platser går att nå. `node tests/lake.mjs` gör samma sak för `ammern.js`, och kör dessutom alla varv på tid.

Kör testerna med Node.js 24.

```sh
npm test
```

För att bygga om WebAssembly-filerna kör du `sh native/build.sh` med clang och wasm-ld från LLVM 15 eller senare. Med Zig 0.12 kör du `ZIG=zig sh native/build.sh`. För att återskapa snötexturen kör du `node native/firn.mjs`.

Snöröken i `dist/art/powder.webp` räknas fram av `puff.c` och packas av `pack.py`. Du behöver en C-kompilator och Python med NumPy och OpenCV. Varje moln tar ungefär en halv minut.

```sh
cd native/powder
cc -O3 -march=native -ffast-math puff.c -o puff -lm
for k in 0 1 2 3; do ./puff $k puff$k.raw; done
python3 pack.py ../../dist/art/powder.webp
```

De parkerade bilarna beskrivs med kurvor och mått i `native/fleet/models.mjs`. Kör `node native/fleet/build.mjs` när du har ändrat något där. Skriptet räknar fram karosser, hjul, kupéer, snö och tre detaljnivåer och skriver `dist/art/fleet.bin`. Det tar ungefär tre minuter på två processorkärnor. Vilka bilar som står var, med lack, skylt, frost och snö, ställer du in i `game.js`.

Älgen, haren, tomten och pimplaren formas i `native/wild/`. Kör `node native/wild/build.mjs` när du har ändrat något där. Det tar ungefär 20 sekunder och skriver `dist/art/wild.bin`.

Bilderna på korten i garaget och ikonen tas av spelet självt. Kör om dem när en bil eller loggan har fått ett nytt utseende. Du behöver Playwright med Chromium, och Python med NumPy och OpenCV för korten.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist &
node native/cards.mjs http://127.0.0.1:8000/
node native/icon.mjs http://127.0.0.1:8000/
```

## Butikerna runt Depot Mantorp

Kör mot de orange entréerna för att se City Gross, Kronans Apotek och Team Sportia. På vägen mot Preem syns prisstolpen från Hedvägen. Följ Runvägen förbi möbelbutikerna eller ta vägen söderut mot bilhallen och travbutiken.

Skyltarna bygger på [Depot Mantorps butikslista](https://www.depotmantorp.se/butiker-restauranger/), [Preem på Hedvägen](https://www.preem.se/stationer/mantorp-mantorp-trafikplats-e4/), [Möbelmästarna](https://www.mobelmastarna.se/mantorp), [Möbel Trend](https://mobeltrend.se/), [Mantorps Travshop](https://mantorpstravshop.se/butiken/om-oss) och [Fikratsson Bil](https://www.fikratssonbil.se/). Logotyperna är nyritade för spelet. Placeringarna är anpassade till banan. Kiosken och lastbilarna är fria miljöval och priserna är påhittade.

Spelet ritar skyltarna lokalt när banan laddas. De delar en textur på 2048 × 2048 eller 4096 × 4096 pixlar. Kör `node tests/shopfronts.mjs` efter ändringar i fasaderna för att testa båda storlekarna.

## Material

Se [materialkällor](dist/art/credits.txt), [Three.js-licensen](dist/LICENSE) och licenser för [Barlow](dist/art/barlow-license.txt), [Barlow Condensed](dist/art/barlow-condensed-license.txt) och [övriga teckensnitt](dist/art/lettering-license.txt).
