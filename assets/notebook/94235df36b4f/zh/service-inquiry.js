(()=>{
const S=window.Services,requested=new URLSearchParams(location.search).get('service'),id=S.records[requested]?requested:'airport';let state=S.read(id);
// A saved, incomplete party must be corrected before showing a quote.
if(!/^(?:[1-9]\d?|100)$/.test(String(state.fields?.party))){
 location.replace(S.records[id].page+'#service-config');
 return;
}
const form=document.querySelector('#service-inquiry-form'),edit=document.querySelector('#service-edit'),review=document.querySelector('#service-review'),messageBox=document.querySelector('#service-message');
function paintChosen(){document.querySelector('#service-chosen').innerHTML=`<h2>${S.title(state)}</h2><dl>${S.rows(state).map(([a,b])=>`<div><dt>${S.esc(a)}</dt><dd>${S.esc(b)}</dd></div>`).join('')}</dl>${S.priceHTML(state)}<a href="${S.records[id].page}#service-config" class="text-link">修改日期、人数与费用条件 ↗</a>`;}
const refreshing=S.refresh(state);paintChosen();refreshing.then(()=>{paintChosen();if(!review.hidden){messageBox.value=text()+"\n\n"+window.NotebookFamily.serviceMessage(state);messageBox.style.height='auto';messageBox.style.height=messageBox.scrollHeight+8+'px';}});
window.NotebookFamily.mountService(form,state);
for(const el of form.elements)if(el.name&&Object.hasOwn(state.notes,el.name))el.value=state.notes[el.name];
function save(){for(const el of form.elements)if(el.name)state.notes[el.name]=el.value;S.save(state);}
function text(){return `${S.title(state)} 想咨询一下。\n\n`+S.rows(state).map(([a,b])=>a+': '+b).join('\n')+'\n\n'+[['flight',"航班·会合时间"],['hotel',"酒店·会合地点"],['luggage',"行李·特别需要确认的事"],['wishes',"其他要求"]].filter(([k])=>state.notes[k]?.trim()).map(([k,label])=>label+': '+state.notes[k].trim()).join('\n')+'\n\n'+S.priceLines(state)+"\n\n请说明能否预订、最终总价、包含与另计项目，以及取消条件。";}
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
 if(await clipboard.copy("已复制，请粘贴到微信聊天窗口并发送。","内容已选中。请使用设备的复制功能，然后在下方打开微信。"))window.Notebook.openContact();
};
if(location.hash==='#review')show();window.addEventListener('resize',()=>{if(!review.hidden){messageBox.style.height='auto';messageBox.style.height=messageBox.scrollHeight+8+'px';}});document.fonts.ready.then(()=>{if(!review.hidden){messageBox.style.height='auto';messageBox.style.height=messageBox.scrollHeight+8+'px';}});
})();
