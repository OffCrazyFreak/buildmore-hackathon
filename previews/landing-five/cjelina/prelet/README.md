# BuildMore Prelet

U mapi cjelina pokreni `sh prelet/bundle.sh && python3 prelet/build.py && node qa.cjs prelet && python3 share/build.py`. Lokalnu galeriju poslužuje korisnički servis `buildmore-lokalno`. Njegov je korijen share/public.

## Tlocrt

Podaci © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0, [izvadak za Zagreb](https://download.bbbike.org/osm/bbbike/Zagreb/). Datoteka plan.js sadrži obrađene tlocrte i podlogu. Za ponovnu izradu u mapi prelet pokreni `python3 extract.py Zagreb.osm.pbf /tmp/prelet.jsonl` i `python3 map.py /tmp/prelet.jsonl`. Skripte koriste osmium, Shapely i Pillow.

Gradski koordinatni sustav mjeri metre prema istoku i jugu od 45.80098 N, 15.97123 E. Lokalni model FER-a ima os x prema jugu uz Unsku i os z prema zapadu. Rotaciju povezuje main.js. Gradske kuće koriste pravokutnike unutar približnih obrisa, a visine su procjene kad u izvoru nedostaju podaci. Uzvisine su stilizirane. Hodnik je zamišljen za prijelaz do laptopa.

## Provjera

Skripta reverse.cjs provjerava prekid animacije i kruženje kamere, touch.cjs provjerava dodir, check.cjs usporedni prikaz, a render.cjs snima kadrove leta u privremenu mapu.
