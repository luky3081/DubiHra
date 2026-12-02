# HrejDubí

3D hra v prohlížeči: Dubí u Teplic podle skutečných dat. Ukradni auto a rozvážej zásilky po městě.

## Data
- **Terén:** DMR 5G (ČÚZK, dva stažené balíky sloučeny; výška doplněná nejbližším bodem jen u 3,6 % plochy), mřížka 5 m – `data/terrain.js`
- **Budovy (2 505):** OpenStreetMap / RÚIAN – `data/buildings.js` (půdorysy, výšky odhadnuté z `building:levels`, názvy ulic z `addr:street`)
- **Ortofoto:** ČÚZK WMS – `data/ortofoto.js` (vytvoříš sám, viz níže)
- Pozice na mapě sedí s realitou (S-JTSK převedeno do metrů, sever je nahoře).

## Spuštění
1. Ve složce `hrejdubi` spusť: `python prepare_ortofoto.py ..\cesta\k\ortofoto_dubi.jpg`
   (vytvoří `data/ortofoto.js`; bez něj je terén jen zelený a domy mají výchozí barvy)
2. Otevři `index.html` v prohlížeči (potřebuje internet kvůli Three.js r128 z cdnjs).

## Co hra používá
- Styl: ploché barvy. Ortofoto se překreslí do pár barev (les, louka, asfalt, beton, voda, půda), v lesích rostou nízkopolygonové stromy, domy mají pastelové zdi a střechy obarvené podle ortofota.
- Název místa dole = pojmenovaná budova (Penny, kostel, pošta, Tereziny lázně…) nebo ulice nejbližšího domu.
- Zásilky se doručují na pojmenované budovy a na adresy ulice + číslo popisné.
- Kolize s budovami jsou podle skutečných půdorysů.

## Výšky budov a místa (v1.6)
Střechy domů jsou z DMP 1G (výška střechy nad DMR 5G), kde byl dost bodů (1 432 budov), jinak z OSM, RÚIAN nebo podle typu. Restaurace, lékárna, benzínka, obchody a zastávky jsou z OSM. Název silnice dole je z OSM. Start je na kruháči (Ruská).

## Výšky budov (v1.10)
1 850 budov má výšku střechy změřenou z DMP 1G. U dalších 586 ji odhaduje model naučený na těch změřených (plocha a tvar půdorysu, využití z RÚIAN a INSPIRE, typ z OSM; průměrná chyba v ověření asi 1,6 m). Zbylých 69 má plošný odhad. INSPIRE Budovy neobsahují podlaží ani výšky.

## Stromy
Lesní stromy nestojí na silnicích, cestách ani v budovách a v hustší zástavbě (víc než 5 domů do 35 m) nejsou vůbec. Podél silnic jsou listnáče řídce (zhruba jeden na 40 m, střídavě z obou stran) a jen tam, kde je v okolí 40 m nejvýš 3 budovy a není les.

## Místa a zásilky
Školy, pošty, úřad, policie, hasiči, čerpací stanice, domov seniorů a Tereziny lázně jsou ze ZABAGED a přiřazené k budovám. Zásilky se vozí i na ně. Start se po načtení přichytí na nejbližší volný asfalt.

## Start na kruháči
Pravým klikem na kruháč v mapy.cz / Google Maps zkopíruj GPS souřadnice a spusť ve složce hry:
`python set_spawn.py 50.xxxx 13.xxxx` (potřebuje `pip install pyproj`). Vznikne `data/spawn.js`; bez něj se startuje ve středu zástavby.

## Ovládání
W/S vpřed/vzad, A/D zatáčení, Shift běh, mezerník brzda, E nastoupit/vystoupit. Na mobilu joystick a tlačítko E.

## Zatím chybí
Silnice z OSM (auto jede všude, ne jen po silnicích), stromy, sedlové střechy, přesné výšky budov (DMP 1G), dlaždicování pro slabé mobily.
