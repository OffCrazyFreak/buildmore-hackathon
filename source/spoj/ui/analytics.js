// Cookieless PostHog: page views per tour stop, clicks, heatmaps and form steps, never what anyone typed.
;(()=>{
const token='phc_mY6GqwvrdptuvJxMCHnmpupPveihTfKyfjzGASTsFZXD'
const sdk='/e/static/1.467.2/array.js'
const sdkIntegrity='sha384-NTCe159uQwIyNH8O9r+140axlMZOYsafCzOVc5MMGgW3LHdYqEFdAGEOABDpL/Lq'
const optOutKey='buildmore:analytics-off'
const validityReasons=['valueMissing','typeMismatch','patternMismatch','tooLong','tooShort','rangeUnderflow','rangeOverflow','stepMismatch','badInput','customError']
const queue=[]
let lastInput=null
let country=null

function applyChoice(){
 const choice=new URLSearchParams(location.search).get('analitika')
 if(!choice)return
 // Storing the choice is what the visitor asked for, so it needs no consent of its own.
 if(choice==='ne')localStorage.setItem(optOutKey,'1')
 if(choice==='da')localStorage.removeItem(optOutKey)
 const url=new URL(location.href)
 url.searchParams.delete('analitika')
 history.replaceState(null,'',url.pathname+url.search+url.hash)
}
function allowed(){
 return Boolean(token)&&location.origin==='https://buildmore.pingai.eu'&&navigator.globalPrivacyControl!==true&&localStorage.getItem(optOutKey)!=='1'
}
function capture(event,properties={}){
 if(window.posthog?.__loaded)window.posthog.capture(event,properties)
 else queue.push([event,properties])
}

// The CV link carries a secret key in its query, so no address leaves the page with its query or fragment.
function bareUrl(value){
 if(typeof value!=='string'||!/^https?:\/\/[^\s]*[?#]/.test(value))return value
 const url=new URL(value)
 return url.hostname===location.hostname?url.origin+url.pathname:url.origin
}
function scrubValue(value){
 if(Array.isArray(value))return value.map(scrubValue)
 if(!value||typeof value!=='object')return bareUrl(value)
 const clean={}
 for(const [key,item] of Object.entries(value)){
  const bare=bareUrl(key)
  const scrubbed=scrubValue(item)
  // Heatmaps key their clicks by address, so two addresses that lose their query merge into one list.
  clean[bare]=Array.isArray(clean[bare])&&Array.isArray(scrubbed)?clean[bare].concat(scrubbed):scrubbed
 }
 return clean
}
function scrub(event){
 if(!allowed())return null
 for(const key of ['properties','$set','$set_once'])if(event[key])event[key]=scrubValue(event[key])
 if(country)event.properties.$geoip_country_code=country
 if(event.event==='$pageview'&&lastInput&&performance.now()-lastInput.at<1500)event.properties.nav_input=lastInput.kind
 return event
}

function rememberInput(kind){
 lastInput={kind,at:performance.now()}
}
function watchNavigation(){
 addEventListener('wheel',()=>rememberInput('wheel'),{capture:true,passive:true})
 addEventListener('touchend',()=>rememberInput('touch'),{capture:true,passive:true})
 addEventListener('keydown',event=>{if(/^(Arrow|Page)/.test(event.key)||event.key===' ')rememberInput('key')},{capture:true})
 addEventListener('click',event=>{
  const control=event.target.closest('#scrollCue,#tourArrows button,#tourHeader [data-stop],#videoWall nav button')
  if(!control)return
  rememberInput(control.id==='scrollCue'?'scroll_cue':control.closest('#tourArrows')?'arrow':control.closest('#tourHeader')?'header':'wall_tab')
 },{capture:true})
}

function isFilled(field){
 if(field.type==='checkbox')return field.checked
 if(field.type==='file')return field.files.length>0
 return field.value.trim()!==''
}
function watchForm(){
 const form=document.querySelector('.pass form')
 if(!form)return
 // The confirmation repeats the applicant's name, so clicks on it must not send its text.
 for(const element of document.querySelectorAll('#ticket,#teamList'))element.classList.add('ph-no-capture')
 const filled=new Set()
 let started=false
 const mode=()=>new URLSearchParams(location.search).has('zivotopis')?'cv_only':'full'
 form.addEventListener('focusin',()=>{
  if(started)return
  started=true
  capture('form_started',{mode:mode()})
 })
 form.addEventListener('change',event=>{
  const field=event.target
  if(!field.name||field.name==='hp')return
  if(isFilled(field)){
   capture('form_field_filled',{field:field.name,again:filled.has(field.name)})
   filled.add(field.name)
  }else if(filled.has(field.name))capture('form_field_cleared',{field:field.name})
 })
 // Registered after the form's own handler, so the fields already show their errors here.
 form.addEventListener('submit',()=>{
  const invalid=[...form.querySelectorAll('[aria-invalid="true"]')].filter(field=>field.name)
  if(!invalid.length){
   capture('form_submit_attempted',{mode:mode(),team:form.elements.nacin?.value,has_cv:isFilled(form.elements.zivotopis)})
   return
  }
  for(const field of invalid)capture('form_field_error',{field:field.name,reason:validityReasons.find(key=>field.validity[key])??'unknown'})
 })
 document.querySelector('#again')?.addEventListener('click',()=>{
  started=false
  filled.clear()
 })
 const done=document.querySelector('#done')
 const sendError=document.querySelector('#sendError')
 new MutationObserver(()=>{
  if(!done.hidden)capture('form_submitted',{mode:mode()})
 }).observe(done,{attributeFilter:['hidden']})
 new MutationObserver(()=>{
  if(!sendError.hidden)capture('form_submit_failed',{reason:sendError.textContent.startsWith('Nema veze')?'network':'server'})
 }).observe(sendError,{attributeFilter:['hidden']})
}

function start(){
 window.posthog.init(token,{
  api_host:location.origin+'/e',
  ui_host:'https://eu.posthog.com',
  defaults:'2026-08-30',
  cookieless_mode:'always',
  person_profiles:'never',
  capture_pageview:'history_change',
  capture_pageleave:true,
  autocapture:{dom_event_allowlist:['click','submit'],capture_value_css_selector_allowlist:[]},
  rageclick:true,
  capture_heatmaps:true,
  capture_dead_clicks:true,
  capture_performance:{web_vitals:true,network_timing:false},
  mask_personal_data_properties:true,
  capture_exceptions:false,
  disable_session_recording:true,
  disable_surveys:true,
  advanced_disable_flags:true,
  before_send:scrub,
  loaded:posthog=>{
   for(const [event,properties] of queue.splice(0))posthog.capture(event,properties)
  },
 })
}

applyChoice()
window.analyticsEvent=allowed()?capture:()=>{}
if(allowed()){
 watchNavigation()
 watchForm()
 // PostHog drops location for cookieless events, so the Worker answers with the country and never the IP.
 const countryLookup=fetch('/e/country',{cache:'no-store',signal:AbortSignal.timeout(1000)}).then(response=>response.json()).then(answer=>{country=answer.country}).catch(()=>{})
 const script=document.createElement('script')
 script.src=sdk
 script.integrity=sdkIntegrity
 script.crossOrigin='anonymous'
 script.onload=()=>countryLookup.then(start)
 document.head.append(script)
}
})();
