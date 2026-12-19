function placeIdeaNote(note){
 const button=document.querySelector(`[popovertarget="${note.id}"]`).getBoundingClientRect()
 const gap=8,edge=12
 const below=button.bottom+gap+note.offsetHeight<=innerHeight-edge
 note.style.top=(below?button.bottom+gap:button.top-gap-note.offsetHeight)+'px'
 note.style.left=Math.max(edge,Math.min(innerWidth-edge-note.offsetWidth,button.left+button.width/2-note.offsetWidth/2))+'px'
}
function closeIdeaNotes(){
 for(const note of document.querySelectorAll('.idea-note:popover-open'))note.hidePopover()
}
for(const note of document.querySelectorAll('.idea-note')){
 note.addEventListener('toggle',event=>{
  if(event.newState==='open')placeIdeaNote(note)
  note.toggleAttribute('data-placed',event.newState==='open')
 })
}
// Popovers live in the top layer, so they would outlast the section that opened them.
new MutationObserver(closeIdeaNotes).observe(get('#ideas'),{attributes:true,attributeFilter:['inert']})
get('#ideas').addEventListener('scroll',closeIdeaNotes,{passive:true})
addEventListener('resize',closeIdeaNotes)
get('#ideas [data-go]').addEventListener('click',event=>{
 event.preventDefault()
 go(stops.indexOf(event.currentTarget.dataset.go))
})
