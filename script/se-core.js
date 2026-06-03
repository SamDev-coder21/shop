/* ═══════════════════════════════════════════════════════
   SHOPEASE CORE  (se-core.js)
   Shared by: index.html, shop.html, checkout.html
   localStorage keys:
     se_cart     — cart items
     se_wish     — wishlist items
     se_users    — user accounts map
     se_current  — logged-in user object
     se_orders   — order history array
═══════════════════════════════════════════════════════ */

/* ──────────── PRODUCT CATALOGUE ──────────── */
const SE_PRODUCTS = [
  {id:1, name:"Men's Cozy Fleece Hoodie",      cat:"fashion",     price:49.99, original:69.99, rating:4.8, reviews:124, badge:"sale", tags:["casual","sale"],    img:"images/men-cozy-fleece-zip-up-hoodie-red.jpg",    desc:"Ultra-soft fleece zip-up hoodie. Kangaroo pocket, ribbed cuffs."},
  {id:2, name:"Classic Denim Jacket",           cat:"fashion",     price:79.00, original:null,  rating:4.5, reviews:88,  badge:"new",  tags:["new","premium"],    img:"images/men-cozy-fleece-zip-up-hoodie-red.jpg",    desc:"Timeless slim-fit denim jacket with chest pockets."},
  {id:3, name:"Slim-Fit Chino Trousers",        cat:"fashion",     price:39.99, original:55.00, rating:4.3, reviews:62,  badge:null,   tags:["casual","sale"],    img:"images/men-cozy-fleece-zip-up-hoodie-red.jpg",    desc:"Stretch-cotton chinos, tailored slim fit."},
  {id:4, name:"Premium Polo Shirt",             cat:"fashion",     price:29.99, original:null,  rating:4.6, reviews:210, badge:"hot",  tags:["hot","premium"],    img:"images/men-cozy-fleece-zip-up-hoodie-red.jpg",    desc:"Breathable piqué cotton polo — everyday essential."},
  {id:5, name:"Graphic Tee — Streetwear",       cat:"fashion",     price:19.99, original:null,  rating:4.2, reviews:55,  badge:null,   tags:["casual","new"],     img:"images/men-cozy-fleece-zip-up-hoodie-red.jpg",    desc:"Bold graphic on 100% ring-spun cotton. Relaxed fit."},
  {id:6, name:"Lightweight Summer Jacket",      cat:"fashion",     price:59.95, original:85.00, rating:4.7, reviews:97,  badge:"sale", tags:["sale","premium"],   img:"images/men-cozy-fleece-zip-up-hoodie-red.jpg",    desc:"Water-resistant packable jacket. Great for travel."},
  {id:7, name:"Cargo Shorts — Khaki",           cat:"fashion",     price:24.99, original:null,  rating:4.0, reviews:43,  badge:null,   tags:["casual"],           img:"images/men-cozy-fleece-zip-up-hoodie-red.jpg",    desc:"Multi-pocket cargo shorts in durable ripstop."},
  {id:8, name:"Formal Dress Shirt",             cat:"fashion",     price:44.99, original:60.00, rating:4.6, reviews:181, badge:null,   tags:["premium","sale"],   img:"images/men-cozy-fleece-zip-up-hoodie-red.jpg",    desc:"Wrinkle-resistant cotton blend, cutaway collar."},
  {id:9, name:"Glass Carafe Coffee Maker",      cat:"accessories", price:34.99, original:49.99, rating:4.9, reviews:305, badge:"hot",  tags:["hot","premium"],    img:"images/coffeemaker-with-glass-carafe-black.jpg",  desc:"Brew up to 12 cups. Programmable 24hr timer."},
  {id:10,name:"Stainless Insulated Flask",      cat:"accessories", price:22.00, original:null,  rating:4.7, reviews:192, badge:"new",  tags:["new","eco"],        img:"images/coffeemaker-with-glass-carafe-black.jpg",  desc:"Double-wall vacuum: hot 12hr, cold 24hr."},
  {id:11,name:"Ceramic Travel Mug",             cat:"accessories", price:18.50, original:null,  rating:4.5, reviews:88,  badge:null,   tags:["casual"],           img:"images/coffeemaker-with-glass-carafe-black.jpg",  desc:"Microwave-safe ceramic mug with leakproof lid."},
  {id:12,name:"Minimalist Leather Wallet",      cat:"accessories", price:27.00, original:38.00, rating:4.8, reviews:144, badge:"sale", tags:["sale","premium"],   img:"images/coffeemaker-with-glass-carafe-black.jpg",  desc:"Slim genuine-leather bifold with RFID blocking."},
  {id:13,name:"Bamboo Watch — Natural",         cat:"accessories", price:89.95, original:null,  rating:4.6, reviews:72,  badge:null,   tags:["eco","premium"],    img:"images/coffeemaker-with-glass-carafe-black.jpg",  desc:"Lightweight bamboo case, Japanese quartz movement."},
  {id:14,name:"Canvas Weekender Bag",           cat:"accessories", price:55.00, original:75.00, rating:4.4, reviews:115, badge:"sale", tags:["sale","casual"],    img:"images/coffeemaker-with-glass-carafe-black.jpg",  desc:"Waxed canvas bag with full-grain leather trim."},
  {id:15,name:"Lavender Laundry Detergent",     cat:"soap",        price:12.99, original:null,  rating:4.7, reviews:423, badge:"hot",  tags:["hot","eco"],        img:"images/liquid-laundry-detergent-lavender.jpg",    desc:"Concentrated lavender formula, gentle on fabrics."},
  {id:16,name:"Citrus All-Purpose Cleaner",     cat:"soap",        price:8.49,  original:11.00, rating:4.5, reviews:189, badge:"sale", tags:["sale","eco"],       img:"images/liquid-laundry-detergent-lavender.jpg",    desc:"Plant-based citrus cleaner, safe for all surfaces."},
  {id:17,name:"Organic Hand Soap — Rose",       cat:"soap",        price:6.99,  original:null,  rating:4.9, reviews:312, badge:"new",  tags:["new","eco","premium"],img:"images/liquid-laundry-detergent-lavender.jpg",  desc:"Nourishing rose-extract soap, zero harsh chemicals."},
  {id:18,name:"Dish Soap — Fragrance-Free",     cat:"soap",        price:5.50,  original:null,  rating:4.6, reviews:200, badge:null,   tags:["eco"],              img:"images/liquid-laundry-detergent-lavender.jpg",    desc:"Hypoallergenic degreaser, biodegradable formula."},
  {id:19,name:"Composite Basketball",           cat:"sports",      price:34.99, original:44.99, rating:4.8, reviews:278, badge:"hot",  tags:["hot","sale"],       img:"images/intermediate-composite-basketball.jpg",   desc:"Composite leather basketball with deep channel grip."},
  {id:20,name:"Resistance Band Set (5-Pack)",   cat:"sports",      price:19.99, original:null,  rating:4.7, reviews:501, badge:null,   tags:["new","eco"],        img:"images/intermediate-composite-basketball.jpg",   desc:"Latex-free bands in five resistance levels."},
  {id:21,name:"Running Armband Holder",         cat:"sports",      price:11.99, original:17.00, rating:4.4, reviews:167, badge:"sale", tags:["sale"],             img:"images/intermediate-composite-basketball.jpg",   desc:"Adjustable neoprene armband for phones up to 7\"."},
  {id:22,name:"Yoga Mat — 6mm Pro",             cat:"sports",      price:29.95, original:null,  rating:4.9, reviews:643, badge:null,   tags:["premium","eco"],    img:"images/intermediate-composite-basketball.jpg",   desc:"Non-slip TPE mat with alignment lines & strap."},
  {id:23,name:"Jump Rope — Speed Cable",        cat:"sports",      price:14.99, original:null,  rating:4.6, reviews:322, badge:"new",  tags:["new"],              img:"images/intermediate-composite-basketball.jpg",   desc:"Adjustable steel cable with ball-bearing handles."},
  {id:24,name:"Wireless Earbuds Pro",           cat:"electronics", price:129.99,original:179.00,rating:4.8, reviews:892, badge:"sale", tags:["sale","premium","hot"],img:"images/coffeemaker-with-glass-carafe-black.jpg",desc:"ANC, 30hr battery, premium sound drivers."}
];

