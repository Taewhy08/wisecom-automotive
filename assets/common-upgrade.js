(()=>{const b='./';
let installEvent, installed = false;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installEvent = event;
});
window.addEventListener('appinstalled', () => {
  installed = true;
  installEvent = null;
  document.querySelector('#wc-install-help')?.close();
});
function installationHelp(already) {
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(navigator.userAgent);
  const dialog = document.createElement('dialog');
  dialog.id = 'wc-install-help';
  dialog.setAttribute('aria-labelledby','wc-install-title');
  const instructions = ios
    ? 'Open this page in Safari. Tap Share, then Add to Home Screen. If shown, turn on Open as Web App, then tap Add.'
    : android
    ? 'Open this page in Chrome. Tap the three dots, choose Add to Home screen or Install app, then confirm. If Chrome offers a shortcut, you can use that too.'
    : 'In Chrome or Edge, look for the install icon in the address bar or open the browser menu and look for Install Wisecom or Apps. In Safari on Mac, choose File → Add to Dock.';
  dialog.innerHTML = '<img src="./assets/icon-192.png" width="54" height="54" alt=""><h2 id="wc-install-title"></h2><p></p><form method="dialog"><button autofocus>Got it</button></form>';
  dialog.querySelector('h2').textContent = already ? 'Wisecom is installed' : 'Install Wisecom';
  dialog.querySelector('p').textContent = already ? 'You can open Wisecom from your apps.' : instructions + ' If the option is missing, check your apps or bookmark this page.';
  document.body.append(dialog);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  dialog.showModal();
}
document.querySelectorAll('.wc-install').forEach(button => button.addEventListener('click',async () => {
  const menu = button.closest('details');
  if (menu) { menu.open=false; menu.querySelector('summary').focus(); }
  if (installed || navigator.standalone || window.matchMedia('(display-mode: standalone)').matches) return installationHelp(true);
  const event = installEvent;
  installEvent = null;
  if (event) {
    try { await event.prompt(); return; } catch {}
  }
  installationHelp(false);
}));
if('serviceWorker'in navigator)navigator.serviceWorker.register(b+'sw.js').catch(()=>{});
const shell=document.createElement('aside');shell.className='wc-assistant';shell.innerHTML='<div class="wc-chat" hidden><div class="wc-chat-head"><img src="'+b+'assets/wisecom-mark.png" alt=""><div><b>Wisecom Assistant</b><small>Guided support</small></div><button class="wc-close" aria-label="Close assistant">×</button></div><div class="wc-history" aria-live="polite"></div><div class="wc-options"></div><form class="wc-text"><input placeholder="Ask about a service…" aria-label="Ask a question"><button>Send</button></form></div><button class="wc-launch" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20 10.8a8 8 0 0 1-12 7l-5 1 1-5a8 8 0 1 1 16-3Z"/><path d="M8 10h8m-8 3h5"/></svg> Ask Wisecom</button>';
document.body.append(shell);const chat=shell.querySelector('.wc-chat'),history=shell.querySelector('.wc-history'),opts=shell.querySelector('.wc-options'),launch=shell.querySelector('.wc-launch');let topic='';
function msg(s,user=false){const d=document.createElement('p');d.className='wc-msg'+(user?' user':'');d.textContent=s;history.append(d);history.scrollTop=history.scrollHeight}
function options(items){opts.replaceChildren();items.forEach(x=>{const el=document.createElement(x.url?'a':'button');el.textContent=x.label;if(x.url)el.href=b+x.url;else{el.type='button';el.onclick=()=>reply(x.label)}opts.append(el)})}
const home=[{label:'Lost or spare car keys'},{label:'VIN check'},{label:'Compare workshop services'},{label:'Book an appointment'},{label:'Saved requests'}];
function reply(q){msg(q,true);let t=q.toLowerCase();if(/vin|chassis/.test(t)){msg('Our VIN tool can identify available manufacturer, model, engine and year details. It cannot guarantee key compatibility or accident history.');options([{label:'Open VIN decoder',url:'hub.html#vin'},{label:'Main menu'}])}
else if(/saved|status|order/.test(t)){msg('Open your customer portal to see your saved quotations and appointment drafts. The workshop must confirm actual progress.');options([{label:'Open customer portal',url:'hub.html#customer'},{label:'Main menu'}])}
else if(/appoint|book|visit|hours/.test(t)){msg('Prepare your year, make and model, what you need, and preferred appointment date. The workshop must confirm availability.');options([{label:'Request appointment',url:'hub.html#appointments'},{label:'Main menu'}])}
else if(/product|machine|tool|chip|buy|wholesale|compatib|compare/.test(t)){msg('Compare workshop services or submit a vehicle-specific compatibility enquiry. The workshop will confirm the appropriate service.');options([{label:'Compare workshop services',url:'hub.html#compare'},{label:'Compatibility enquiry',url:'hub.html#compatibility'},{label:'Main menu'}])}
else if(/key|ecu|diagnos|tracker|remote|quote|price|repair/.test(t)){msg('We can prepare a vehicle-specific quote. Please have year, make, model and key type ready. For security-related work, proof of ownership is required. Final availability and pricing are confirmed by Wisecom.');options([{label:'Prepare a quotation',url:'contact.html#quick-quote'},{label:'Explore services',url:'services.html'},{label:'Main menu'}])}
else {msg(t.includes('menu')?'What would you like help with?':'I can guide you with vehicle keys, module and diagnostic service enquiries, VIN checks and appointments. For complex questions, speak to Wisecom.');options(home)}
}
msg('Welcome to Wisecom Automotive. How can I help you today?');options(home);launch.onclick=()=>{chat.hidden=!chat.hidden;launch.setAttribute('aria-expanded',String(!chat.hidden))};shell.querySelector('.wc-close').onclick=()=>{chat.hidden=true;launch.setAttribute('aria-expanded','false')};shell.querySelector('form').onsubmit=e=>{e.preventDefault();const i=e.target.querySelector('input');if(i.value.trim())reply(i.value.trim());i.value=''};
})();