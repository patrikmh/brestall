# Vänsterspaken och framhjulen

När du sätter tummen på eller nära knoppen blir den punkten nolläget tills du släpper. För tummen i sidled. Du kan röra den uppåt eller nedåt utan att styra. Ett tryck direkt på en pil ger fullt spakutslag. I hög fart begränsas hjulvinkeln gradvis. Du får tillbaka mer av utslaget när du styr emot en sladd.

| Spakläge | Rörelse från mitten till fullt utslag på en 160 px bred spak | Kommando efter 25,6 px |
| --- | ---: | ---: |
| Precision | 72,8 px | 24 % |
| Normal, förvalt | 60,8 px | 35 % |
| Direkt | 48,8 px | 50 % |

Procenten avser en rak rörelse från mitten i [spaktestet](../tests/steeringInput.mjs). Spelet dämpar darrningar i en stilla tumme utan att lägga till en timer. Drar du långt förbi kanten kan du börja räta upp direkt. Den innersta halvan av rörelsen återfår samma skala och nolläge.

## Hur bilen svarar

- Knoppen följer tummens kommando. Gradmätaren visar den beräknade vinkeln för ett tänkt hjul i framaxelns mitt. Innerhjulet styr mer och ytterhjulet mindre. I förarvyn rör sig ratten enligt antalet rattvarv mellan ändlägena.
- Vid krypfart utgår styrstoppet från hjulbas, främre spårvidd, däckbredd och vänddiameter. Vid små utslag är det i stället styrutväxlingen som bestämmer hur mycket hjulen vrids per rattgrad. En kort styrväxel kan kännas snabb och ändå ge en stor vändcirkel.
- Vid körning byggs sidkraften upp gradvis. Däcksidans höjd, rullradie och en uppskattad kontaktyta påverkar hur fort det går. Axellast per däckbredd används som mått på kontaktytans längd vid likartat lufttryck. Viktfördelning, fjädring, drivning och underlag påverkar sedan hur bilen följer hjulen. Svarstider, däcktryckets inverkan och ombyggda bilar är uppskattningar för spelet.
- När föraren styr emot under en sladd får analoga kommandon över 75 % extra snabb respons. Styrningen väljer aldrig sida själv.

## Prov i fysikmotorn

[Provet av vändcirkeln](../tests/turningCircles.mjs) håller längdhastigheten vid 1,4 m/s, ungefär 5 km/h. Det följer yttersta framhjulets bana och räknar in däckets halva bredd på varje sida. Alla 62 kombinationer provas åt båda håll, framåt och bakåt. Toleransen mot spelets målvärden är 10 cm framåt och 15 cm bakåt. Det mäter hur väl simuleringen följer tabellen. Måtten är inte verifierade genom körprov på riktiga bilar.

I samma prov tar det ungefär 117 ms för Model Y Standard, 183 ms för Volvo 745 och 208 ms för Volvo 144 att nå 90 % av styrutslaget vid fullt spakkommando från stilla ratt. Med fullt utslag är deras vänddiametrar 12,13, 9,90 respektive 9,25 m.

[Motstyrningsprovet](../tests/steeringFeel.mjs) byter från fullt spakutslag till fullt motsatt kommando vid 40 km/h och 0,30 radianers sladdvinkel. Tiden tills styrningen når 25 % åt andra hållet sjönk från 92 till 75–83 ms vid 120 fysiksteg per sekund för de 20 grundbilarna. Skärmens och fingrets fördröjning tillkommer.

## Styrning och däck på äldre Volvo

Tabellen anger vänddiameter vid däcket i meter, rattvarv mellan ändlägena och nominell styrutväxling. Hjulbas och främre spårvidd anges i meter. För varje årsmodell används den marknad och utrustning som ligger närmast spelets variant.

| Modell | Hjulbas / spårvidd fram | Däck | Vänddiameter | Rattvarv | Utväxling |
| --- | --- | --- | --- | --- | --- |
| [PV 544 B18A 1964][pvhand] | 2,60 / 1,29 | [5,90–15][pvswe] | 9,8 | 3,25 | 15,5 |
| [144][swe140] och [145][swe145] de Luxe 1971 | 2,62 / 1,35 | 165 SR 15 | 9,25 | 4 | [17,5][usa140] |
| [244 och 245 GL 1987][usa87] | 2,65 / 1,43 | 185/70 R14 på 244 och 185 R14 på 245 | [9,8][swe240] | 3,5 | 17,3 |
| [744 och 745 GLE 1987][usa87] | 2,77 / 1,47 | 185/70 R14, Turbo 195/60 R15 | [9,9][usa740] | 3,5 | 16,9 |
| [940][nl940] och [945][nl945] GLE 2.3i 1994 | 2,77 / 1,47 | 195/65 R15 | 9,9 | [3,5][usa95] | 16,9 |
| [850 och 855 GLT 1994][uk850] | 2,665 / 1,52 | 195/60 R15 | 10,2 | [3,2][usa95] | 16,8 |
| [850 och 855 T-5 1994][uk850] | 2,665 / 1,52 | 205/50 R16 | 10,6 | [3,2][usa95] | 16,8 |