const SE_SIZES  = { fashion:['XS','S','M','L','XL','XXL'], sports:['XS','S','M','L','XL'], accessories:[], soap:[], electronics:[] };
const SE_COLORS = {
  fashion:    [{n:'Red',c:'#e03e3e'},{n:'Navy',c:'#1a2f5a'},{n:'Black',c:'#1a1814'},{n:'White',c:'#f5f5f5',b:true},{n:'Olive',c:'#5a6632'},{n:'Camel',c:'#c8a060'}],
  sports:     [{n:'Black',c:'#1a1814'},{n:'Red',c:'#e03e3e'},{n:'Blue',c:'#2a4c8a'},{n:'Grey',c:'#888'}],
  accessories:[{n:'Black',c:'#1a1814'},{n:'Brown',c:'#7a4a20'},{n:'Tan',c:'#c8a060'}],
  soap:       [{n:'Lavender',c:'#9b8ec4'},{n:'White',c:'#f5f5f5',b:true},{n:'Green',c:'#3a8a3a'}],
  electronics:[{n:'Black',c:'#1a1814'},{n:'White',c:'#f5f5f5',b:true},{n:'Silver',c:'#aaa'}]
};

/* ──────────── LOCAL STORAGE HELPERS ──────────── */
const _ls = {
  get: k => { try { return JSON.parse(localStorage.getItem(k)) } catch(e) { return null } },
  set: (k,v) => localStorage.setItem(k, JSON.stringify(v)),
  del: k => localStorage.removeItem(k)
};

