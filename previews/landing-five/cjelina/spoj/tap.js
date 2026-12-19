function setupArrows(){
 const arrows=get('#tourArrows')
 const [previous,next]=arrows.querySelectorAll('button')
 function move(delta){
  if(!locked||delta===-direction)go(adjacent(delta))
 }
 previous.onclick=()=>move(-1)
 next.onclick=()=>move(1)
 return function updateArrows(stop){
  arrows.hidden=stop===0
  next.disabled=stop===6
 }
}
