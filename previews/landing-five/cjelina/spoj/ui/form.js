;(()=>{
const form=document.querySelector('form')
const team=document.querySelector('#team')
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

// A menu near the bottom of the wall would hang outside its scroll area, so scroll just enough to show it.
// It measures on the next frame, after typing has scrolled the caret into view, and one request replaces the last.
let revealFrame=0
function revealMenu(menu){
 cancelAnimationFrame(revealFrame)
 revealFrame=requestAnimationFrame(()=>{
  const pane=menu.closest('.screen')
  const field=menu.parentElement.querySelector('input,.select-trigger')
  if(!pane||menu.hidden||!menu.offsetParent||!field)return
  const box=pane.getBoundingClientRect(),padding=getComputedStyle(pane)
  // Offsets ignore the opening animation's transform, so the menu is measured where it will settle.
  const bottom=menu.offsetParent.getBoundingClientRect().top+menu.offsetTop+menu.offsetHeight
  // Clear the bottom fade, but never scroll the field itself under the top fade: on a short pane the field wins.
  const wanted=bottom-box.bottom+(parseFloat(padding.scrollPaddingBottom)||12)
  const room=field.getBoundingClientRect().top-box.top-(parseFloat(padding.scrollPaddingTop)||0)
  const overflow=Math.min(wanted,room)
  if(overflow>0)pane.scrollBy({top:overflow,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 })
}
// One suggestion list for any text field; it shows from minLength typed characters.
function combobox(input,list,{find,label,minLength=1}){
 let matches=[],active=-1
 function render(){
  list.replaceChildren(...matches.map(([lead,rest],i)=>{
   const item=document.createElement('li')
   item.id=list.id+'-'+i
   item.role='option'
   item.setAttribute('aria-selected',i===active)
   const strong=document.createElement('strong')
   strong.textContent=lead
   item.append(strong,rest?(lead?' ':'')+rest:'')
   item.addEventListener('pointerdown',event=>{event.preventDefault();choose(i)})
   return item
  }))
  list.hidden=!matches.length
  input.setAttribute('aria-expanded',!list.hidden)
  revealMenu(list)
  if(active>=0)input.setAttribute('aria-activedescendant',list.id+'-'+active)
  else input.removeAttribute('aria-activedescendant')
 }
 async function search(){
  const query=plain(input.value.trim())
  const found=query.length>=minLength?await find(query):[]
  // A slow answer must not reopen the list after the field has lost focus or changed.
  if(document.activeElement!==input||query!==plain(input.value.trim()))return
  matches=found.length===1&&plain(label(found[0]))===query?[]:found
  active=-1
  render()
 }
 function choose(index){
  input.value=label(matches[index])
  clearError(input)
  matches=[]
  active=-1
  render()
 }
 input.addEventListener('input',search)
 input.addEventListener('blur',()=>{matches=[];render()})
 input.addEventListener('keydown',event=>{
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
}

combobox(form.elements.faks,document.querySelector('#facultyList'),{
 label:([abbr,name])=>abbr?abbr+' · '+name:name,
 find:query=>institutions
  .map(entry=>[rank(entry,query),entry])
  .filter(([score])=>score<4)
  .sort((a,b)=>a[0]-b[0])
  .slice(0,6)
  .map(([,entry])=>entry)
})

// Team names already registered, so members type the same one.
let teamNames
function registeredTeams(){
 teamNames??=fetch('/api/timovi').then(response=>response.ok?response.json():Promise.reject()).catch(()=>{teamNames=undefined;return[]})
 return teamNames
}
combobox(form.elements.tim,document.querySelector('#teamList'),{
 minLength:3,
 label:([name])=>name,
 find:async query=>(await registeredTeams())
  .filter(name=>plain(name).includes(query))
  .sort((a,b)=>plain(b).startsWith(query)-plain(a).startsWith(query))
  .slice(0,6)
  .map(name=>[name,''])
})

function updateTeam(){
 const inTeam=form.elements.nacin.value==='tim'
 if(inTeam!==team.hasAttribute('data-open'))team.removeAttribute('data-settled')
 team.toggleAttribute('data-open',inTeam)
 if(inTeam&&matchMedia('(prefers-reduced-motion: reduce)').matches)team.setAttribute('data-settled','')
 team.inert=!inTeam
 form.elements.tim.required=inTeam
 form.elements.tim.disabled=!inTeam
 if(!inTeam)clearError(form.elements.tim)
}
form.elements.nacin.forEach(radio=>radio.addEventListener('change',updateTeam))
// The panel clips while it slides, then lets the team suggestions hang below it.
team.addEventListener('transitionend',event=>{
 if(event.target===team&&event.propertyName==='grid-template-rows'&&team.hasAttribute('data-open'))team.setAttribute('data-settled','')
})

// Selects: the native element stays as the value holder, a listbox button replaces its look.
// The trigger is a select-only combobox, so screen readers follow the highlighted option while focus stays on it.
function enhanceSelect(select){
 const wrap=document.createElement('div')
 wrap.className='select'
 const button=document.createElement('button')
 button.type='button'
 button.className='select-trigger'
 button.role='combobox'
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
  if(!menu.hidden&&active>=0)button.setAttribute('aria-activedescendant',menu.id+'-'+active)
  else button.removeAttribute('aria-activedescendant')
 }
 function open(){
  active=Math.max(0,options.findIndex(option=>option.selected))
  menu.hidden=false
  button.setAttribute('aria-expanded','true')
  paint()
  revealMenu(menu)
 }
 function close(){
  menu.hidden=true
  button.setAttribute('aria-expanded','false')
  button.removeAttribute('aria-activedescendant')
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
 customError:()=>'Pošalji PDF do 2 MB.',
 valueMissing:field=>field.type==='checkbox'?'Ovo moraš prihvatiti.':field.tagName==='SELECT'?'Odaberi jednu opciju.':field.name==='tim'?'Upiši naziv tima.':'Ovo polje je obavezno.',
 typeMismatch:()=>'Upiši ispravnu e-adresu, npr. ime@primjer.hr.',
 patternMismatch:()=>'Upiši ispravnu e-adresu, npr. ime@primjer.hr.'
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
 field.trigger?.removeAttribute('aria-describedby')
}
function showError(field){
 const reason=Object.keys(messages).find(key=>field.validity[key])
 const note=slot(field)
 note.textContent=messages[reason](field)
 note.hidden=false
 field.setAttribute('aria-invalid','true')
 field.setAttribute('aria-describedby',note.id)
 field.trigger?.setAttribute('aria-invalid','true')
 field.trigger?.setAttribute('aria-describedby',note.id)
}
form.addEventListener('input',event=>{
 if(event.target.validity?.valid)clearError(event.target)
})
form.addEventListener('change',event=>{
 if(event.target.validity?.valid)clearError(event.target)
})

const fields=document.querySelector('#fields')
const done=document.querySelector('#done')
// The ticket shows what was sent, even if a field changed while the request was on its way.
function showDone(sent){
 const visible=Boolean(sent)
 fields.hidden=visible
 done.hidden=!visible
 fields.querySelectorAll('input,textarea,select').forEach(field=>field.disabled=visible||Boolean(field.closest('#fields>[hidden]')))
 if(visible){
  const name=sent.nacin==='tim'?sent.tim:'Samostalno'
  document.querySelector('#ticket').textContent=sent.samoZivotopis?sent.email+' · FER, Zagreb':sent.ime+' · '+name+' · FER, Zagreb'
 }else if(!cvOnly)updateTeam()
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
 send()
}
const sendError=document.querySelector('#sendError')
const cvField=form.elements.zivotopis
const CV_LIMIT=2*1024*1024
cvField.addEventListener('change',()=>{
 const file=cvField.files[0]
 const pdf=file&&(file.type==='application/pdf'||/\.pdf$/i.test(file.name))
 cvField.setCustomValidity(file&&(!pdf||!file.size||file.size>CV_LIMIT)?'badFile':'')
 if(cvField.validity.valid)clearError(cvField)
})
// A selected participant opens the form from the emailed link with ?zivotopis and sends only the CV.
const cvKey=new URLSearchParams(location.search).get('zivotopis')
const cvOnly=cvKey!==null
if(cvOnly){
 document.querySelector('.pass h3').textContent='Pošalji životopis'
 ;[...fields.children].filter(part=>!part.matches('.controls,#sendError')&&!part.querySelector('[name=email],[name=zivotopis]')).forEach(part=>{
  part.hidden=true
  part.querySelectorAll('input,textarea,select').forEach(field=>field.disabled=true)
 })
 cvField.required=true
 done.querySelector('h3').textContent='Životopis je zaprimljen'
 document.querySelector('#again').hidden=true
}
function readFile(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve(reader.result.split(',')[1])
  reader.onerror=()=>reject(new Error('Životopis se ne može pročitati. Odaberi datoteku ponovno.'))
  reader.readAsDataURL(file)
 })
}
const submit=form.querySelector('[type=submit]')
async function send(){
 sendError.hidden=true
 submit.disabled=true
 submit.textContent='Šaljem…'
 try{
  const data=Object.fromEntries(new FormData(form))
  delete data.zivotopis
  const file=cvField.files[0]
  if(file)data.cv=await readFile(file)
  if(cvOnly){
   data.samoZivotopis=true
   data.kljuc=cvKey
  }else{
   data.pravilnik=form.elements.pravilnik.checked
   data.privola=form.elements.privola.checked
   data.punoljetnost=form.elements.punoljetnost.checked
  }
  const response=await fetch('/api/prijava',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
  if(!response.ok)throw new Error((await response.json().catch(()=>({}))).error||'Prijava nije spremljena. Pokušaj ponovno za minutu.')
  teamNames=undefined
  showDone(data)
 }catch(error){
  sendError.textContent=error instanceof TypeError?'Nema veze sa serverom. Provjeri internet pa pokušaj ponovno.':error.message
  sendError.hidden=false
 }finally{
  submit.disabled=false
  submit.textContent='Pošalji prijavu'
 }
}
document.querySelector('#again').onclick=()=>{
 form.reset()
 document.querySelector('#ticket').textContent=''
 showDone(null)
}
updateTeam()
})();
