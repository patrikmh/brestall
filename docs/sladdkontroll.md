# Fånga sladden och gå på gas igen

På is kan bakhjulen redan spinna vid halvgas. När föraren återgick till gas medan ratten fortfarande var på väg till mitten gav spelet en extra knuff runt bilens lodaxel. Bilen kunde gå från en fångad sladd till en ny åt motsatt håll.

När föraren styr emot och bakvagnen redan är på väg tillbaka dämpas nu den extra knuffen. En kortvarig dämpning av för hög rotationshastighet följer med genom nästa gaspådrag. Den klingar av på högst 0,625 sekunder efter att motstyrningen upphört. Den ger inget styrutslag och ändrar inte gas, växel eller motorbroms. Håll kvar stort motsatt rattutslag om du vill kasta över bilen i nästa sväng. Handbroms, backning, kraftig kollision och torr asfalt avbryter hjälpen.

## Simulerat körprov

Kör `node tests/slideControl.mjs`. Ingången är en sladd på 21° vid 43,2 km/h med 76 % gas. Efter 200 ms motstyr föraren och lättar till halvgas. När sladdvinkeln passerar 10° på väg tillbaka går föraren på 76 % gas igen. Reglagen följer vinkeln med 150 ms fördröjning. Föraren gör ingen andra korrigering.

Tabellen visar den största vinkeln åt motsatt håll under tre sekunder, i medeltal för alla 62 bil- och trimkombinationer vid 120 fysiksteg per sekund. Före är PR #52 vid `1abe493`. [Provet i v62](styrkansla-v62.md) använder annan gasföring och enbart originalbilar.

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
