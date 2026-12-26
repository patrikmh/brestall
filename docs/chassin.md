# Chassin i Bre’ställ v46

Fram till version 45 hade varje bil sex handsatta tal för hur den svängde, lutade och bromsade, och de var nästan lika för alla trimnivåer. Nu räknas köregenskaperna fram ur hjulbas, spårvidd, fjädrar, krängningshämmare, däck, bromsar och differential. Underlaget och formlerna ligger i `dist/suspension.js`.

## Underlag per bil

Fjädrarna anges i N/mm vid hjulet, fram och bak. Krängningshämmarna anges i mm, fram och bak.

| Bil | Trim | Fjädrar | Krängningshämmare | Bromsar | Diff | Sänkt |
| --- | --- | --- | --- | --- | --- | ---: |
| PV544 | Original | 17 / 17 | 16 / – | Trummor | Öppen | 0 mm |
| PV544 | Turbo | 20 / 19 | 19 / – | Skivor | Diffbroms | 15 mm |
| PV544 | Busbygge | 32 / 26,6 | 19 / – | Skivor | Svetsad | 45 mm |
| 144 | Original | 18 / 17 | 18 / – | Skivor | Öppen | 0 mm |
| 144 | Turbo | 20,3 / 18,7 | 21 / 16 | Skivor | Diffbroms | 15 mm |
| 144 | Busbygge | 32,5 / 26,2 | 21 / 16 | Skivor | Svetsad | 45 mm |
| 145 | Original | 18 / 24 | 18 / – | Skivor | Öppen | 0 mm |
| 145 | Turbo | 20,3 / 25,5 | 21 / 16 | Skivor | Diffbroms | 15 mm |
| 145 | Busbygge | 32,5 / 35,7 | 21 / 16 | Skivor | Svetsad | 45 mm |
| 244 | Original | 17,5 / 18,7 | 20 / – | Skivor | Öppen | 0 mm |
| 244 | Diesel | 20,3 / 18,7 | 21 / – | Skivor | Öppen | 0 mm |
| 244 | Turbo | 20,3 / 18,7 | 23 / 21 | Ventilerade skivor | Diffbroms | 15 mm |
| 244 | Busbygge | 32,5 / 26,2 | 23 / 21 | Ventilerade skivor | Svetsad | 45 mm |
| 245 | Original | 17,5 / 27,1 | 20 / – | Skivor | Öppen | 0 mm |
| 245 | Diesel | 20,3 / 27,1 | 21 / – | Skivor | Öppen | 0 mm |
| 245 | Turbo | 20,3 / 27,1 | 23 / 21 | Ventilerade skivor | Diffbroms | 15 mm |
| 245 | Busbygge | 32,5 / 37,9 | 23 / 21 | Ventilerade skivor | Svetsad | 45 mm |
| 744 | Original | 21,7 / 24,2 | 22 / 16 | Ventilerade skivor | Öppen | 0 mm |
| 744 | Turbo | 21,7 / 24,2 | 23 / 19 | Ventilerade skivor | Diffbroms | 0 mm |
| 744 | Busbygge | 34,7 / 33,9 | 23 / 19 | Ventilerade skivor | Svetsad | 45 mm |
| 745 | Original | 22,4 / 30,5 | 22 / 16 | Ventilerade skivor | Öppen | 0 mm |
| 745 | Turbo | 22,4 / 30,5 | 23 / 19 | Ventilerade skivor | Diffbroms | 0 mm |
| 745 | Busbygge | 35,8 / 42,7 | 23 / 19 | Ventilerade skivor | Svetsad | 45 mm |
| 940 | Original | 22,4 / 24,2 | 23 / 16 | Skivor, ABS | Öppen | 0 mm |
| 940 | Turbo | 22,4 / 24,2 | 23 / 21 | Skivor, ABS | Diffbroms | 0 mm |
| 940 | Busbygge | 35,8 / 33,9 | 23 / 21 | Skivor, ABS | Svetsad | 45 mm |
| 945 | Original | 22,4 / 30,5 | 23 / 16 | Skivor, ABS | Öppen | 0 mm |
| 945 | Turbo | 22,4 / 30,5 | 23 / 21 | Skivor, ABS | Diffbroms | 0 mm |
| 945 | Busbygge | 35,8 / 42,7 | 23 / 21 | Skivor, ABS | Svetsad | 45 mm |
| 850 | Original | 24 / 22 | 20 / 19,5 | Skivor, ABS | Öppen | 0 mm |
| 850 | Turbo | 24 / 22 | 21 / 20 | Skivor, ABS | Öppen, lite spärr | 10 mm |
| 850 | Busbygge | 30 / 38,5 | 20 / 23 | Skivor, ABS | Diffbroms | 45 mm |
| 855 | Original | 24 / 26 | 20 / 19,5 | Skivor, ABS | Öppen | 0 mm |
| 855 | Turbo | 24 / 26 | 21 / 20 | Skivor, ABS | Öppen, lite spärr | 10 mm |
| 855 | Busbygge | 30 / 45,5 | 20 / 23 | Skivor, ABS | Diffbroms | 45 mm |

