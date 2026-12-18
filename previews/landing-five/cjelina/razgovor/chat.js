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
['Pitaj račun','Složi chat koji odgovori na pitanje "Zašto me doručak danas košta više?" i uz svaku tvrdnju pokaže redak iz cjenika.'],
['Moja inflacija','Složi indeks za svoju uobičajenu košaricu. Kako se mijenja kad umjesto prosječne kupnje pratiš samo ono što kupuješ svaki tjedan?'],
['Klik ili polica?','Usporedi cijenu istog artikla u web trgovini i poslovnici. Kako ćeš provjeriti da uspoređuješ isto pakiranje?']
]
let idea=Math.floor(Math.random()*ideas.length)
const art={
 about:'<path d="M56 96a61 61 0 0 1 122 0"/><rect x="45" y="88" width="17" height="42" rx="8"/><rect x="172" y="88" width="17" height="42" rx="8"/><path d="M180 130Q180 152 140 152"/>',
 theme:'<path d="M61 79H173L167 107H127L121 98H111L105 107H67Z" fill="#062217"/>'+Array.from({length:24},(_,i)=>'<path d="M'+(70+i*4)+' 83v'+(i>9&&i<14?11:19)+'" stroke-width="'+(i%5===3?4:i%3===0?2:1)+'"/>').join(''),
 schedule:'<circle cx="156" cy="128" r="31" fill="#062217"/><path d="M156 108V128L172 136M156 92V86M147 86H165"/>',
 apply:'<path d="M70 136L117 165L164 136"/><rect x="96" y="154" width="42" height="27" rx="4" fill="#164734"/><circle cx="107" cy="167" r="3" fill="currentColor"/><path d="M116 165h14m-14 6h8" stroke-width="2"/>',
 faq:'<path d="M164 39c0-23 32-23 32-3q0 11-16 17v6m0 11v1M35 72h14m-7-7v14"/>',
 place:'<path d="M170 90Q115 24 170 24Q225 24 170 90" fill="#092815"/><circle cx="170" cy="49" r="8"/>',
 idea:'<path d="M157 57Q180 55 183 30Q186 55 209 57Q186 60 183 82Q180 60 157 57M43 69h16m-8-8v16" fill="currentColor"/>'
}
function drawFace(){
 const rings=[]
 for(let i=0;i<32;i++){
  const points=[]
  for(let j=0;j<=126;j++){
   const a=j*Math.PI/63
   const r=47+.48*i+6*Math.sin(a*3+i*.14)+3*Math.cos(a*5-i*.1)
   points.push((117+Math.cos(a)*r).toFixed(1)+','+(96+Math.sin(a)*r).toFixed(1))
  }
  rings.push('<polygon points="'+points.join(' ')+'" opacity="'+(i%6?.36:.9)+'"/>')
 }
 return '<g class="halo" stroke-width=".58">'+rings.join('')+'</g><g stroke-width="8"><path d="M103 81v22m28-22v22"/></g><path d="M105 110q12 11 24 0"/>'
}
const guideFace=drawFace()
function guide(type){
 const pair='<g transform="translate(-18 10) scale(.75)">'+guideFace+'</g><g transform="translate(79 45) scale(.72)" stroke="#84ffe2">'+guideFace+'</g>'
 return '<svg class="guide" viewBox="0 0 234 190" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="4" aria-hidden="true">'+(type==='partners'?pair:guideFace+(art[type]||''))+'</svg>'
}
function heading(k,tag,title){
 return '<div class="opening"><div><small>'+tag+'</small><h2>'+title+'</h2></div>'+guide(k)+'</div>'
}
function options(names,action){
 return '<div class="options">'+names.map((name,i)=>'<button type="button" data-'+action+'="'+i+'" aria-pressed="'+(i===0)+'">'+name+'</button>').join('')+'</div>'
}
const prompts=[
 'Nacrtaj vremensku crtu i označi dan kad se pojavila oznaka akcije.',
 'Potraži količinu u nazivu proizvoda. Prepoznaje li agent i zapis "0,9 l"?',
 'Odaberi jedno jelo iz menze. Koliko bi koštala jedna porcija kod kuće?',
 'Zadaj agentu pitanje za koje nedostaje podatak. Hoće li to primijetiti?',
 'Nacrtaj dvije košarice. U jednoj mijenjaj količine pa usporedi krivulje.',
 'Pronađi isti barkod u obje trgovine i provjeri cijene na isti dan.'
]
function surprise(){
 const [title,copy]=ideas[idea]
 const number=idea+1
 idea=(idea+1)%ideas.length
 return '<div class="ticket ideas">'+heading('idea','Ideja 0'+number+' / 06',title)+'<p>'+copy+'</p><div class="tear"></div><small>Za početak</small><p>'+prompts[number-1]+'</p></div>'
}
const roles=[
 ['Istražujem','Zamoli agenta da pronađe isti proizvod pod različitim nazivima. Ti provjeri jesu li pakiranja stvarno jednaka.'],
 ['Dizajniram','Zatraži dva prikaza promjene cijene. Daj nekome iz ekipe pet sekundi da s ekrana pročita što je poskupjelo.'],
 ['Programiram','Neka agent napiše test za proizvod koji nestane iz cjenika. Odluči što tvoja aplikacija tada pokazuje.']
]
const contributions=[
 ['Mentorstvo','Sjedni s ekipom i pokaži kako u svojoj tvrtki provjeravaš kod koji je napisao agent.'],
 ['Radionica','Donesi jedan primjer iz prakse. Prođi sa studentima put od lošeg upita do prototipa koji vrijedi pokazati.'],
 ['Žiri','Pogledaj demonstracije i pitaj ekipu gdje je agent pogriješio. Kako su to primijetili?']
]
function exchange(items,action){
 return '<div class="exchange">'+options(items.map(r=>r[0]),action)+'<p aria-live="polite">'+items[0][1]+'</p></div>'
}
const days=[
 [['15 do 17 h','Otvaranje u B5','Upoznaj partnere i poslušaj njihova izlaganja.'],['18 do 21 h','Prvi prototip','Radi u učionicama A-201 i A-202 ili od kuće.']],
 [['12 do 21 h','Vrijeme za izradu','Na FER-u su ti na raspolaganju učionice A-201 i A-202. Možeš raditi i na daljinu.'],['Savjet','Snimi probni video','Stane li cijela demonstracija u dvije minute?']],
 [['Do 12 h','Online predaja','Predaj kod i video do dvije minute. Žiri prema videima bira finaliste.'],['16 h','Finale u B5','Finalisti predstavljaju rješenja uživo na FER-u.'],['18 h','Dodjela nagrada','Proglašenje pobjednika i zatvaranje.']]
]
function dayDetails(i){
 return days[i].map(([time,title,copy])=>'<div class="event"><b>'+time+'</b><div><h3>'+title+'</h3><span>'+copy+'</span></div></div>').join('')
}
function contact(){
 return '<div class="person"><img src="data:image/png;base64,PHOTO" alt=""><div><small>Organizator</small><h3>Jakov Jakovac</h3><a href="mailto:jjakovac01@gmail.com?subject=BuildMore">jjakovac01@gmail.com ↗</a></div></div>'
}
function partnerLink(n){
 return 'mailto:jjakovac01@gmail.com?subject='+encodeURIComponent('BuildMore / '+contributions[n][0])
}
const answers={
 about:heading('about','Studentski AI hackathon','Koliko možeš izgraditi za vikend?')+
 '<p>U petak na FER-u odaberi problem koji ti se čini prevelik za tri dana. Uz AI agente do nedjelje izradi prototip koji radi.</p><p>Što ostaje od podjele posla kad u istom danu možeš preuzeti sve ove uloge? Odaberi jednu.</p>'+
 exchange(roles,'role')+'<p>Na pauzi pitaj ljude iz tvrtki gdje oni još uvijek povlače granicu između svog posla i posla agenta.</p>',
 theme:'<div class="glass"><div class="chrome"><i></i><i></i><i></i> tema.csv <span>01 / 01</span></div><article>'+
 heading('theme','Tema hackathona','Otvorene cijene')+
 '<button class="scan" data-q="idea"><span>Skeniraj za ideju ↗</span></button><p>Trgovine na svojim stranicama objavljuju cjenike prema pravilima Ministarstva gospodarstva.</p><p>Što možeš otkriti usporedbom dnevnih cjenika? Odaberi pitanje koje te zanima i uz AI izradi prototip. Ti odlučuješ kako će izgledati i koje ćeš alate koristiti.</p></article></div>',
 schedule:heading('schedule','Siječanj 2027. / Zagreb','Kako izgleda vikend?')+
 '<div class="ticket">'+options(['<b>15.</b>Petak','<b>16.</b>Subota','<b>17.</b>Nedjelja'],'day')+'<div class="tear"></div><div class="events" aria-live="polite">'+dayDetails(0)+'</div></div>',
 place:heading('place','FER / Zagreb','Unska 3')+
 '<div class="route"><b>B5</b><i></i><b>A-201<br>A-202</b><i></i><b>B5</b></div><p>U petak se u 15 h vidimo u dvorani B5. Za zajednički rad potraži A-201 i A-202. U nedjelju se za finale vraćamo u B5. Vikendom se ulazi prema popisu pa u prijavi označi kad dolaziš.</p><a class="cta" href="MAP" target="_blank" rel="noopener">Otvori Google karte ↗</a>',
 partners:heading('partners','Suradnja s tvrtkama','Sjedni s ekipom.')+
 '<p>FER sufinancira BuildMore i ustupa nam dvorane. S ljudima iz tvrtki želimo studentima pokazati kako izgleda rad s AI agentima u praksi.</p><p>Kako bi se tvoja ekipa uključila?</p>'+
 exchange(contributions,'partner')+'<a class="cta proposal" href="'+partnerLink(0)+'">Predloži mentorstvo ↗</a>'+contact(),
 contact:'<p>Za sve dogovore piši izravno Jakovu.</p>'+contact(),
 faq:heading('faq','Pitanja i pravilnik','Prije dolaska')+'<div class="faq">FAQDATA</div><a class="pdf" href="'+pdf+'" target="_blank" rel="noopener"><b>PDF</b><span>Pravilnik natjecanja<br><small>Nacrt</small></span>↗</a>',
 apply:heading('apply','Probna prijava','Tvoje mjesto u timu')+'<p>Svatko ispunjava svoju prijavu. Ako dolaziš s ekipom, upiši isti naziv tima kao ostali. Životopis ti ne treba.</p><form autocomplete="off"><small class="step"></small><p>Prijave još nisu otvorene. Ovo je proba. Podaci ostaju samo u ovom prozoru i ništa se ne šalje.</p>FORMDATA</form>'
}
function prepare(form){
 const fields=Array.from(form.children)
 const team=form.querySelector('#team')
 const submit=form.querySelector('.cta')
 const textarea=form.querySelector('textarea')
 const back=document.createElement('button')
 const next=document.createElement('button')
 const controls=document.createElement('div')
 controls.className='controls'
 back.type=next.type='button'
 next.className='cta'
 next.textContent='Nastavi →'
 back.textContent='← Natrag'
 submit.textContent='Isprobaj prijavu ↗'
 submit.disabled=false
 controls.append(back,next,submit)
 form.append(controls)
 let step=0
 const steps=['O tebi','Ekipa i dolazak','Tvoja ideja']
 const groups=[fields.slice(2,5),fields.slice(5,8),fields.slice(8,11)]
 function sync(){
  const solo=form.elements.broj.value==='1'
  team.hidden=solo||step!==1
  form.elements.tim.disabled=solo
  form.elements.tim.required=!solo
 }
 function show(i){
  step=i
  groups.forEach((els,n)=>els.forEach(el=>el.hidden=n!==i))
  form.querySelector('.step').textContent='0'+(i+1)+' / 03 · '+steps[i]
  back.hidden=i===0
  next.hidden=i===2
  submit.hidden=i!==2
  sync()
 }
 form.elements.broj.onchange=sync
 form.noValidate=true
 textarea.oninput=()=>textarea.setCustomValidity(textarea.value.trim()?'':'Napiši što želiš isprobati.')
 back.onclick=()=>{show(step-1);go(form)}
 function advance(){
  for(const field of form.elements){
   if(field.closest('[hidden]'))continue
   if(!field.reportValidity())return
  }
  if(step<2){show(step+1);go(form);return}
  form.hidden=true
  form.insertAdjacentHTML('afterend','<div class="result"><div class="ticket pass"><small>BuildMore / FER Zagreb</small><h3></h3><span></span><div class="tear"></div>15. do 17.01.2027.<div class="scan"></div>Proba · prijava nije poslana</div><button class="cta">Uredi prijavu</button></div>')
  const result=form.nextElementSibling
  result.querySelector('h3').textContent=form.elements.ime.value
  result.querySelector('span').textContent=form.elements.tim.disabled?'Samostalno':form.elements.tim.value
  result.querySelector('button').onclick=()=>{result.remove();form.hidden=false;show(0);go(form)}
  go(result)
 }
 next.onclick=advance
 form.onsubmit=e=>{e.preventDefault();advance()}
 show(0)
}
function go(el,instant=false){
 el.scrollIntoView({block:'start',behavior:reduced.matches||instant?'instant':'smooth'})
}
function suggestions(k){
 const choices=follow[k].map(n=>button(n,k==='idea'&&n==='idea'?'Još jednu ideju':undefined))
 $('.tray').innerHTML='<button class="all">'+icon('all')+'Sva pitanja</button>'+choices.join('')
 $('footer').hidden=false
 return '<div class="follow">'+choices.join('')+'</div>'
}
function ask(k,instant=false){
 if(menu.open)menu.close()
 const previous=document.getElementById('answer-'+k)
 const turn=previous||document.createElement('section')
 document.body.classList.add('started')
 $('.signoff').hidden=false
 const related=suggestions(k)
 if(!previous){
  turn.className='turn'
  if(k!=='idea')turn.id='answer-'+k
  turn.tabIndex=-1
  turn.dataset.tour=k
  turn.innerHTML='<div class="who"><span class="face" aria-hidden="true">••</span>BuildMore<div class="mine">'+labels[k]+'</div></div><div class="reply">'+(k==='idea'?surprise():answers[k])+related+'</div>'
  $('#history').append(turn)
  if(k==='apply')prepare(turn.querySelector('form'))
 }
 turn.focus({preventScroll:true})
 go(turn,instant)
}
function home(){
 if(menu.open)menu.close()
 $('footer').hidden=true
 window.scrollTo({top:0,behavior:'instant'})
}
window.buildMoreTour=function(part){
 if(part==='home')home()
 else if(keys.includes(part))ask(part,true)
}
document.addEventListener('click',e=>{
 const q=e.target.closest('[data-q]')
 const option=e.target.closest('.options button')
 if(q)ask(q.dataset.q)
 else if(e.target.closest('.all'))menu.showModal()
 else if(e.target.closest('[data-home],.brand')){e.preventDefault();home()}
 else if(option){
  const list=option.parentElement
  for(const b of list.children)b.setAttribute('aria-pressed',String(b===option))
  const {day,role,partner}=option.dataset
  if(day!==undefined)list.parentElement.querySelector('.events').innerHTML=dayDetails(day)
  else if(role!==undefined)list.nextElementSibling.textContent=roles[role][1]
  else {
   list.nextElementSibling.textContent=contributions[partner][1]
   const proposal=$('.proposal')
   proposal.href=partnerLink(partner)
   proposal.textContent='Predloži '+['mentorstvo','radionicu','sudjelovanje u žiriju'][partner]+' ↗'
  }
 }
})
$('#orb').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();ask('idea')}}
new IntersectionObserver(([entry])=>{
 $('footer').hidden=entry.isIntersecting||!$('.turn')
},{threshold:.2}).observe($('.hero'))
