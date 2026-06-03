import { PRODUCTS } from "../Data/product.js";
import { Cart } from "../Data/cart.js";
      let S = {
        category: "all",
        maxPrice: 200,
        ratings: [],
        tag: null,
        search: "",
        sort: "default",
        view: "grid",
        page: 1,
        perPage: 8,
        modalProduct: null,
        modalQty: 1,
        d_category: "all",
        d_maxPrice: 200,
        d_ratings: [],
        d_tag: null,
      };

      /* ── FILTER ── */
      function filtered() {
        let list = [...PRODUCTS];
        if (S.category !== "all")
          list = list.filter((p) => p.cat === S.category);
        list = list.filter((p) => p.price <= S.maxPrice);
        if (S.ratings.length)
          list = list.filter((p) => S.ratings.some((r) => p.rating >= r));
        if (S.tag) list = list.filter((p) => p.tags.includes(S.tag));
        if (S.search.trim()) {
          const q = S.search.trim().toLowerCase();
          list = list.filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.cat.includes(q) ||
              p.desc.toLowerCase().includes(q),
          );
        }
        if (S.sort === "price-asc") list.sort((a, b) => a.price - b.price);
        if (S.sort === "price-desc") list.sort((a, b) => b.price - a.price);
        if (S.sort === "rating") list.sort((a, b) => b.rating - a.rating);
        if (S.sort === "newest")
          list.sort(
            (a, b) => (b.badge === "new" ? 1 : 0) - (a.badge === "new" ? 1 : 0),
          );
        if (S.sort === "name-asc")
          list.sort((a, b) => a.name.localeCompare(b.name));
        return list;
      }
      function starsHTML(r) {
        return [1, 2, 3, 4, 5]
          .map(
            (i) =>
              `<span style="color:${i <= Math.round(r) ? "#f5a623" : "#ddd"}">★</span>`,
          )
          .join("");
      }
      function badgeHTML(b) {
        if (!b) return "";
        const m = { new: "badge-new", sale: "badge-sale", hot: "badge-hot" };
        return `<span class="product-badge ${m[b]}">${b}</span>`;
      }
      function disc(p, o) {
        return o ? Math.round((1 - p / o) * 100) : null;
      }

      /* ── RENDER GRID ── */
      function render() {
        const list = filtered();
        document.getElementById("result-count").textContent = list.length;
        document.querySelector(".count1").textContent = list.length;
        const page = list.slice((S.page - 1) * S.perPage, S.page * S.perPage);
        const grid = document.getElementById("product-grid");
        grid.className =
          "product-grid" + (S.view === "list" ? " list-view" : "");
        if (!page.length) {
          grid.innerHTML = `<div class="no-results"><i class="fas fa-box-open"></i><h3>No products found</h3><p>Try adjusting your filters or search term.</p></div>`;
          renderPagination(0);
          renderActiveFilters();
          return;
        }
        grid.innerHTML = page
          .map((p, i) => {
            const d = disc(p.price, p.original);
            const inWish = Wishlist.has(p.id);
            return `<div class="product-card" style="animation-delay:${i * 0.05}s">
        <div class="product-img">
          <img src="${p.img}" alt="${p.name}" loading="lazy"/>
          ${badgeHTML(p.badge)}
          <button class="product-wishlist ${inWish ? "liked" : ""}" onclick="toggleWish(${p.id},event)" title="${inWish ? "Remove from wishlist" : "Add to wishlist"}"><i class="fa${inWish ? "s" : "r"} fa-heart"></i></button>
        </div>
        <div class="product-info">
          <p class="product-category">${p.cat}</p>
          <h3 class="product-name">${p.name}</h3>
          <div class="product-rating"><span class="stars">${starsHTML(p.rating)}</span><span>${p.rating} (${p.reviews})</span></div>
          <div class="product-price">
            <span class="price-current">$${p.price.toFixed(2)}</span>
            ${p.original ? `<span class="price-original">$${p.original.toFixed(2)}</span>` : ""}
            ${d ? `<span class="price-discount">-${d}%</span>` : ""}
          </div>
        </div>
        <div class="product-actions">
          <button class="btn-cart" onclick="addToCart(${p.id})"><i class="fas fa-shopping-cart"></i> Add to Cart</button>
          <button class="btn-quick" onclick="openModal(${p.id})" title="Quick view"><i class="fas fa-eye"></i></button>
        </div>
      </div>`;
          })
          .join("");
        renderPagination(list.length);
        renderActiveFilters();
        updateWishlistBadge();
      }

      function renderPagination(total) {
        const pages = Math.ceil(total / S.perPage),
          pg = document.getElementById("pagination");
        if (pages <= 1) {
          pg.innerHTML = "";
          return;
        }
        let h = `<button class="page-btn" onclick="goPage(${S.page - 1})" ${S.page === 1 ? "disabled" : ""}><i class="fas fa-chevron-left"></i></button>`;
        for (let i = 1; i <= pages; i++)
          h += `<button class="page-btn ${i === S.page ? "active" : ""}" onclick="goPage(${i})">${i}</button>`;
        h += `<button class="page-btn" onclick="goPage(${S.page + 1})" ${S.page === pages ? "disabled" : ""}><i class="fas fa-chevron-right"></i></button>`;
        pg.innerHTML = h;
      }

      function renderActiveFilters() {
        const af = document.getElementById("active-filters"),
          chips = [];
        if (S.category !== "all")
          chips.push({ label: "Category: " + S.category, key: "category" });
        if (S.maxPrice < 500)
          chips.push({ label: "Max $" + S.maxPrice, key: "price" });
        if (S.tag) chips.push({ label: "Tag: " + S.tag, key: "tag" });
        if (S.search) chips.push({ label: `"${S.search}"`, key: "search" });
        if (S.ratings.length)
          chips.push({
            label: "Rating " + Math.min(...S.ratings) + "★+",
            key: "rating",
          });
        if (!chips.length) {
          af.style.display = "none";
          return;
        }
        af.style.display = "flex";
        af.innerHTML =
          `<span class="active-filters-label">Active:</span>` +
          chips
            .map(
              (c) =>
                `<span class="active-filter-tag">${c.label} <i class="fas fa-times" onclick="removeFilter('${c.key}')"></i></span>`,
            )
            .join("");
      }

      /* ── ACTIONS ── */
      function goPage(p) {
        S.page = p;
        render();
        window.scrollTo({ top: 250, behavior: "smooth" });
      }

      function addToCart(id) {
        const p = PRODUCTS.find((x) => x.id === id);
        Cart.add(p, 1);
        showToast(
          `<i class="fas fa-shopping-cart" style="color:#5cd68d;margin-right:.3rem"></i> <b>${p.name}</b> added to cart!`,
        );
      }

      function toggleWish(id, e) {
        e.stopPropagation();
        if (!Auth.current()) {
          showToast(
            '<i class="fas fa-exclamation-circle" style="color:#f5a623"></i> Sign in to save to wishlist',
          );
          openAuthModal();
          return;
        }
        const added = Wishlist.toggle(id);
        const p = PRODUCTS.find((x) => x.id === id);
        showToast(
          added
            ? `<i class="fas fa-heart" style="color:#e03e3e"></i> <b>${p.name}</b> added to wishlist!`
            : `Removed from wishlist`,
        );
        render();
      }

      function updateWishlistBadge() {
        const count = Wishlist.items().length;
        const badge = document.getElementById("wishlist-count");
        if (badge) {
          badge.textContent = count;
          badge.classList.toggle("show", count > 0);
        }
      }

      function openModal(id) {
        const p = PRODUCTS.find((x) => x.id === id);
        S.modalProduct = p;
        S.modalQty = 1;
        document.getElementById("modal-img").src = p.img;
        document.getElementById("modal-cat").textContent = p.cat;
        document.getElementById("modal-name").textContent = p.name;
        document.getElementById("modal-desc").textContent = p.desc;
        document.getElementById("modal-price").textContent =
          "$" + p.price.toFixed(2);
        document.getElementById("modal-original").textContent = p.original
          ? "Was $" + p.original.toFixed(2)
          : "";
        document.getElementById("modal-rating").innerHTML =
          `<span class="stars">${starsHTML(p.rating)}</span><span style="font-size:.78rem;color:var(--clr-muted)">${p.rating} (${p.reviews} reviews)</span>`;
        document.getElementById("qty-val").textContent = 1;
        const wishBtn = document.getElementById("modal-wish-btn");
        const inWish = Wishlist.has(p.id);
        wishBtn.style.color = inWish ? "#e03e3e" : "var(--clr-muted)";
        wishBtn.title = inWish ? "Remove from wishlist" : "Add to wishlist";
        document.getElementById("modal-overlay").classList.add("open");
        document.body.style.overflow = "hidden";
      }
      function closeModal() {
        document.getElementById("modal-overlay").classList.remove("open");
        document.body.style.overflow = "";
      }
      function changeQty(d) {
        S.modalQty = Math.max(1, S.modalQty + d);
        document.getElementById("qty-val").textContent = S.modalQty;
      }
      function addToCartFromModal() {
        Cart.add(S.modalProduct, S.modalQty);
        showToast(
          `<i class="fas fa-shopping-cart" style="color:#5cd68d"></i> Added ${S.modalQty}× to cart!`,
        );
        closeModal();
      }
      function wishlistFromModal() {
        if (!Auth.current()) {
          showToast(
            '<i class="fas fa-exclamation-circle" style="color:#f5a623"></i> Sign in to save to wishlist',
          );
          openAuthModal();
          return;
        }
        const added = Wishlist.toggle(S.modalProduct.id);
        const btn = document.getElementById("modal-wish-btn");
        btn.style.color = added ? "#e03e3e" : "var(--clr-muted)";
        showToast(
          added
            ? `<i class="fas fa-heart" style="color:#e03e3e"></i> Added to wishlist!`
            : `Removed from wishlist`,
        );
        render();
      }

      function removeFilter(key) {
        if (key === "category") {
          S.category = "all";
          syncCatUI();
        }
        if (key === "price") {
          S.maxPrice = 500;
          document.getElementById("price-range").value = 500;
          updatePriceUI();
        }
        if (key === "tag") {
          S.tag = null;
          document
            .querySelectorAll(".tag")
            .forEach((t) => t.classList.remove("active"));
        }
        if (key === "search") {
          S.search = "";
          document.getElementById("search-input").value = "";
        }
        if (key === "rating") {
          S.ratings = [];
          document
            .querySelectorAll(".rating-cb")
            .forEach((c) => (c.checked = false));
        }
        S.page = 1;
        render();
      }

      function showToast(html) {
        const t = document.getElementById("toast");
        t.querySelector("span").innerHTML = html;
        t.classList.add("show");
        clearTimeout(t._t);
        t._t = setTimeout(() => t.classList.remove("show"), 2800);
      }

      function syncCatUI() {
        document
          .querySelectorAll("#cat-list a")
          .forEach((a) =>
            a.classList.toggle("active", a.dataset.cat === S.category),
          );
        document
          .querySelectorAll("#mobile-filter-bar .filter-pill[data-cat]")
          .forEach((b) =>
            b.classList.toggle("active", b.dataset.cat === S.category),
          );
      }
      function updatePriceUI() {
        const v = parseInt(document.getElementById("price-range").value);
        document.getElementById("price-val").textContent = v;
        document
          .getElementById("price-range")
          .style.setProperty("--pct", (v / 500) * 100 + "%");
      }

      
      /* ── CART PANEL ── */
      function renderCartPanel() {
        const items = Cart.items(),
          body = document.getElementById("cart-panel-body"),
          foot = document.getElementById("cart-panel-foot");
        if (!items.length) {
          body.innerHTML = `<div class="cart-empty-msg"><i class="fas fa-shopping-cart"></i><p style="font-size:.9rem;font-weight:600;color:var(--clr-text);margin-bottom:.3rem">Your cart is empty</p><p style="font-size:.82rem">Add something from the shop!</p></div>`;
          foot.innerHTML = "";
          return;
        }
        body.innerHTML = items
          .map(
            (item) => `
      <div class="cart-item">
        <img class="cart-item-img" src="${item.img}" alt="${item.name}" onerror="this.style.display='none'"/>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
          <div class="cart-item-controls">
            <button class="cart-qty-btn" onclick="cartSetQty(${item.id},${item.qty - 1})">−</button>
            <span class="cart-qty-num">${item.qty}</span>
            <button class="cart-qty-btn" onclick="cartSetQty(${item.id},${item.qty + 1})">+</button>
            <button class="cart-item-remove" onclick="cartRemove(${item.id})"><i class="fas fa-trash"></i></button>
          </div>
        </div>
      </div>`,
          )
          .join("");
        const sub = Cart.totalPrice(),
          ship = sub >= 50 ? 0 : 5.99,
          total = sub + ship;
        foot.innerHTML = `<div class="cart-totals">
      <div class="cart-total-row"><span>Subtotal</span><span>$${sub.toFixed(2)}</span></div>
      <div class="cart-total-row"><span>Shipping</span><span>${ship === 0 ? '<span style="color:var(--clr-accent2);font-weight:600">FREE</span>' : "$" + ship.toFixed(2)}</span></div>
      <div class="cart-total-row grand"><span>Total</span><span>$${total.toFixed(2)}</span></div>
    </div>
    <a href="checkout.html" class="btn-checkout"><i class="fas fa-lock" style="margin-right:.4rem;font-size:.8rem"></i>Proceed to Checkout</a>
    <button class="btn-continue" onclick="closeCartPanel()">Continue Shopping</button>`;
      }
      
      function openCartPanel() {
        renderCartPanel();
        document.getElementById("cart-panel-overlay").classList.add("open");
        document.body.style.overflow = "hidden";
      }
      function closeCartPanel() {
        document.getElementById("cart-panel-overlay").classList.remove("open");
        document.body.style.overflow = "";
      }
      function cartSetQty(id, qty) {
        Cart.setQty(id, qty);
        renderCartPanel();
      }
      function cartRemove(id) {
        Cart.remove(id);
        renderCartPanel();
      }
      window.addEventListener("cart:updated", () => {
        if (
          document
            .getElementById("cart-panel-overlay")
            .classList.contains("open")
        )
          renderCartPanel();
      });
      window.addEventListener("wishlist:updated", () => {
        updateWishlistBadge();
        render();
      });
      window.cartSetQty = cartSetQty;
      window.cartRemove = cartRemove;
      /* ── SIDEBAR ── */
      document.querySelectorAll("#cat-list a").forEach((a) =>
        a.addEventListener("click", (e) => {
          e.preventDefault();
          S.category = a.dataset.cat;
          S.page = 1;
          syncCatUI();
          render();
        }),
      );
      document
        .getElementById("price-range")
        .addEventListener("input", function () {
          S.maxPrice = parseInt(this.value);
          S.page = 1;
          updatePriceUI();
          render();
        });
      document.querySelectorAll(".rating-cb").forEach((cb) =>
        cb.addEventListener("change", () => {
          S.ratings = [...document.querySelectorAll(".rating-cb:checked")].map(
            (c) => parseFloat(c.value),
          );
          S.page = 1;
          render();
        }),
      );
      document.querySelectorAll("#tag-cloud .tag").forEach((t) =>
        t.addEventListener("click", () => {
          const a = t.classList.contains("active");
          document
            .querySelectorAll("#tag-cloud .tag")
            .forEach((x) => x.classList.remove("active"));
          S.tag = a ? null : t.dataset.tag;
          if (!a) t.classList.add("active");
          S.page = 1;
          render();
        }),
      );
      document
        .getElementById("clear-filters")
        .addEventListener("click", resetAll);

      /* ── TOOLBAR ── */
      let debounce;
      document
        .getElementById("search-input")
        .addEventListener("input", function () {
          clearTimeout(debounce);
          debounce = setTimeout(() => {
            S.search = this.value;
            S.page = 1;
            render();
          }, 300);
        });
      // header search icon focuses toolbar search
      document
        .getElementById("search-header-icon")
        .addEventListener("click", () => {
          document.getElementById("search-input").focus();
          window.scrollTo({ top: 300, behavior: "smooth" });
        });
      document
        .getElementById("sort-select")
        .addEventListener("change", function () {
          S.sort = this.value;
          S.page = 1;
          render();
        });
      document.getElementById("grid-btn").addEventListener("click", () => {
        S.view = "grid";
        document.getElementById("grid-btn").classList.add("active");
        document.getElementById("list-btn").classList.remove("active");
        render();
      });
      document.getElementById("list-btn").addEventListener("click", () => {
        S.view = "list";
        document.getElementById("list-btn").classList.add("active");
        document.getElementById("grid-btn").classList.remove("active");
        render();
      });
      document
        .querySelectorAll("#mobile-filter-bar .filter-pill[data-cat]")
        .forEach((btn) =>
          btn.addEventListener("click", () => {
            S.category = btn.dataset.cat;
            S.page = 1;
            syncCatUI();
            render();
          }),
        );

      /* ── DRAWER ── */
      function openDrawer() {
        S.d_category = S.category;
        S.d_maxPrice = S.maxPrice;
        S.d_ratings = [...S.ratings];
        S.d_tag = S.tag;
        document
          .querySelectorAll("#drawer-cats .filter-pill")
          .forEach((b) =>
            b.classList.toggle("active", b.dataset.cat === S.d_category),
          );
        document.getElementById("drawer-price-range").value = S.d_maxPrice;
        document.getElementById("drawer-price-val").textContent = S.d_maxPrice;
        updateDrawerPriceUI();
        document
          .querySelectorAll(".drawer-rating-cb")
          .forEach(
            (c) => (c.checked = S.d_ratings.includes(parseFloat(c.value))),
          );
        document
          .querySelectorAll("#drawer-tags .tag")
          .forEach((t) =>
            t.classList.toggle("active", t.dataset.tag === S.d_tag),
          );
        document.getElementById("filter-drawer").classList.add("open");
        document.body.style.overflow = "hidden";
      }
      function closeDrawer() {
        document.getElementById("filter-drawer").classList.remove("open");
        document.body.style.overflow = "";
      }
      function updateDrawerPriceUI() {
        const v = parseInt(document.getElementById("drawer-price-range").value);
        document.getElementById("drawer-price-val").textContent = v;
        document
          .getElementById("drawer-price-range")
          .style.setProperty("--pct", (v / 500) * 100 + "%");
      }
      document
        .getElementById("open-drawer-btn")
        .addEventListener("click", openDrawer);
      document
        .getElementById("drawer-close")
        .addEventListener("click", closeDrawer);
      document
        .getElementById("drawer-backdrop")
        .addEventListener("click", closeDrawer);
      document.querySelectorAll("#drawer-cats .filter-pill").forEach((btn) =>
        btn.addEventListener("click", () => {
          S.d_category = btn.dataset.cat;
          document
            .querySelectorAll("#drawer-cats .filter-pill")
            .forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
        }),
      );
      document
        .getElementById("drawer-price-range")
        .addEventListener("input", function () {
          S.d_maxPrice = parseInt(this.value);
          updateDrawerPriceUI();
        });
      document.querySelectorAll(".drawer-rating-cb").forEach((cb) =>
        cb.addEventListener("change", () => {
          S.d_ratings = [
            ...document.querySelectorAll(".drawer-rating-cb:checked"),
          ].map((c) => parseFloat(c.value));
        }),
      );
      document.querySelectorAll("#drawer-tags .tag").forEach((t) =>
        t.addEventListener("click", () => {
          const a = t.classList.contains("active");
          document
            .querySelectorAll("#drawer-tags .tag")
            .forEach((x) => x.classList.remove("active"));
          S.d_tag = a ? null : t.dataset.tag;
          if (!a) t.classList.add("active");
        }),
      );
      document.getElementById("drawer-apply").addEventListener("click", () => {
        S.category = S.d_category;
        S.maxPrice = S.d_maxPrice;
        S.ratings = [...S.d_ratings];
        S.tag = S.d_tag;
        document.getElementById("price-range").value = S.maxPrice;
        updatePriceUI();
        document
          .querySelectorAll(".rating-cb")
          .forEach(
            (c) => (c.checked = S.ratings.includes(parseFloat(c.value))),
          );
        document
          .querySelectorAll("#tag-cloud .tag")
          .forEach((t) =>
            t.classList.toggle("active", t.dataset.tag === S.tag),
          );
        syncCatUI();
        S.page = 1;
        render();
        closeDrawer();
      });
      document.getElementById("drawer-reset").addEventListener("click", () => {
        S.d_category = "all";
        S.d_maxPrice = 500;
        S.d_ratings = [];
        S.d_tag = null;
        document
          .querySelectorAll("#drawer-cats .filter-pill")
          .forEach((b) =>
            b.classList.toggle("active", b.dataset.cat === "all"),
          );
        document.getElementById("drawer-price-range").value = 500;
        updateDrawerPriceUI();
        document
          .querySelectorAll(".drawer-rating-cb")
          .forEach((c) => (c.checked = false));
        document
          .querySelectorAll("#drawer-tags .tag")
          .forEach((t) => t.classList.remove("active"));
      });

      /* ── MOBILE NAV ── */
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
      document
        .getElementById("modal-overlay")
        .addEventListener("click", function (e) {
          if (e.target === this) closeModal();
        });
      document
        .getElementById("cart-icon-btn")
        .addEventListener("click", openCartPanel);
      document
        .getElementById("cart-panel-close")
        .addEventListener("click", closeCartPanel);
      document
        .getElementById("cart-panel-backdrop")
        .addEventListener("click", closeCartPanel);
      document
        .getElementById("wishlist-header-btn")
        .addEventListener("click", () => {
          if (!Auth.current()) {
            openAuthModal();
            return;
          }
          window.location.href = "account.html#wishlist";
        });

      function resetAll() {
        S.category = "all";
        S.maxPrice = 500;
        S.ratings = [];
        S.tag = null;
        S.search = "";
        S.sort = "default";
        S.page = 1;
        document.getElementById("price-range").value = 500;
        updatePriceUI();
        document.getElementById("search-input").value = "";
        document.getElementById("sort-select").value = "default";
        document
          .querySelectorAll(".rating-cb")
          .forEach((c) => (c.checked = false));
        document
          .querySelectorAll("#tag-cloud .tag")
          .forEach((t) => t.classList.remove("active"));
        syncCatUI();
        render();
      }

      /* ── INIT ── */
      updatePriceUI();
      syncCatUI();
      render();
      initAuthUI();
      updateWishlistBadge();

      // Attach functions to global scope
window.toggleWish = toggleWish;
window.addToCart = addToCart;
window.openModal = openModal;
window.closeModal = closeModal;
window.changeQty = changeQty;
window.addToCartFromModal = addToCartFromModal;
window.wishlistFromModal = wishlistFromModal;
window.removeFilter = removeFilter;
window.showToast = showToast;
window.goPage = goPage;
window.closeCartPanel = closeCartPanel;
window.showPanel = showPanel;
window.doLogout = doLogout;
window.confirmDelete = confirmDelete;
window.openAuthModal = openAuthModal; // ensure this exists