'use strict';

const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const byId = new Map(cafeMenu.map(dish => [dish.id, dish]));
const money = amount => '₹' + amount.toLocaleString('en-IN');
const storageKey = 'urban-bites.demo-bag.v1';

function readBag() {
  const valid = {};
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey)) || {};
    for (const [id, qty] of Object.entries(saved)) {
      if (byId.has(id) && Number.isInteger(qty) && qty > 0 && qty <= 99) valid[id] = qty;
    }
  } catch { /* Storage is optional in private browsing. */ }
  return valid;
}

let bag = readBag();
let toastTimer;
const bagDialog = one('#bag');

function announce(message) {
  clearTimeout(toastTimer);
  one('#toast').textContent = message;
  toastTimer = setTimeout(() => { one('#toast').textContent = ''; }, 2400);
}

function updateCount() {
  const count = Object.values(bag).reduce((a, b) => a + b, 0);
  one('#bag-count').textContent = count;
  one('#open-bag').setAttribute('aria-label', 'Open demo bag, ' + count + ' items');
}

function saveBag() {
  try { localStorage.setItem(storageKey, JSON.stringify(bag)); } catch { /* Keep the bag in memory. */ }
  updateCount();
}

function changeQty(id, delta) {
  const qty = Math.min(99, Math.max(0, (bag[id] || 0) + delta));
  if (qty) bag[id] = qty;
  else delete bag[id];
  saveBag();
}

function renderBag() {
  const entries = Object.entries(bag);
  const items = one('#bag-items');
  const end = one('#bag-end');
  end.replaceChildren();
  if (!entries.length) {
    items.innerHTML = '<p>Your demo bag is empty.</p><a class="btn outline" href="menu.html">Browse the menu</a>';
    return;
  }
  let total = 0;
  const summary = ['Urban Bites Café · DEMONSTRATION ORDER'];
  // IDs and dish names come exclusively from the checked-in catalogue.
  items.innerHTML = entries.map(([id, qty]) => {
    const dish = byId.get(id);
    total += qty * dish.price;
    summary.push(qty + ' × ' + dish.name + ' — ' + money(qty * dish.price));
    return '<div class="cart-row"><div><strong>' + dish.name + '</strong><small>' +
      money(dish.price) + ' each</small></div><div class="qty"><button data-minus="' + id +
      '" aria-label="Remove one ' + dish.name + '">−</button><span>' + qty +
      '</span><button data-plus="' + id + '" aria-label="Add one ' + dish.name +
      '"' + (qty === 99 ? ' disabled' : '') + '>+</button></div></div>';
  }).join('');
  summary.push('Demo total: ' + money(total), 'Portfolio demonstration only. No fulfilment requested.');
  end.innerHTML = '<p class="total">Demo total <strong>' + money(total) +
    '</strong></p><button id="checkout" class="btn dark">Complete demo order</button>';
  if (/^[1-9]\d{6,14}$/.test(cafeConfig.whatsappNumber)) {
    const share = document.createElement('a');
    share.className = 'btn outline';
    share.textContent = 'Open WhatsApp demo';
    share.href = 'https://wa.me/' + cafeConfig.whatsappNumber + '?text=' + encodeURIComponent(summary.join('\n'));
    share.target = '_blank';
    share.rel = 'noopener noreferrer';
    end.append(share);
  }
  one('#checkout').onclick = () => {
    bag = {};
    saveBag();
    renderBag();
    one('#order-status').textContent = 'Demo order complete · ' + money(total) + '. No payment or order was sent.';
    one('[data-close]', bagDialog).focus();
  };
}

