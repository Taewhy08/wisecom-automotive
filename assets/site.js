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
  const requested = new URLSearchParams(location.search).get('service');
  if (Array.from(service.options).some(option => option.value === requested)) service.value = requested;
  const preview = document.getElementById('message-preview');
  const link = document.getElementById('wa-draft');
  const destination = new URL(link.href);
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
    const lines = ['Hello Wisecom, I have a car key enquiry.', 'Service: ' + service.selectedOptions[0].textContent, 'Vehicle: ' + vehicle];
    if (value('area')) lines.push('Area: ' + value('area'));
    if (value('details')) lines.push('Details: ' + value('details'));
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
