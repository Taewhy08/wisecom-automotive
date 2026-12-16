const filters = document.querySelectorAll('[data-filter]');
for (const button of filters) {
  button.addEventListener('click', () => {
    let shown = 0;
    for (const option of filters) option.setAttribute('aria-pressed', String(option === button));
    for (const item of document.querySelectorAll('[data-category]')) {
      item.hidden = button.dataset.filter !== 'All' && !item.dataset.category.split(' ').includes(button.dataset.filter);
      if (!item.hidden) shown += item.querySelectorAll('img').length;
    }
    document.getElementById('gallery-status').textContent = shown + (shown === 1 ? ' image shown' : ' images shown');
  });
}
const form = document.getElementById('enquiry-form');
if (form) {
  const service = form.elements.namedItem('service');
  const requested = new URLSearchParams(location.search).get('service');
  if (Array.from(service.options).some(option => option.value === requested)) service.value = requested;

  const help = document.getElementById('quote-help');
  const serviceHelp = {
    'lost-keys': 'In WhatsApp, tell us whether the car has a start button or a key slot and where it is parked.',
    'spare-key': 'A photo of your working key can help the workshop identify the right spare. You can attach it in WhatsApp.',
    'smart-key': 'In WhatsApp, mention which buttons work and whether the key still starts the car.',
    'lockout': 'Include your area or a nearby landmark in WhatsApp so the workshop can check availability.',
    'transponder': 'Tell the workshop whether you have another key that starts the engine.',
    'key-immobilizer-programming': 'Mention whether you still have a working key and what the dashboard displays.',
    'power-bike-key-programming': 'Enter the year, make and model of your motorcycle or scooter, and mention in WhatsApp whether a key is available.',
    'tracker-sim': 'If you already have a tracker, send its model in WhatsApp so the workshop can check installation and SIM requirements.',
    'tracker-simless': 'Tell the workshop which features you need so it can check device compatibility and any running costs.',
    'ecu-programming-coding': 'If available, attach a photo of the module label in WhatsApp and mention whether you still have the original.',
    'module-calibration-adaptation': 'Mention which part was replaced or adjusted and any warning that appeared afterwards.',
    'diagnostics-electrical': 'Describe when the fault occurs. A photo of the dashboard warning can help.',
    'bench-eeprom-module-repair': 'If available, share the module label and describe the fault when you open WhatsApp.',
    'unsure': 'Describe what happens when you use the vehicle. The workshop can help identify the right service.'
  };
  function showServiceHelp() {
    help.textContent = serviceHelp[service.value] || '';
  }
  showServiceHelp();
  service.addEventListener('change', showServiceHelp);
  const preview = document.getElementById('message-preview');
  const link = document.getElementById('wa-draft');
  const destination = new URL(link.href);
  const vin = form.elements.namedItem('vin');
  if (vin) vin.addEventListener('input', () => { vin.value = vin.value.toUpperCase(); });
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
    if (value('vin')) lines.push('VIN: ' + value('vin'));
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
  const product = order.elements.namedItem('product');
  function syncProduct() {
    const category = product.value;
    for (const field of order.querySelectorAll('[data-product-group]')) {
      const visible = field.dataset.productGroup === 'chip' ? category === 'Transponder chips' : field.dataset.productGroup === 'super' ? category === 'Universal superchips' : /smart keys|remote keys/i.test(category);
      field.hidden = !visible;
      field.style.display = visible ? '' : 'none';
      for (const input of field.querySelectorAll('input,select')) input.disabled = !visible;
    }
    preview.hidden = true;
  }
  product.addEventListener('change', syncProduct);
  syncProduct();
  order.addEventListener('input', () => { preview.hidden = true; });
  order.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(order);
    const value = name => String(data.get(name) || '').trim();
    const lines = ['Hello Wisecom, I would like current product pricing.', 'Product: ' + value('product'), 'Quantity: ' + value('quantity'), 'Order type: ' + value('type'), 'Delivery: ' + value('city') + ', ' + value('state')];
    for (const [name,label] of [['chip','Chip ID'],['superchip','Superchip variant'],['brand','Brand'],['key_style','Key type'],['buttons','Buttons'],['frequency','Frequency']]) {
      if (value(name)) lines.push(label + ': ' + value(name));
    }
    if (value('reference')) lines.push('Reference: ' + value('reference'));
    if (value('notes')) lines.push('Notes: ' + value('notes'));
    const message = lines.join('\n');
    document.getElementById('order-text').textContent = message;
    document.getElementById('order-wa').href = 'https://wa.me/2348032260676?text=' + encodeURIComponent(message);
    preview.hidden = false;
    preview.focus();
  });
}
