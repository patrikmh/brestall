# Bakpartier på åtta vinterbilar

Jag jämförde bakvyer och närbilder med spelmodellerna rakt bakifrån och snett bakifrån. [Bildkällor och lampdiagram för varje bil](bakpartier.md#bild--och-funktionsunderlag) visar vilka utföranden som stått modell. Måtten nedan är val i [spelmodellerna](../dist/winterRear.js). Fotografierna ger underlag för proportioner, men räcker inte för att fastställa fabriksmått.

## Tretton ändringar på var och en av de åtta bilarna

Varje punkt räknas en gång per bil, även när delen finns på båda sidor.

1. Lyktornas innerhörn har fått olika radier per bil. Glaset följer hörnet ända fram till kanten utan att de smalaste fälten viker sig dubbla.
2. Lyktglasen välver sig också på höjden, med störst djup mitt på lyktan.
3. En profilerad tätningslist följer lykthuset runt hela ytterkanten.
4. Skiljeväggarna mellan lampfälten följer glasets krökning och slutar vid respektive fältgräns.
5. Luckans nederkant har ett vikt överhäng som tunnas ut mot luckskarvarna.
6. Skyltbrunnen har fått en modellanpassad bredd och rundade presshörn med plan botten.
7. Skylthållaren har fått ett underlag som möter plåten i brunnen.
8. Skyltlyktornas hus går in i sitt fäste och ljusfönstren lutar mot skylten.
9. Låscylindern sitter i ett djupare beslag med metallring runt nyckelhålet.
10. Stötfångaren svänger runt skärmarna med en egen hörnradie för varje modell.
11. Stötfångarens öppna ändar har fått slutna gavlar som viker in mot hjulhuset. Nederkanten slutar före överkanten.
12. Skyddslisten har en bärande botten och en rundad, utskjutande kant som följer stötfångaren.
13. Ändrören har fått omvikta mynningar med mörka innerväggar. Sneda mynningar följer rörets riktning.

## Skillnader mellan modellerna

Mått i millimeter. Skyltbrunnens bredd mäts i höjd med skyltens mitt. Tabellen anger även ytterligare korrigeringar för respektive bil.

| Bil och bildreferens | Lyktans inre hörnradie | Skyltbrunnens bredd | Stötfångarens hörnradie | Ytterligare ändringar |
|---|---:|---:|---:|---|
| [BMW 325i E36](https://commons.wikimedia.org/wiki/File:Bmw_e36_325i_1993_rear.jpg) | 16 | 674 | 160 | Bredare handtag över skylten. Inpassad rundel med tunn metallring. Lucka i stötfångaren över de dubbla rören. |
| [Ford Sierra 2.0i](https://oldcarfoto.ru/photo/37085/) | 8 | 618 | 201 | Större avstånd mellan baklyktorna. Smalare, högre låshus. Ljus rand i stötfångaren. Ändröret böjer av nedåt och åt vänster. |
| [Volvo 360 GLT](https://www.stonecoldclassics.com/wp-content/uploads/2018/12/1988-Volvo-360-GLT-SR-rear-low.jpg) | 7 | 654 | 130 | Högre vinge med lutande yttre stöd. Metallgrepp under låset. Svart mittpanel ända fram till lyktorna. Tydligare utåtböjt avgasrör. |
| [Mercedes-Benz 190 E](https://goauctionmpc.blob.core.windows.net/stock/1357-3.jpg?v=63821068135280) | 7 | 580 | 160 | Stjärnan har fått kilformade ekrar och eget mittfäste. Låset har flyttats fritt från ringen. Mörkare och smalare spår mellan glasets ribbor. |
| [Opel Omega 3000 24V](https://www.stasmotors.de/fahrzeug/opel-omega-3000-24v) | 19 | 690 | 181 | Bredare grepp under den svarta listen. Ljus kant upptill på stötfångaren. Mittlucka i skyddslisten. Två öppna, rundat rektangulära avgasmynningar. |
| [Opel Ascona B](https://psauction.com/item/view/498938/opel-ascona-b-2-0-berlina-4667-mil-80) | 10 | 580 | 102 | Ljusare infattning runt de korta lyktorna. Mörk ovansida på stötfångaren under den ensamma skyltlyktan. Grundare pressning kring skylten i höjdled. |
| [Ford Granada 2.8i](https://cdn.urbantecno.com/urbantecno/2024/05/matricula_provincial_sevilla.jpg) | 6 | 578 | 126 | Profilerade stående stötskydd på metallfästen. Bredare svart sockel under lyktan. Tunnare horisontella spår. Justerat avstånd mellan Granada, 2.8i och Ghia. |
| [Volvo 960](https://bid.cars/en/lot/1-50435643/1996-Volvo-960-YV1KS9605T1091032) | 13 | 670 | 207 | Längre avfasning på övre innerhörnet. Diagonal skarv som följer glasets nya yta. Pressveck under lyktorna. Låset följer skyltbrunnens djup. Högerröret böjer nedåt. |

## Kontroller

För varje bil granskades helheten, ytterhörnet och området runt låset i separata närbilder. [Geometritestet](../tests/winterBody.mjs) kontrollerar bland annat yttermått, hjulfrigång, registreringsskyltens synlighet samt att ljuskällorna träffar rätt glasfält för båda renderingsvägarna.
