/* Progressive enhancement. The original named fields and site.js still build the WhatsApp draft. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const data = window.wisecomVehicles;
  const form = byId('enquiry-form');
  const picker = byId('v-picker');
  if (!form || !data?.car || !data?.bike || !picker?.showModal) return;

  const service = form.elements.namedItem('service');
  const bikeService = 'power-bike-key-programming';
  const fieldNames = ['make','model','year'];
  const inputs = Object.fromEntries(fieldNames.map(name => [name, form.elements.namedItem(name)]));
  const picks = Object.fromEntries(fieldNames.map(name => [name, form.querySelector('[data-field="'+name+'"]')]));
  const placeholder = {make:'Select make',model:'Select model',year:'Select'};
  const types = [...form.querySelectorAll('[data-kind]')];
  const quick = form.querySelector('.fast-makes');
  const carMakes = form.querySelector('.q-logos');
  const bikeMakes = byId('bike-makes');
  const results = byId('v-options');
  const scroller = byId('v-scroller');
  const search = byId('v-search');
  const describe = byId('v-description');
  const toggleAll = byId('v-all');
  const manual = byId('v-manual');
  const clear = byId('v-clear');
  const reset = byId('q-reset');
  const latest = Math.max(2027, new Date().getFullYear()+1);
  const normalYears = Array.from({length: latest-1953+1},(_,i)=>String(latest-i));
  const normalise = value => value.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f\s./()_-]+/g,'');
  const popular = {
    car: ['Toyota','Honda','Lexus','Mercedes-Benz','BMW','Hyundai','Kia','Nissan','Ford','Volkswagen','Peugeot','Mazda','Mitsubishi','Audi','Land Rover','Acura','Suzuki','Innoson (IVM)','Jeep','Chevrolet','GAC','Changan','Volvo','Porsche','Infiniti','Subaru'],
    bike: ['Honda','Yamaha','Suzuki','Kawasaki','Bajaj','TVS','BMW','Ducati','KTM','Harley-Davidson','Triumph','Piaggio','Vespa','Aprilia','Kymco','Royal Enfield']
  };
  const topModels = {
    Toyota: 'Camry|Avalon|Corolla|RAV4|Highlander|Sienna|Matrix|Venza|Hilux|Land Cruiser Prado|4Runner|Land Cruiser|Yaris|Hiace|Avensis|Tacoma|Corolla Cross|Prius|Fortuner|Sequoia|Tundra|Vitz|Previa|Crown|C-HR|FJ Cruiser|Supra|Cressida|Picnic|Camry Solara',
    Honda: 'Accord|Civic|CR-V|Pilot|Crosstour|Odyssey|HR-V|Fit|City|Ridgeline|Element|Passport|Accord Crosstour|Insight|Jazz|Stream|Integra',
    Lexus: 'RX 350|ES 350|RX 330|ES 330|RX 300|IS 250|GX 460|GX 470|LX 570|ES 300|NX 200t|RX 450h|GS 350|IS 350|RX|ES|GX|LX|NX|UX|IS|LS',
    'Mercedes-Benz': 'C 300|GLK 350|E 350|ML 350|GLE 350|GLC 300|GLA 250|C-Class|E-Class|S-Class|G-Class|GLK-Class|GLE-Class|GLC-Class|C 200|C 250|E 300|GL 450|CLA 250|Sprinter|Vito',
    BMW: '3 Series|5 Series|X3|X5|X6|X1|X2|X4|X7|1 Series|2 Series|4 Series|6 Series|7 Series|320i|328i|330i|528i|M3|M5',
    Hyundai: 'Elantra|Sonata|Tucson|Santa Fe|Accent|i10|i20|i30|Creta|Kona|Palisade|Azera|Genesis',
    Kia: 'Rio|Optima|Sportage|Sorento|Cerato|Picanto|Forte|Soul|K5|Sedona|Seltos|Carnival',
    Nissan: 'Altima|Sentra|Maxima|Murano|Pathfinder|X-Trail|Rogue|Versa|Sunny|Almera|Juke|Frontier|Navara|Patrol|Qashqai|Micra',
    Ford: 'Edge|Escape|Explorer|Focus|Fusion|Ranger|F-150|Expedition|Mustang|Fiesta|Transit|EcoSport',
    Peugeot: '406|407|307|308|508|206|207|301|3008|504|505|Partner|Boxer',
    Volkswagen: 'Golf|Passat|Jetta|Tiguan|Polo|Touareg|Sharan|Transporter|Beetle|Bora|CC',
    Acura: 'MDX|RDX|TL|TSX|ILX|TLX|ZDX|RL',
    Mazda: '3|6|CX-5|CX-9|MPV|CX-7|CX-3|323|626|Tribute|Premacy',
    Mitsubishi: 'Pajero|Lancer|Outlander|L200|Montero|Eclipse|Galant|ASX|Space Star',
    'Land Rover': 'Range Rover|Range Rover Sport|Range Rover Evoque|Discovery|Discovery Sport|Range Rover Velar|Freelander|Defender|LR3|LR4',
    Suzuki: 'Alto|Swift|Grand Vitara|Vitara|Jimny|Baleno|S-Cross|Celerio',
    Audi: 'A4|A6|Q5|Q7|A3|A5|Q3|Q8|A8',
    'Innoson (IVM)': 'G80|G40|G5T|G6T|Caris|Connect|Carrier 4WD|Ikenga'
  };
  const topBikes = {
    Honda:'Rebel 500 (CMX500)|Rebel 300 (CMX300)|Rebel 1100 (CMX1100)|Rebel|CBR600RR|CBR1000RR|Ace CB125|PCX 125|CB500F|CB500X|CB650R|CBR500R|Gold Wing|Africa Twin',
    Yamaha:'YZF-R1|YZF-R6|MT-07|MT-09|YZF-R3|TMAX|XMAX|NMAX',
    Suzuki:'Hayabusa|GSX-R600|GSX-R750|GSX-R1000|GSX1300R|V-Strom',
    Kawasaki:'Ninja 400|Ninja 650|Z900|Z1000|Ninja ZX-6R|Ninja ZX-10R|Versys 650',
    Bajaj:'Boxer BM 100|Boxer BM 150|Pulsar 150|Pulsar 180'
  };
  const aliases = {'Mercedes-Benz':'benz mb',Volkswagen:'vw',BMW:'bimmer', 'Innoson (IVM)':'ivm', 'Land Rover':'range rover', 'Corolla Matrix':'matrix',Matrix:'corolla matrix'};
  const collator = new Intl.Collator('en',{numeric:true,sensitivity:'base'});
  const lookup = (obj,key) => obj && Object.prototype.hasOwnProperty.call(obj,key) ? obj[key] : undefined;
  const value = key => inputs[key].value;
  let kind = service.value === bikeService ? 'bike' : 'car';
  let field = 'make';
  let all = [], filtered = [], ranked = [], shown = [], pageSize = 40;
  let expanded = false, custom = false, canExpand = false, defaultDescription = '';
  let priorFocus;
  const makeIcon=picks.make.querySelector('.ico');
  const originalIcon=makeIcon.cloneNode(true);
  const bikeIcon=types.find(b=>b.dataset.kind==='bike').querySelector('.ico').cloneNode(true);
  const getModels = () => lookup(data[kind],value('make'));
  const getYears = () => lookup(getModels(),value('model'));
  // Year lists are disjoint inclusive ranges. Never fill gaps between them.
  function inYear(range,year) {
    if (!range || !year) return true;
    return range.split(',').some(pair => {
      const [start,end=start] = pair.split('-');
      return start <= year && year <= end;
    });
  }
  const cachedRanges = new Map();
  function makeYears(make) {
    const key = kind + '/' + make;
    if (!cachedRanges.has(key)) {
      const years = new Set();
      const ranges = Object.values(lookup(data[kind],make) || {});
      if (!ranges.length || ranges.includes('')) cachedRanges.set(key,null);
      else {
        for (const range of ranges) {
          for (const pair of range.split(',')) {
            const [first,last=first] = pair.split('-');
            for (let y=Number(first);y<=Number(last);y++) years.add(String(y));
          }
        }
        cachedRanges.set(key, years);
      }
    }
    return cachedRanges.get(key);
  }
  function button(label,style) {
    const b=document.createElement('button');
    b.type='button';
    b.className=style;
    b.textContent=label;
    return b;
  }
  for (const name of popular.bike.slice(0,5)) {
    const b = button(name,'make-tile');
    b.dataset.brand = name;
    bikeMakes.append(b);
  }
  const quickButtons = [...quick.querySelectorAll('[data-brand]')];
  function refresh() {
    for (const key of fieldNames) {
      const text = value(key);
      const label = byId(key+'-choice');
      label.textContent = text || placeholder[key];
      picks[key].classList.toggle('chosen',!!text);
      picks[key].title = text;
    }
    picks.model.disabled=!value('make');
    for (const type of types) type.setAttribute('aria-pressed',String(type.dataset.kind===kind));
    const icon=kind==='car'?originalIcon:bikeIcon;
    if (!picks.make.contains(icon)) picks.make.querySelector('.ico').replaceWith(icon);
    carMakes.hidden = kind !== 'car';
    bikeMakes.hidden = kind !== 'bike';
    for (const b of quickButtons) b.setAttribute('aria-pressed',String(value('make')===b.dataset.brand));
    reset.hidden = !fieldNames.some(value) && !service.value && kind==='car';
    service.classList.toggle('chosen',!!service.value);
    byId('q-status').textContent = [value('year'),value('make'),value('model')].filter(Boolean).join(' ');
    form.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function choose(key,choice) {
    if (key==='make' && choice!==value('make')) {
      // A year picked before the make stays as a filter. A completed vehicle is cleared together.
      if (value('model')) inputs.year.value='';
      inputs.model.value='';
    }
    inputs[key].value = choice;
    if (picker.open) picker.close();
    refresh();
    if (priorFocus && picker.open===false && !priorFocus.disabled) priorFocus.focus({preventScroll:true});
    priorFocus = null;
  }
  function switchKind(next) {
    if (kind!==next) {
      kind=next;
      for (const key of fieldNames) inputs[key].value='';
    }
    refresh();
  }
  for (const type of types) type.addEventListener('click',()=>{
    const next=type.dataset.kind;
    if (next===kind) return;
    if (next==='bike' && (!service.value || service.selectedOptions[0].parentElement.label==='Car keys')) service.value=bikeService;
    if (next==='car' && service.value===bikeService) service.value='';
    switchKind(next);
    service.dispatchEvent(new Event('change',{bubbles:true}));
  });
  service.addEventListener('change',()=>{
    if (service.value===bikeService) switchKind('bike');
    else if (service.selectedOptions[0]?.parentElement.label==='Car keys') switchKind('car');
    else refresh();
  });
  reset.addEventListener('click',()=>{
    for (const key of fieldNames) inputs[key].value='';
    service.value='';
    kind='car';
    service.dispatchEvent(new Event('change',{bubbles:true}));
    picks.make.focus({preventScroll:true});
  });
  function prepare() {
    const year=value('year'), make=value('make'), model=value('model');
    let title, hint;
    ranked=[];
    if (field==='year') {
      title='Model year';
      hint='Search or type a year';
      all=normalYears.slice();
      if (year && !all.includes(year)) all.push(year);
      const yr=getYears();
      const available=make && !model ? makeYears(make) : null;
      filtered=all.filter(n=>available ? available.has(n) : inYear(yr,n));
      defaultDescription = filtered.length===all.length ? 'Select a year' : 'Suggested for '+[make,model].filter(Boolean).join(' ');
    } else if (field==='make') {
      title=kind==='car'?'Vehicle make':'Motorcycle make';
      hint=kind==='car'?'Search makes, e.g. Toyota':'Search makes, e.g. Honda';
      all=Object.keys(data[kind]).sort(collator.compare);
      ranked=popular[kind];
      filtered=year && !model ? all.filter(n=>makeYears(n)?.has(year)??true) : all;
      defaultDescription=year && !model?'Makes for '+year:'Choose a make';
    } else {
      title=make+' models';
      hint='Search or type your model';
      all=Object.keys(getModels()||{}).sort(collator.compare);
      ranked=(lookup(kind==='car'?topModels:topBikes,make)||'').split('|').filter(Boolean);
      filtered=year?all.filter(n=>inYear(getModels()[n],year)):all;
      defaultDescription=year?'Models for '+year:'Choose a model';
    }
    canExpand=all.length!==filtered.length;
    byId('v-title').textContent=title;
    search.placeholder=hint;
    search.setAttribute('aria-label',hint);
    search.inputMode=field==='year'?'numeric':'search';
    search.maxLength=field==='year'?4:70;
    search.value='';
    picker.dataset.field=field;
    clear.hidden=!value(field);
    clear.textContent='Clear '+field;
  }
  function renderOptions() {
    const query=search.value.trim();
    const term=normalise(query);
    const pool=expanded?all:filtered;
    const isYear=field==='year';
    const matches = n => normalise(n).includes(term) || (!isYear && normalise(lookup(aliases,n)||'').includes(term));
    const rank = n => {
      const match=normalise(n);
      if (term && match===term) return -100;
      const idx=ranked.indexOf(n);
      return (term && !match.startsWith(term)?100:0)+(idx<0?50:idx);
    };
    const canType = isYear ? /^\d{4}$/.test(query) && +query>=1886 && +query<=latest : !!query;
    const found = custom?[]:query?pool.filter(matches):pool;
    const favs = (query||custom) ? [] : ranked.filter(n=>pool.includes(n));
    const available = query && !isYear ? found.sort((a,b)=>rank(a)-rank(b)) : found;
    shown = favs.concat(available.filter(n=>!favs.includes(n)));
    toggleAll.hidden=custom || !canExpand;
    toggleAll.textContent=expanded?'Show matches':'All '+field+'s';
    describe.textContent=custom?'Enter the '+field+' as you know it':query?shown.length+(shown.length===1?' match':' matches'):expanded?'All '+field+'s':defaultDescription;
    const fragment=document.createDocumentFragment();
    function group(names,title) {
      if (!names.length) return;
      if (title) {
        const h=document.createElement('h3');
        h.textContent=title;
        fragment.append(h);
      }
      const grid=document.createElement('div');
      grid.className='v-values';
      for (const n of names) {
        const option=button(n,'v-option');
        option.setAttribute('aria-pressed',String(n===value(field)));
        option.addEventListener('click',()=>choose(field,n));
        grid.append(option);
      }
      fragment.append(grid);
    }
    if (favs.length) group(favs,'Popular '+field+'s');
    group(shown.slice(favs.length,pageSize),favs.length?'More '+field+'s':'');
    if (shown.length>pageSize) {
      const more=button('Show more '+field+'s','show-more');
      more.addEventListener('click',()=>{
        const before=scroller.scrollTop;
        const first=pageSize;
        const keyboard=more.matches(':focus-visible');
        pageSize+=60;
        renderOptions();
        scroller.scrollTop=before;
        if (keyboard) results.querySelectorAll('.v-option')[first]?.focus();
      });
      fragment.append(more);
    }
    if (!shown.length) {
      const empty=document.createElement('p');
      empty.className='no-results';
      empty.textContent=isYear && !canType?'Enter a four-digit year from 1886 to '+latest+'.':
        canType?'Use the '+field+' you entered, even if it’s missing from the list.':
        'Type your '+field+' in the field above, then choose it below.';
      fragment.append(empty);
    }
    results.replaceChildren(fragment);
    scroller.scrollTop=0;
    manual.disabled=!!(query && !canType || custom && !canType);
    const exact=shown.find(n=>normalise(n)===term || (field==='make' && (lookup(aliases,n)||'').split(' ').includes(term)));
    manual.textContent=query && canType?'Use “'+(exact||query)+'”':custom?'Use this '+field:isYear?'Enter another year':'Enter '+field+' manually';
    manual.hidden=!!(query && !canType && isYear);
  }
  function open(key,origin) {
    if (picker.open) return;
    field=key;
    priorFocus=origin||picks[key];
    expanded=custom=false;
    pageSize=40;
    prepare();
    custom=!all.length;
    renderOptions();
    picker.showModal();
    if (custom || matchMedia('(pointer:fine)').matches) search.focus({preventScroll:true});
  }
  manual.addEventListener('click',()=>{
    const query=search.value.trim();
    if (query) {
      const exact=all.find(n=>normalise(n)===normalise(query) || (field==='make' && (lookup(aliases,n)||'').split(' ').includes(normalise(query))));
      if (field!=='year'||(/^\d{4}$/.test(query)&&+query>=1886&&+query<=latest)) choose(field,exact||query);
    } else {
      custom=true;
      renderOptions();
      search.focus();
    }
  });
  clear.addEventListener('click',()=>choose(field,''));
  toggleAll.addEventListener('click',()=>{
    expanded=!expanded;
    pageSize=40;
    renderOptions();
  });
  search.addEventListener('input',()=>{pageSize=40;renderOptions();});
  search.addEventListener('keydown',e=>{
    if (e.key==='ArrowDown') {e.preventDefault();results.querySelector('button')?.focus();}
    if (e.key==='Enter') {
      e.preventDefault();
      const exact=shown.find(n=>normalise(n)===normalise(search.value.trim()));
      if (search.value.trim() && (exact || (shown.length===1 && field!=='year'))) choose(field,exact||shown[0]);
      else if (!shown.length && search.value.trim()) manual.click();
    }
  });
  byId('v-close').addEventListener('click',()=>picker.close());
  picker.addEventListener('click',event=>{
    if (event.target!==picker) return;
    const r=picker.getBoundingClientRect();
    if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) picker.close();
  });
  picker.addEventListener('close',()=>{
    if (priorFocus && !picker.open) {priorFocus.focus({preventScroll:true});priorFocus=null;}
  });
  for (const b of quickButtons) b.addEventListener('click',()=>{
    choose('make',b.dataset.brand);
    open('model',b);
  });
  for (const key of fieldNames) {
    const el=inputs[key];
    el.type='hidden';
    picks[key].id='pick-'+key;
    byId('q-'+key).htmlFor=picks[key].id;
    picks[key].hidden=false;
    picks[key].addEventListener('click',()=>open(key));
  }
  form.noValidate=true;
  form.addEventListener('submit',event=>{
    const missing=fieldNames.find(key=>!value(key).trim());
    if (missing || !service.checkValidity()) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (missing) open(missing);
      else service.reportValidity();
    }
  },true);
  quick.hidden=false;
  refresh();
})();
