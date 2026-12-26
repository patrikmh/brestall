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

Karossens tvärsnitt, stolpar, skärmkanter och lyktornas placering är uppskattade från bilder. Exempelvis ligger B-stolpens bas 280 mm bakom mitten och hjulhusets radie är 411 mm i spelet. De värdena är modellval. Bilder och ritningar används som visuella referenser. Spelets kaross, lister, text och ljusfält byggs i kod.

Fronten har ett indraget luftintag under skylten. Tre vågräta lameller löper mellan de täckta hörnen. Vid överkanten sitter ett litet kamerahus, en visuell detalj som motsvarar utförandet med [främre kamera i Teslas instruktionsbok](https://www.tesla.com/ownersmanual/modely/en_gb/GUID-682FF4A7-D083-4C95-925A-5EE3752F4865.html). Skyltens framsida ligger 3 mm framför stötfångarens mitt.
