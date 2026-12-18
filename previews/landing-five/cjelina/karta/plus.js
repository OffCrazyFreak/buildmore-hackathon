const roles=[$('#work').textContent,'Nacrtaj ekran za kupnju u žurbi. Daj agentu da izradi dvije verzije pa pitaj osobu do sebe na kojoj brže nalazi cijenu po kilogramu.','Zadaj agentu da napiše usporedbu cijena. Podmetni mu redak u kojem nedostaje cijena i provjeri prikazuje li proizvod kao besplatan.']
function switcher(selector,callback){
 const items=document.querySelectorAll(selector+' button')
 items.forEach((b,i)=>b.onclick=()=>{
  items.forEach(el=>el.setAttribute('aria-pressed',el===b))
  callback(i)
 })
}
switcher('.roles',i=>{
 $('#work').textContent=roles[i]
 $('.focus').style.left=['77%','54%','21%'][i]
 $('.focus').style.top=['20%','72%','83%'][i]
})
switcher('.days',i=>{
 document.querySelectorAll('.diary dl').forEach((el,j)=>el.hidden=i!==j)
 $('.model').dataset.day=i
 if(!quiet.matches)$('.diary').animate([{opacity:0,transform:'translateX(10px)'},{opacity:1,transform:'none'}],{duration:280})
})
function juice(){
 const ml=Number($('.volume input').value)
 const cents=Math.round(120000/ml)
 $('.plot h3').textContent=ml===1000?'Ista cijena. Ista količina.':'Ista cijena. Manje soka.';
 $('.mini').textContent=ml===1000?'1 l':ml+' ml'
 $('.volume input').setAttribute('aria-valuetext',ml+' mililitara')
 $('.mini').style.aspectRatio=.62*1000/ml
 $('#unit').textContent=euro(cents)+' / l'
 $('#delta').textContent=ml===1000?'Cijena po litri ostaje ista.':'U manjem pakiranju litra košta '+euro(cents-120)+' više. Kako bi tvoj alat to uočio?'
}
$('.volume input').oninput=juice
juice()
$('#shuffle').addEventListener('click',()=>{
 const pin=$('.miniMap i')
 pin.style.left=(22+(index*37)%57)+'%'
 pin.style.top=(22+(index*13)%60)+'%'
})
document.querySelectorAll('#partneri details').forEach((el,i)=>el.addEventListener('toggle',()=>{
 if(!el.open)return
 $('.meeting').style.backgroundPosition=['center','35%','65%'][i]
 $('.postcard').style.setProperty('--shift',[-3,2,-1][i]+'deg')
 $('.postcard').style.setProperty('--p',i===0?'center':i===1?'35%':'65%')
}))
$('.chips').addEventListener('click',e=>{
 if(e.target.matches('button')&&!quiet.matches)$('.signal').animate([{transform:'scale(.25)',opacity:1},{transform:'scale(1.6)',opacity:0}],{duration:950})
})
let current=0
const phases=[...document.querySelectorAll('.phase')]
function phase(number){
 current=number
 phases.forEach((el,i)=>el.hidden=i!==number)
 document.querySelectorAll('.progress span').forEach((el,i)=>el.classList.toggle('on',i<=number))
 $('.progress b').style.width=Math.min(number*50,100)+'%'
 $('.back').hidden=number===0
 $('.actions .btn').textContent=['Dalje →','Dalje →','Isprobaj prijavu ↗','Zatvori'][number]
 $('#demoStatus').textContent=number===3?'Proba je uspjela. Podaci nisu poslani i mjesto nije rezervirano.':''
 $('#prijava').scrollTop=0
 if($('#prijava').open)(phases[number]?.querySelector('input,textarea,select')||$('.actions .btn')).focus({preventScroll:true})
}
$('.back').onclick=()=>phase(current-1)
function advance(event){
 event.preventDefault()
 if(current===3)return $('#prijava').close()
 for(const field of phases[current].querySelectorAll('input,textarea,select')){
  if(!field.closest('[hidden]')&&!field.reportValidity())return
 }
 phase(current+1)
}
phase(0)
