# Ljud i Trollskogen och på Ämmern

Spelet utgår från de ElevenLabs-tagningar som redan finns i `dist/art/trakten.mp3` och `dist/art/vinter.mp3`. I [takes.json](../native/sound/takes.json) finns beställningarna och i [build.py](../native/sound/build.py) står vilka avsnitt som användes. Ändringen gäller hur spelet blandar de befintliga ljuden och räknar ut deras riktning. Inga nya tagningar har genererats.

## Trollskogen

På de smala skogsvägarna hörs granarnas sus och enstaka torra grenar. Vid gläntor och åkrar avtar suset och vinden kommer åt bilen. Kamerans riktning och avståndet till skogsbrynet avgör vilken sida av stereobilden som dominerar. Underlaget vid vart och ett av de fyra hjulen styr hur mycket grus som hörs. Under en bredsladd ökar andelen av tagningarna `grus-sladd`. Nysnö dämpar ljudet av stenarna.

## Ämmern

Avståndet till stranden och öarna påverkar balansen mellan skogsljud och vind över isen. En stillastående bil kan höra sjön sjunga på håll. När bilen kör över isen avgör färdsträckan när det knakar på nära håll. En del knak följs av en svagare klang längre bort på isen. Lager med dubbar och skrapljud får en låg resonans under bilen som tonar ut på land och under djup snö.

På båda banorna kommer ekot från närmaste husvägg. Ljudens styrka, resonans, avstånd och knakfrekvens är spelparametrar. De ska inte tolkas som mätdata om isens egenskaper.

## Kontroll

Kör `node tests/trackSound.mjs` i projektroten. Testet laddar varje bana separat och kontrollerar panorering, ekon, knak vid olika hastigheter, olika underlag på vänster och höger sida och hur djup snö dämpar däckljuden. Med ffmpeg används de riktiga ljudfilerna. Utan ffmpeg används syntetiska testdata.
