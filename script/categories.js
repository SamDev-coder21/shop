
      const CATS = [
        {
          id: "fashion",
          name: "Fashion & Apparel",
          icon: "fas fa-tshirt",
          color: "#fff4f0",
          icolor: "var(--acc)",
          desc: "Curated clothing for every style and occasion",
        },
        {
          id: "accessories",
          name: "Accessories & Home",
          icon: "fas fa-coffee",
          color: "#e8f5f0",
          icolor: "var(--acc2)",
          desc: "The little things that elevate your daily life",
        },
        {
          id: "soap",
          name: "Soap & Detergent",
          icon: "fas fa-pump-soap",
          color: "#f0e8f5",
          icolor: "#9b5ec4",
          desc: "Eco-friendly cleansing products for home and body",
        },
        {
          id: "sports",
          name: "Sports & Fitness",
          icon: "fas fa-dumbbell",
          color: "#fff8e8",
          icolor: "#e8a020",
          desc: "Gear up and push your limits",
        },
        {
          id: "electronics",
          name: "Electronics",
          icon: "fas fa-headphones",
          color: "#e8e8f5",
          icolor: "#2a4c9b",
          desc: "Premium tech accessories and audio gear",
        },
      ];
      const SE_SIZES = {
        fashion: ["XS", "S", "M", "L", "XL", "XXL"],
        sports: ["XS", "S", "M", "L", "XL"],
        accessories: [],
        soap: [],
        electronics: [],
      };
      const SE_COLORS = {
        fashion: [
          { n: "Red", c: "#e03e3e" },
          { n: "Navy", c: "#1a2f5a" },
          { n: "Black", c: "#1a1814" },
          { n: "White", c: "#f5f5f5", b: true },
          { n: "Olive", c: "#5a6632" },
          { n: "Camel", c: "#c8a060" },
        ],
        sports: [
          { n: "Black", c: "#1a1814" },
          { n: "Red", c: "#e03e3e" },
          { n: "Blue", c: "#2a4c8a" },
          { n: "Grey", c: "#888" },
        ],
        accessories: [
          { n: "Black", c: "#1a1814" },
          { n: "Brown", c: "#7a4a20" },
          { n: "Tan", c: "#c8a060" },
        ],
        soap: [
          { n: "Lavender", c: "#9b8ec4" },
          { n: "White", c: "#f5f5f5", b: true },
          { n: "Green", c: "#3a8a3a" },
        ],
        electronics: [
          { n: "Black", c: "#1a1814" },
          { n: "White", c: "#f5f5f5", b: true },
          { n: "Silver", c: "#aaa" },
        ],
      };

      let filterTag = "all",
        sortMode = "default",
        searchQ = "",
        qvP = null,
        qvQty = 1,
        qvSz = "",
        qvClr = "";

      function starsH(r) {
        return [1, 2, 3, 4, 5]
          .map(
            (i) =>
              `<span style="color:${i <= Math.round(r) ? "#f5a623" : "#ddd"};font-size:.64rem">★</span>`,
          )
          .join("");
      }
      function badgeH(b) {
        if (!b) return "";
        const m = { new: "bn", sale: "bs", hot: "bh" };
        return `<span class="pbadge ${m[b]}">${b}</span>`;
      }
      function disc(p, o) {
        return o ? Math.round((1 - p / o) * 100) : null;
      }
      function toast(msg, type = "tok") {
        const t = document.getElementById("toast");
        document.getElementById("toast-msg").textContent = msg;
        t.className = `toast ${type} show`;
        const ic = {
          tok: "fa-check-circle",
          ter: "fa-exclamation-circle",
          tinf: "fa-info-circle",
        };
        t.querySelector(".ti").className =
          `fas ${ic[type] || "fa-check-circle"} ti`;
        clearTimeout(t._t);
        t._t = setTimeout(() => t.classList.remove("show"), 2600);
      }
      function openRP(id) {
        document.getElementById(id).classList.add("open");
        document.body.style.overflow = "hidden";
      }
      function closeRP(id) {
        document.getElementById(id).classList.remove("open");
        document.body.style.overflow = "";
      }

      function applyFilters(list) {
        if (filterTag !== "all")
          list = list.filter((p) => p.tags.includes(filterTag));
        if (searchQ)
          list = list.filter(
            (p) =>
              p.name.toLowerCase().includes(searchQ) || p.cat.includes(searchQ),
          );
        if (sortMode === "price-asc") list.sort((a, b) => a.price - b.price);
        if (sortMode === "price-desc") list.sort((a, b) => b.price - a.price);
        if (sortMode === "rating") list.sort((a, b) => b.rating - a.rating);
        if (sortMode === "newest")
          list.sort(
            (a, b) => (b.badge === "new" ? 1 : 0) - (a.badge === "new" ? 1 : 0),
          );
        return list;
      }

      function cardHTML(p, i = 0) {
        const d = disc(p.price, p.original);
        const inW = SE_Wish.has(p.id);
        return `<div class="pcard" style="animation-delay:${i * 0.04}s">
    <div class="pimg"><img src="${p.img}" alt="${p.name}" loading="lazy"/>
      ${badgeH(p.badge)}
      <button class="pwish${inW ? " lkd" : ""}" onclick="toggleWish(${p.id},event)"><i class="fa${inW ? "s" : "r"} fa-heart"></i></button>
    </div>
    <div class="pinf">
      <p class="pcat">${p.cat}</p>
      <h3 class="pnm">${p.name}</h3>
      <div class="prat">${starsH(p.rating)}<span>${p.rating} (${p.reviews})</span></div>
      <div class="ppr"><span class="pcur">$${p.price.toFixed(2)}</span>${p.original ? `<span class="porig">$${p.original.toFixed(2)}</span>` : ""} ${d ? `<span class="pdisc">-${d}%</span>` : ""}</div>
    </div>
    <div class="pacts">
      <button class="bac" onclick="openQV(${p.id})"><i class="fas fa-shopping-cart"></i> Add</button>
      <button class="bqv" onclick="openQV(${p.id})"><i class="fas fa-eye"></i></button>
    </div>
  </div>`;
      }

      function renderAll() {
        const container = document.getElementById("all-cats");
        container.innerHTML = CATS.map((cat) => {
          let prods = applyFilters(SE_PRODUCTS.filter((p) => p.cat === cat.id));
          if (!prods.length) return "";
          return `<div class="cat-section" id="cat-${cat.id}">
      <div class="sec-header">
        <h2><span style="width:30px;height:30px;border-radius:8px;background:${cat.color};display:inline-flex;align-items:center;justify-content:center;margin-right:.4rem"><i class="${cat.icon}" style="font-size:.78rem;color:${cat.icolor}"></i></span> ${cat.name} <span>(${prods.length})</span></h2>
        <a href="shop.html?cat=${cat.id}" class="see-all">See All <i class="fas fa-arrow-right" style="font-size:.68rem"></i></a>
      </div>
      <div class="prod-mini-grid">${prods.map((p, i) => cardHTML(p, i)).join("")}</div>
    </div>`;
        }).join("");
      }

      function toggleWish(id, e) {
        e && e.stopPropagation();
        const p = SE_PRODUCTS.find((x) => x.id === id);
        const added = SE_Wish.toggle(p, "", "");
        toast(added ? `♥ Saved to wishlist` : "Removed from wishlist", "tinf");
        renderAll();
      }

      function openQV(id) {
        const p = SE_PRODUCTS.find((x) => x.id === id);
        qvP = p;
        qvQty = 1;
        qvSz = "";
        qvClr = "";
        document.getElementById("qv-img").src = p.img;
        const sizes = SE_SIZES[p.cat] || [];
        const colors = SE_COLORS[p.cat] || [];
        const d = disc(p.price, p.original);
        document.getElementById("qv-inf").innerHTML = `
    <p class="qv-cat">${p.cat.toUpperCase()}</p>
    <h2 class="qv-nm">${p.name}</h2>
    <div class="qv-rat">${[1, 2, 3, 4, 5].map((i) => `<span style="color:${i <= Math.round(p.rating) ? "#f5a623" : "#ddd"};font-size:.82rem">★</span>`).join("")}<span>${p.rating} (${p.reviews})</span></div>
    <p class="qv-desc">${p.desc}</p>
    <div class="qv-price"><span class="qv-cur">$${p.price.toFixed(2)}</span>${p.original ? `<span class="qv-orig">$${p.original.toFixed(2)}</span>` : ""} ${d ? `<span class="qv-disc-b">-${d}%</span>` : ""}</div>
    ${sizes.length ? `<div><div class="var-lbl">Size <span id="sz-lbl"></span></div><div class="sz-g" id="sz-g">${sizes.map((s) => `<button class="sz-b" onclick="selSz('${s}',this)">${s}</button>`).join("")}</div></div>` : ""}
    ${colors.length ? `<div><div class="var-lbl">Colour <span id="clr-lbl"></span></div><div class="clr-g" id="clr-g">${colors.map((c) => `<button class="clr-b" onclick="selClr('${c.n}',this)" title="${c.n}" style="background:${c.c};${c.b ? "border-color:var(--bdr)" : ""}"></button>`).join("")}</div></div>` : ""}
    <div style="display:flex;align-items:center;gap:.7rem"><span style="font-size:.76rem;color:var(--mut)">Qty:</span><div class="qty-ctrl"><button class="qty-btn" onclick="chQ(-1)">−</button><span class="qty-v" id="qv-qty">1</span><button class="qty-btn" onclick="chQ(1)">+</button></div></div>
    <div class="qv-acts"><button class="btn-qvadd" onclick="qvAdd()"><i class="fas fa-shopping-cart"></i> Add to Cart</button><button class="btn-qvw${SE_Wish.has(p.id) ? " lkd" : ""}" id="qvw-btn" onclick="qvWish()"><i class="fas fa-heart"></i></button></div>
    <div class="qv-tags">${p.tags.map((t) => `<span class="qv-tag">${t}</span>`).join("")}</div>`;
        document.getElementById("qv-ov").classList.add("open");
        document.body.style.overflow = "hidden";
      }
      function closeQV() {
        document.getElementById("qv-ov").classList.remove("open");
        document.body.style.overflow = "";
      }
      function selSz(s, btn) {
        qvSz = s;
        document
          .querySelectorAll("#sz-g .sz-b")
          .forEach((b) => b.classList.remove("on"));
        btn.classList.add("on");
        const l = document.getElementById("sz-lbl");
        if (l) l.textContent = "— " + s;
      }
      function selClr(c, btn) {
        qvClr = c;
        document
          .querySelectorAll("#clr-g .clr-b")
          .forEach((b) => b.classList.remove("on"));
        btn.classList.add("on");
        const l = document.getElementById("clr-lbl");
        if (l) l.textContent = "— " + c;
      }
      function chQ(d) {
        qvQty = Math.max(1, qvQty + d);
        document.getElementById("qv-qty").textContent = qvQty;
      }
      function qvAdd() {
        const sizes = SE_SIZES[qvP.cat] || [];
        const colors = SE_COLORS[qvP.cat] || [];
        if (sizes.length && !qvSz) {
          toast("Please select a size", "ter");
          return;
        }
        if (colors.length && !qvClr) {
          toast("Please select a colour", "ter");
          return;
        }
        SE_Cart.add(qvP, qvQty, qvSz, qvClr);
        const info = [qvSz, qvClr].filter(Boolean).join(", ");
        toast(
          `${qvQty}× ${qvP.name.slice(0, 22)}… added${info ? " (" + info + ")" : ""}!`,
          "tok",
        );
        closeQV();
        renderAll();
        renderCartPanel();
      }
      function qvWish() {
        const added = SE_Wish.toggle(qvP, qvSz, qvClr);
        const btn = document.getElementById("qvw-btn");
        if (btn) btn.className = "btn-qvw" + (added ? " lkd" : "");
        toast(added ? "♥ Saved to wishlist" : "Removed from wishlist", "tinf");
        renderAll();
      }

      function renderCartPanel() {
        const items = SE_Cart.all();
        const body = document.getElementById("cart-body");
        const foot = document.getElementById("cart-foot");
        if (!items.length) {
          body.innerHTML =
            '<div class="cart-empty-s"><i class="fas fa-shopping-cart"></i><p style="font-size:.88rem;font-weight:600;color:var(--txt);margin-bottom:.28rem">Cart is empty</p><p style="font-size:.8rem">Add something you love!</p></div>';
          foot.innerHTML = "";
          return;
        }
        body.innerHTML = items
          .map((item) => {
            const meta = [
              item.size && "Size: " + item.size,
              item.color && "Colour: " + item.color,
            ]
              .filter(Boolean)
              .join(" · ");
            return `<div class="ci"><img class="ci-img" src="${item.img}" alt="${item.name}"/><div class="ci-inf"><div class="ci-name">${item.name}</div>${meta ? `<div class="ci-meta">${meta}</div>` : ""}<div class="ci-price">$${(item.price * item.qty).toFixed(2)}</div><div class="ci-ctrl"><button class="cqb" onclick="cQ('${item.key}',${item.qty - 1})">−</button><span class="cqn">${item.qty}</span><button class="cqb" onclick="cQ('${item.key}',${item.qty + 1})">+</button><button class="ci-del" onclick="cDel('${item.key}')"><i class="fas fa-trash"></i></button></div></div></div>`;
          })
          .join("");
        const sub = SE_Cart.totalPrice(),
          ship = sub >= 50 ? 0 : 5.99,
          total = sub + ship;
        foot.innerHTML = `<div style="margin-bottom:.9rem"><div class="ctrow"><span>Subtotal</span><span>$${sub.toFixed(2)}</span></div><div class="ctrow"><span>Shipping</span><span>${ship === 0 ? '<span class="free-b">FREE</span>' : "$" + ship.toFixed(2)}</span></div><div class="ctrow grand"><span>Total</span><span style="color:var(--acc)">$${total.toFixed(2)}</span></div></div><a href="checkout.html" class="btn-co"><i class="fas fa-lock" style="margin-right:.38rem;font-size:.76rem"></i> Checkout</a><button class="btn-cont" onclick="closeRP('cart-ov')">Continue Shopping</button>`;
      }
      function cQ(key, qty) {
        SE_Cart.setQty(key, qty);
        renderCartPanel();
      }
      function cDel(key) {
        SE_Cart.remove(key);
        toast("Removed", "ter");
        renderCartPanel();
      }

      /* FILTER / SEARCH */
      let debounce;
      document
        .getElementById("cat-search")
        .addEventListener("input", function () {
          clearTimeout(debounce);
          debounce = setTimeout(() => {
            searchQ = this.value.trim().toLowerCase();
            renderAll();
          }, 300);
        });
      document
        .getElementById("cat-sort")
        .addEventListener("change", function () {
          sortMode = this.value;
          renderAll();
        });
      document.querySelectorAll("#sb-tags .sb-tag").forEach((t) =>
        t.addEventListener("click", () => {
          document
            .querySelectorAll("#sb-tags .sb-tag")
            .forEach((x) => x.classList.remove("on"));
          t.classList.add("on");
          filterTag = t.dataset.tag;
          renderAll();
        }),
      );

      /* MOBILE NAV */
      document.getElementById("mbtn").addEventListener("click", () => {
        document.getElementById("mnav").classList.add("open");
        document.body.style.overflow = "hidden";
      });
      document.getElementById("mnav-x").addEventListener("click", () => {
        document.getElementById("mnav").classList.remove("open");
        document.body.style.overflow = "";
      });
      document.getElementById("mnav-bg").addEventListener("click", () => {
        document.getElementById("mnav").classList.remove("open");
        document.body.style.overflow = "";
      });
      document.getElementById("cart-btn").addEventListener("click", () => {
        renderCartPanel();
        openRP("cart-ov");
      });
      document
        .getElementById("cart-bg")
        .addEventListener("click", () => closeRP("cart-ov"));
      document.getElementById("qv-ov").addEventListener("click", function (e) {
        if (e.target === this) closeQV();
      });
      document
        .getElementById("acct-btn")
        .addEventListener("click", () => (location.href = "index.html"));
      window.addEventListener("se:cart-updated", () => {
        if (document.getElementById("cart-ov").classList.contains("open"))
          renderCartPanel();
      });

      /* SCROLL-TO HASH */
      const hash = location.hash.replace("#", "");
      if (hash)
        setTimeout(() => {
          const el = document.getElementById("cat-" + hash);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 400);

      renderAll();
window.addEventListener('DOMContentLoaded', () => {
  initAuthUI();
});