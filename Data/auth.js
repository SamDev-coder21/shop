/* ═══════════════════════════════════════════════════════════
   SHOPEASE — AUTH + WISHLIST LIBRARY  (auth.js)
   localStorage keys:
     shopease_users      → array of user objects
     shopease_session    → current logged-in user id
     shopease_wishlist_<uid>  → array of product ids
     shopease_orders_<uid>    → array of order objects
═══════════════════════════════════════════════════════════ */
const Auth = (() => {
  const USERS_KEY   = 'shopease_users';
  const SESSION_KEY = 'shopease_session';

  function _loadUsers(){ try{ return JSON.parse(localStorage.getItem(USERS_KEY))||[]; }catch{ return []; } }
  function _saveUsers(u){ localStorage.setItem(USERS_KEY, JSON.stringify(u)); }

  function register({ firstName, lastName, email, password, phone='', dob='' }){
    const users = _loadUsers();
    if(users.find(u => u.email.toLowerCase() === email.toLowerCase()))
      return { ok:false, msg:'An account with this email already exists.' };
    const user = { id:'usr_'+Date.now(), firstName, lastName, email: email.toLowerCase(), password: btoa(password), phone, dob, avatar:'', createdAt: new Date().toISOString() };
    users.push(user);
    _saveUsers(users);
    _setSession(user.id);
    return { ok:true, user };
  }

  function login(email, password){
    const users = _loadUsers();
    const user = users.find(u => u.email === email.toLowerCase() && u.password === btoa(password));
    if(!user) return { ok:false, msg:'Incorrect email or password.' };
    _setSession(user.id);
    return { ok:true, user };
  }

  function logout(){ localStorage.removeItem(SESSION_KEY); window.dispatchEvent(new Event('auth:changed')); }

  function _setSession(id){ localStorage.setItem(SESSION_KEY, id); window.dispatchEvent(new Event('auth:changed')); }

  function current(){
    const id = localStorage.getItem(SESSION_KEY);
    if(!id) return null;
    return _loadUsers().find(u => u.id === id) || null;
  }

  function updateProfile(fields){
    const users = _loadUsers();
    const idx = users.findIndex(u => u.id === fields.id);
    if(idx < 0) return { ok:false, msg:'User not found.' };
    users[idx] = { ...users[idx], ...fields };
    _saveUsers(users);
    return { ok:true, user: users[idx] };
  }

  function changePassword(id, oldPwd, newPwd){
    const users = _loadUsers();
    const idx = users.findIndex(u => u.id === id);
    if(idx < 0) return { ok:false, msg:'User not found.' };
    if(users[idx].password !== btoa(oldPwd)) return { ok:false, msg:'Current password is incorrect.' };
    users[idx].password = btoa(newPwd);
    _saveUsers(users);
    return { ok:true };
  }

  return { register, login, logout, current, updateProfile, changePassword };
})();

/* ═══════════════════════════════════════════════════════════
   WISHLIST — per-user, persisted in localStorage
═══════════════════════════════════════════════════════════ */
const Wishlist = (() => {
  function _key(){ const u=Auth.current(); return u ? 'shopease_wishlist_'+u.id : null; }
  function load(){ try{ const k=_key(); return k?(JSON.parse(localStorage.getItem(k))||[]):[];  }catch{ return []; } }
  function save(ids){ const k=_key(); if(k) localStorage.setItem(k, JSON.stringify(ids)); window.dispatchEvent(new Event('wishlist:updated')); }
  function has(id){ return load().includes(id); }
  function toggle(id){
    const list = load();
    const idx  = list.indexOf(id);
    if(idx > -1) list.splice(idx,1); else list.push(id);
    save(list);
    return idx === -1; // true = added
  }
  function add(id){ if(!has(id)){ const l=load(); l.push(id); save(l); } }
  function remove(id){ save(load().filter(x=>x!==id)); }
  function items(){ return load(); }
  function clear(){ save([]); }
  return { has, toggle, add, remove, items, load, clear };
})();

/* ═══════════════════════════════════════════════════════════
   ORDERS — per-user order history
═══════════════════════════════════════════════════════════ */
const Orders = (() => {
  function _key(){ const u=Auth.current(); return u ? 'shopease_orders_'+u.id : null; }
  function load(){ try{ const k=_key(); return k?(JSON.parse(localStorage.getItem(k))||[]):[];  }catch{ return []; } }
  function save(orders){ const k=_key(); if(k) localStorage.setItem(k, JSON.stringify(orders)); }
  function add(order){ const list=load(); list.unshift(order); save(list); }
  function all(){ return load(); }
  return { add, all };
})();

