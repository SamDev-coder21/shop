/* ═══════════════════════════════════════════════════
   SHOPEASE — SHARED CART LIBRARY  (cart.js)
   Loaded by index.html, shop.html, checkout.html
   Uses localStorage key: "shopease_cart"
   Cart item shape: { id, name, cat, price, img, qty }
═══════════════════════════════════════════════════ */

export const Cart = (() => {
  const KEY = 'shopease_cart';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch { return []; }
  }
  function save(items) {
    localStorage.setItem(KEY, JSON.stringify(items));
    _broadcast();
  }
  function _broadcast() {
    // update every cart-count badge on the page
    const count = totalQty();
    document.querySelectorAll('.js-cart-count').forEach(el => el.textContent = count);
    // fire a custom event so checkout page can listen
    window.dispatchEvent(new Event('cart:updated'));
  }

  function totalQty() {
    return load().reduce((s, i) => s + i.qty, 0);
  }
  function totalPrice() {
    return load().reduce((s, i) => s + i.price * i.qty, 0);
  }

  function add(product, qty = 1) {
    const items = load();
    const idx = items.findIndex(i => i.id === product.id);
    if (idx > -1) { items[idx].qty += qty; }
    else { items.push({ id: product.id, name: product.name, cat: product.cat, price: product.price, img: product.img, qty }); }
    save(items);
  }
  function remove(id) {
    save(load().filter(i => i.id !== id));
  }
  function setQty(id, qty) {
    const items = load();
    const idx = items.findIndex(i => i.id === id);
    if (idx > -1) { if (qty < 1) items.splice(idx, 1); else items[idx].qty = qty; }
    save(items);
  }
  function clear() { save([]); }
  function items() { return load(); }

  // Init badges on page load
  document.addEventListener('DOMContentLoaded', () => _broadcast());

  return { add, remove, setQty, clear, items, totalQty, totalPrice };
})();
