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
 clearError(faculty)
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
 team.toggleAttribute('data-open',inTeam)
 team.inert=!inTeam
 form.elements.tim.required=inTeam
 form.elements.tim.disabled=!inTeam
 if(!inTeam)clearError(form.elements.tim)
}
form.elements.nacin.forEach(radio=>radio.addEventListener('change',updateTeam))

// Selects: the native element stays as the value holder, a listbox button replaces its look.
function enhanceSelect(select){
 const wrap=document.createElement('div')
 wrap.className='select'
 const button=document.createElement('button')
 button.type='button'
 button.className='select-trigger'
 button.setAttribute('aria-haspopup','listbox')
 button.setAttribute('aria-expanded','false')
 const menu=document.createElement('ul')
 menu.className='menu'
 menu.role='listbox'
 menu.hidden=true
 menu.id='menu-'+select.name
 button.setAttribute('aria-controls',menu.id)
 wrap.append(button,menu)
 select.before(wrap)
 select.hidden=true
 select.tabIndex=-1
 let active=-1
 const options=[...select.options].filter(option=>!option.disabled)
 function paint(){
  const chosen=select.selectedOptions[0]
  button.textContent=chosen&&!chosen.disabled?chosen.textContent:select.options[0].textContent
  button.classList.toggle('placeholder',!chosen||chosen.disabled)
  menu.replaceChildren(...options.map((option,i)=>{
   const item=document.createElement('li')
   item.role='option'
   item.id=menu.id+'-'+i
   item.textContent=option.textContent
   item.setAttribute('aria-selected',option.selected)
   item.classList.toggle('active',i===active)
   item.addEventListener('pointerdown',event=>{event.preventDefault();pick(i)})
   return item
  }))
 }
 function open(){
  active=Math.max(0,options.findIndex(option=>option.selected))
  menu.hidden=false
  button.setAttribute('aria-expanded','true')
  paint()
 }
 function close(){
  menu.hidden=true
  button.setAttribute('aria-expanded','false')
 }
 function pick(i){
  select.value=options[i].value
  select.dispatchEvent(new Event('change',{bubbles:true}))
  clearError(select)
  close()
  paint()
  button.focus()
 }
 button.addEventListener('click',()=>menu.hidden?open():close())
 button.addEventListener('blur',close)
 button.addEventListener('keydown',event=>{
  const {key}=event
  if(['ArrowDown','ArrowUp','Enter',' '].includes(key)){
   event.preventDefault()
   if(menu.hidden){open();return}
   if(key==='Enter'||key===' ')return pick(active)
   active=(active+(key==='ArrowDown'?1:-1)+options.length)%options.length
   paint()
  }else if(key==='Escape'&&!menu.hidden){
   event.stopPropagation()
   close()
  }
 })
 select.addEventListener('invalid',()=>button.focus())
 form.addEventListener('reset',()=>setTimeout(paint))
 paint()
 select.closeMenu=close
 select.trigger=button
}
form.querySelectorAll('select').forEach(enhanceSelect)

// Errors: one message under the field, replacing the browser's bubble.
const messages={
 valueMissing:field=>field.type==='checkbox'?'Ovo moraš prihvatiti.':field.tagName==='SELECT'?'Odaberi jednu opciju.':field.name==='tim'?'Upiši naziv tima.':'Ovo polje je obavezno.',
 typeMismatch:()=>'Upiši ispravnu e-adresu, npr. ime@primjer.hr.'
}
function slot(field){
 const owner=field.closest('label')||field
 let note=owner.nextElementSibling
 if(!note?.classList.contains('error')){
  note=document.createElement('p')
  note.className='error'
  note.id='error-'+(field.name||field.id)
  note.hidden=true
  owner.after(note)
 }
 return note
}
function clearError(field){
 const note=slot(field)
 note.hidden=true
 field.removeAttribute('aria-invalid')
 field.removeAttribute('aria-describedby')
 field.trigger?.removeAttribute('aria-invalid')
}
function showError(field){
 const reason=Object.keys(messages).find(key=>field.validity[key])
 const note=slot(field)
 note.textContent=messages[reason](field)
 note.hidden=false
 field.setAttribute('aria-invalid','true')
 field.setAttribute('aria-describedby',note.id)
 field.trigger?.setAttribute('aria-invalid','true')
}
form.addEventListener('input',event=>{
 if(event.target.validity?.valid)clearError(event.target)
})
form.addEventListener('change',event=>{
 if(event.target.validity?.valid)clearError(event.target)
})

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
 const invalid=[...form.querySelectorAll('input,textarea,select')].filter(field=>!field.disabled&&!field.validity.valid)
 form.querySelectorAll('.error').forEach(note=>note.hidden=true)
 invalid.forEach(showError)
 if(invalid.length){
  const first=invalid[0]
  ;(first.trigger||first).focus({preventScroll:false})
  return
 }
 showDone(true)
}
document.querySelector('#again').onclick=()=>{
 form.reset()
 document.querySelector('#ticket').textContent=''
 showDone(false)
}
updateTeam()
})();
