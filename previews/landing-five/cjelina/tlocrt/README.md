# Tlocrt

Za lokalni pregled pokreni iz mape cjelina `python3 tlocrt/build.py && node qa.cjs tlocrt && python3 share/build.py`. Test `node tlocrt/compare.cjs` provjerava usporedbu na lokalnom portu 8743. Verzija koristi obrazac i sadržaj Preleta. Kamera prilazi ulazu zgrade B na novom tlocrtu. Grad je zaseban sloj koji se može iscrtati bez mreže.

## Podaci

[OpenFreeMap](https://openfreemap.org/), [OpenMapTiles](https://openmaptiles.org/schema/#building), © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. Obrađeni podaci nalaze se u data.js. Za ponovnu izradu preuzmi pločice s putanje navedene u [TileJSON-u](https://tiles.openfreemap.org/planet), na razini 14, x od 8917 do 8920 i y od 5840 do 5843. Spremi svaku kao x-y bez nastavka. Korišteno izdanje je 20261214_190122_pt.

Iz mape cjelina pokreni `python3 tlocrt/tiles.py /tmp/bmvtiles` uz Pillow, Shapely i mapbox-vector-tile. Skripta spaja dijelove na granicama pločica, zadržava dvorišta i izostavlja obrise na kampusu. Visine su vrijednosti render_height i render_min_height iz izvora, koje mogu uključivati procjene. Karta ima dva stupnja detalja za cestovnu podlogu. Prikaz koristi neprozirne zgrade da se i pri rotaciji vide rubovi blokova.

## FER i usporedba

Za obnovu obrisa iz iste pločice i [OSM izvatka Zagreba](https://download.bbbike.org/osm/bbbike/Zagreb/) pokreni iz mape cjelina `python3 tlocrt/campus.py /tmp/bmvtiles /tmp/bm.pbf`. Potrebna je i biblioteka osmium. Podaci za zgrade su u footprints.json, a parkirališta u parking.json. Vanjski zidovi prate geometriju OpenFreeMapa. Otvori dvorišta na D, fasade, solarni paneli i parkirna mjesta su stilizirani.

Stranica /modeli/ koristi dva pogleda iste kamere. Učitava izvorni ručni model i kartu s dvije varijante FER-a. Izbor lokacije i izvora ostaje u URL-u. Pokreni `node tlocrt/models.cjs` za provjeru.

## Boje

Tlocrt i Boje dijele jednu geometriju. U prikazu Boje ponavljaju se tri nacrtana uzorka prozora. Paleta koristi oznake iz [OpenStreetMapa](https://wiki.openstreetmap.org/wiki/Simple_3D_Buildings) kad su dostupne, a inače boje Preleta. Položaji stabala su približni, nastali uzorkovanjem zelenih površina karte. Podaci © OpenStreetMap contributors, ODbL 1.0.

Nakon izmjene redoslijeda poligona u data.js ponovno pokreni `python3 boje/prepare.py /tmp/bmgeo2` iz mape cjelina. Drugi argument je izvadak koji proizvodi prelet/extract.py. Skripta koristi Pillow i Shapely. Obje verzije izgradi s `python3 tlocrt/build.py && node qa.cjs tlocrt boje && python3 share/build.py`. Provjera usporedbe na lokalnom poslužitelju je `node boje/test.cjs`.

U verziji Boje i kampus koristi zajedničke uzorke fasada. Pločica OpenFreeMapa 14/8918/5841 daje boju #d3c2b0 za A, C i D. Za B koristimo zamjensku boju. Visine su redom 16, 8, 50 i 16 metara. OSM navodi 4, 2, 13 i 4 nadzemne etaže te sivi krov zgrade C. Izvori su [A](https://www.openstreetmap.org/way/201559168), [B](https://www.openstreetmap.org/way/201559172), [C](https://www.openstreetmap.org/way/201559188) i [D](https://www.openstreetmap.org/way/201559184). Parkiralište, ulaz za animaciju i natpis na C ostali su dodatni slojevi. Tlocrt zadržava zasebno modelirane detalje.