/* ═══════════════════════════════════════════════════════════
   AUTH HEADER UI — injects avatar / login button into header
   Call initAuthUI() on every page after DOM ready
═══════════════════════════════════════════════════════════ */
function initAuthUI(){
  const icon = document.getElementById('account-icon-btn');
  if(!icon) return;
  const user = Auth.current();

  if(user){
    // Replace generic icon with avatar initial
    icon.innerHTML = `
      <div style="width:32px;height:32px;border-radius:50%;background:var(--clr-accent);color:#fff;
        display:flex;align-items:center;justify-content:center;font-size:.82rem;font-weight:700;
        border:2px solid var(--clr-border);cursor:pointer;flex-shrink:0;"
        title="${user.firstName} ${user.lastName}">
        ${user.firstName[0].toUpperCase()}
      </div>`;
  } else {
    icon.innerHTML = `<i class="fas fa-user" style="font-size:1rem;color:var(--clr-muted);cursor:pointer" title="Sign In"></i>`;
  }

  icon.onclick = () => {
    if(Auth.current()) window.location.href = 'account.html';
    else openAuthModal();
  };
}

// function initAuthUI(){
//   const iconContainer = document.getElementById('account-icon-btn');
//   if(!iconContainer) return;
//   const user = Auth.current();

//   if(user){
//     if(user.avatar){ 
//       // If user has an avatar URL, display it
//       iconContainer.innerHTML = `<img src="${user.avatar}" alt="${user.firstName}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;"/>`;
//     } else {
//       // If no avatar, show initials
//       const initials = user.firstName[0].toUpperCase() + (user.lastName ? user.lastName[0].toUpperCase() : '');
//       iconContainer.innerHTML = `
//         <div style="
//           width:32px; height:32px; border-radius:50%; background:var(--clr-accent); color:#fff;
//           display:flex; align-items:center; justify-content:center; font-size:.82rem; font-weight:700;
//         " title="${user.firstName} ${user.lastName}">
//           ${initials}
//         </div>`;
//     }
//   } else {
//     // Not logged in, show default icon
//     iconContainer.innerHTML = `<i class="fas fa-user" style="font-size:1rem;color:var(--clr-muted);cursor:pointer" title="Sign In"></i>`;
//   }

//   // Add click event to open login/signup modal or redirect
//   iconContainer.onclick = () => {
//     if(Auth.current()) window.location.href = 'account.html';
//     else openAuthModal();
//   };
// }

