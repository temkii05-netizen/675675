/* ══════════════════════════════════════
   SORENNY — script.js
   Навигация, корзина, фильтры, формы
══════════════════════════════════════ */

/* ── НАВИГАЦИЯ ── */
function showPage(name) {
  // Скрыть все страницы
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  // Убрать active с ссылок
  document.querySelectorAll('.navbar__links a').forEach(a => a.classList.remove('active'));
  // Показать нужную
  document.getElementById('page-' + name).classList.add('active');
  // Подсветить ссылку
  const navLink = document.getElementById('nav-' + name);
  if (navLink) navLink.classList.add('active');
  // Прокрутить наверх
  window.scrollTo({ top: 0, behavior: 'smooth' });
  return false;
}

/* ══ КОРЗИНА ══ */
let cart = [];

function cartTotal() {
  return cart.reduce((s, i) => s + i.priceNum * i.qty, 0);
}
function cartCount() {
  return cart.reduce((s, i) => s + i.qty, 0);
}
function updateBadge() {
  const n = cartCount();
  const badge = document.getElementById('cart-badge');
  badge.textContent = n;
  badge.style.display = n > 0 ? 'flex' : 'none';
}

function openCart() {
  document.getElementById('cart-overlay').classList.add('open');
  document.getElementById('cart-drawer').classList.add('open');
  showStep('cart');
  renderCart();
}
function closeCart() {
  document.getElementById('cart-overlay').classList.remove('open');
  document.getElementById('cart-drawer').classList.remove('open');
}

function showStep(step) {
  document.querySelectorAll('.cart-step').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.cart-step-footer').forEach(el => el.classList.remove('active'));
  document.getElementById('step-' + step).classList.add('active');
  document.getElementById('step-footer-' + step).classList.add('active');

  const titles = { cart: 'Корзина', form: 'Оформление заказа', success: 'Заказ оформлен' };
  document.getElementById('cart-title').textContent = titles[step] || 'Корзина';
}

/* — Рендер списка корзины — */
function renderCart() {
  const body = document.getElementById('step-cart');
  const footer = document.getElementById('step-footer-cart');

  if (cart.length === 0) {
    body.innerHTML = `
      <div class="cart-empty">
        <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 0 1-8 0"/>
        </svg>
        <p>Корзина пуста</p>
        <button class="btn btn-outline" onclick="closeCart()">Продолжить покупки</button>
      </div>`;
    footer.innerHTML = '';
    return;
  }

  body.innerHTML = cart.map((item, idx) => `
    <div class="cart-item">
      <img src="${item.img}" alt="${item.name}">
      <div class="cart-item__info">
        <div class="cart-item__top">
          <span class="cart-item__name">${item.name}</span>
          <button class="cart-item__remove" onclick="removeItem(${idx})">✕</button>
        </div>
        <div class="cart-item__size">Размер: ${item.size}</div>
        <div class="cart-item__price">${item.price}</div>
        <div class="cart-qty">
          <button class="qty-btn" onclick="changeQty(${idx},-1)">−</button>
          <span>${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${idx},1)">+</button>
        </div>
      </div>
    </div>`).join('');

  footer.innerHTML = `
    <div class="cart-total">
      <span>Итого</span>
      <span>${cartTotal().toLocaleString('ru-RU')} ₽</span>
    </div>
    <button class="btn btn-primary" style="width:100%;padding:.9rem;margin-bottom:.6rem"
      onclick="showStep('form');renderOrderForm()">Оформить заказ</button>
    <button style="width:100%;background:none;border:none;cursor:pointer;font-size:.7rem;
      text-transform:uppercase;letter-spacing:.12em;color:var(--text-muted);font-family:inherit;padding:.3rem 0"
      onclick="clearCart()">Очистить корзину</button>`;
}

function addToCart(product, size) {
  if (!size) return;
  const existing = cart.find(i => i.id === product.id && i.size === size);
  if (existing) { existing.qty++; }
  else { cart.push({ ...product, size, qty: 1 }); }
  updateBadge();
  openCart();
}
function removeItem(idx) { cart.splice(idx, 1); updateBadge(); renderCart(); }
function changeQty(idx, d) {
  cart[idx].qty += d;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  updateBadge(); renderCart();
}
function clearCart() { cart = []; updateBadge(); renderCart(); }

/* ── ФОРМА ОФОРМЛЕНИЯ ЗАКАЗА ── */
function renderOrderForm() {
  const el = document.getElementById('step-form');
  const footer = document.getElementById('step-footer-form');

  const rows = cart.map(i =>
    `<div class="order-row">
      <span>${i.name} ×${i.qty} / ${i.size}</span>
      <span>${(i.priceNum * i.qty).toLocaleString('ru-RU')} ₽</span>
    </div>`).join('');

  el.innerHTML = `
    <div class="order-summary">
      ${rows}
      <div class="order-row order-row--total">
        <span>Итого</span>
        <span>${cartTotal().toLocaleString('ru-RU')} ₽</span>
      </div>
    </div>
    <form id="order-form" onsubmit="submitOrder(event)" novalidate>
      <div class="form-group">
        <label class="form-label">Имя и фамилия</label>
        <input class="form-input" id="ord-name" placeholder="Анна Анновна" required minlength="2">
        <div class="form-error" id="ord-name-err">Введите имя</div>
      </div>
      <div class="form-group">
        <label class="form-label">Телефон</label>
        <input class="form-input" id="ord-phone" placeholder="+7 (999) 999-99-99" required minlength="7">
        <div class="form-error" id="ord-phone-err">Введите номер телефона</div>
      </div>
      <div class="form-group">
        <label class="form-label">Email</label>
        <input class="form-input" id="ord-email" type="email" placeholder="anna@egmail.com" required>
        <div class="form-error" id="ord-email-err">Введите корректный email</div>
      </div>
      <div class="form-group">
        <label class="form-label">Адрес доставки</label>
        <input class="form-input" id="ord-address" placeholder="г. Москва, ул. строителей, д. 23" required minlength="5">
        <div class="form-error" id="ord-address-err">Введите адрес доставки</div>
      </div>
      <div class="form-group">
        <label class="form-label">Комментарий <span style="text-transform:none;color:var(--text-muted)">(необязательно)</span></label>
        <textarea class="form-textarea" id="ord-comment" placeholder="Пожелания к заказу..." style="min-height:70px"></textarea>
      </div>
    </form>`;

  footer.innerHTML = `
    <button class="btn btn-outline" style="width:100%;padding:.8rem;margin-bottom:.6rem"
      onclick="showStep('cart')">← Назад в корзину</button>
    <button class="btn btn-primary" style="width:100%;padding:.9rem"
      onclick="document.getElementById('order-form').requestSubmit()">Подтвердить заказ</button>`;
}

