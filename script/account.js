      import { Cart } from "../Data/cart.js";
      import { PRODUCTS } from "../Data/product.js";
      /* ══════ PRODUCT CATALOGUE (same as shop) ══════ */
      

      /* ══════ SETTINGS DEFAULTS ══════ */
      const DEFAULT_SETTINGS = {
        orderUpdates: true,
        promoEmails: false,
        wishlistAlerts: true,
        newsletterSub: false,
        publicProfile: false,
        shareActivity: false,
      };

      /* ══════ INIT ══════ */
      document.addEventListener("DOMContentLoaded", () => {
        initAuthUI();
        const user = Auth.current();
        if (user) {
          showLoggedIn(user);
        } else {
          document.getElementById("not-logged-screen").style.display = "block";
        }
        // check hash for deep link
        const hash = window.location.hash.replace("#", "");
        if (
          hash &&
          [
            "overview",
            "orders",
            "wishlist",
            "profile",
            "addresses",
            "settings",
          ].includes(hash)
        ) {
          if (user) showPanel(hash);
        }
        // mobile nav
        document
          .getElementById("mobile-menu-btn")
          .addEventListener("click", () => {
            document.getElementById("mobile-nav").classList.add("open");
            document.body.style.overflow = "hidden";
          });
        document
          .getElementById("mobile-nav-close")
          .addEventListener("click", () => {
            document.getElementById("mobile-nav").classList.remove("open");
            document.body.style.overflow = "";
          });
        document
          .getElementById("mobile-nav-backdrop")
          .addEventListener("click", () => {
            document.getElementById("mobile-nav").classList.remove("open");
            document.body.style.overflow = "";
          });
      });

      window.addEventListener("auth:changed", () => {
        const user = Auth.current();
        if (user) {
          showLoggedIn(user);
        } else {
          document.getElementById("logged-in-content").style.display = "none";
          document.getElementById("not-logged-screen").style.display = "block";
        }
        initAuthUI();
      });
      window.addEventListener("wishlist:updated", () => {
        renderWishlist();
        updateBannerMeta();
      });

      function showLoggedIn(user) {
        document.getElementById("not-logged-screen").style.display = "none";
        document.getElementById("logged-in-content").style.display = "block";
        // banner
        document.getElementById("banner-avatar").textContent =
          user.firstName[0].toUpperCase();
        document.getElementById("banner-name").textContent =
          `${user.firstName} ${user.lastName}`;
        document.getElementById("banner-email").textContent = user.email;
        updateBannerMeta();
        loadProfileForm();
        renderOverview();
        renderOrders();
        renderWishlist();
        renderAddresses();
        renderSettings();
      }

      function updateBannerMeta() {
        const user = Auth.current();
        if (!user) return;
        const joined = new Date(user.createdAt).toLocaleDateString("en-GB", {
          month: "long",
          year: "numeric",
        });
        const wishCount = Wishlist.items().length;
        const orderCount = Orders.all().length;
        document.getElementById("banner-meta").innerHTML = `
      <span class="banner-stat"><i class="fas fa-calendar-alt"></i> Joined <strong>${joined}</strong></span>
      <span class="banner-stat"><i class="fas fa-box"></i> <strong>${orderCount}</strong> Orders</span>
      <span class="banner-stat"><i class="fas fa-heart"></i> <strong>${wishCount}</strong> Wishlist</span>`;
      }

      /* ══════ PANEL SWITCHING ══════ */
      function showPanel(id) {
        document
          .querySelectorAll(".account-panel")
          .forEach((p) => p.classList.remove("active"));
        document
          .querySelectorAll(".sidebar-nav-item")
          .forEach((n) => n.classList.remove("active"));
        document
          .querySelectorAll(".mob-tab")
          .forEach((t) => t.classList.remove("active"));
        document.getElementById("panel-" + id).classList.add("active");
        document.querySelectorAll(".sidebar-nav-item").forEach((n) => {
          if (
            n.textContent.toLowerCase().includes(id) ||
            n.onclick?.toString().includes(id)
          )
            n.classList.add("active");
        });
        document.querySelectorAll(".mob-tab").forEach((t) => {
          if (t.onclick?.toString().includes(id)) t.classList.add("active");
        });
        window.location.hash = id;
      }

      /* ══════ OVERVIEW ══════ */
      function renderOverview() {
        const user = Auth.current();
        const orders = Orders.all();
        const wishCount = Wishlist.items().length;
        const spent = orders.reduce((s, o) => s + (o.total || 0), 0);
        document.getElementById("stats-row").innerHTML = `
      <div class="stat-card"><div class="stat-icon" style="background:#fff0e8;color:var(--clr-accent)"><i class="fas fa-box"></i></div><strong>${orders.length}</strong><span>Total Orders</span></div>
      <div class="stat-card"><div class="stat-icon" style="background:#fff0f0;color:#e03e3e"><i class="fas fa-heart"></i></div><strong>${wishCount}</strong><span>Wishlist Items</span></div>
      <div class="stat-card"><div class="stat-icon" style="background:#e8f5f0;color:var(--clr-accent2)"><i class="fas fa-dollar-sign"></i></div><strong>$${spent.toFixed(0)}</strong><span>Total Spent</span></div>`;
        const activity = document.getElementById("recent-activity");
        if (!orders.length) {
          activity.innerHTML = `<p style="font-size:.85rem;color:var(--clr-muted);padding:.5rem 0">No recent activity. <a href="shop.html" style="color:var(--clr-accent);font-weight:600">Start shopping →</a></p>`;
          return;
        }
        activity.innerHTML = orders
          .slice(0, 3)
          .map(
            (o) => `
      <div style="display:flex;align-items:center;gap:.8rem;padding:.6rem 0;border-bottom:1px solid var(--clr-border)">
        <div style="width:36px;height:36px;border-radius:8px;background:var(--clr-tag);display:flex;align-items:center;justify-content:center;flex-shrink:0;color:var(--clr-accent)"><i class="fas fa-shopping-bag"></i></div>
        <div style="flex:1;min-width:0">
          <div style="font-size:.83rem;font-weight:600">${o.ref}</div>
          <div style="font-size:.75rem;color:var(--clr-muted)">${o.items.length} item${o.items.length !== 1 ? "s" : ""} · $${o.total?.toFixed(2) || "—"}</div>
        </div>
        <span class="order-status status-${o.status}">${o.status}</span>
      </div>`,
          )
          .join("");
      }

      /* ══════ ORDERS ══════ */
      function renderOrders() {
        const orders = Orders.all();
        const el = document.getElementById("orders-list");
        if (!orders.length) {
          el.innerHTML = `<div class="empty-panel"><i class="fas fa-box-open"></i><h3>No orders yet</h3><p>Your order history will appear here once you make a purchase.</p><a href="shop.html"><i class="fas fa-shopping-bag"></i> Start Shopping</a></div>`;
          return;
        }
        el.innerHTML = orders
          .map(
            (o) => `
      <div class="order-card">
        <div class="order-head">
          <div><div class="order-ref">${o.ref}</div><div class="order-date">${new Date(o.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</div></div>
          <span class="order-status status-${o.status}">${o.status}</span>
        </div>
        <div class="order-items">
          ${o.items
            .slice(0, 3)
            .map(
              (item) => `
            <div class="order-item-row">
              <img class="order-item-img" src="${item.img}" alt="${item.name}" onerror="this.style.display='none'"/>
              <div class="order-item-name">${item.name}</div>
              <div class="order-item-qty">×${item.qty}</div>
              <div class="order-item-price">$${(item.price * item.qty).toFixed(2)}</div>
            </div>`,
            )
            .join("")}
          ${o.items.length > 3 ? `<div style="font-size:.78rem;color:var(--clr-muted);padding:.4rem 0">+${o.items.length - 3} more item${o.items.length - 3 > 1 ? "s" : ""}</div>` : ""}
        </div>
        <div class="order-foot">
          <div class="order-total">Total: $${o.total?.toFixed(2) || "—"}</div>
          <div class="order-actions">
            <button class="btn-tiny btn-tiny-outline"><i class="fas fa-receipt" style="margin-right:.3rem"></i>Invoice</button>
            ${o.status === "delivered" ? `<button class="btn-tiny btn-tiny-primary"><i class="fas fa-redo" style="margin-right:.3rem"></i>Reorder</button>` : ""}
          </div>
        </div>
      </div>`,
          )
          .join("");
      }

      /* ══════ WISHLIST ══════ */
      function renderWishlist() {
        const ids = Wishlist.items();
        const el = document.getElementById("wishlist-grid");
        const count = document.getElementById("wishlist-panel-count");
        count.textContent = ids.length
          ? `(${ids.length} item${ids.length !== 1 ? "s" : ""})`
          : "";
        if (!ids.length) {
          el.innerHTML = `<div class="empty-panel" style="grid-column:1/-1"><i class="fas fa-heart"></i><h3>Your wishlist is empty</h3><p>Tap the heart icon on any product to save it here.</p><a href="shop.html"><i class="fas fa-shopping-bag"></i> Discover Products</a></div>`;
          return;
        }
        const products = ids
          .map((id) => PRODUCTS.find((p) => p.id === id))
          .filter(Boolean);
        el.innerHTML = products
          .map(
            (p, i) => `
      <div class="wish-card" style="animation-delay:${i * 0.06}s">
        <div class="wish-img">
          <img src="${p.img}" alt="${p.name}" loading="lazy"/>
          <button class="wish-remove" onclick="removeWish(${p.id})" title="Remove from wishlist"><i class="fas fa-times"></i></button>
        </div>
        <div class="wish-info">
          <div class="wish-cat">${p.cat}</div>
          <div class="wish-name">${p.name}</div>
          <div class="wish-price">$${p.price.toFixed(2)}${p.original ? `<span class="orig">$${p.original.toFixed(2)}</span>` : ""}</div>
          <button class="btn-wish-cart" onclick="addWishToCart(${p.id})"><i class="fas fa-shopping-cart"></i> Add to Cart</button>
        </div>
      </div>`,
          )
          .join("");
      }

      function removeWish(id) {
        Wishlist.remove(id);
        renderWishlist();
        updateBannerMeta();
        showToast("Removed from wishlist");
      }

      function addWishToCart(id) {
        const p = PRODUCTS.find((x) => x.id === id);
        if (p) {
          Cart.add(p, 1);
          showToast(
            `<i class="fas fa-shopping-cart" style="color:#5cd68d"></i> ${p.name} added to cart!`,
          );
        }
      }

      /* ══════ PROFILE ══════ */
      function loadProfileForm() {
        const user = Auth.current();
        if (!user) return;
        document.getElementById("prof-first").value = user.firstName || "";
        document.getElementById("prof-last").value = user.lastName || "";
        document.getElementById("prof-email").value = user.email || "";
        document.getElementById("prof-phone").value = user.phone || "";
        document.getElementById("prof-dob").value = user.dob || "";
        document.getElementById("prof-gender").value = user.gender || "";
      }

      function saveProfile() {
        const user = Auth.current();
        if (!user) return;
        const res = Auth.updateProfile({
          id: user.id,
          firstName: document.getElementById("prof-first").value.trim(),
          lastName: document.getElementById("prof-last").value.trim(),
          email: document.getElementById("prof-email").value.trim(),
          phone: document.getElementById("prof-phone").value.trim(),
          dob: document.getElementById("prof-dob").value,
          gender: document.getElementById("prof-gender").value,
        });
        if (res.ok) {
          showToast(
            '<i class="fas fa-check" style="color:#5cd68d"></i> Profile updated!',
          );
          showLoggedIn(res.user);
        } else showToast(res.msg);
      }

      function togglePwd(id, btn) {
        const el = document.getElementById(id);
        el.type = el.type === "password" ? "text" : "password";
        btn.innerHTML =
          el.type === "password"
            ? '<i class="fas fa-eye"></i>'
            : '<i class="fas fa-eye-slash"></i>';
      }

      function changePassword() {
        const user = Auth.current();
        if (!user) return;
        const cur = document.getElementById("pwd-current").value;
        const nw = document.getElementById("pwd-new").value;
        const conf = document.getElementById("pwd-confirm").value;
        const errEl = document.getElementById("pwd-err");
        if (!cur || !nw || !conf) {
          errEl.textContent = "Please fill in all password fields.";
          errEl.style.display = "block";
          return;
        }
        if (nw.length < 6) {
          errEl.textContent = "New password must be at least 6 characters.";
          errEl.style.display = "block";
          return;
        }
        if (nw !== conf) {
          errEl.textContent = "New passwords do not match.";
          errEl.style.display = "block";
          return;
        }
        errEl.style.display = "none";
        const res = Auth.changePassword(user.id, cur, nw);
        if (res.ok) {
          document.getElementById("pwd-current").value = "";
          document.getElementById("pwd-new").value = "";
          document.getElementById("pwd-confirm").value = "";
          showToast(
            '<i class="fas fa-lock" style="color:#5cd68d"></i> Password updated successfully!',
          );
        } else {
          errEl.textContent = res.msg;
          errEl.style.display = "block";
        }
      }

      /* ══════ ADDRESSES ══════ */
      function renderAddresses() {
        const user = Auth.current();
        if (!user) return;
        const addresses = user.addresses || [
          {
            id: 1,
            name: `${user.firstName} ${user.lastName}`,
            line1: "123 Main Street",
            line2: "Lagos, Rivers State",
            country: "Nigeria",
            default: true,
          },
        ];
        const el = document.getElementById("address-grid");
        el.innerHTML =
          addresses
            .map(
              (a) => `
      <div class="address-card ${a.default ? "default" : ""}">
        ${a.default ? '<span class="address-default-badge">Default</span>' : ""}
        <div class="address-name">${a.name}</div>
        <div class="address-text">${a.line1}<br>${a.line2}<br>${a.country}</div>
        <div class="address-actions">
          <button class="btn-tiny btn-tiny-outline"><i class="fas fa-edit" style="margin-right:.3rem"></i>Edit</button>
          ${!a.default ? `<button class="btn-tiny btn-tiny-outline">Set Default</button>` : ""}
        </div>
      </div>`,
            )
            .join("") +
          `
      <div class="add-address-card" onclick="showToast('Address form coming soon!')">
        <i class="fas fa-plus-circle"></i>
        <span>Add New Address</span>
      </div>`;
      }

      /* ══════ SETTINGS ══════ */
      function renderSettings() {
        const user = Auth.current();
        if (!user) return;
        const s = user.settings || DEFAULT_SETTINGS;
        const notif = [
          {
            key: "orderUpdates",
            label: "Order Updates",
            sub: "Get notified about your order status",
          },
          {
            key: "promoEmails",
            label: "Promotional Emails",
            sub: "Sales, discounts and new arrivals",
          },
          {
            key: "wishlistAlerts",
            label: "Wishlist Alerts",
            sub: "Price drops on your wishlist items",
          },
          {
            key: "newsletterSub",
            label: "Newsletter",
            sub: "Weekly curated product highlights",
          },
        ];
        const priv = [
          {
            key: "publicProfile",
            label: "Public Profile",
            sub: "Allow others to see your profile",
          },
          {
            key: "shareActivity",
            label: "Share Activity",
            sub: "Share your purchases on social media",
          },
        ];
        document.getElementById("notif-settings").innerHTML = notif
          .map((n) => settingRow(n, s))
          .join("");
        document.getElementById("privacy-settings").innerHTML = priv
          .map((n) => settingRow(n, s))
          .join("");
      }

      function settingRow({ key, label, sub }, s) {
        return `<div class="settings-row">
      <div><div class="settings-label">${label}</div><div class="settings-sub">${sub}</div></div>
      <label class="toggle"><input type="checkbox" ${s[key] ? "checked" : ""} onchange="saveSetting('${key}',this.checked)"><span class="toggle-slider"></span></label>
    </div>`;
      }

      function saveSetting(key, val) {
        const user = Auth.current();
        if (!user) return;
        const s = user.settings || { ...DEFAULT_SETTINGS };
        s[key] = val;
        Auth.updateProfile({ id: user.id, settings: s });
        showToast("Setting saved");
      }

      /* ══════ MISC ══════ */
      function doLogout() {
        if (!confirm("Sign out of your account?")) return;
        Auth.logout();
        showToast("Signed out. See you soon!");
        setTimeout(() => (location.href = "index.html"), 1000);
      }

      function confirmDelete() {
        if (
          !confirm(
            "Are you absolutely sure? This will permanently delete your account and all data.",
          )
        )
          return;
        Auth.logout();
        localStorage.removeItem("shopease_users");
        showToast("Account deleted. Redirecting…");
        setTimeout(() => (location.href = "index.html"), 1500);
      }

      function showToast(html) {
        const t = document.getElementById("toast");
        document.getElementById("toast-msg").innerHTML = html;
        t.classList.add("show");
        clearTimeout(t._t);
        t._t = setTimeout(() => t.classList.remove("show"), 3000);
      }

      /* Save order from checkout (called by checkout page via shared localStorage) */
      window.addEventListener("storage", (e) => {
        if (e.key === "shopease_new_order" && e.newValue) {
          const order = JSON.parse(e.newValue);
          Orders.add(order);
          renderOrders();
          renderOverview();
          updateBannerMeta();
        }
      });
      window.showPanel = showPanel;
      window.removeWish = removeWish;
      window.addWishToCart = addWishToCart;
      window.saveProfile = saveProfile;
      window.doLogout = doLogout;
      window.confirmDelete = confirmDelete;
      window.togglePwd = togglePwd;
      window.changePassword = changePassword;
      window.saveSetting = saveSetting;
      window.showToast = showToast;
      window.renderWishlist = renderWishlist;
      window.updateBannerMeta = updateBannerMeta;
      window.renderOverview = renderOverview;
      window.renderOrders = renderOrders;