updateCount();
one('#open-bag').onclick = () => {
  one('#order-status').textContent = '';
  renderBag();
  bagDialog.showModal();
};
all('[data-add]').forEach(button => button.onclick = () => {
  const id = button.dataset.add;
  if (bag[id] === 99) return announce('Maximum of 99 per dish.');
  changeQty(id, 1);
  announce(byId.get(id).name + ' added to bag.');
});
bagDialog.addEventListener('click', event => {
  const button = event.target.closest('[data-minus],[data-plus]');
  if (!button) return;
  const id = button.dataset.minus || button.dataset.plus;
  changeQty(id, button.dataset.minus ? -1 : 1);
  renderBag();
  const next = one('[data-minus="' + id + '"]', bagDialog);
  ((button.dataset.plus && one('[data-plus="' + id + '"]:enabled', bagDialog)) || next || one('[data-close]', bagDialog)).focus();
});
window.addEventListener('storage', event => {
  if (event.key !== storageKey && event.key !== null) return;
  bag = readBag();
  updateCount();
  if (bagDialog.open) renderBag();
});
all('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());

const nav = one('#nav');
const toggle = one('#menu-toggle');
function toggleNav(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', (open ? 'Close' : 'Open') + ' navigation');
}
toggle.onclick = () => toggleNav(!nav.classList.contains('open'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleNav(false);
    toggle.focus();
  }
});
one('#to-top').onclick = () => {
  window.scrollTo(0, 0);
  one('header .brand').focus({preventScroll:true});
};

function setupFilters() {
  const search = one('#search');
  if (!search) return;
  let category = 'All';
  function filter() {
    let count = 0;
    for (const card of all('.food-card')) {
      const matches = (category === 'All' || card.dataset.category === category) &&
        card.dataset.search.includes(search.value.trim().toLowerCase());
      card.hidden = !matches;
      if (matches) count++;
    }
    one('#results').textContent = count + (count === 1 ? ' dish' : ' dishes');
    one('#empty').hidden = count !== 0;
    all('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === category)));
  }
  search.oninput = filter;
  all('[data-filter]').forEach(b => b.onclick = () => { category = b.dataset.filter; filter(); });
  one('#reset').onclick = () => { category = 'All'; search.value = ''; filter(); search.focus(); };
}

function setupGallery() {
  const shots = all('[data-gallery]');
  if (!shots.length) return;
  const dialog = one('#lightbox');
  let index = 0;
  function show(i) {
    index = (i + shots.length) % shots.length;
    const img = one('img', shots[index]);
    one('#large').src = img.src;
    one('#large').alt = img.alt;
    one('#caption').textContent = img.alt;
  }
  shots.forEach((button, i) => button.onclick = () => { show(i); dialog.showModal(); });
  one('#prev').onclick = () => show(index - 1);
  one('#next').onclick = () => show(index + 1);
  dialog.onkeydown = event => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  };
}

function setupForm() {
  const form = one('#demo-form');
  if (!form) return;
  const fields = form.elements;
  const date = fields.namedItem('date');
  function today() {
    const now = new Date();
    return [now.getFullYear(), String(now.getMonth() + 1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-');
  }
  if (date) date.min = today();
  form.oninput = () => {
    all('input, select, textarea', form).forEach(f => f.setCustomValidity(''));
    one('#form-status').textContent = '';
  };
  form.onsubmit = event => {
    event.preventDefault();
    const name = fields.namedItem('name');
    const message = fields.namedItem('message');
    if (!name.value.trim()) name.setCustomValidity('Please enter your name.');
    if (message && !message.value.trim()) message.setCustomValidity('Please enter a message.');
    if (date) {
      date.min = today();
      if (new Date(date.value + 'T' + fields.time.value) <= new Date()) fields.time.setCustomValidity('Choose a future time.');
    }
    if (!form.reportValidity()) return;
    one('#form-status').textContent = date
      ? 'Demo reservation for ' + name.value.trim() + ' · ' + fields.party.value + ' guest(s) · ' + date.value + ' at ' + fields.time.value + '. No table has been booked.'
      : 'Thanks, ' + name.value.trim() + '. Your demo enquiry passed validation. No message was sent.';
  };
}

function setupMap() {
  if (!one('#map') || !cafeConfig.googleMapsEmbedUrl) return;
  try {
    const url = new URL(cafeConfig.googleMapsEmbedUrl);
    if (url.origin !== 'https://www.google.com' || url.pathname !== '/maps/embed' || !url.searchParams.has('pb')) return;
    const frame = document.createElement('iframe');
    frame.src = url.href;
    frame.title = 'Configured café location on Google Maps';
    frame.loading = 'lazy';
    frame.referrerPolicy = 'no-referrer-when-downgrade';
    one('#map p').replaceWith(frame);
  } catch { /* An incomplete configuration retains the fictional location note. */ }
}

setupFilters();
setupGallery();
setupForm();
setupMap();
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  }));
  all('.reveal').forEach(el => observer.observe(el));
}
