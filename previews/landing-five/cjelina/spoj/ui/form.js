;(()=>{
const form=document.querySelector('form')
const team=document.querySelector('#team')
const faculty=form.elements.faks
const list=document.querySelector('#facultyList')
let matches=[],active=-1

// Exact abbreviations first, then abbreviation and word starts, then any part of the name.
function rank([abbr,name,aliases=''],query){
 const short=[abbr,...aliases.split(' ')].map(plain)
 const words=plain(name+' '+aliases).split(/[\s,"-]+/)
 if(short.includes(query))return 0
 if(short.some(word=>word&&word.startsWith(query)))return 1
 if(words.some(word=>word.startsWith(query)))return 2
 return plain(name+' '+aliases).includes(query)?3:4
}
function plain(text){return text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function label([abbr,name]){return abbr?abbr+' · '+name:name}
function render(){
 list.replaceChildren(...matches.map(([abbr,name],i)=>{
  const item=document.createElement('li')
  item.id='faculty'+i
  item.role='option'
  item.setAttribute('aria-selected',i===active)
  const strong=document.createElement('strong')
  strong.textContent=abbr
  item.append(strong,(abbr?' ':'')+name)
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
 matches=query?institutions
  .map(entry=>[rank(entry,query),entry])
  .filter(([score])=>score<4)
  .sort((a,b)=>a[0]-b[0])
  .slice(0,6)
  .map(([,entry])=>entry):[]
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

const fields=document.querySelector('#fields')
const done=document.querySelector('#done')
function showDone(visible){
 fields.hidden=visible
 done.hidden=!visible
 fields.querySelectorAll('input,textarea,select').forEach(field=>field.disabled=visible)
 if(visible){
  const name=form.elements.nacin.value==='tim'?form.elements.tim.value:'Samostalno'
  document.querySelector('#ticket').textContent=form.elements.ime.value+' · '+name+' · FER, Zagreb'
 }else updateTeam()
 const pass=document.querySelector('.pass')
 if(pass.getBoundingClientRect().top<80)pass.scrollIntoView({block:'center',behavior:'instant'})
}
form.onsubmit=event=>{
 event.preventDefault()
 showDone(true)
}
document.querySelector('#again').onclick=()=>{
 form.reset()
 document.querySelector('#ticket').textContent=''
 showDone(false)
}
updateTeam()
})();
