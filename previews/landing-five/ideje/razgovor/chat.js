const $=s=>document.querySelector(s)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
if(self!==top)document.body.classList.add('framed')
const paths={
about:'M12 2Q12 12 22 12Q12 12 12 22Q12 12 2 12Q12 12 12 2Z',
theme:'M3 5H21V19H3Z M3 9H21 M7 12L10 14L7 16 M13 16H17',
schedule:'M3 5H21V21H3Z M3 10H21 M8 3V7 M16 3V7 M8 14H10 M14 14H16 M8 17H10',
apply:'M4 20L5 15L17 3L21 7L9 19Z M14 6L18 10',
partners:'M8 12a4 4 0 1 0 0-8a4 4 0 1 0 0 8 M1 20Q8 8 15 20 M15 5Q22 8 16 12 M17 15Q21 15 23 20',
contact:'M2 5H22V19H2Z M2 6L12 14L22 6',
faq:'M21 11a9 9 0 1 0-16 6L3 22L10 20A9 9 0 0 0 21 11 M9 9a3 3 0 1 1 4 3L12 14 M12 17v.1',
idea:'M4 20L2 17L15 4L18 7Z M11 8L14 11 M5 3V7 M3 5H7 M19 13V19 M16 16H22',
place:'M12 22Q-3 6 12 2Q27 6 12 22Z M15 10a3 3 0 1 0-6 0a3 3 0 1 0 6 0',
all:'M3 6H21M3 12H21M3 18H21'
}
const labels={about:'Što je BuildMore?',theme:'Koja je tema?',schedule:'Koji je raspored?',apply:'Kako se prijaviti?',contact:'Može kontakt?',idea:'Iznenadi me',place:'Kako do FER-a?',partners:'Mogu li se uključiti kao partner?',faq:'Česta pitanja i pravilnik'}
const follow={about:['theme','schedule','partners'],theme:['idea','apply','schedule'],schedule:['place','apply','faq'],apply:['faq','contact','schedule'],contact:['partners','faq','place'],idea:['idea','theme','apply'],place:['schedule','contact','apply'],partners:['contact','schedule','theme'],faq:['apply','contact','schedule']}
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
function button(k,title){return '<button class="question" data-q="'+k+'">'+icon(k)+(title||labels[k])+'</button>'}
const menu=$('dialog')
const keys=Object.keys(labels)
$('.prompt').innerHTML=keys.slice(0,6).map(k=>button(k)).join('')+'<button class="all">'+icon('all')+'Sva pitanja</button>'
$('#options').innerHTML=keys.map(k=>button(k)).join('')
$('.close').onclick=()=>menu.close()
menu.onclick=e=>{if(e.target===menu && (e.clientX<menu.getBoundingClientRect().left||e.clientX>menu.getBoundingClientRect().right))menu.close()}
const pdf=URL.createObjectURL(new Blob([Uint8Array.from(atob('PDFDATA'),c=>c.charCodeAt(0))],{type:'application/pdf'}))
const rules='<a href="'+pdf+'" target="_blank" rel="noopener">Pogledaj pravilnik (PDF, nacrt) ↗</a>'
const ideas=[
['Kad akcija nije akcija','Uzmi jedan proizvod i prikaži cijenu prije, tijekom i nakon akcije. Je li stvarno jeftiniji nego prije mjesec dana?'],
['Ista cijena, manje soka','Prati cijenu po litri kroz vrijeme. Može li tvoj alat prepoznati kad se litra pretvori u 900 ml iako cijena na polici ostane ista?'],
['Čiji je ručak skuplji?','Zadaj isti recept studentima u nekoliko gradova. Izračunaj koliko bi platili sastojke i pokaži koja namirnica čini najveću razliku.'],
['Pitaj račun','Složi chat koji odgovori na pitanje “Zašto me doručak danas košta više?” i uz svaku tvrdnju pokaže redak iz cjenika.'],
['Moja inflacija','Složi indeks za svoju uobičajenu košaricu. Kako se mijenja kad umjesto prosječne kupnje pratiš samo ono što kupuješ svaki tjedan?'],
['Klik ili polica?','Usporedi cijenu istog artikla u web trgovini i poslovnici. Kako ćeš provjeriti da uspoređuješ isto pakiranje?']
]
let idea=Math.floor(Math.random()*ideas.length)
function surprise(){
 const [title,copy]=ideas[idea];idea=(idea+1)%ideas.length
 return '<div class="panel"><small>Ideja za vikend</small><h2>'+title+'</h2><p>'+copy+'</p></div>'
}
function day(title,rows){return '<div class="day"><h3>'+title+'</h3>'+rows.map(([t,d])=>'<div class="row"><b>'+t+'</b><span>'+d+'</span></div>').join('')+'</div>'}
const answers={
about:'<h2>Koliko daleko možeš dogurati za jedan vikend?</h2><p>BuildMore je studentsko natjecanje u programiranju. U petak odaberi problem koji ti se čini prevelik za tri dana. Uz AI agente pokušaj do nedjelje izgraditi prototip koji stvarno radi.</p><p>Dok ste na FER-u, pitaj ljude iz tvrtki kako odlučuju što prepustiti agentu i kako provjeravaju rezultat. Tko danas istražuje podatke, tko dizajnira, a tko piše kod kad jedna osoba može raditi sve to?</p>',
theme:'<div class="glass"><div class="label">● ● ●　 /　 Tema hackathona</div><article><h2>Otvorene cijene</h2><p>Trgovine na svojim stranicama objavljuju cjenike prema pravilima Ministarstva gospodarstva. U tim se podacima kriju priče o tome kako i gdje kupujemo.</p><p>Što možeš otkriti usporedbom dnevnih CSV datoteka? Odaberi problem i uz AI izradi rješenje koje će ljudima približiti što se događa s cijenama. Ti biraš oblik i alate.</p></article></div>',
schedule:'<h2>Od petka do nedjelje</h2><div class="panel">'+day('Petak, 15.01.',[['15 do 17 h','Otvaranje i govori partnera u B5. Upoznaj ljude i odaberi problem.'],['18 do 21 h','Radi na FER-u u A-201 i A-202 ili od kuće.']])+day('Subota, 16.01.',[['12 do 21 h','Učionice A-201 i A-202 su otvorene. Možeš raditi i na daljinu.']])+day('Nedjelja, 17.01.',[['Do 12 h','Predaj kod i video do dvije minute online. Žiri prema videima bira finaliste.'],['Od 16 h','Finalisti predstavljaju rješenja uživo u B5.'],['18 h','Proglašenje pobjednika, dodjela nagrada i zatvaranje.']])+'</div>',
place:'<div class="panel"><small>FER · Zagreb</small><h2>Unska 3</h2><p>U petak se u 15 h vidimo u dvorani B5. Za zajednički rad potraži A-201 i A-202. Vikendom se ulazi prema popisu pa u prijavi označi kad dolaziš.</p><a class="cta" href="MAP" target="_blank" rel="noopener">Otvori Google karte ↗</a></div>',
partners:'<h2>Dođi za stol s ekipom.</h2><p>FER sufinancira BuildMore i ustupa nam dvorane. S tvrtkama želimo studentima pokazati kako izgleda dan inženjera uz AI agente.</p><p>Možda želiš s timom pregledati kod, održati radionicu, ugostiti studente u laboratoriju ili biti u žiriju. Javi Jakovu što bi odgovaralo tvojoj ekipi.</p><a class="cta" href="mailto:jjakovac01@gmail.com?subject=BuildMore%20suradnja">Predloži suradnju ↗</a>',
contact:'<p>Za sve dogovore piši izravno Jakovu.</p><div class="person panel"><img src="data:image/png;base64,PHOTO" alt=""><div><small>Organizator</small><h3>Jakov Jakovac</h3><a href="mailto:jjakovac01@gmail.com?subject=BuildMore">jjakovac01@gmail.com ↗</a></div></div>',
faq:'<h2>Česta pitanja</h2>FAQDATA<p>Još imaš pitanja?</p>'+rules,
apply:'<h2>Prijavi se pojedinačno</h2><p>Svaka osoba iz ekipe ispunjava svoju prijavu s istim nazivom tima. Životopis zasad ne trebaš.</p><form autocomplete="off"><small>Probna prijava</small><p>Prijave još nisu otvorene. Podaci ostaju samo u ovom prozoru i ništa se ne šalje.</p>FORMDATA</form>'
}
function prepare(form){
 const team=form.querySelector('#team')
 function sync(){
 team.hidden=form.elements.broj.value==='1'
 form.elements.tim.disabled=team.hidden;form.elements.tim.required=!team.hidden
 }
 form.elements.broj.onchange=sync;sync()
 const submit=form.querySelector('button');submit.disabled=false;submit.textContent='Isprobaj prijavu ↗'
 form.onsubmit=e=>{
 e.preventDefault()
 form.hidden=true
 form.insertAdjacentHTML('afterend','<div class="result"><div class="receipt"><strong>BuildMore</strong><br>FER · ZAGREB<br>15. do 17.01.2027.<div>Sudjelovanje &nbsp; 0,00 €</div><div class="bars"></div>Proba · prijava nije poslana</div><button class="cta">Uredi prijavu</button></div>')
 const result=form.nextElementSibling
 result.querySelector('button').onclick=()=>{result.remove();form.hidden=false;go(form)}
 go(result)
 }
}
function go(el){el.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})}
function suggestions(k){
 const next=follow[k]
 const choices=next.map(n=>button(n,k==='idea'&&n==='idea'?'Još jednu ideju':undefined))
 $('.tray').innerHTML='<button class="all">'+icon('all')+'Sva pitanja</button>'+choices.join('')
 $('footer').hidden=false
 return '<div class="follow">'+choices.join('')+'</div>'
}
function ask(k){
 if(menu.open)menu.close()
 const previous=document.getElementById('answer-'+k)
 if(previous&&k!=='idea'){suggestions(k);go(previous);return}
 document.body.classList.add('started')
 const turn=document.createElement('section')
 turn.className='turn'
 if(k!=='idea')turn.id='answer-'+k
 turn.innerHTML='<div class="mine">'+labels[k]+'</div><div class="who"><span class="face" aria-hidden="true">••</span>BuildMore</div><div class="reply"><span class="wait">•••</span></div>'
 $('#history').append(turn)
 const related=suggestions(k)
 const reply=turn.querySelector('.reply')
 setTimeout(()=>{
 reply.innerHTML=(k==='idea'?surprise():answers[k])+related
 if(k==='apply')prepare(reply.querySelector('form'))
 if(turn===$('#history').lastElementChild)go(turn)
 },reduced.matches?0:270)
}
document.addEventListener('click',e=>{
 const q=e.target.closest('[data-q]')
 if(q)ask(q.dataset.q)
 else if(e.target.closest('.all'))menu.showModal()
})
