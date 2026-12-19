;(()=>{
const institutions=[
 ['FER','Fakultet elektrotehnike i računarstva'],
 ['PMF','Prirodoslovno-matematički fakultet'],
 ['FSB','Fakultet strojarstva i brodogradnje'],
 ['FFZG','Filozofski fakultet'],
 ['EFZG','Ekonomski fakultet'],
 ['FPZ','Fakultet prometnih znanosti'],
 ['GRF','Građevinski fakultet'],
 ['FKIT','Fakultet kemijskog inženjerstva i tehnologije'],
 ['TVZ','Tehničko veleučilište u Zagrebu'],
 ['Algebra','Sveučilište Algebra Bernays'],
 ['RIT','Rochester Institute of Technology Croatia'],
 ['FOI','Fakultet organizacije i informatike, Varaždin'],
 ['FERIT','Fakultet elektrotehnike, računarstva i informacijskih tehnologija, Osijek'],
 ['FESB','Fakultet elektrotehnike, strojarstva i brodogradnje, Split'],
 ['FIDIT','Fakultet informatike i digitalnih tehnologija, Rijeka'],
 ['FIPU','Fakultet informatike u Puli'],
 ['UNIN','Sveučilište Sjever']
]
const form=document.querySelector('form')
const stages=[...document.querySelectorAll('.stage')]
const team=document.querySelector('#team')
const faculty=form.elements.faks
const list=document.querySelector('#facultyList')
let step=0,matches=[],active=-1

function plain(text){return text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function label([abbr,name]){return abbr+' · '+name}
function render(){
 list.replaceChildren(...matches.map(([abbr,name],i)=>{
  const item=document.createElement('li')
  item.id='faculty'+i
  item.role='option'
  item.setAttribute('aria-selected',i===active)
  const strong=document.createElement('strong')
  strong.textContent=abbr
  item.append(strong,' '+name)
  item.addEventListener('pointerdown',event=>{event.preventDefault();choose(i)})
  return item
 }))
 list.hidden=!matches.length
 faculty.setAttribute('aria-expanded',!list.hidden)
 if(active>=0)faculty.setAttribute('aria-activedescendant','faculty'+active)
 else faculty.removeAttribute('aria-activedescendant')
}
function search(){
 const query=plain(faculty.value.trim())
 matches=query?institutions.filter(([abbr,name])=>plain(abbr).startsWith(query)||plain(name).split(/[\s,-]+/).some(word=>word.startsWith(query))||plain(name).includes(query)).slice(0,6):[]
 if(matches.length===1&&plain(label(matches[0]))===query)matches=[]
 active=-1
 render()
}
function choose(index){
 faculty.value=label(matches[index])
 matches=[]
 active=-1
 render()
}
faculty.addEventListener('input',search)
faculty.addEventListener('blur',()=>{matches=[];render()})
faculty.addEventListener('keydown',event=>{
 if(!matches.length)return
 if(event.key==='ArrowDown'||event.key==='ArrowUp'){
  event.preventDefault()
  active=(active+(event.key==='ArrowDown'?1:-1)+matches.length)%matches.length
  render()
 }else if(event.key==='Enter'&&active>=0){
  event.preventDefault()
  choose(active)
 }else if(event.key==='Escape'){
  event.stopPropagation()
  matches=[]
  render()
 }
})

function updateTeam(){
 const inTeam=form.elements.nacin.value==='tim'
 team.hidden=!inTeam
 form.elements.tim.required=inTeam
 form.elements.tim.disabled=!inTeam
}
form.elements.nacin.forEach(radio=>radio.addEventListener('change',updateTeam))

function showStep(value){
 step=value
 stages.forEach((stage,i)=>{
  stage.hidden=i!==step
  stage.querySelectorAll('input,textarea,select').forEach(field=>field.disabled=stage.hidden)
 })
 if(step===1)updateTeam()
 document.querySelector('#step').textContent=step===3?'Gotovo':'0'+(step+1)+' / 03'
 document.querySelector('#back').hidden=!step
 document.querySelector('.controls .cta').textContent=['Dalje','Dalje','Provjeri prijavu','Ispočetka'][step]
 if(step===3){
  const name=form.elements.nacin.value==='tim'?form.elements.tim.value:'Samostalno'
  document.querySelector('#ticket').textContent=form.elements.ime.value+' · '+name+' · FER, Zagreb'
 }
}
function move(value){
 showStep(value)
 const title=stages[step].querySelector('h3')
 title.tabIndex=-1
 title.focus({preventScroll:true})
 const pass=document.querySelector('.pass')
 if(pass.getBoundingClientRect().top<80)pass.scrollIntoView({block:'center',behavior:'instant'})
}
document.querySelector('#back').onclick=()=>move(step-1)
form.onsubmit=event=>{
 event.preventDefault()
 if(step===3){form.reset();document.querySelector('#ticket').textContent=''}
 move((step+1)%4)
}
showStep(0)
})();
