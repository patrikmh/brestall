# Trollskogens andra detaljomgång i v61

Listan gäller WebGL i `dist/surroundings.js`. Varje rubrik hänvisar till en funktion i `forestDetails`. De 21 platserna vid vägen finns i `forestStops`. Motiven är gestaltningar för spelet. De bygger vidare på den första omgångens rastkur, kurvpilar, fasader och vintergräs.

## Rastkuren i Ulrika · skiers

1. Ett par träskidor med böjda spetsar och bindningar står lutade mot väggen.
2. Stavarna har handtag och trugor vid snön.
3. En rutig sittdyna ligger på bänken.
4. En termos med stållock står vid kanten.
5. Intill termosen står en röd emaljmugg med öra.
6. Ett grönt skåp med vitt kors sitter på sidoväggen.
7. En lykta med metallbygel lyser under taket.

## Hållplatsen nära starten · busStop

8. En dubbelsidig hållplatsskylt visar en buss och ortnamnet Ulrika.
9. En separat tidtabell med avgångskolumner sitter i läshöjd.
10. En röd stoppknapp sitter under tidtabellen.
11. En papperskorg med välvt lock och inkast står bredvid.

## Första kurvorna · folkArt

12. En snidad trollfigur med toppig mössa står efter tidtagningsporten.
13. Trollets ögon glöder under ögonbrynen i mörkret.
14. Trollet håller en vandringsstav.
15. Två korsade reflexskidor markerar skidspåret över en grön skylt.

## Vägen till Kävarp · dairy

16. En mjölkpall med kryssade strävor står intill vägen.
17. Ovanför pallen sitter en målad skylt för Kävarps mejeri.
18. Mjölkkannorna har avsmalnande hals, lock och bärhandtag.
19. Ett gammalt vagnshjul med ekrar och järnring står mot pallen.
20. En hässja visar lager av hö mellan slanor.
21. En vit gårdsgrind med namnskylt markerar Kävarp.

## Död ved och djurliv · woodland

22. En kluven högstubbe syns på väg norrut.
23. En trappa av snötäckta tickor växer på stammen.
24. En spillkråka med röd hjässa klättrar mot bohålet.
25. Bärklasar hänger på välvda vinterkvistar.
26. En dubbelstammig björk har mörka barkstreck och hängande grenar.
27. En fågelholk med sittpinne hänger mellan stammarna.
28. En gammal milstolpe bär en järnplatta med en fjärdedels mil.
29. En foderhäck med hö under tak står utmed östra sträckan.
30. En saltsten sitter på en egen stolpe bredvid foderhäcken.

## Virkesupplagen · forestry

31. En stapel sågade plankor vilar på strövirke.
32. Spännband med metallspännen håller ihop virket.
33. En motorsåg med svärd och överhandtag ligger framme.
34. En röd bränsledunk står vid sågen.
35. En kabeltrumma visar lindning, nav och den lösa kabeländen.
36. En reflexväst hänger på en tvärslå.
37. En gul skyddshjälm ligger ovanpå klädhängaren.
38. En sågbock bär en nykapad stock.
39. En yxa sitter i en huggkubbe.

## Skuggebo och Packarp · natureTrail

40. Ett självbetjäningsstånd säljer honung vid vägen.
41. Burkar med lock och etiketter står på disken.
42. En betalningslåda har ett synligt myntinkast.
43. En bikupa med staplade lådor och fluster syns längre fram.
44. En illustration av en älg och en kort naturtext sitter på reservatstavlan.
45. En tubkikare på stativ är riktad in i skogen.

## Vägtrumman i väster och Trollmossen i öster · marsh

46. En vägtrumma med mörk öppning sitter i ett betongfundament.
47. Ett metallgaller skyddar öppningen.
48. Istappar hänger från trummans överkant.
49. En träspång på pålar följer diket vid mossen.
50. Ett rep hänger i bågar mellan räckesstolpar med reflexer.
51. Kaveldun med bruna ax växer nedanför spången.
52. En graderad mätsticka visar höjden längs diket.
53. En randig vindstrut hänger i en båge från en hög mast.
54. En utomhustermometer under ortsskylten visar minusgrader.

## Ingvastebo såg · sawmill

55. En spåncyklon med konisk botten reser sig vid västgaveln.
56. En grov ventilationskanal går från cyklonen in i väggen.
57. En märkt spånbehållare med stålband står under utloppet.
58. En nödstoppsknapp sitter intill porten.
59. En tandad sågklinga tjänar som emblem.
60. En traversbalk löper över virkesintaget på norrsidan.
61. En lyftvagn med linor och krok hänger från balken.
62. En personaldörr med upplyst glasruta sitter under intagsskylten.

## Skolan, kyrktornet och gårdarna · hamlets

63. Skolans östgavel har en basketkorg med nät och markerad målbräda.
64. En mässingsklocka med draglina hänger under taket.
65. En anslagstavla visar sportlovslappar.
66. Sparkcyklar står parkerade längs skolväggen.
67. Kyrktornets västportal har valv, dubbeldörrar och järnbeslag.
68. Två vägglyktor kastar varmt ljus över porten.
69. Ett runt fönster med färgade glas lyser ovanför ingången.
70. Ett mässingskors sitter i valvet.
71. En stege når höloftet vid Kävarps lada.
72. En högaffel står vid Skuggebos ladugård.
73. En stor hästsko sitter på gaveln.

## Kontroll

Kör `node tests/skogen.mjs` från projektroten. Testet bygger båda detaljnivåerna och kontrollerar vägarnas framkomlighet, placeringarna, skyltarnas texturatlas och geometrin. Kartan har ingen sjö. Spången löper över diket i den befintliga våtmarken och påverkar inte körfysiken.
