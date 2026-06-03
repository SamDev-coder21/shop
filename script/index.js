     import { Cart } from "../Data/cart.js";
     import { PRODUCTS } from "../Data/product.js";
     /* ════════ DATA ════════ */

      const TESTIMONIALS = [
        {
          name: "Jennifer Adeyemi",
          role: "Verified Buyer",
          rating: 5,
          avatar: "images/images (1).webp",
          text: "I've been shopping here for over a year. The quality is outstanding and delivery is always fast. My go-to store for everything!",
        },
        {
          name: "Marcus O.",
          role: "Loyal Customer",
          rating: 5,
          avatar: "images/images.webp",
          text: "The Fleece Hoodie is incredibly soft and warm. Sizing is perfect. Customer service helped me pick the right size — super helpful team.",
        },
        {
          name: "Amara N.",
          role: "Fashion Lover",
          rating: 4,
          avatar: "images/images (1).webp",
          text: "Absolutely love the categories selection. Got the coffee maker last month and it changed my mornings. Will definitely order again.",
        },
      ];


      let wishlist = new Set();
      let modalProduct = null,
        modalQty = 1;

      /* ════════ STARS ════════ */
      function stars(r) {
        return [1, 2, 3, 4, 5]
          .map(
            (i) =>
              `<span style="color:${i <= Math.round(r) ? "#f5a623" : "#ddd"}">★</span>`,
          )
          .join("");
      }
      function badge(b) {
        if (!b) return "";
        const m = { new: "badge-new", sale: "badge-sale", hot: "badge-hot" };
        return `<span class="product-badge ${m[b]}">${b}</span>`;
      }
      function disc(p, o) {
        return o ? Math.round((1 - p / o) * 100) : null;
      }

      /* ════════ PRODUCT CARD ════════ */
      function cardHTML(p, i = 0) {
        const d = disc(p.price, p.original);
        return `
      <div class="product-card" style="animation-delay:${i * 0.07}s">
        <div class="product-img">
          <img src="${p.img}" alt="${p.name}" loading="lazy"/>
          ${badge(p.badge)}
          <button class="product-wishlist ${wishlist.has(p.id) ? "liked" : ""}" onclick="toggleWish(${p.id},event)">
            <i class="fa${wishlist.has(p.id) ? "s" : "r"} fa-heart"></i>
          </button>
        </div>
        <div class="product-info">
          <p class="product-category">${p.cat}</p>
          <h3 class="product-name">${p.name}</h3>
          <div class="product-rating"><span class="stars">${stars(p.rating)}</span><span>${p.rating} (${p.reviews})</span></div>
          <div class="product-price">
            <span class="price-current">$${p.price.toFixed(2)}</span>
            ${p.original ? `<span class="price-original">$${p.original.toFixed(2)}</span>` : ""}
            ${d ? `<span class="price-discount">-${d}%</span>` : ""}
          </div>
        </div>
        <div class="product-actions">
          <button class="btn-cart" onclick="addToCart(${p.id})"><i class="fas fa-shopping-cart"></i> Add to Cart</button>
          <button class="btn-quick" title="Quick view" onclick="openModal(${p.id})"><i class="fas fa-eye"></i></button>
        </div>
      </div>`;
      }

      /* ════════ RENDER ════════ */
      function renderFeatured() {
        document.getElementById("featured-grid").innerHTML = PRODUCTS.map(
          (p, i) => cardHTML(p, i),
        ).join("");
      }
      function renderNew() {
        const newProds = PRODUCTS.filter(
          (p) => p.badge === "new" || p.tags.includes("new"),
        );
        document.getElementById("new-grid").innerHTML = newProds
          .map((p, i) => cardHTML(p, i))
          .join("");
      }
      function renderTestimonials() {
        document.getElementById("testi-grid").innerHTML = TESTIMONIALS.map(
          (t) => `
        <div class="testi-card">
          <div class="testi-quote">"</div>
          <p class="testi-text">${t.text}</p>
          <div class="testi-footer">
            <img class="testi-avatar" src="${t.avatar}" alt="${t.name}" loading="lazy"/>
            <div>
              <div class="testi-name">${t.name}</div>
              <div class="testi-role">${t.role}</div>
              <div class="testi-stars">${"★".repeat(t.rating)}${"☆".repeat(5 - t.rating)}</div>
            </div>
          </div>
        </div>`,
        ).join("");
      }

      /* ════════ CART / WISHLIST / MODAL ════════ */
       /* Update cart count badge on page load */
  function updateCartCount() {
    const count = Cart.totalQty();
    document.querySelectorAll('.js-cart-count').forEach(el => (el.textContent = count));
  }

  /* Call updateCartCount when page loads */
  document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    renderFeatured();
    renderNew();
    renderTestimonials();
  });

  /* Modify addToCart to use Cart.add() */
  function addToCart(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;
    Cart.add(product, 1);
    updateCartCount();
    showToast('Added to cart!');
  }
      function toggleWish(id, e) {
        e.stopPropagation();
        wishlist.has(id)
          ? (wishlist.delete(id), showToast("Removed from wishlist"))
          : (wishlist.add(id), showToast("Added to wishlist ♥"));
        renderFeatured();
        renderNew();
      }
      function openModal(id) {
        const p = PRODUCTS.find((x) => x.id === id);
        modalProduct = p;
        modalQty = 1;
        document.getElementById("modal-img").src = p.img;
        document.getElementById("modal-cat").textContent = p.cat;
        document.getElementById("modal-name").textContent = p.name;
        document.getElementById("modal-desc").textContent = p.desc;
        document.getElementById("modal-price").textContent =
          "$" + p.price.toFixed(2);
        document.getElementById("qty-val").textContent = 1;
        document.getElementById("modal-overlay").classList.add("open");
        document.body.style.overflow = "hidden";
      }
      function closeModal() {
        document.getElementById("modal-overlay").classList.remove("open");
        document.body.style.overflow = "";
      }
      function changeQty(d) {
        modalQty = Math.max(1, modalQty + d);
        document.getElementById("qty-val").textContent = modalQty;
      }
      function addToCartFromModal() {
  if (!modalProduct) return;
  Cart.add(modalProduct, modalQty);
  updateCartCount();
  showToast(`Added ${modalQty}× to cart!`);
  closeModal();
}

      function showToast(msg) {
        const t = document.getElementById("toast");
        document.getElementById("toast-msg").textContent = msg;
        t.classList.add("show");
        clearTimeout(t._t);
        t._t = setTimeout(() => t.classList.remove("show"), 2400);
      }
      window.addToCart = addToCart;
      window.toggleWish = toggleWish;
      window.openModal = openModal;
      window.closeModal = closeModal;
      window.changeQty = changeQty;
      window.addToCartFromModal = addToCartFromModal;


      
      /* ════════ NEWSLETTER ════════ */
      function handleSubscribe(e) {
        e.preventDefault();
        showToast("🎉 You're subscribed! Check your inbox.");
        e.target.reset();
      }

      /* ════════ MOBILE NAV ════════ */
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

      /* ════════ INIT ════════ */
      renderFeatured();
      renderNew();
      renderTestimonials();
window.addEventListener('DOMContentLoaded', () => {
  initAuthUI();
});