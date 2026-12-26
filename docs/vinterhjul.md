# Fälgar på de nio vinterbilarna

Fälgarna följer [bilarnas däckdimensioner och spårvidder](vinterbilar.md). Bildreferenserna visar utföranden från samma modellserier. Årsmodell, motor och marknad varierar. Ekrar, navkåpor och djup är visuella tolkningar för spelet.

![De nio framhjulen i spelets CPU-renderare med modellnamn och däckdimensioner](vinterhjul.webp)

| Bil | Fälgens form i spelet | Bildreferens |
|---|---|---|
| BMW 325i | 18 smala ekrar, avsats innanför fälgkanten och tvåfärgat mittfält | [E36, Anglia Car Auctions](https://angliacarauctions.co.uk/auctions/2718-30-Aug-2025/11235~2-1995-bmw-e36-316i-auto) |
| Ford Sierra | Sju breda ekrar med trekantiga mellanrum och fyra synliga fästen | [Sierra XR4x4, Manor Park Classics](https://www.manorparkclassics.com/auction/lot/lot-80---1987-ford-sierra-xr4x4/?lot=601&sd=1) |
| Volvo 360 | Fyra par vinklade ekrar och bred fälgkant | [360 GLT, Shannons](https://club.shannons.com.au/club/show-n-shine-2020/EQ1EHI9E373D44DX/1984-volvo-360-glt/) |
| Mercedes-Benz 190 E | Nästan plan tallrik med 15 korta slitsar och små hål mellan bultarna | [190 E, The MB Market](https://thembmarket.com/1990-mercedes-benz-190e-2-6-2) |
| Opel Omega | Fem breda fält kring trekantiga öppningar | [Omega 3000 24V, Smeets Auto Select](https://www.smeets-auto-select.nl/aanbod/details/?id=30) |
| Opel Ascona | Plåtfälg med fyra ljusa armar och två öppningar i varje mörkt fält | [Opel CK, Original Wheels](https://www.original-wheels.de/p/opel-ck-sport-stahlfelgen-5-5jx13-et37-kadett-b-c-ascona-a-b-manta-a-b) |
| Tesla Model Y | Täckt mörk kåpa med sju spår och sjuhörnigt mittfält | [Aperture, L’Argus](https://www.largus.fr/actualite-automobile/tesla-model-y-2025-une-nouvelle-version-standard-premier-prix-et-une-gamme-remaniee-30043846-30638692-photos.html) |
| Ford Granada | Kortekrad fälg med upphöjt nav och stor mittkåpa | [Granada Ghia X, PistonHeads](https://www.pistonheads.com/regulars/ph-spottedykywt/ford-granada-2-8i-ghia-x-estate--spotted/48218) |
| Volvo 960 | 18 rundade ekrar som går ihop med en bred mittskiva | [960, Wheels America](https://wheelsamerica.com/product/volvo-960-1995-1997-15-oem-wheel-rim-2/) |

Fälgkanten och navet byggs som roterade tvärsnitt. Ekrarnas sidor går ned i fälgbanan. Detaljerna delar material så att spelet kan rita flera ytor i samma anrop. `node tests/winterBody.mjs` kontrollerar bland annat fälgdiameter, däckbredd och frigång.
