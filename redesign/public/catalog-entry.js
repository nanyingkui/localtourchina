(() => {
 const p=new URLSearchParams(location.search), v=p.get('view');
 const locale=(p.get('lang')||document.documentElement.lang).toLowerCase().split('-')[0];
 const lang=['zh','en'].includes(locale)?locale:'ko';
 const prefix=lang==='ko'?'':'/'+lang;
 // Product pages load this script too. Keep shared link parameters without
 // navigating a second time once the intended product is already open.
 function navigate(path,hash=location.hash){
  const target=path+location.search+hash;
  if(new URL(target,location.href).href!==location.href)location.replace(target);
 }
 const routes={regular34:'34',regular45:'45',regular56:'56',trek34:'trek34',trek45:'trek45',trek56:'trek56',furong45:'45furong',fenghuang56:'56fh'};
 if(v==='furong')return navigate(prefix+'/services/furong-transfer.html');
 if(p.has('reference'))return navigate('/legacy-flow.html','');
 if(v==='recommendation'){
  return fetch('/customer-catalog.json').then(r=>r.json()).then(c=>{
   const id=routes[p.get('route')]||'34';
   navigate(c[id].paths[lang]||c[id].paths.ko);
  });
 }
 if(['consult','request'].includes(v))navigate(prefix+'/private-tour.html');
})();