/* ═══════════════════════════════════════════════════════════
   AUTH MODAL — login / register popup
═══════════════════════════════════════════════════════════ */
function openAuthModal(tab='login'){
  // remove if exists
  document.getElementById('auth-modal-overlay')?.remove();

  const overlay = document.createElement('div');
  overlay.id = 'auth-modal-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9000;display:flex;align-items:center;justify-content:center;padding:1rem;animation:fadeInBg .2s ease';

  overlay.innerHTML = `
  <style>
    @keyframes fadeInBg{from{opacity:0}to{opacity:1}}
    @keyframes slideUpModal{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}
    .auth-modal{background:#fff;border-radius:18px;width:100%;max-width:420px;overflow:hidden;animation:slideUpModal .3s ease;box-shadow:0 24px 60px rgba(0,0,0,.2);position:relative}
    .auth-tab-bar{display:flex;border-bottom:1px solid #e8e4de}
    .auth-tab{flex:1;padding:.9rem;text-align:center;font-size:.88rem;font-weight:600;cursor:pointer;transition:all .2s;color:#7a7570;border-bottom:2px solid transparent}
    .auth-tab.active{color:#c8522a;border-bottom-color:#c8522a}
    .auth-body{padding:1.8rem}
    .auth-panel{display:none}
    .auth-panel.active{display:block}
    .auth-input-group{margin-bottom:1rem}
    .auth-input-group label{font-size:.8rem;font-weight:600;display:block;margin-bottom:.35rem;color:#1a1814}
    .auth-input{width:100%;padding:.65rem .9rem;border:1.5px solid #e8e4de;border-radius:8px;font-size:.9rem;outline:none;transition:border .2s,box-shadow .2s;font-family:'DM Sans',sans-serif}
    .auth-input:focus{border-color:#c8522a;box-shadow:0 0 0 3px rgba(200,82,42,.1)}
    .auth-input.err{border-color:#e03e3e}
    .auth-err{font-size:.76rem;color:#e03e3e;margin-top:.25rem;display:none}
    .auth-err.show{display:block}
    .auth-submit{width:100%;padding:.8rem;border-radius:9px;background:#c8522a;color:#fff;border:none;font-size:.95rem;font-weight:700;cursor:pointer;margin-top:.5rem;transition:background .2s,transform .2s;font-family:'DM Sans',sans-serif}
    .auth-submit:hover{background:#b04420;transform:translateY(-1px)}
    .auth-submit:disabled{opacity:.5;cursor:not-allowed;transform:none}
    .auth-divider{text-align:center;font-size:.78rem;color:#7a7570;margin:1rem 0;position:relative}
    .auth-divider::before,.auth-divider::after{content:'';position:absolute;top:50%;width:42%;height:1px;background:#e8e4de}
    .auth-divider::before{left:0}.auth-divider::after{right:0}
    .auth-switch{text-align:center;font-size:.82rem;color:#7a7570;margin-top:.9rem}
    .auth-switch a{color:#c8522a;font-weight:600;cursor:pointer}
    .auth-close-btn{position:absolute;top:.9rem;right:.9rem;width:30px;height:30px;border-radius:50%;border:1px solid #e8e4de;background:transparent;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#7a7570;font-size:.8rem}
    .auth-name-row{display:grid;grid-template-columns:1fr 1fr;gap:.7rem}
    .auth-global-err{background:#fff0f0;border:1px solid #ffc0c0;border-radius:8px;padding:.6rem .9rem;font-size:.82rem;color:#c0392b;margin-bottom:1rem;display:none}
    .auth-global-err.show{display:block}
    .pass-wrap{position:relative}
    .pass-toggle{position:absolute;right:.75rem;top:50%;transform:translateY(-50%);cursor:pointer;color:#7a7570;font-size:.85rem}
  </style>
  <div class="auth-modal">
    <button class="auth-close-btn" onclick="document.getElementById('auth-modal-overlay').remove()"><i class="fas fa-times"></i></button>
    <div class="auth-tab-bar">
      <div class="auth-tab ${tab==='login'?'active':''}" id="tab-login" onclick="switchAuthTab('login')">Sign In</div>
      <div class="auth-tab ${tab==='register'?'active':''}" id="tab-register" onclick="switchAuthTab('register')">Create Account</div>
    </div>
    <div class="auth-body">

      <!-- LOGIN PANEL -->
      <div class="auth-panel ${tab==='login'?'active':''}" id="panel-login">
        <div class="auth-global-err" id="login-global-err"></div>
        <div class="auth-input-group">
          <label>Email Address</label>
          <input type="email" class="auth-input" id="login-email" placeholder="you@example.com" autocomplete="email"/>
          <div class="auth-err" id="err-login-email">Enter a valid email</div>
        </div>
        <div class="auth-input-group">
          <label>Password</label>
          <div class="pass-wrap">
            <input type="password" class="auth-input" id="login-password" placeholder="Your password" autocomplete="current-password"/>
            <span class="pass-toggle" onclick="togglePass('login-password',this)"><i class="fas fa-eye"></i></span>
          </div>
          <div class="auth-err" id="err-login-password">Enter your password</div>
        </div>
        <div style="text-align:right;margin-bottom:.5rem"><a href="#" style="font-size:.78rem;color:#c8522a;font-weight:600">Forgot password?</a></div>
        <button class="auth-submit" id="login-btn" onclick="submitLogin()"><i class="fas fa-sign-in-alt" style="margin-right:.4rem"></i>Sign In</button>
        <div class="auth-switch">No account? <a onclick="switchAuthTab('register')">Create one free →</a></div>
      </div>

      <!-- REGISTER PANEL -->
      <div class="auth-panel ${tab==='register'?'active':''}" id="panel-register">
        <div class="auth-global-err" id="register-global-err"></div>
        <div class="auth-name-row">
          <div class="auth-input-group">
            <label>First Name</label>
            <input type="text" class="auth-input" id="reg-first" placeholder="John" autocomplete="given-name"/>
            <div class="auth-err" id="err-reg-first">Required</div>
          </div>
          <div class="auth-input-group">
            <label>Last Name</label>
            <input type="text" class="auth-input" id="reg-last" placeholder="Doe" autocomplete="family-name"/>
            <div class="auth-err" id="err-reg-last">Required</div>
          </div>
        </div>
        <div class="auth-input-group">
          <label>Email Address</label>
          <input type="email" class="auth-input" id="reg-email" placeholder="you@example.com" autocomplete="email"/>
          <div class="auth-err" id="err-reg-email">Enter a valid email</div>
        </div>
        <div class="auth-input-group">
          <label>Phone Number</label>
          <input type="tel" class="auth-input" id="reg-phone" placeholder="+234 800 000 0000"/>
        </div>
        <div class="auth-input-group">
          <label>Password</label>
          <div class="pass-wrap">
            <input type="password" class="auth-input" id="reg-password" placeholder="Min. 6 characters" autocomplete="new-password"/>
            <span class="pass-toggle" onclick="togglePass('reg-password',this)"><i class="fas fa-eye"></i></span>
          </div>
          <div class="auth-err" id="err-reg-password">Min 6 characters</div>
        </div>
        <div class="auth-input-group">
          <label>Confirm Password</label>
          <div class="pass-wrap">
            <input type="password" class="auth-input" id="reg-confirm" placeholder="Repeat password"/>
            <span class="pass-toggle" onclick="togglePass('reg-confirm',this)"><i class="fas fa-eye"></i></span>
          </div>
          <div class="auth-err" id="err-reg-confirm">Passwords don't match</div>
        </div>
        <button class="auth-submit" id="register-btn" onclick="submitRegister()"><i class="fas fa-user-plus" style="margin-right:.4rem"></i>Create Account</button>
        <div class="auth-switch">Already have an account? <a onclick="switchAuthTab('login')">Sign in →</a></div>
      </div>

    </div>
  </div>`;

  document.body.appendChild(overlay);
  overlay.addEventListener('click', e => { if(e.target === overlay) overlay.remove(); });
  // focus first field
  setTimeout(() => document.getElementById(tab==='login'?'login-email':'reg-first')?.focus(), 100);
}

