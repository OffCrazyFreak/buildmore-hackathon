function toggleIdea(button){
 const note=get('#'+button.getAttribute('aria-controls'))
 const open=button.getAttribute('aria-expanded')!=='true'
 button.setAttribute('aria-expanded',open)
 note.hidden=!open
}
get('#ideas ul').addEventListener('click',event=>{
 const button=event.target.closest('.idea-info')
 if(button)toggleIdea(button)
})
