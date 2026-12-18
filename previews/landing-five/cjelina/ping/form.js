
      const form = document.querySelector("form");
      const team = document.querySelector("#team");
      function updateTeam() {
        team.hidden = form.elements.broj.value === "1";
        form.elements.tim.required = !team.hidden;
        form.elements.tim.disabled = team.hidden;
      }
      form.elements.broj.onchange = updateTeam;
      updateTeam();
      function openDetails() {
        const target = document.getElementById(location.hash.slice(1));
        if (target instanceof HTMLDetailsElement) target.open = true;
      }
      window.addEventListener("hashchange", openDetails);
      openDetails();
      ;(()=>{const header=document.querySelector('header'),menu=header.querySelector('button')
function toggle(on){header.classList.toggle('open',on);menu.setAttribute('aria-expanded',on);menu.textContent=on?'×':'☰'}
menu.onclick=()=>toggle(!header.classList.contains('open'))
header.querySelectorAll('a').forEach(a=>a.onclick=()=>toggle(false))
addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
function $(s){return document.querySelector(s)}
function all(s){return Array.from(document.querySelectorAll(s))}
const stages=all('.stage')
let step=0
function showStep(value){
 step=value
 stages.forEach((s,i)=>{
 s.hidden=i!==step
 s.querySelectorAll('input,textarea,select').forEach(f=>f.disabled=s.hidden)
 })
 if(step===1)updateTeam()
 $('#step').textContent=step===3?'Gotovo':'0'+(step+1)+' / 03'
 $('#back').hidden=!step
 $('.controls .cta').textContent=['Dalje','Dalje','Provjeri prijavu','Ispočetka'][step]
 if(step===3)$('#ticket').textContent=form.elements.ime.value+' · '+(form.elements.broj.value==='1'?'Samostalno':form.elements.tim.value)+' · FER, Zagreb'
}
function move(value){
 showStep(value)

 const title=stages[step].querySelector('h3')
 title.tabIndex=-1
 title.focus({preventScroll:true})
 if($('.pass').getBoundingClientRect().top<80)$('.pass').scrollIntoView({block:'center',behavior:'instant'})
}
$('#back').onclick=()=>move(step-1)
form.onsubmit=e=>{
 e.preventDefault()
 if(step===3){form.reset();$('#ticket').textContent=''}
 move((step+1)%4)
}
showStep(0)
})();