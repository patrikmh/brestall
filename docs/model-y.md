# Tesla Model Y Standard RWD, 2026

Spelmodellen i [modelY.js](../dist/modelY.js) utgår från den europeiska, bakhjulsdrivna instegsversionen. Den känns igen på frontens två separata, smala ljusfält, den släta ytan mellan dem och den mörka listen mellan de vinklade bakljusen. Taket är mörkt utvändigt och har en täckande innertakspanel. Bakre registreringsskylten sitter långt ned i den svarta stötfångaren.

## Mått och ritning

[Teslas måttabell för Europa](https://www.tesla.com/ownersmanual/modely/en_eu/GUID-1E76B638-7B12-4D9A-8767-94B7F1E92A0E.html) har separata tabeller för Model Y, Premium och Performance. Värdena nedan kommer från den första tabellen. [Måttskissen med fram- och sidovy](https://www.tesla.com/ownersmanual/images/GUID-E437CBFB-A255-4C52-883A-0D05296A7E78-online-en-US.png) visar hur A–H mäts. Den avbildade fronten har en genomgående ljusramp, så fotografierna av Standard styr utformningen av lamporna.

| Referens | Mått i mm | Användning i modellen |
| --- | ---: | --- |
| A, längd | 4 794 | Med främre skyltfäste 4 797 |
| B, bredd | 1 920 | Med utfällda speglar 2 129 |
| C, höjd | 1 621 | Takets högsta punkt |
| D, hjulbas | 2 890 | Axelcentrum vid −1 445 och +1 445 |
| E, överhäng fram | 893 | Främsta karosspunkt vid −2 338 |
| F, överhäng bak | 1 011 | Bakersta karosspunkt vid +2 456 |
| G, markfrigång | 152 | Olastad bakhjulsdriven bil |
| H, spårvidd | 1 655 | Samma på båda axlarna |

Origo ligger på marken mitt mellan axlarna. Positiv z pekar bakåt. [Teslas däcktabell](https://www.tesla.com/ownersmanual/modely/en_eu/GUID-FDDB10EF-FFA9-46EB-B8CC-03614AE92B6B.html) anger 235/55 R18 för 18-tumsfälgarna. Det ger en nominell obelastad radie på 357,85 mm. Måtten anges i [winterModels.js](../dist/winterModels.js).

## Fotoreferenser

| Vy | Detaljer att jämföra |
| --- | --- |
| [The Independent, rakt framifrån](https://www.independent.co.uk/cars/electric-vehicles/tesla-model-y-standard-uk-price-b2878320.html) | Huvens framkant, de två ljusfälten, locket till bogseröglan och luftintagets rundade hörn |
| [InsideEVs, snett framifrån](https://insideevs.com/news/774980/2026-tesla-model-y-standard-affordable-ev/) | Sömmarna vid framskärmen, vecket under lyktan och den svarta underläppen |
| [Diariomotor, sidoprofil](https://www.diariomotor.com/noticia/precio-tesla-model-y-standard/) | Takbåge, nedre dörrveck, infällda handtag och bakre sidorutans spets |
| [CarExpert, främre lyktan](https://images.carexpert.com.au/resize/1920/-/app/uploads/2026/01/2026-Tesla-Model-Y-Standard-23.jpg) | Ljusfältets inre kant och skarven mot motorhuven |
| [CarExpert, bakre lyktan](https://images.carexpert.com.au/resize/1920/-/app/uploads/2026/01/2026-Tesla-Model-Y-Standard-24.jpg) | Röd vinkel, mörk list och bakluckans skarv |
| [Car and Driver, bakifrån i rörelse](https://www.caranddriver.com/reviews/a68851083/2026-tesla-model-y-standard-drive/) | Bakrutans lutning, luckans överkant, reflexer och nedre skyltläge |
| [DailyRevs, bildserie](https://www.dailyrevs.com/cars/2026-tesla-model-y-standard) | Helhetsintryck, hjulhus, dörrspeglar och kupé |

## Stolpar och sidorutor

På [sidobilden av en vit Model Y Standard](https://www.electrive.com/media/2025/10/tesla-model-y-standard-2025-04-min.jpeg) med 1 000 × 666 pixlar ligger hjulcentrumen vid ungefär x = 212 och 765, räknat från vänster. Hjulbasen ger en lokal skala på 2 890 / 553 ≈ 5,23 mm per pixel. En första uppskattning av längdpositionen blir då z ≈ (x − 488,5) × 5,23 mm. Som kontroll användes [en grå Standard](https://images.caradisiac.com/images/9/1/1/4/219114/S1-que-vaut-le-moins-cher-des-tesla-model-y-865044.jpg) och Teslas måttskiss. Perspektiv, skuggor och skillnader i sidled mellan glas och hjul ger osäkerhet på flera centimeter. Bilden av den vita bilen visar exempelvis en mindre längd i förhållande till hjulbasen än måttabellen anger.

I spelet mäts A längs vindrutans yttre skarv. B är mitten av det breda svarta fältet och C den smala listen mellan bakdörrens rörliga glas och den fasta triangelformade rutan. Dörrens bakre plåtskarv möter fönsterlisten 85 mm bakom C. Tabellens koordinater avser spelmodellen i millimeter. Höjden y mäts från marken.

| Linje | Bildens x nere → uppe, cirka | Nedre punkt (z, y) | Övre punkt (z, y) | Lutning mot marken |
| --- | --- | --- | --- | --- |
| A | 280 → 427 | −1 117, 1 012 | −325, 1 472 | 30° |
| B | 550 → 566 | 320, 1 098 | 405, 1 528 | 79° |
| C | 712 → 717 | 1 177, 1 165 | 1 204, 1 409 | 84° |

Både B och C lutar svagt bakåt. Avståndet i längdled mellan dem minskar från 857 mm vid rutornas underkant till 799 mm upptill. Det fasta glasets spets ligger vid z = 1 624 och y = 1 271 mm. Främre sidorutans spets vid spegelfästet ligger vid z = −883 och y = 1 039 mm. Även karossens tvärsnitt, skärmkanter och lyktornas placering är uppskattade från bilder. Spelets kaross, lister och glas byggs i kod.

## Front

Fronten har ett indraget luftintag under skylten. Tre vågräta lameller löper mellan de täckta hörnen. Vid överkanten sitter ett litet kamerahus, en visuell detalj som motsvarar utförandet med [främre kamera i Teslas instruktionsbok](https://www.tesla.com/ownersmanual/modely/en_gb/GUID-682FF4A7-D083-4C95-925A-5EE3752F4865.html). Skyltens framsida ligger 3 mm framför stötfångarens mitt.

## Bakparti och bakljus

[Caradisiacs bakvy](https://images.caradisiac.com/images/9/1/1/4/219114/S1-que-vaut-le-moins-cher-des-tesla-model-y-865052.jpg) visar Standard med tända ljus. Den mörka listens höjd i mitten är ungefär 17 pixlar, och avståndet från överkanten till bakljusens nedre spetsar är omkring 33 pixlar. I samma bild är bilen ungefär 390 pixlar bred. Med 1 920 mm som referensbredd motsvarar detta cirka 84 respektive 162 mm. I modellen är mittlisten 81 mm hög. Perspektivet gör att enskilda mått från bilden är ungefärliga.

| Underlag | Detaljer i modellen |
| --- | --- |
| [Top Gear, yttre hörnet](https://www.topgear.com/sites/default/files/2026/01/UK_Press_YS-31.jpg) | En böjd ljusledare på varje sida. Den vågräta armen är smalare än det nedåtgående fältet. En tonad kil fortsätter ut mot bakskärmen. |
| [Vit Standard snett bakifrån](https://uploads.tff-forum.de/original/4X/0/b/b/0bb28df12c8eab0d68843b2ae5fc476d245d718d.jpeg) | Bakluckans övre kant, vecket under lyktorna och de smala ljusfönstren under den röda armen. |
| [Caradisiac, släckta lampor](https://images.caradisiac.com/images/9/7/8/2/219782/S0-la-tesla-model-y-standard-presentee-au-salon-de-bruxelles-2026-868073.jpg) | Infälld EU-skylt, reflexer, lock till bogserögla och nedre stötfångarens välvda kant. |

Spelet tänder bromsljuset i ljusledarens yttre del och i det höga mittfältet. Backljus och blinkers har egna fönster nedanför den vågräta armen. Fördelningen mellan funktionerna är en uppskattning eftersom bilderna inte visar varje ljusfunktion separat. Mittlisten är mörk även när positionsljusen lyser. Det lilla kamerahuset under listen är en detalj i karossen.

Ljusledarens sidoväggar går in i det mörka lykthuset så att ljuset sitter ihop med karossen även snett bakifrån. Skylten sitter mot hållaren i stötfångarens försänkning.

I Caradisiacs bakvy är glaset omkring 220 pixlar brett. Bakrutan sitter längre från kameran än stötfångaren, så bredden är uppskattad. I [version 60](bakrutor.md) är det synliga glaset 1 084 mm brett upptill och 814 mm mellan de rundade nederhörnen. På mittlinjen går glaset från z = 1 401 till z = 2 083 mm. Tätningen följer glaset och de lackerade sidorna på luckan. Se också [ändringarna av front, speglar, dörrar och ljus](detaljer-model-y.md).

Det höga bromsljuset följer bakrutans välvning nära överkanten. Under det löper 14 värmetrådar mellan två lodräta ledare. Antal och tjocklek är visuella modellval. WebGL visar trådarna och bromsljuset genom glaset. CPU-versionen har också transparent glas. Där ritas trådarna och bromsljuset på glasets utsida för att synas vid låg upplösning.

## Bromsljus vid gasuppsläpp

[Teslas handbok](https://www.tesla.com/ownersmanual/modely/en_eu/GUID-3DFFB071-C0F6-474D-8A45-17BE1A006365.html) beskriver hur bromsljusen tänds vid kraftig regenerativ inbromsning. Spelet använder den bromskraft som drivhjulen kan överföra till vägen. Vid gasuppsläpp på blankis kan bromsverkan bli för liten för att tända lamporna.

Gränserna i [chassimodellen](../dist/chassis.js) är valda för spelet. Ljusen tänds över 1,2 m/s² och släcks vid 0,75 m/s² eller lägre. Två olika gränser motverkar flimmer när greppet växlar. Fotbroms och handbroms kan fortfarande tända lamporna oberoende av återvinningen.