function submitOrder(e) {
  e.preventDefault();
  const fields = [
    { id: 'ord-name',    check: v => v.length >= 2 },
    { id: 'ord-phone',   check: v => v.length >= 7 },
    { id: 'ord-email',   check: v => /\S+@\S+\.\S+/.test(v) },
    { id: 'ord-address', check: v => v.length >= 5 },
  ];
  let ok = true;
  fields.forEach(f => {
    const inp = document.getElementById(f.id);
    const err = document.getElementById(f.id + '-err');
    if (!f.check(inp.value.trim())) { err.style.display = 'block'; ok = false; }
    else { err.style.display = 'none'; }
  });
  if (!ok) return;

  clearCart();
  showStep('success');
  document.getElementById('step-footer-success').innerHTML = '';
  document.getElementById('step-success').innerHTML = `
    <div class="success-screen">
      <div class="success-icon">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#6b1a2a" stroke-width="2">
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 0 1-8 0"/>
        </svg>
      </div>
      <h3 style="font-family:'Playfair Display',serif;font-size:1.5rem">Заказ оформлен!</h3>
      <p style="color:var(--text-muted);font-weight:300;max-width:260px;line-height:1.7">
        Спасибо за покупку. Менеджер свяжется с вами в ближайшее время.
      </p>
      <button class="btn btn-outline" onclick="closeCart()">Закрыть</button>
    </div>`;
}

/* ══ МОДАЛЬНОЕ ОКНО ТОВАРА ══ */
let modalProduct = null;

function openModal(product) {
  modalProduct = product;
  document.getElementById('modal-img').src = product.img;
  document.getElementById('modal-category').textContent = product.category;
  document.getElementById('modal-name').textContent = product.name;
  document.getElementById('modal-price').textContent = product.price;
  document.getElementById('modal-desc').textContent = product.desc;

  const sizes = ['XS','S','M','L','XL','XXL'];
  document.getElementById('modal-sizes').innerHTML = sizes.map(s =>
    `<button class="size-btn" onclick="pickModalSize(this,'${s}')">${s}</button>`
  ).join('');

  document.getElementById('modal-add-btn').onclick = addFromModal;
  document.getElementById('product-modal').classList.add('open');
}

function pickModalSize(btn, size) {
  document.querySelectorAll('#modal-sizes .size-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  modalProduct._size = size;
}

function addFromModal() {
  if (!modalProduct._size) { alert('Пожалуйста, выберите размер'); return; }
  addToCart(modalProduct, modalProduct._size);
  closeModal();
}

function closeModal() {
  document.getElementById('product-modal').classList.remove('open');
  modalProduct = null;
}

/* ══ ФИЛЬТР КАТАЛОГА ══ */
function filterCatalog(category, btn) {
  document.querySelectorAll('.filter-list button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('#catalog-grid .product-card').forEach(card => {
    const show = category === 'Все' || card.dataset.category === category;
    card.style.display = show ? '' : 'none';
  });
}

/* ══ РАЗМЕРЫ НА КАРТОЧКЕ ══ */
function selectCardSize(btn, productId, size) {
  // Снять выделение с других размеров этой карточки
  btn.closest('.product-card__sizes').querySelectorAll('.size-btn')
    .forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  const addBtn = document.getElementById('add-btn-' + productId);
  addBtn.textContent = 'В корзину — ' + size;
  addBtn.dataset.size = size;
  addBtn.style.display = 'block';
}

/* ══ ФОРМА КОНТАКТОВ ══ */
function submitContact(e) {
  e.preventDefault();
  const checks = [
    { id: 'c-name',    ok: v => v.length >= 2 },
    { id: 'c-email',   ok: v => /\S+@\S+\.\S+/.test(v) },
    { id: 'c-message', ok: v => v.length >= 10 },
  ];
  let valid = true;
  checks.forEach(c => {
    const inp = document.getElementById(c.id);
    const err = document.getElementById(c.id + '-err');
    if (!c.ok(inp.value.trim())) { err.style.display = 'block'; valid = false; }
    else { err.style.display = 'none'; }
  });
  if (!valid) return;

  document.getElementById('contacts-form').reset();
  const msg = document.getElementById('form-success');
  msg.style.display = 'block';
  setTimeout(() => msg.style.display = 'none', 4500);
}

/* ══ ИНИЦИАЛИЗАЦИЯ ══ */
document.addEventListener('DOMContentLoaded', () => {
  showStep('cart');
  renderCart();
});
