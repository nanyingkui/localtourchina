(() => {
 const section=document.querySelector('.lt-local-films');
 if(!section)return;
 const room=section.querySelector('.lt-film-room');
 if(!room?.showModal)return;
 const player=room.querySelector('video');
 const cards=[...section.querySelectorAll('[data-reel]')];
 const controls=[...room.querySelectorAll('[data-reel-select]')];
 const title=room.querySelector('#lt-watch-title');
 const message=room.querySelector('p');
 const opening=document.querySelector('[data-opening] video');
 function play(card){
  if(!room.open){
   opening?.pause();
   room.showModal();
  }
  const name=card.querySelector('strong').textContent;
  title.textContent=name;
  for(const button of controls)button.setAttribute('aria-pressed',String(card.dataset.reel===button.dataset.reelSelect));
  message.hidden=true;
  player.setAttribute('aria-label',name);
  player.poster=card.querySelector('img').src;
  player.src=card.href;
  player.muted=true;
  player.play().catch(()=>{}); // Native controls remain available on low-power devices.
 }
 for(const card of cards)card.addEventListener('click',e=>{
  if(e.button||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  e.preventDefault();
  play(card);
 });
 for(const button of controls)button.addEventListener('click',()=>play(cards.find(c=>c.dataset.reel===button.dataset.reelSelect)));
 room.querySelector('[data-reel-close]').addEventListener('click',()=>room.close());
 room.addEventListener('click',e=>{if(e.target===room)room.close()});
 player.addEventListener('error',()=>{if(room.open)message.hidden=false});
 room.addEventListener('close',()=>{
  player.pause();
  player.removeAttribute('src');
  player.load();
 });
})();