- Volvo anger två vänddiametrar för 140-serien. Däckets ytterkant beskriver 9,25 m och karossens ytterkant 10,0 m. Bakhjulsaxelns mitt följer en snävare cirkel. Hjulbas, främre spårvidd och halva däckbredden behövs för att räkna om till den cirkeln.
- För PV anger Volvos återförsäljarhandbok 3¼ rattvarv både i specifikationen och i tabellen för [544 Special][pvspecial]. Vänddiametern följer specifikationen på s. 20 och den svenska broschyren. Styrutväxlingen är osäkrare eftersom [en tidigare exportbroschyr][pvexp] anger 16,5 för 90 hk-versionen. På 140-serien bekräftar Volvos amerikanska material från 1971 utväxlingen 17,5 och fyra rattvarv.
- För 740 används 1987 års chassi- och hjuldata med vänddiameter från 1989 års instruktionsbok. För 940 och 850 kommer rattvarv och utväxling från Volvos amerikanska modellår 1995. Vänddiameter och däck kommer från europeiska specifikationer. Amerikanska 940 hade också smalare däck. Diesel, trim och andra däckval kan avvika.
- Däckens effektiva rullradie och styrningens svarstid i spelet är uppskattningar. 850 GLT och T-5 har samma nominella styrutväxling men olika vänddiameter.

[pvhand]: https://volvo1800pictures.com/document/sales_handbook/sales_handbook.pdf#page=20
[pvspecial]: https://volvo1800pictures.com/document/sales_handbook/sales_handbook.pdf#page=88
[pvexp]: https://viaretro.com/wp-content/uploads/2021/07/PV544BrochureDecember1961.pdf#page=11
[pvswe]: https://www.solhem9.se/Broschyrbank_ovrigt_2013/Volvo_PV_544.pdf#page=11
[swe140]: https://www.240.se/litteratur/RSP50058.pdf#page=18
[swe145]: https://www.240.se/litteratur/RSP50154_2.pdf#page=6
[usa140]: https://240.se/litteratur/eng71.pdf#page=28
[usa87]: https://volvoclub.org.uk/press/pdf/presskits/1987MY-PressKit.pdf#page=29
[swe240]: https://www.240.se/litteratur/tp2730.pdf#page=94
[usa740]: https://s3cf792cad773e861.jimcontent.com/download/version/1612695237/module/15689022722/name/Volvo%2520740%2520Owner%2527s%2520Manual.pdf#page=122
[nl940]: https://www.autoweek.nl/auto/9495/volvo-940-gle-2-3i/
[nl945]: https://www.autoweek.nl/auto/9502/volvo-940-estate-gle-2-3i/
[usa95]: https://volvoclub.org.uk/press/pdf/presskits/1995MY-PressKit.pdf#page=26
[uk850]: https://volvoclub.org.uk/press/pdf/presskits/850T5PressKit1993.pdf#page=12

## Styrning och däck på de nio vinterbilarna

Hjulbas, främre spårvidd och vänddiameter anges i meter. Tabellen visar referenser för [bilarnas originalutföranden](vinterbilar.md). Streck betyder att källorna saknar ett säkert värde för vald variant. Spelets motsvarande tal är uppskattningar.

