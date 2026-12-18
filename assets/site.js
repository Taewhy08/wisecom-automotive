const filters = document.querySelectorAll('[data-filter]');
for (const button of filters) {
  button.addEventListener('click', () => {
    let shown = 0;
    for (const option of filters) option.setAttribute('aria-pressed', String(option === button));
    for (const item of document.querySelectorAll('[data-category]')) {
      item.hidden = button.dataset.filter !== 'All' && button.dataset.filter !== item.dataset.category;
      if (!item.hidden) shown++;
    }
    document.getElementById('gallery-status').textContent = shown + (shown === 1 ? ' image shown' : ' images shown');
  });
}
const form = document.getElementById('enquiry-form');
if (form) {
  const service = form.elements.namedItem('service');
  const oldServices = {'spare-key':'key-immobilizer-programming', 'smart-key':'key-immobilizer-programming', transponder:'key-immobilizer-programming', lockout:'unsure'};
  const param = new URLSearchParams(location.search).get('service');
  const requested = Object.hasOwn(oldServices, param) ? oldServices[param] : param;
  if (Array.from(service.options).some(option => option.value === requested)) service.value = requested;
  const preview = document.getElementById('message-preview');
  const link = document.getElementById('wa-draft');
  const destination = new URL(link.href);
  const vin = form.elements.namedItem('vin');
  if (vin) vin.addEventListener('input', () => { vin.value = vin.value.toUpperCase(); });
  const chip = form.elements.namedItem('chip');
  const other = form.elements.namedItem('chip_other');
  if (chip && other) {
    const syncChip = () => { other.disabled = chip.value !== 'Other'; other.required = !other.disabled; other.closest('label').hidden = other.disabled; };
    chip.addEventListener('change', syncChip);
    syncChip();
  }
  form.addEventListener('input', () => { preview.hidden = true; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const value = name => String(data.get(name) || '').trim();
    for (const name of ['make', 'model']) {
      if (!value(name)) {
        const input = form.elements.namedItem(name);
        input.value = '';
        input.reportValidity();
        return;
      }
    }
    const vehicle = [value('year'), value('make'), value('model')].filter(Boolean).join(' ');
    const lines = ['Hello Wisecom, I’d like a quote.', 'Service: ' + service.selectedOptions[0].textContent, 'Vehicle: ' + vehicle];
    if (value('vin')) lines.push('VIN: ' + value('vin').toUpperCase());
    if (value('chip')) lines.push('Chip ID: ' + (value('chip') === 'Other' ? value('chip_other') || 'Other' : value('chip')));
    if (value('key_type')) lines.push('Key type: ' + value('key_type'));
    if (value('notes')) lines.push('Additional information: ' + value('notes'));
    if (value('vin_photo')) lines.push('VIN photo: I will attach it in WhatsApp.');
    const message = lines.join('\n');
    destination.searchParams.set('text', message);
    link.href = destination.href;
    document.getElementById('message-text').textContent = message;
    preview.hidden = false;
    preview.focus();
  });
}
const menu = document.querySelector('.mobilemenu');
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});

const order = document.getElementById('order-form');
if (order) {
  const preview = document.getElementById('order-preview');
  order.addEventListener('input', () => { preview.hidden = true; });
  order.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(order);
    const value = name => String(data.get(name) || '').trim();
    const lines = ['Hello Wisecom, I would like current product pricing.', 'Product: ' + value('product'), 'Chip ID: ' + value('chip'), 'Quantity: ' + value('quantity'), 'Order type: ' + value('type'), 'Delivery: ' + value('city') + ', ' + value('state')];
    if (value('reference')) lines.push('Reference: ' + value('reference'));
    if (value('notes')) lines.push('Notes: ' + value('notes'));
    const message = lines.join('\n');
    document.getElementById('order-text').textContent = message;
    document.getElementById('order-wa').href = 'https://wa.me/2348032260676?text=' + encodeURIComponent(message);
    preview.hidden = false;
    preview.focus();
  });
}


/* Open WhatsApp directly on Android where supported, retaining the web fallback. */
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const anchor = event.target.closest('a[href]');
  if (!anchor || !/Android/i.test(navigator.userAgent)) return;
  const url = new URL(anchor.href);
  if (url.hostname !== 'wa.me' || url.pathname !== '/2348032260676') return;
  const phone = url.pathname.slice(1);
  const message = url.searchParams.get('text');
  const query = 'phone=' + phone + (message === null ? '' : '&text=' + encodeURIComponent(message));
  event.preventDefault();
  // Chrome-compatible intent without a package restriction supports either WhatsApp edition.
  location.href = 'intent://send?' + query + '#Intent;scheme=whatsapp;S.browser_fallback_url=' + encodeURIComponent(url.href) + ';end';
});