- **Original** är bilen som den lämnade fabriken.
- **Turbo** är fabrikens turbochassi på 740, 940 och 850. De äldre bilarna får det som hör till ett eftermonterat turbokit: tyngre framfjädrar, tjockare hämmare, lägre däck och bättre bromsar.
- **Busbygge** har kapade fjädrar, hårda dämpare och svetsad diff. På 850 och 855 är det bakaxeln som görs hård, eftersom de drar på framhjulen.

## Så påverkar chassit körningen

1. **Hjulbas och massa.** Lång bil med tung bakdel har större motstånd mot att vridas. Därför är PV:n kvickast i ratten och 245 trögast.
2. **Fjädrar, hämmare och spårvidd** avgör hur mycket bilen lutar och hur snabbt tyngden flyttar sig. Fördelningen mellan fram- och bakaxel avgör vilken ände som släpper först.
3. **Däckets sida.** En hög däcksida ger efter innan den svarar. Lägre däck ger snabbare och skarpare styrsvar.
4. **Bromsar.** Trummor tar långsamt och ger längst bromssträcka. På bilar med ABS går det att styra med bromsen nere.
5. **Svetsad diff** trycker bilen rakt fram när du rullar in i en sväng på lätt gas. När hjulen spinner eller handbromsen är åtdragen försvinner motståndet.
6. **Bakaxelns upphängning** påverkar hur bra kraften når snön. 740 och 940 håller sin axel stadigare än 140 och PV.

## Före och efter

Värdena är före → efter. Broms är sträckan från 40 km/h på packad snö. Lutning är karossens största lutning i en sväng i 40 km/h. Sladd är vinkeln som bilen når när du släpper gasen mitt i svängen.

