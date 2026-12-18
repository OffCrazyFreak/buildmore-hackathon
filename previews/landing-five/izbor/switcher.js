function addSwitcher(back,list){
 function arrow(step,text,label){
  const button=document.createElement('button')
  button.textContent=text
  button.title=label
  button.setAttribute('aria-label',label)
  button.onclick=()=>{
   list.selectedIndex=(list.selectedIndex+step+names.length)%names.length
   list.onchange()
  }
  return button
 }
 back.textContent='⊞'
 back.title='Sve verzije'
 back.setAttribute('aria-label',back.title)
 list.setAttribute('aria-label','Odaberi verziju')
 controls.replaceChildren(back,arrow(-1,'←','Prethodna verzija'),list,arrow(1,'→','Sljedeća verzija'))
}
