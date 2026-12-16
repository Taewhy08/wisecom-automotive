// Progressive photo viewer. Plain links still work without JavaScript.
(() => {
  const photos = Array.from(document.querySelectorAll('a[data-view]'));
  if (!photos.length || !window.HTMLDialogElement?.prototype.showModal) return;
  const panel=document.createElement('dialog');
  panel.className='photo-dialog';
  panel.setAttribute('aria-labelledby','photo-label');
  function control(label,d) {
    return '<button type="button" aria-label="'+label+'"><svg aria-hidden="true" viewBox="0 0 24 24" class="ico"><path d="'+d+'"/></svg></button>';
  }
  panel.innerHTML='<div class="photo-tools"><span class="photo-count"></span>'+control('Close photo','M6 6l12 12M6 18 18 6')+'</div>'+
    '<div class="photo-display"><img alt=""></div><div class="photo-controls">'+
    control('Previous photo','M20 12H4m7-7-7 7 7 7')+'<p class="photo-label" id="photo-label" aria-live="polite"></p>'+
    control('Next photo','M4 12h16m-7-7 7 7-7 7')+'</div>';
  document.body.append(panel);
  const [closeBtn,prevBtn,nextBtn]=panel.querySelectorAll('button');
  const view=panel.querySelector('.photo-display');
  const image=view.querySelector('img');
  let active=[], index=0, start=null;
  function display(i){
    index=(i+active.length)%active.length;
    const link=active[index];
    const cropped=link.matches('.remote-cutting,.key-machine');
    view.classList.toggle('letterbox-free',cropped);
    image.onload=()=>{
      const ratio=image.naturalWidth/image.naturalHeight*(cropped?1.21:1);
      view.style.setProperty('--photo-ratio',String(ratio));
      view.style.setProperty('--native',image.naturalWidth+'px');
    };
    image.alt=link.querySelector('img').alt;
    image.src=link.href;
    panel.querySelector('.photo-label').textContent=link.dataset.view;
    panel.querySelector('.photo-count').textContent=(index+1)+' / '+active.length;
    prevBtn.hidden=nextBtn.hidden=active.length<=1;
  }
  for(const link of photos) link.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0) return;
    event.preventDefault();
    active=photos.filter(item=>!item.closest('[hidden]'));
    display(active.indexOf(link));
    panel.showModal();
    closeBtn.focus({preventScroll:true});
  });
  closeBtn.onclick=()=>panel.close();
  prevBtn.onclick=()=>display(index-1);
  nextBtn.onclick=()=>display(index+1);
  panel.addEventListener('click',e=>{if(e.target===panel)panel.close();});
  panel.addEventListener('keydown',e=>{
    if (e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();display(index+(e.key==='ArrowLeft'?-1:1));
    }
  });
  view.addEventListener('touchstart',e=>{
    start=e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  view.addEventListener('touchend',e=>{
    if(!start || e.touches.length) return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5) display(index+(dx<0?1:-1));
    start=null;
  },{passive:true});
})();