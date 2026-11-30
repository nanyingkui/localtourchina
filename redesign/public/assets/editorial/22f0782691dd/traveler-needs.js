(() => {
 'use strict';
 const section=document.querySelector('[data-traveler-needs]');
 if(!section)return;
 const key='ltc-zjj-selection-preview-v1';
 function rememberPreference(message){
  if(typeof message!=='string'||!message.trim()||message.length>800)return;
  try{
   const parsed=JSON.parse(sessionStorage.getItem(key)||'{}');
   const state=parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed:{};
   const fields=state.fields&&typeof state.fields==='object'&&!Array.isArray(state.fields)?state.fields:{};
   const previous=typeof fields.wishes==='string'?fields.wishes:'';
   if(previous.split('\n\n').includes(message))return;
   // Preserve every earlier field, itinerary and selection. This is only the
   // existing editable request field; nothing is submitted or sent to analytics.
   sessionStorage.setItem(key,JSON.stringify({...state,fields:{...fields,wishes:previous?previous+'\n\n'+message:message}}));
  }catch{
   // Native navigation still works when this browser cannot keep a draft.
  }
 }
 for(const link of section.querySelectorAll('[data-traveler-need]')){
  link.addEventListener('click',event=>{
   if(link.hasAttribute('data-sensitive-inquiry')){
    // No medical selection is stored, placed in a URL or sent to analytics.
    // Keep this click out of delegated generic inquiry tracking as well.
    event.stopPropagation();
    return;
   }
   if(event.defaultPrevented||event.button>0)return;
   rememberPreference(link.getAttribute('data-need-message'));
  });
 }
})();

