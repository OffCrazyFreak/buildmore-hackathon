function placeIdeaNote(note){
 const button=document.querySelector(`[popovertarget="${note.id}"]`).getBoundingClientRect()
 const gap=8,edge=12
 // The tour arrows sit at the bottom corners, so a note must end above them while they show.
 const arrows=document.querySelector('#tourArrows')
 const floor=arrows.inert?innerHeight-edge:Math.min(innerHeight-edge,arrows.querySelector('button').getBoundingClientRect().top-gap)
 const roomBelow=floor-button.bottom-gap,roomAbove=button.top-gap-edge
 const below=roomBelow>=note.offsetHeight||roomBelow>roomAbove
 note.style.top=Math.max(edge,below?button.bottom+gap:button.top-gap-note.offsetHeight)+'px'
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
 note.addEventListener('click',()=>note.hidePopover())
}
// Popovers live in the top layer, so they would outlast the section that opened them.
new MutationObserver(closeIdeaNotes).observe(get('#ideas'),{attributes:true,attributeFilter:['inert']})
get('#ideas').addEventListener('scroll',closeIdeaNotes,{passive:true})
addEventListener('resize',closeIdeaNotes)