function switchAuthTab(tab){
  document.getElementById('tab-login').classList.toggle('active', tab==='login');
  document.getElementById('tab-register').classList.toggle('active', tab==='register');
  document.getElementById('panel-login').classList.toggle('active', tab==='login');
  document.getElementById('panel-register').classList.toggle('active', tab==='register');
}

function togglePass(id, btn){
  const el = document.getElementById(id);
  if(!el) return;
  el.type = el.type==='password' ? 'text' : 'password';
  btn.innerHTML = el.type==='password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
}

function submitLogin(){
  const email = document.getElementById('login-email').value.trim();
  const pwd   = document.getElementById('login-password').value;
  let ok = true;
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ document.getElementById('login-email').classList.add('err'); document.getElementById('err-login-email').classList.add('show'); ok=false; } else { document.getElementById('login-email').classList.remove('err'); document.getElementById('err-login-email').classList.remove('show'); }
  if(!pwd){ document.getElementById('login-password').classList.add('err'); document.getElementById('err-login-password').classList.add('show'); ok=false; } else { document.getElementById('login-password').classList.remove('err'); document.getElementById('err-login-password').classList.remove('show'); }
  if(!ok) return;

  const btn = document.getElementById('login-btn');
  btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in…';
  setTimeout(() => {
    const res = Auth.login(email, pwd);
    if(res.ok){
      document.getElementById('auth-modal-overlay')?.remove();
      initAuthUI();
      window.dispatchEvent(new Event('wishlist:updated'));
      if(typeof showToast === 'function') showToast(`Welcome back, ${res.user.firstName}! 👋`);
    } else {
      const el = document.getElementById('login-global-err');
      el.textContent = res.msg; el.classList.add('show');
      btn.disabled=false; btn.innerHTML='<i class="fas fa-sign-in-alt" style="margin-right:.4rem"></i>Sign In';
    }
  }, 600);
}

function submitRegister(){
  const first = document.getElementById('reg-first').value.trim();
  const last  = document.getElementById('reg-last').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const phone = document.getElementById('reg-phone').value.trim();
  const pwd   = document.getElementById('reg-password').value;
  const conf  = document.getElementById('reg-confirm').value;
  let ok = true;

  const f=(id,errId,test)=>{ const el=document.getElementById(id); if(!test(el.value)){ el.classList.add('err'); document.getElementById(errId).classList.add('show'); ok=false; }else{ el.classList.remove('err'); document.getElementById(errId).classList.remove('show'); } };
  f('reg-first','err-reg-first',v=>v.trim().length>0);
  f('reg-last','err-reg-last',v=>v.trim().length>0);
  f('reg-email','err-reg-email',v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
  f('reg-password','err-reg-password',v=>v.length>=6);
  f('reg-confirm','err-reg-confirm',v=>v===pwd);
  if(!ok) return;

  const btn = document.getElementById('register-btn');
  btn.disabled=true; btn.innerHTML='<i class="fas fa-spinner fa-spin"></i> Creating account…';
  setTimeout(() => {
    const res = Auth.register({ firstName:first, lastName:last, email, password:pwd, phone });
    if(res.ok){
      document.getElementById('auth-modal-overlay')?.remove();
      initAuthUI();
      if(typeof showToast === 'function') showToast(`Account created! Welcome, ${res.user.firstName}! 🎉`);
    } else {
      const el = document.getElementById('register-global-err');
      el.textContent = res.msg; el.classList.add('show');
      btn.disabled=false; btn.innerHTML='<i class="fas fa-user-plus" style="margin-right:.4rem"></i>Create Account';
    }
  }, 700);
}

// Listen for auth changes to refresh UI on all pages
window.addEventListener('auth:changed', initAuthUI);