| Bil | Trim | Broms, m | Lutning, grader | Sladd vid gassläpp, grader |
| --- | --- | ---: | ---: | ---: |
| PV544 | Original | 13,3 → 14,1 | 4,42 → 6,35 | 9,8 → 11,4 |
| PV544 | Turbo | 13,3 → 12,5 | 4,09 → 4,39 | 13,4 → 13,2 |
| PV544 | Busbygge | 13,3 → 12,4 | 3,76 → 2,68 | 22,6 → 20,1 |
| 144 | Original | 12,7 → 12,8 | 3,77 → 5,32 | 7,9 → 7,6 |
| 144 | Turbo | 12,7 → 12,6 | 3,49 → 3,50 | 10,8 → 9,0 |
| 144 | Busbygge | 12,7 → 12,4 | 3,21 → 2,27 | 16,4 → 13,4 |
| 145 | Original | 13,1 → 13,2 | 4,23 → 4,91 | 5,6 → 5,8 |
| 145 | Turbo | 13,1 → 13,0 | 3,91 → 3,38 | 6,7 → 6,7 |
| 145 | Busbygge | 13,1 → 12,8 | 3,59 → 2,20 | 12,1 → 10,5 |
| 244 | Original | 11,9 → 12,8 | 3,31 → 4,57 | 8,1 → 7,1 |
| 244 | Turbo | 11,9 → 11,4 | 3,06 → 2,77 | 13,0 → 11,7 |
| 244 | Busbygge | 11,9 → 11,2 | 2,82 → 1,90 | 20,8 → 19,0 |
| 245 | Original | 12,3 → 13,2 | 3,43 → 4,12 | 5,1 → 4,9 |
| 245 | Turbo | 12,3 → 11,7 | 3,17 → 2,67 | 9,9 → 8,8 |
| 245 | Busbygge | 12,3 → 11,6 | 2,91 → 1,84 | 17,9 → 15,6 |
| 744 | Original | 10,9 → 11,6 | 2,60 → 3,00 | 6,4 → 8,9 |
| 744 | Turbo | 10,9 → 11,3 | 2,41 → 2,75 | 10,3 → 11,8 |
| 744 | Busbygge | 10,9 → 11,2 | 2,22 → 1,69 | 21,1 → 21,0 |
| 745 | Original | 11,5 → 11,9 | 2,85 → 2,89 | 6,0 → 6,1 |
| 745 | Turbo | 11,5 → 11,7 | 2,64 → 2,66 | 8,7 → 8,1 |
| 745 | Busbygge | 11,5 → 11,5 | 2,43 → 1,65 | 18,2 → 17,6 |
| 940 | Original | 10,7 → 11,0 | 2,74 → 2,81 | 7,9 → 9,0 |
| 940 | Turbo | 10,7 → 10,8 | 2,54 → 2,57 | 10,3 → 10,8 |
| 940 | Busbygge | 10,7 → 10,7 | 2,34 → 1,63 | 22,3 → 21,7 |
| 945 | Original | 11,3 → 11,4 | 3,14 → 2,71 | 6,0 → 6,1 |
| 945 | Turbo | 11,3 → 11,2 | 2,91 → 2,51 | 7,9 → 7,7 |
| 945 | Busbygge | 11,3 → 11,0 | 2,68 → 1,60 | 19,9 → 19,1 |
| 850 | Original | 10,3 → 11,1 | 2,52 → 3,19 | 5,0 → 4,6 |
| 850 | Turbo | 10,3 → 10,9 | 2,34 → 3,02 | 4,7 → 4,3 |
| 850 | Busbygge | 10,3 → 10,7 | 2,16 → 1,92 | 4,4 → 4,0 |
| 855 | Original | 10,8 → 11,4 | 2,87 → 3,16 | 4,0 → 3,4 |
| 855 | Turbo | 10,8 → 11,2 | 2,66 → 3,02 | 3,8 → 3,4 |
| 855 | Busbygge | 10,8 → 11,0 | 2,46 → 1,91 | 3,6 → 3,3 |

Lutning och nigning är förstorade jämfört med en riktig bil för att synas på en telefon.

## Vad som är belagt

- **740 och 940.** Fjäderkonstanterna och omräkningen till hjulet kommer från [en genomgång av originalfjädrarna](https://robin-bassoon-lkln.squarespace.com/blog/940-spring-rates). Vilken bakfjäder som satt på sedan respektive kombi är min tolkning av den. Främre hämmaren på [22 mm](https://www.volvoforums.org.uk/forum/technical-topics/-700-900-series-general/31517-spring-identification) och [23 mm](https://volvoforums.com/forum/volvo-240-740-940-12/940-bushings-ride-85152/) är ägaruppgifter.
- **240.** Bakfjädrarna är [107 lb/in på sedan och 155 på kombi](https://volvoforums.com/forum/volvo-240-740-940-12/91-244-rear-shocks-springs-replaement-97392/), enligt ett foruminlägg. Turbons hämmare på 23 och 21 mm kommer från [Brickboard](https://www.brickboard.com/RWD/nav.htm?id=1323474). Dieselns 21 mm står i [Volvos reservdelslista](https://parts.volvocars.ca/a/Volvo_1979_240-19l-Fuel-Injected/__5698489/Front-spring-suspension/GR-67835.html).
- **850 T-5.** Hämmare på 21 och 20 mm, spårvidd och hjulbas kommer från [FIA:s homologering](https://historicdb.fia.com/sites/default/files/car_attachment/1601047201/homologation_form_number_5534_group_n.pdf). GLT:s 20 och 19,5 mm kommer från reservdelsannonser.
- **PV544.** [Volvo](https://www.volvocars.com/uk/cars/legacy-models/pv544/) anger trumbromsar runt om.

## Vad som är uppskattat

Alla fjädrar på PV, 140 och 850, framfjädrarna på 240, övriga hämmare, dämpning, däcksidor, tyngdpunkter, krängningscentrum och axlarnas styvhet är uppskattade. Det gäller också hela Busbygge, turbokiten på de äldre bilarna och diffbromsen på Turbo. Hittar du bättre siffror byter du dem överst i `dist/suspension.js`. Kör sedan `node tests/suspension.mjs` och `node tests/chassis.mjs`.