| Modell | Hjulbas / spårvidd fram | Framdäck | Vänddiameter | Rattvarv | Utväxling |
| --- | --- | --- | --- | --- | --- |
| [BMW 325i E36 1993][e36] | 2,700 / 1,408 | [205/60 R15][bmwt] | 10,40 | 3,4 | [16,8][bmwr] |
| [Ford Sierra 2.0i GL 1989, ZF][sierrazf] | 2,608 / 1,452 | [185/65 R14][sierrat] | 10,00 | 3,50 | 16,77 |
| [Volvo 360 GLT 1986][v360] | 2,400 / 1,380 | [175/65 R14][v360t] | 9,35 | 4,4 | — |
| [Mercedes-Benz 190 E 2.0 KAT 1990][w201] | 2,665 / 1,441 | 185/65 R15 | 10,56 | 3,32 | 16,66 |
| [Opel Omega A 3000 24V 1991][omega24] | 2,730 / 1,462 | 205/65 R15 | 11,00 | — | [15,0][omega24s] |
| [Opel Ascona B 2.0 E 1979][ascona] | 2,518 / 1,380 | 185/70 R13 | 10,10 | — | [≈20,0][asconas] |
| [Tesla Model Y Standard 2026][mys] | 2,890 / 1,655 | [235/55 R18][myt] | 12,13 | 2,4 | — |
| [Model Y Dual Motor, Premium][mydim] | 2,890 / 1,636 | [255/45 R19][myt] | 12,13 | 2,4 | — |
| [Model Y Performance][mydim] | 2,890 / 1,636 | [255/35 R21][myt] | 12,10 | 2,4 | — |
| [Ford Granada 2.8i 1983, servo][granadas] | 2,769 / 1,515 | [195/70 R14][granadat] | 11,20 | 3,55 | 17,54 |
| [Volvo 960 3.0 1996][v960] | 2,770 / 1,500 | 195/65 R15 | 9,70 | 3,5 | — |

- [Tesla][mys] mäter mellan trottoarkanter. Performance har 275/35 R21 bak och 1,622 m bakre spårvidd. Premium har även 20-tumshjul som alternativ.
- BMW:s verkstadshandbok anger 10,40 m mellan väggar. [Opels äldre Ascona B-handbok][asconas] skiljer på 9,30 m för hjulspåret och 10,10 m för karossen. För Ascona 2.0 E saknas en bekräftad spårdiameter. Vändmått med annan eller okänd mätmetod är närmevärden för däckets bana i spelet.
- Sierra har flera styrväxlar. ZF med servo är ett modellval. Granadas styrdata kommer från en servostyrd Ghia 2.8i och däcken är ett Mk II-alternativ. Omega följer Opels 3000 24V-blad från januari 1992.
- Volvo anger 4,4 rattvarv för 360 med manuell styrning. [Den nederländska broschyren][v360] visar 185/60 R14 på GLT. Spelets 175/65 R14 följer uppgiften för den tredörrars bilen i DearCars.

[e36]: https://automotrizenvideo.com/wp-content/uploads/2012/02/Manual%252Bde%252BTaller%252BSERIE-3-E36%252BGasolina.pdf#page=64
[bmwr]: https://s3.bimmerfile.com.s3.amazonaws.com/wp-content/uploads/2012/05/40Jahre_M_Fahrzeuge_gb.pdf#page=11
[bmwt]: https://www.auto-data.net/en/bmw-3-series-sedan-e36-325i-192hp-10041
[sierrazf]: https://www.fordbook.ru/en/other/sierra/chassis/gur/tehnicheskie-harakteristiki-rulevogo-upravleniya-s-gur
[sierrat]: https://www.motomobil.com/fileadmin/_2020/prospekte/Prospekte_Ford_Allgemein/Ford_CARS_Magazine_Scorpio_MK1_Sierra_MK2_Escort_MK4_Fiesta_MK3_1989_englisch.pdf#page=97
[v360]: https://autocatalogarchive.com/wp-content/uploads/2021/06/Volvo-340-1986-NL.pdf#page=36
[v360t]: https://www.dearcars.com/catalog/volvo/360/75614
[w201]: https://mbclubs.de/index.php/fahrzeugtypen/baureihen/w-201/704-190ekat
[omega24]: https://www.opel-team-niedersachsen.de/media/files/Omega-A-1992-01-3000TechnischeDaten.pdf#page=3
[omega24s]: https://www.opel-team-niedersachsen.de/media/files/Omega-A-1992-01-3000TechnischeDaten.pdf#page=1
[ascona]: https://www.auto-data.net/en/opel-ascona-b-facelift-1979-2.0-e-110hp-2063
[asconas]: https://www.opel-ascona.com/phocadownload/handboek/A-carroserie_chassis.pdf#page=13
[mys]: https://www.tesla.com/ownersmanual/modely/en_eu/GUID-E414862C-CFA1-4A0B-9548-BE21C32CAA58.html
[mydim]: https://www.tesla.com/ownersmanual/modely/en_eu/GUID-1E76B638-7B12-4D9A-8767-94B7F1E92A0E.html
[myt]: https://www.tesla.com/ownersmanual/modely/en_eu/GUID-FDDB10EF-FFA9-46EB-B8CC-03614AE92B6B.html
[granadas]: https://www.pieldetoro.net/web/pruebas/ver.php?ID=680.16
[granadat]: https://www.longstone.com/ford-granada-tire-pressures
[v960]: https://volvoclub.org.uk/press/pdf/presskits/960PressKitJuly1995.pdf#page=54
