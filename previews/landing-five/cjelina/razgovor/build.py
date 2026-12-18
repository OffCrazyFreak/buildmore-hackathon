from pathlib import Path as P
from base64 import b64encode
import re
def encode(path):return b64encode(P(path).read_bytes()).decode()
source=P('../../iskre.html').read_text()
faq=source[source.index('<details><summary>Tko'):source.index('<div class="rules-link">')]
form=source[source.index('<label>Ime'):source.index('</form>')]
form=form.replace('Prihvaćam nacrt pravilnika.', '''Prihvaćam <a href="'+rulesUrl+'" target="_blank" rel="noopener">nacrt pravilnika</a>.''').replace('Dajem privolu za obradu podataka za organizaciju sudjelovanja prema nacrtu obavijesti o privatnosti.', 'Razumijem da je ovo probni obrazac.')+'''<details><summary>Privatnost (nacrt)</summary><p>Za organizaciju događaja Jakov Jakovac planira prikupljati podatke o studiju, kontaktu, timu i dolasku. FER treba popis osoba za ulazak vikendom. Rok čuvanja i uvjeti obrade bit će objavljeni prije početka prijava.</p></details>'''
form=form.replace(chr(92),chr(92)*2)
js=P('chat.js').read_text().replace('const rules=', 'const rulesUrl=pdf;const rules=').replace('FAQDATA',faq.replace('\n','').replace('Životopis ćemo tražiti kasnije.', 'Za prijavu ti ne treba životopis.')).replace('FORMDATA',form.replace('\n',''))+P('effects.js').read_text()
page=P('page').read_text().replace('ANSWERCSS',P('answers.css').read_text()).replace('CODE',js).replace('MAP',re.search('https://www.google.com/maps/[^"]+',source)[0])
for k,path in [('PDFDATA','../../BuildMore-pravilnik-nacrt.pdf'),('PHOTO','../../../../assets/jakov-cv-250.png'),('FONTDATA','../../studio/Grotesk.font')]:
 page=page.replace(k,encode(path))
P('index.html').write_text(page)
