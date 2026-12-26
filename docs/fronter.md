# Nio fronter, före och efter

De två första kolumnerna visar samma kameravinkel i [första versionen](https://github.com/patrikmh/brestall/tree/9bdbb109ae08bc8201e61288c4b2bea2eb7162be) och efter ombyggnaden. Till höger syns hur blinkers, stötfångare och lister går runt hörnen. Bilderna kommer från spelets CPU-renderare med halvljuset tänt.

![Nio bilar i tre vyer, med den gamla fronten till vänster och den nya framifrån och snett från sidan](fronter.webp)

## Vad som styr formen

[Karossmåtten](vinterbilar.md) sätter skalan. Lyktornas vinklar, grillarnas bredd och springorna mellan delarna är uppskattade från fotografier. Några bilder visar närliggande årsmodeller eller utrustningsnivåer. Det saknas fabriksritningar som ger en exakt passning för varje enskild del.

| Bil | Detaljer i spelmodellen | Fotounderlag |
|---|---|---|
| BMW 325i E36 | Två små njurar med nio ribbor i varje, runda reflektorer i mörka hus, huvemblem och tre nedre öppningar. | [Front, 1993](https://commons.wikimedia.org/wiki/File:BMW_E36_325i_1993_front.jpg) · [Flera vinklar](https://collectingcars.com/for-sale/1993-bmw-e36-325i) |
| Ford Sierra | Lackad nos med låg ventilationsspringa, böjda inre lyktkanter och en tunn list på stötfångaren. | [Laser, 1989](https://www.ukcardata.co.uk/c/g197cfx-1989-ford-sierra-laser/) · [GL i Fords broschyr, 1987](https://autocatalogarchive.com/wp-content/uploads/2022/02/Ford-Sierra-1987-NL.pdf#page=25) |
| Volvo 360 GLT | Bred rutgrill med diagonal, strålkastartorkare och låg skylt mellan två ljusa dimljus. | [GLT, 1986](https://www.mathewsons.co.uk/auction/lot/lot-308---1986-volvo-360-glt/?lot=38658&sd=1) · [Tredörrars, 1987](https://www.lesanciennes.com/annonce/volvo-360-glt-3-portes-1987-a770204) |
| Mercedes-Benz 190 E | Kromram med tre tvärlister, huvstjärna på fot och skilda ljusfält bakom rektangulära glas. | [190 E 2.0, 1990](https://www.manorparkclassics.com/auction/lot/lot-78---1990-mercedes-benz-190-e-20/?lot=1386&sd=1) · [Bildserie, 1990](https://www.ukcardata.co.uk/c/h129drt-1990-mercedes-benz-190e/) |
| Opel Omega 3000 24V | Klar hörnblinkers, sneda lyktor, lågt trapetsformat galler under emblemet och infällda dimljus. | [3000 24V, 1991](https://www.automotive-auctions.nl/en/offer/A1-18674-young--oldtimers-te-boxmeer/opel-omega-3000-24v-204hp-1991-A1-18674-28/) · [Andra exemplaret](https://www.automotive-auctions.nl/en/offer/A1-27646-young--oldtimers-in-boxmeer/opel-omega-3000-24v-204hp-1991-A1-27646-66/) |
| Opel Ascona B | Finmaskig grill, smala orange hörn, svart stötfångare med blank kant och lackad plåt nedtill. | [Ascona B](https://www.autohaus-pufahl.de/classic-cars/classic-cars/verkaufte/opel-ascona-b-rot-metallic-verkauft) · [Berlina, 1980](https://psauction.com/item/view/498938/opel-ascona-b-2-0-berlina-4667-mil-80) |
| Tesla Model Y Standard | Separata LED-fält, skärmskarv som möter spetsen på lyktan, nedre luftintag och skyltfäste. Kamerahuset är en utvändig detalj. | [Måttskiss och detaljfoton av Standard](model-y.md) |
| Ford Granada Mk II | Två lackerade tvärribbor, Ford-oval, breda glas och två gummiklädda stötfångarhorn. | [Ghia, 1983](https://www.manorparkclassics.com/auction/lot/lot-8---1983-ford-granada-28-ghia/?lot=1101&sd=1) · [2.8 Ghia, 1983](https://www.handh.co.uk/auction/lot/lot-102---1983-ford-granada-28-ghia/?lot=20463&sd=1) |
| Volvo 960 | Grill med 25 lodräta ribbor, klara hörn, låga tvådelade strålkastare med torkare och infällda dimljus. | [960 Executive](https://www.classicgaragecelle.de/--1/volvo-960-executive/) · [960 3.0](https://bilwebauctions.se/en/saab-och-opelauktion-2022/volvo-960-30-3233) |

## Kontrollera passningen

I [winterFront.js](../dist/winterFront.js) följer glas, tätningar och framskärmar samma kurva. Dimljus och luftintag följer stötfångaren på respektive höjd. [Model Y](../dist/modelY.js) har en egen yta för de spetsiga lyktorna. [Ljusmaterialen](../dist/optics90.js) delar upp glasen efter reflektor och drivs av spelets helljus och blinkers.

Kör `node tests/winterBody.mjs` från projektroten. Testet bygger båda geometriuppsättningarna. Det kontrollerar bland annat att ljuspunkterna träffar rätt glas, att skylten syns, att blinkers och dimljus har stöd bakom sig och att blinkers på var sida reagerar separat. Strålarna mot de yttre lyktorna kommer snett framifrån. Testet provar utvalda punkter på varje sida. Kontrollera även hela konturen i garaget från låg vinkel och med ratten vriden.
