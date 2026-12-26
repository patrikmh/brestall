# Förarstöd i Bre’ställ

Utrustningen gäller de varianter som valts för spelet. Årsmodell, tillval och försäljningsland påverkar vilka system som fanns. Se även [de första elva bilarnas drivlinor](drivlinor.md), [de nio nya](nya-drivlinor.md) och [chassina](chassin.md).

| Bil i originalutförande | Utrustning och beteende i spelet |
| --- | --- |
| Tesla Model Y Standard RWD | ABS, antispinn, elektronisk stabilitetskontroll och regenerativ bromsning. Släpp pedalen för att sakta ned. Handbromsknappen begär ett kontrollerat stopp. |
| Volvo 850 och 855 | Framhjulsdrift och ABS. Vi har valt till TRACS och låtit det vara på. Under 40 km/h kan bromsning av det slirande framhjulet ge mer dragkraft på andra sidan. |
| Volvo 940, 945 och 960 | ABS och varianten med automatisk bakaxelspärr. Spärren kan gripa in mellan 5 och 40 km/h när däcken har olika grepp, även vid backning. |
| Opel Omega 3000 24V | ABS och 45 % diffbroms. Diffbromsen verkar också över 40 km/h. |
| BMW 325i E36 | ABS. Spelets årsmodell 1993 saknar ASC+T. |
| Ford Sierra 2.0i GL, Volvo 360 GLT, Mercedes-Benz 190 E 2.0, Opel Ascona B och Ford Granada 2.8i | Här har vi valt bilar utan ABS eller elektroniskt antispinn. Den öppna differentialen begränsar drivkraften när ett bakhjul hamnar på is. |
| Volvo PV544, 144, 145, 244, 245, 744 och 745 | Bakaxel med öppen differential och mekanisk handbroms. Hårt pedaltryck på is kan låsa framhjulen. Trumbromsarna på PV:n bygger upp bromskraft långsammare än skivorna på de senare bilarna. |

I Turbo behåller 850 och 855 TRACS. På 900-serien ersätts den automatiska spärren av en diffbroms i spelets turboutförande. Busbygge får en annan differential och kör utan de här lågfartssystemen. Trimnivåerna innehåller egna ombyggnader.

## Vad beräkningarna gör

- Varje däck har sitt eget grepp, sin hjullast och sin slipvinkel. Vid hård bromsning sänker ABS trycket olika mycket vid varje hjul så att en del av greppet finns kvar för styrning. Utan ABS förlorar ett låst hjul en stor del av sidgreppet.
- På delat underlag får den öppna differentialen mindre drivkraft vid hjulet med bra fäste. TRACS och bakaxelspärren modelleras genom hur mycket vridmoment som kan utnyttjas vid respektive hjul. Båda använder hastighetsgränser och en kort inkopplingstid.
- Model Y minskar motormomentet när däcken närmar sig gränsen. Vid överstyrning kan systemet bromsa det yttre framhjulet. Det ger ett motverkande vridmoment inom däckets greppgräns. Bilen kan fortfarande få sladd.
- Vid gasuppsläpp på Model Y begränsas återvinningen av det bakhjul som har sämst grepp och av pågående stabilitetsingrepp. Bromslyktorna styrs av uppnådd retardation. Rotorns varvtal följer medelhastigheten för de två bakhjulen.
- Spärrarnas fördröjning, bromstryck, friktionsgränser, energiåtervinning och reglering av girhastighet är uppskattningar för spelet. Vi simulerar varken bilarnas exakta styrprogram eller batteriets laddningsgrad och temperatur. Nödstoppet är en förenklad tolkning av Teslas funktion för att hålla in P i rörelse.

## Källor

- [Tesla Model Y 2025+, svensk ägarhandbok](https://www.tesla.com/ownersmanual/modely/sv_se/Owners_Manual.pdf#page=89), avsnitten om bromsar, regenerering, parkeringsbroms, antispinn och stabilitetshjälp. Standardversionen har bakhjulsdrift i spelet. Performance-versionens justerbara stabilitetshjälp ingår inte.
- [Volvo 850, instruktionsbok 1994, TRACS](https://www.manualsonline.com/manuals/mfg/volvo_1/850.html?p=53). Tillval, manuell aktivering och gränsen 40 km/h.
- [Volvo 940, instruktionsbok 1994](https://device.report/m/5453708c51371dc2f5d11c2a7957416177329a3f498c8560ea3e60da6add65d8.pdf#page=117) och [Volvo 960, instruktionsbok 1996](https://bkmanuals.com/content/pdf/get_8eb49fc5-c4d2-49c6-a434-01c147c2a3a0/volvo-960-1996.pdf#page=172), avsnitten om ABS och automatisk differentialspärr.
- [Opel Omega 3000 24V, broschyr augusti 1991](https://www.opel-team-niedersachsen.de/media/files/Omega-A-1991-08-3000.pdf#page=9), ABS, multilänk och 45 % spärrverkan.
- [BMW, teknisk beskrivning av ASC+T i E36](https://www.steerbythrottle.com/hccyong/forum/E36_ASC%2BT.pdf#page=1), tillval inför 1994 på den beskrivna marknaden.
- [Auto Motor und Sport, årsmodellsändringar för W201](https://www.auto-motor-und-sport.de/oldtimer/mercedes-190-190e-w201-1092-1993-staerken-schwaechen-1/), ABS på 190 E 2.0 från 1991 som standard i Tyskland.

Kör `node tests/assists.mjs` från projektroten för att kontrollera bromsning, olika grepp under vänster och höger hjul, framdrivning, återvinning och stabilitetsingrepp.
