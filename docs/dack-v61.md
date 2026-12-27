# Däck på vinterbanorna i version 61

Tryck på däcknamnet vid banväljaren eller öppna **Körmiljö** med **V**. Valet sparas per bana och gäller alla bilar där. Parkeringen börjar med dubbdäck. Trollskogen och Ämmern börjar med isdäck.

- **Friktion** behåller grundgreppet. Passar när man vill hålla en lång sladd med små gaspådrag.
- **Dubbdäck** greppar tidigare i svängen och kortar bromssträckan. På packad snö är skillnaden mot friktion tydligare än i version 59.
- **Isdäck** ger mest fäste och svarar snabbast på styrning. Släpp gasen och styr tillbaka när bakvagnen kommer in. På en bil med mekanisk handbroms går det fortfarande att inleda en sladd med ett kort ryck.

## Volvo 745 i originalutförande

| Prov i spelet | Friktion | Dubbdäck | Isdäck |
| --- | ---: | ---: | ---: |
| Bromssträcka från 40 km/h på blankis | 52,3 m | 27,7 m | 16,9 m |
| Bromssträcka från 40 km/h på packad snö | 15,4 m | 13,5 m | 11,7 m |
| Bromssträcka från 40 km/h på bar asfalt | 9,6 m | 9,6 m | 9,6 m |
| Tid till 30 km/h på blankis | 6,3 s | 4,6 s | 3,2 s |
| Största sidoacceleration på blankis i styrprovet | 1,09 m/s² | 2,28 m/s² | 3,43 m/s² |

I version 59 var skillnaden i bromssträcka mellan dubb och isdäck cirka sex meter på blankis och en dryg halvmeter på packad snö. Nu skiljer det ungefär elva respektive två meter.

[Provet](../tests/tyreChoice.mjs) använder samma bil, samma ingångsfart och samma underlag under alla fyra hjul. Bromsningen mäts till under 0,1 m/s utan reaktionstid. Styrprovet börjar i 40 km/h med 35 procent styrutslag på spaken och pågår i 0,8 sekunder. Tabellen gäller 120 fysiksteg per sekund. Testet jämför även utfallet vid 180 steg. Det här är spelvärden och ska inte användas för att bedöma verkliga bromssträckor.

## Fysikmodell

[Däckprofilen](../dist/tyreChoice.js) ger varje hjul ett greppbidrag som varierar mellan blankis, sträv is och packad snö och avtar till noll på bar asfalt. När framhjulen kommer in på is före bakhjulen får axlarna därför olika fäste. [Chassit](../dist/chassis.js) beräknar även hur snabbt sidkraften byggs upp, vid vilken vinkel däcket biter bäst och hur mycket drivkraft hjulet kan överföra. Motorns effekt och underlagskartan är desamma för alla däck.