/* ──────────── CART ──────────── */
const SE_Cart = {
  KEY: 'se_cart',
  all()  { return _ls.get(this.KEY) || []; },
  _save(items) { _ls.set(this.KEY, items); this._sync(); },
  _sync() {
    const n = this.totalQty();
    document.querySelectorAll('.se-cart-badge').forEach(el => {
      el.textContent = n;
      const btn = el.closest('.se-cart-btn');
      if (btn) btn.classList.toggle('se-has-badge', n > 0);
    });
    window.dispatchEvent(new CustomEvent('se:cart-updated'));
  },
  add(product, qty = 1, size = '', color = '') {
    const items = this.all();
    const key   = `${product.id}_${size}_${color}`;
    const idx   = items.findIndex(x => x.key === key);
    if (idx > -1) items[idx].qty += qty;
    else items.push({ key, id:product.id, name:product.name, cat:product.cat, price:product.price, img:product.img, qty, size, color });
    this._save(items);
  },
  remove(key)      { this._save(this.all().filter(x => x.key !== key)); },
  setQty(key, qty) {
    const items = this.all();
    const idx   = items.findIndex(x => x.key === key);
    if (idx > -1) { if (qty < 1) items.splice(idx, 1); else items[idx].qty = qty; }
    this._save(items);
  },
  clear()     { this._save([]); },
  totalQty()  { return this.all().reduce((s, i) => s + i.qty, 0); },
  totalPrice(){ return this.all().reduce((s, i) => s + i.price * i.qty, 0); }
};

/* ──────────── WISHLIST ──────────── */
const SE_Wish = {
  KEY: 'se_wish',
  all()  { return _ls.get(this.KEY) || []; },
  _save(items) { _ls.set(this.KEY, items); this._sync(); },
  _sync() {
    const n = this.all().length;
    document.querySelectorAll('.se-wish-badge').forEach(el => {
      el.textContent = n;
      const btn = el.closest('.se-wish-btn');
      if (btn) btn.classList.toggle('se-has-badge', n > 0);
    });
  },
  has(id)  { return this.all().some(x => x.id === id); },
  add(product, size = '', color = '') {
    const items = this.all();
    if (!this.has(product.id)) items.push({ id:product.id, name:product.name, cat:product.cat, price:product.price, img:product.img, size, color });
    this._save(items);
  },
  remove(id) { this._save(this.all().filter(x => x.id !== id)); },
  toggle(product, size = '', color = '') {
    if (this.has(product.id)) { this.remove(product.id); return false; }
    this.add(product, size, color); return true;
  },
  count() { return this.all().length; }
};

/* ──────────── AUTH ──────────── */
const SE_Auth = {
  UK: 'se_users', CK: 'se_current',
  users()   { return _ls.get(this.UK) || {}; },
  current() { return _ls.get(this.CK); },
  _saveUsers(u) { _ls.set(this.UK, u); },
  _setCurrent(u){ _ls.set(this.CK, u); },
  clearCurrent(){ _ls.del(this.CK); },
  isLoggedIn()  { return !!this.current(); },
  register(first, last, email, pass) {
    const u = this.users();
    if (u[email]) return { ok: false, msg: 'Email already registered.' };
    const user = { first, last, email, pass: btoa(pass), joined: new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}), orders: 0, points: 0 };
    u[email] = user; this._saveUsers(u); this._setCurrent(user);
    return { ok: true, user };
  },
  login(email, pass) {
    const u = this.users()[email];
    if (!u) return { ok: false, msg: 'No account found with that email.' };
    if (u.pass !== btoa(pass)) return { ok: false, msg: 'Incorrect password.' };
    this._setCurrent(u); return { ok: true, user: u };
  },
  logout()  { this.clearCurrent(); },
  update(data) {
    const cur = this.current(); if (!cur) return;
    const u   = this.users();
    u[cur.email] = { ...u[cur.email], ...data };
    this._saveUsers(u); this._setCurrent(u[cur.email]);
  }
};

/* ──────────── ORDERS ──────────── */
const SE_Orders = {
  KEY: 'se_orders',
  all()   { return _ls.get(this.KEY) || []; },
  forUser(email) { return this.all().filter(o => o.email === email); },
  save(order) {
    const orders = this.all();
    orders.unshift(order);
    _ls.set(this.KEY, orders);
    // bump user order count
    const cur = SE_Auth.current();
    if (cur) {
      SE_Auth.update({ orders: (cur.orders || 0) + 1, points: (cur.points || 0) + Math.floor(order.total * 10) });
    }
    window.dispatchEvent(new CustomEvent('se:order-placed', { detail: order }));
  }
};

/* ──────────── INIT SYNC ──────────── */
document.addEventListener('DOMContentLoaded', () => {
  SE_Cart._sync();
  SE_Wish._sync();
  _syncAccountIcon();
});

function _syncAccountIcon() {
  const u = SE_Auth.current();
  document.querySelectorAll('.se-acct-icon-wrap').forEach(wrap => {
    if (!wrap) return;
    if (u) {
      wrap.innerHTML = `<span style="font-size:.7rem;font-weight:700;font-family:'Playfair Display',serif">${(u.first[0]+u.last[0]).toUpperCase()}</span>`;
    } else {
      wrap.innerHTML = '<i class="fas fa-user"></i>';
    }
  });
}
window.addEventListener('se:auth-changed', _syncAccountIcon);
