# Ämmern i version 61

Den andra detaljpassagen i [WebGL-scenen](../dist/lakeside.js) omfattar 60 tillägg. Listan räknar varje typ av detalj en gång, även när den finns på flera platser. Den tidigare omgångens startmarkeringar, tidtagningsgivare, kurvskyltar, stugor, livbojar och isflak ingår inte i antalet.

## Starten vid Opphem

Se `lakePennants` och startportalen i `lakeside`.

1. Vimplarna har sexuddiga iskristaller i ändarna.
2. En synlig söm följer dukens långsidor.
3. En randig vindstrut hänger på det ena tornet i snödrevens riktning.
4. En radioantenn med två spröt sticker upp ur det andra tornet.
5. En bärnstensfärgad topplanterna markerar antennens höjd.
6. Hornhögtalare med försänkta mynningar vetter mot startfältet.
7. Kameror med blanka objektiv sitter på utkragande stålfästen.
8. Skärmtak skyddar kameraobjektiven från snö.
9. Elcentraler med märkning och uttag sitter på tornens utsidor.
10. En ljusslinga hänger i en båge ovanför startduken.

## Längs isbanan

Se `station`, `branch` och `feather` i `lakeside`.

11. Skyltar visar återstående meter längs hela sjövarvet. De vänder sig mot infarten och växlar sida där avtagsvägar eller kurvpilar kräver det.
12. En tilläggstavla visar typ av väg och längden på varje avstickare, avrundad till närmaste tiotal meter.
13. Vägvisarnas baksidor har fästskenor.
14. Reflexhylsor på skyltstolparna fångar lågt strålkastarljus.
15. Kontrollflaggorna anger varvets namn ovanför siffran eller bokstaven.
16. Ett diagonalt rutmönster markerar kontrollflaggans nederdel.
17. Flaggstängerna har förstärkta fötter med snedstag.
18. Små positionsljus markerar kontrollernas överkant i skymning.

## Pimpelfiskaren och fisketälten

Se `tip`, `tools`, `chest`, `skin`, `load` och `rod`.

19. Ett angeldon med rulle och lina står vid fiskarens andra hål.
20. En fjädervippa med signalflagga sticker upp från angeldonet.
21. En hålslev med träskaft ligger inom räckhåll.
22. En märkt pirklåda med bärhandtag står intill pulkan.
23. Tältbågar följer dukens välvning upp mot nocken.
24. En mörk dörrflik följer kupolens form.
25. Ett reflexband markerar dörrens dragkedja.
26. En upprullad flik sitter över öppningen.
27. Sidofönster med mittspröjs släpper ut varmt ljus.
28. En huv täcker ventilationen i tältets tak.
29. Pulkorna har medar med uppböjda ändar.
30. Ett dragrep ligger i en båge vid pulkans framkant.
31. En rem håller packlådan på plats.
32. En metallbygel sticker upp ur hinken.
33. Ett kort pimpelspö ligger mellan pallen och isvaken.
34. En rulle sitter framför spöets träskaft.
35. Linan slutar i ett flöte vid vattenytan.

## Eldplatsen på Stora ön

Se `pot`, `back`, `lamp`, `bag`, `flask` och `stump`.

36. En bädd av aska fyller botten av eldstaden.
37. Glödande kol syns mellan vedträna.
38. En trefot av järn står över lågorna.
39. En sotig kaffepanna med pip, lock och bygel hänger från trefoten.
40. En träskylt med öns namn sitter vid vindskyddets takbjälke.
41. En hänglykta lyser upp ena sidan av vindskyddet.
42. En ryggsäck med ytterficka står på britsen.
43. En hoprullad sovsäck är fastspänd på ryggsäcken.
44. En ståltermos står vid britsens framkant.
45. En fylld kaffemugg står bredvid termosen.
46. En huggkubbe med ljus snittyta står vid sittstocken.
47. En yxa sitter kvar i kubben.
48. Torr ved ligger travad under tak.

## Kyrkan i Tjärstad

Se `entrance`, `rosette`, `bezel` och `vane`.

49. Ett rosettfönster med tolv färgade glasfält lyser mot viken.
50. Ett järnkors sitter i förstugans gavel.
51. En namntavla över porten anger Tjärstad.
52. Dubbeldörren har lodräta draghandtag.
53. Portlyktorna har utskjutande plåthuvar.
54. En stentrappa i tre nivåer leder till ingången.
55. Strävpelare med stensocklar och skifferavtäckning delar upp långväggarna.
56. Kopparringar ramar in tornets urtavlor.
57. Snö ligger på utskjutande solbänkar under ljudluckorna.
58. En förgylld vindpil med stjärtfjädrar kröner tornet.

## Sjöbodarna

Se `rack`, `post` och `mooring`.

59. Åror med målade blad hänger i hållare på bodarnas framsidor.
60. Bryggorna har en lykta vid ytteränden och en förtöjning med knap och hängande tamp närmare land.

## Kontroll

Kör `node tests/lake.mjs` för att bygga båda detaljnivåerna och kontrollera bland annat texturernas placering, ändliga koordinater och att avståndstavlorna står utanför körbanan och vetter mot föraren. Testet mäter inte bildfrekvens.
