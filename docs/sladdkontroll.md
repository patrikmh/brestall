# Fånga sladden och gå på gas igen

På is kan bakhjulen redan spinna vid halvgas. När föraren återgick till gas medan ratten fortfarande var på väg till mitten gav spelet en extra knuff runt bilens lodaxel. Bilen kunde gå från en fångad sladd till en ny åt motsatt håll.

När föraren styr emot och bakvagnen redan är på väg tillbaka dämpas nu den extra knuffen. En kortvarig dämpning av för hög rotationshastighet följer med genom nästa gaspådrag. Den klingar av på högst 0,625 sekunder efter att motstyrningen upphört. Den ger inget styrutslag och ändrar inte gas, växel eller motorbroms. Håll kvar stort motsatt rattutslag om du vill kasta över bilen i nästa sväng. Handbroms, backning, kraftig kollision och torr asfalt avbryter hjälpen.

## Simulerat körprov

Kör `node tests/slideControl.mjs`. Ingången är en sladd på 21° vid 43,2 km/h med 76 % gas. Efter 200 ms motstyr föraren och lättar till halvgas. När sladdvinkeln passerar 10° på väg tillbaka går föraren på 76 % gas igen. Reglagen följer vinkeln med 150 ms fördröjning. Föraren gör ingen andra korrigering.

Tabellen visar den största vinkeln åt motsatt håll under tre sekunder, i medeltal för alla 62 bil- och trimkombinationer vid 120 fysiksteg per sekund. Före och efter avser `1abe493` respektive `a715911` i PR #52. [Provet i v62](styrkansla-v62.md) använder annan gasföring och enbart originalbilar.

| Underlag | Däck | Före | Efter |
|---|---|---:|---:|
| Blankis | Friktion | 36,79° | 4,22° |
| Blankis | Dubb | 32,98° | 2,31° |
| Blankis | Isdäck | 30,56° | 1,65° |
| Packad snö | Friktion | 27,10° | 2,20° |
| Packad snö | Dubb | 24,95° | 1,88° |
| Packad snö | Isdäck | 18,54° | 1,47° |

Samma prov körs även vid 180 fysiksteg per sekund. Med Volvo 745 och dubb kontrolleras dessutom båda riktningarna och att föraren kan inleda en avsiktlig motsladd över 25° med kvarhållet rattutslag. Provet mäter spelmodellen under dessa manövrer och säger inget om en fysisk telefons fördröjning.

## Vad som hörs från förarplatsen

När drivhjulen börjar spinna hörs ett kort skrap. Dubben ger en vassare ton på is. När hjulen får grepp igen hörs en dov stöt som blir svagare om bilen fortfarande glider i sidled. Kör `node tests/gripFeedback.mjs` för att prova båda händelserna med och utan inlästa ljudklipp.

Förbränningsmotorernas ljud följer hur snabbt föraren lättar på gasen, varvtalet och hur länge växellådan bryter drivningen. Små rörelser kring 43 % gas ska inte längre ge upprepade avgassmällar i Busbygge. I fyrhjulsdrivna Model Y följer ljudet från den främre elmotorn även framaxelns andel av återvinningen. Kör `node tests/liftSound.mjs` för att kontrollera bland annat gasuppsläpp vid 15–120 bildrutor per sekund.

Hjulbas, spårvidd och karosstyp påverkar de första ljudreflexerna i kupén. Akustiken är uppskattad i spelet. Ljudet bygger på befintliga inspelningar och syntes.

## När tummen stannar strax utanför mitten

En liten kvarvarande motstyrning kunde sätta igång en ny sladd efter att bilen passerat mittläget. Under den korta tid som återstår av dämpningen bromsas nu rotation som ökar den nya sladdvinkeln. Den extra dämpningen tonar ut med rattutslaget och upphör helt vid 16 % av styrväxelns rörelse. Den ändrar varken reglagets dödzon eller framhjulens vinkel.

Kör `node tests/driftSwitch.mjs`. Ingången är samma som i första provet på blankis. Vid nytt gaspådrag lämnar föraren kvar 8 % motstyrning på styrspaken i en halv sekund och släpper sedan spaken. Tabellen visar största motsladden under tre sekunder, dels i medeltal och dels för det största utslaget bland de 62 kombinationerna. Före avser `a715911`.

| Däck | Medel före | Medel efter | Största före | Största efter |
|---|---:|---:|---:|---:|
| Friktion | 7,90° | 5,33° | 26,04° | 10,07° |
| Dubbdäck | 7,56° | 4,11° | 32,76° | 10,13° |
| Isdäck | 7,87° | 2,89° | 36,27° | 10,44° |

Med dubbdäck gick sju kombinationer över 15° före ändringen och ingen efter. I kontrollprovet med 60 % spakutslag når Volvo PV544, Volvo 745 och BMW 325i över 20° åt andra hållet på alla tre däcktyper i båda riktningarna. Med den ursprungliga manövern i `slideControl.mjs` blev medelvärdet på blankis med dubbdäck 1,46° jämfört med 2,31° vid `a715911`.
