function setupCredit(){
 const button=get('#credit button')
 const sources=get('#mapSources')
 let timer,visible=false
 function expand(){
  clearTimeout(timer)
  const keyboard=button.matches(':focus-visible')
  button.setAttribute('aria-expanded','true')
  sources.inert=false
  if(keyboard)requestAnimationFrame(()=>sources.querySelector('a').focus({preventScroll:true}))
  timer=setTimeout(collapse,5000)
 }
 function collapse(){
  clearTimeout(timer)
  button.setAttribute('aria-expanded','false')
  sources.inert=true
 }
 button.onclick=expand
 return function updateCredit(opacity){
  show('#credit',opacity)
  if(!opacity&&visible){
   visible=false
   collapse()
  }else if(opacity===1&&!visible){
   visible=true
   expand()
  }
 }
}
