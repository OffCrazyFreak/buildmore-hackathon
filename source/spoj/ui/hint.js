// Shows once, after six seconds on the opening screen with no input, for visitors who do not see that the page goes on.
;(()=>{
const hint=get('#scrollHint')
const idleMs=6000
let timer
let shown=false
const text=matchMedia('(pointer:coarse)').matches?'Povuci gore ili dodirni strelicu za dalje':'Skrolaj ili klikni strelicu za dalje'
function show(){
 if(target!==0||locked||document.hidden)return wait()
 shown=true
 // Filling the live region only now makes screen readers announce the hint when it appears.
 hint.textContent=text
 hint.toggleAttribute('data-show',true)
 window.analyticsEvent?.('scroll_hint_shown',{after_ms:idleMs})
}
function wait(){
 clearTimeout(timer)
 if(shown&&hint.hasAttribute('data-show')){
  hint.removeAttribute('data-show')
  setTimeout(()=>{hint.textContent=''},600)
 }
 if(!shown)timer=setTimeout(show,idleMs)
}
for(const type of ['wheel','touchstart','keydown','pointerdown'])addEventListener(type,wait,{capture:true,passive:true})
wait()
})();
