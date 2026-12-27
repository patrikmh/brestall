# Fronter på åtta vinterbilar

I [winterFront.js](../dist/winterFront.js) har alla åtta fått åtta gemensamma passningsändringar och minst fem modellspecifika ändringar. Vi räknar spegelvända delar en gång. Fotona visar proportionerna och hur delarna möts. Millimetermåtten nedan beskriver spelgeometrin. De är uppskattningar från bilderna och kan skilja sig mellan årsmodeller och utrustningsnivåer.

## Åtta ändringar på varje bil

1. Framskärmens framkant och nosen möts nu på samma sex höjder. Det stänger den smala glipan bakom blinkersen.
2. Huvens sidospringa löper jämnt över hörnet och slutar där den möter den tvärgående springan.
3. Huvens framkant har fått en lackerad nedvikt kant med en mörk fals under.
4. Pressvecken på huven smalnar av mot lyktorna. Tvärsnittet vid skarven matchar resten av huven.
5. Lyktglasens hörn har fått modellberoende radier. Lamphusens ytterkanter följer glasen hela vägen tillbaka till plåten.
6. Mellan blinkers och strålkastare sitter en profilerad tätning som följer hörnets lutning.
7. Stötfångaren har fått ett indrag under listen. Det viker runt hörnet och följer skärmen.
8. Skyltens bottenplatta följer stötfångarens djup. Hållaren har en försänkt ram och en tunn stödlist under skylten.

## Fem ytterligare ändringar per modell

Varje kolumn beskriver en separat ändring. Länkarna i första kolumnen går till referensbilderna. [Fler vinklar och årsmodeller finns i den tidigare frontgenomgången](fronter.md).

| Bil och foto | Lyktor | Grill eller luftspringa | Emblem | Stötfångare och nederdel | Övrig passning |
|---|---|---|---|---|---|
| [BMW 325i E36](https://commons.wikimedia.org/wiki/File:BMW_E36_325i_1993_front.jpg) | Reflektorerna sitter längre in mot mitten i mörka, stegade skålar. | Njurarna smalnar av nedåt och har rundare hörn med 43 mm radie. | En tunn metallring omsluter emaljen på huven. | Sidoöppningarna har två ribbor i höjd med mittöppningens. | Dimljusen ligger längre in i separata, välvda insatser. |
| [Ford Sierra 2.0i](https://www.ukcardata.co.uk/c/g197cfx-1989-ford-sierra-laser/) | Strålkastarens inre rundning börjar längre in mot mitten. | Låg luftspringa med lackerad kant som vidgar sig upptill. | Ovalen är flackare och har en mörk anliggningsyta. | Två små sidointag ersätter den breda ribbade öppningens ytterdelar. | Skylten sitter 19 mm lägre mellan två upphöjda skydd. |
| [Volvo 360 GLT](https://www.lesanciennes.com/annonce/volvo-360-glt-3-portes-1987-a770204) | Torkarna har fått genomgående axeltappar och böjda armar över bladen. | Tunnare, mörkare rutnät i en något högre ram. | Den plana diagonalen går in bakom en vinklad, infälld Volvoplakett. | En lackerad remsa följer stötfångaren under den breda gummilisten. | Dimljusen är lägre och smalare med egna infattningar. |
| [Mercedes-Benz 190 E](https://www.manorparkclassics.com/auction/lot/lot-78---1990-mercedes-benz-190-e-20/?lot=1386&sd=1) | Den inre ljuskammaren upptar 36,5 procent av glasbredden. | De tre blanka ribborna slutar innanför den bredare kromramen. | Runt märke i grillens överkant. | Den nedre öppningen är bredare och har välvda ribbor. | Huvstjärnan sitter på en rund, avsmalnande fot. |
| [Opel Omega 3000 24V](https://youngtimercar.eu/car/opel-omega-3000/) | Klar blinkers med smalare framsida och ändrad övergång till skärmen. | Trapetsgrillen har smala lodräta ribbor och en tvärslå. | Blixten har spetsiga ändar och ringen lutar med nosen. | De yttre luftkanalerna sitter bredvid skylten i stället för under den. | En smal svart list följer hyllan under strålkastarna. |
| [Opel Ascona B](https://www.autohaus-pufahl.de/classic-cars/classic-cars/verkaufte/opel-ascona-b-rot-metallic-verkauft) | Ny lutning på strålkastarglaset och bredare orange fält i hörnet. | Blanka tvärribbor med mörkare lodräta stöd i en smalare ram. | Mindre ring och tydligare knä i blixten. | Blanklisten löper längs stötfångarens underkant. | Den lackerade nedre plåten viker tillbaka in under bilen. |
| [Ford Granada 2.8 Ghia](https://www.manorparkclassics.com/auction/lot/lot-8---1983-ford-granada-28-ghia/?lot=1101&sd=1) | Högre glas och bredare blinkers runt hörnet. | Två kraftigare lackerade ribbor med fasade kanter. | Mindre oval med blå emalj över en mörk sockel. | Fyra separata öppningar i frontplåten med lackerade mellanväggar. | Stötfångarhornen har bredare fästen bakom gummit. |
| [Volvo 960](https://www.classicgaragecelle.de/--1/volvo-960-executive/) | Torkarnas axlar sitter närmare ljuskamrarnas skiljevägg. | Smala kromfronter med mörka sidor på de lodräta ribborna. | Plaketten lutar med grillen och täcker diagonalens mitt. | Nederintaget har fler vertikala stöd och lägre öppning. | Dimljusen sitter längre ut och lägre i stötfångaren. |

## Kontroll

Kör `node tests/winterBody.mjs` från projektroten. Testet bygger båda geometriuppsättningarna och kontrollerar bland annat överhäng, skyltens siktlinjer samt ljusens placering och funktion. Jämför också fronten rakt framifrån, snett uppifrån och nära lamphuset. Då syns skärmglipor, avbrutna lister och ribbor som går igenom grillens ram.
