(()=>{
const S=window.Services,requested=new URLSearchParams(location.search).get('service'),id=S.records[requested]?requested:'airport';let state=S.read(id);
// A saved, incomplete party must be corrected before showing a quote.
if(!/^(?:[1-9]\d?|100)$/.test(String(state.fields?.party))){
 location.replace(S.records[id].page+'#service-config');
 return;
}
const form=document.querySelector('#service-inquiry-form'),edit=document.querySelector('#service-edit'),review=document.querySelector('#service-review'),messageBox=document.querySelector('#service-message');
function paintChosen(){document.querySelector('#service-chosen').innerHTML=`<h2>${S.title(state)}</h2><dl>${S.rows(state).map(([a,b])=>`<div><dt>${S.esc(a)}</dt><dd>${S.esc(b)}</dd></div>`).join('')}</dl>${S.priceHTML(state)}<a href="${S.records[id].page}#service-config" class="text-link">Edit date, group size and price options ↗</a>`;}
const refreshing=S.refresh(state);paintChosen();refreshing.then(()=>{paintChosen();if(!review.hidden){messageBox.value=text()+"\n\n"+window.NotebookFamily.serviceMessage(state);messageBox.style.height='auto';messageBox.style.height=messageBox.scrollHeight+8+'px';}});
window.NotebookFamily.mountService(form,state);
for(const el of form.elements)if(el.name&&Object.hasOwn(state.notes,el.name))el.value=state.notes[el.name];
function save(){for(const el of form.elements)if(el.name)state.notes[el.name]=el.value;S.save(state);}
function text(){return `${S.title(state)} inquiry.\n\n`+S.rows(state).map(([a,b])=>a+': '+b).join('\n')+'\n\n'+[['flight',"Flight and meeting time"],['hotel',"Accommodation and meeting point"],['luggage',"Luggage and special requirements"],['wishes',"Extra requests"]].filter(([k])=>state.notes[k]?.trim()).map(([k,label])=>label+': '+state.notes[k].trim()).join('\n')+'\n\n'+S.priceLines(state)+"\n\nPlease confirm availability, the final total, included and extra items, and cancellation terms.";}
const clipboard=window.Notebook.reviewClipboard(messageBox,document.querySelector('#service-copy-status'),document.querySelector('#service-chat-fallback'));
let version=0;
async function show(){
 if(!form.reportValidity())return;
 const request=++version;
 await refreshing;
 if(version!==request)return;
 clipboard.reset();
 save();
 messageBox.value=text()+'\n\n'+window.NotebookFamily.serviceMessage(state);
 edit.hidden=true;review.hidden=false;
 messageBox.style.height='auto';messageBox.style.height=messageBox.scrollHeight+8+'px';
 review.scrollIntoView({block:'start'});
}
function editDetails(){
 version++;
 clipboard.reset();
 review.hidden=true;edit.hidden=false;
 edit.scrollIntoView({block:'start'});
}
form.addEventListener('input',save);
form.addEventListener('submit',e=>{
 e.preventDefault();
 if(!form.reportValidity()||location.hash==='#review')return;
 history.pushState({serviceReview:true},'',location.pathname+location.search+'#review');
 show();
});
window.addEventListener('popstate',()=>location.hash==='#review'?show():editDetails());
document.querySelector('#service-edit-button').onclick=()=>{
 if(history.state?.serviceReview){history.back();return;}
 history.replaceState(null,'',location.pathname+location.search);
 editDetails();
};
document.querySelector('#service-copy-open').onclick=async()=>{
 if(await clipboard.copy("Copied. Paste the details into WhatsApp and send them yourself.","The text is selected. Copy it using your device, then open WhatsApp below."))window.Notebook.openContact();
};
if(location.hash==='#review')show();window.addEventListener('resize',()=>{if(!review.hidden){messageBox.style.height='auto';messageBox.style.height=messageBox.scrollHeight+8+'px';}});document.fonts.ready.then(()=>{if(!review.hidden){messageBox.style.height='auto';messageBox.style.height=messageBox.scrollHeight+8+'px';}});
})();
