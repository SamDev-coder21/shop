      import { Cart } from "../Data/cart.js";
      /* ═══════════ CONFIG ═══════════ */
      // Replace with your actual Paystack public key
      const PAYSTACK_KEY = "pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx";
      const VALID_COUPONS = { SAVE10: 10, WELCOME15: 15, SHOPEASE20: 20 };

      let selectedPayment = "paystack";
      let selectedShipping = "standard";
      let appliedDiscount = 0;
      let summaryOpen = true;

      /* ═══════════ INIT ═══════════ */
      document.addEventListener("DOMContentLoaded", () => {
        const items = Cart.items();
        if (!items.length) {
          document.getElementById("empty-cart-screen").style.display = "block";
          document.getElementById("checkout-content").style.display = "none";
          document.querySelector(".checkout-steps").style.display = "none";
          return;
        }
        renderSummary();
      });

      /* ═══════════ SUMMARY RENDER ═══════════ */
      function getShippingCost() {
        const sub = Cart.totalPrice() * (1 - appliedDiscount / 100);
        if (selectedShipping === "express") return 14.99;
        return sub >= 50 ? 0 : 5.99;
      }
      function renderSummary() {
        const items = Cart.items();
        const sub = Cart.totalPrice();
        const discountAmt = sub * (appliedDiscount / 100);
        const afterDiscount = sub - discountAmt;
        const shipping = getShippingCost();
        const total = afterDiscount + shipping;

        document.getElementById("summary-items").innerHTML = items
          .map(
            (item) => `
        <div class="summary-item">
          <div class="summary-item-img">
            <img src="${item.img}" alt="${item.name}" style="width:100%;height:100%;object-fit:cover;border-radius:8px"/>
            <span class="summary-item-qty">${item.qty}</span>
          </div>
          <div style="flex:1;min-width:0">
            <div class="summary-item-name">${item.name}</div>
            <div class="summary-item-cat">${item.cat} · $${item.price.toFixed(2)} each</div>
          </div>
          <div class="summary-item-price">$${(item.price * item.qty).toFixed(2)}</div>
        </div>`,
          )
          .join("");

        let totalsHTML = `
        <div class="summary-row"><span>Subtotal (${Cart.totalQty()} items)</span><span>$${sub.toFixed(2)}</span></div>`;
        if (appliedDiscount) {
          totalsHTML += `<div class="summary-row" style="color:var(--clr-accent2)"><span>Discount (${appliedDiscount}% off)</span><span>-$${discountAmt.toFixed(2)}</span></div>`;
        }
        totalsHTML += `<div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? '<span class="free-ship-badge">FREE</span>' : "$" + shipping.toFixed(2)}</span></div>`;
        totalsHTML += `<div class="summary-row total"><span>Total</span><span style="color:var(--clr-accent)">$${total.toFixed(2)}</span></div>`;
        document.getElementById("summary-totals").innerHTML = totalsHTML;

        // Update bank transfer amount
        document.getElementById("transfer-amount").textContent =
          `$${total.toFixed(2)} (~₦${(total * 1580).toLocaleString()})`;
      }

      function toggleSummary() {
        summaryOpen = !summaryOpen;
        document.getElementById("summary-items-wrap").style.display =
          summaryOpen ? "block" : "none";
        document.getElementById("summary-toggle-label").textContent =
          summaryOpen ? "Hide" : "Show";
        document.getElementById("summary-chevron").className = summaryOpen
          ? "fas fa-chevron-up"
          : "fas fa-chevron-down";
      }

      /* ═══════════ SHIPPING ═══════════ */
      function selectShipping(type, el) {
        selectedShipping = type;
        document
          .getElementById("ship-std")
          .classList.toggle("active", type === "standard");
        document
          .getElementById("ship-exp")
          .classList.toggle("active", type === "express");
        document.getElementById("ship-std-check").style.opacity =
          type === "standard" ? "1" : "0";
        document.getElementById("ship-exp-check").style.opacity =
          type === "express" ? "1" : "0";
        const sub = Cart.totalPrice() * (1 - appliedDiscount / 100);
        document.getElementById("ship-std-price").textContent =
          type === "standard" && sub >= 50 ? "FREE" : "$5.99";
        renderSummary();
      }

      // init shipping price label
      window.addEventListener("cart:updated", () => {
        const sub = Cart.totalPrice();
        document.getElementById("ship-std-price").textContent =
          sub >= 50 ? "FREE" : "$5.99";
        renderSummary();
      });

      /* ═══════════ PAYMENT METHOD ═══════════ */
      function selectPayment(type, el) {
        selectedPayment = type;
        document
          .querySelectorAll(".pay-methods .pay-method")
          .forEach((m) => m.classList.remove("active"));
        el.classList.add("active");
        document.getElementById("paystack-details").style.display =
          type === "paystack" ? "block" : "none";
        document.getElementById("transfer-details").style.display =
          type === "transfer" ? "block" : "none";
      }

      /* ═══════════ COUPON ═══════════ */
      function applyCoupon() {
        const code = document
          .getElementById("coupon-input")
          .value.trim()
          .toUpperCase();
        const msg = document.getElementById("coupon-msg");
        if (!code) {
          msg.textContent = "";
          return;
        }
        if (VALID_COUPONS[code]) {
          appliedDiscount = VALID_COUPONS[code];
          msg.className = "coupon-msg coupon-ok";
          msg.textContent = `✓ Coupon applied! ${appliedDiscount}% off your order.`;
          renderSummary();
          showToast(
            `Coupon applied — ${appliedDiscount}% discount!`,
            "success",
          );
        } else {
          appliedDiscount = 0;
          msg.className = "coupon-msg coupon-err";
          msg.textContent = "✗ Invalid coupon code. Try SAVE10.";
          renderSummary();
        }
      }

      /* ═══════════ VALIDATION ═══════════ */
      function validate() {
        const fields = [
          {
            id: "first-name",
            err: "err-first-name",
            check: (v) => v.trim().length > 0,
          },
          {
            id: "last-name",
            err: "err-last-name",
            check: (v) => v.trim().length > 0,
          },
          {
            id: "email",
            err: "err-email",
            check: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
          },
          { id: "phone", err: "err-phone", check: (v) => v.trim().length >= 7 },
          {
            id: "address",
            err: "err-address",
            check: (v) => v.trim().length > 0,
          },
          { id: "city", err: "err-city", check: (v) => v.trim().length > 0 },
          { id: "state", err: "err-state", check: (v) => v !== "" },
        ];
        let valid = true;
        fields.forEach((f) => {
          const el = document.getElementById(f.id);
          const ok = f.check(el.value);
          el.classList.toggle("error", !ok);
          document.getElementById(f.err).classList.toggle("show", !ok);
          if (!ok) valid = false;
        });
        if (!valid) {
          document
            .querySelector(".form-control.error")
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return valid;
      }

      /* ═══════════ PLACE ORDER ═══════════ */
      function placeOrder() {
        if (!validate()) {
          showToast("Please fill in all required fields", "error");
          return;
        }

        const sub = Cart.totalPrice();
        const discountAmt = sub * (appliedDiscount / 100);
        const afterDiscount = sub - discountAmt;
        const shipping = getShippingCost();
        const total = afterDiscount + shipping;
        const totalKobo = Math.round(total * 100 * 158); // USD → NGN (approx 158x) → kobo

        if (selectedPayment === "paystack") {
          const btn = document.getElementById("place-order-btn");
          btn.disabled = true;
          btn.innerHTML =
            '<i class="fas fa-spinner fa-spin"></i> Connecting to Paystack…';

          const handler = PaystackPop.setup({
            key: PAYSTACK_KEY,
            email: document.getElementById("email").value.trim(),
            amount: totalKobo,
            currency: "NGN",
            ref: "SE-" + Date.now(),
            metadata: {
              custom_fields: [
                {
                  display_name: "Customer",
                  variable_name: "customer",
                  value: `${document.getElementById("first-name").value} ${document.getElementById("last-name").value}`,
                },
                {
                  display_name: "Phone",
                  variable_name: "phone",
                  value: document.getElementById("phone").value,
                },
                {
                  display_name: "Shipping Address",
                  variable_name: "address",
                  value: `${document.getElementById("address").value}, ${document.getElementById("city").value}, ${document.getElementById("state").value}`,
                },
                {
                  display_name: "Items",
                  variable_name: "items",
                  value: Cart.items()
                    .map((i) => `${i.name} x${i.qty}`)
                    .join(", "),
                },
              ],
            },
            callback: function (response) {
              orderSuccess(response.reference);
            },
            onClose: function () {
              btn.disabled = false;
              btn.innerHTML =
                '<i class="fas fa-lock" style="font-size:.82rem"></i> Place Order';
              showToast("Payment cancelled. You can try again.", "error");
            },
          });
          handler.openIframe();
        } else {
          // Bank transfer — just confirm
          const ref = "SE-" + Date.now();
          orderSuccess(ref);
        }
      }

      function orderSuccess(ref) {
        Cart.clear();
        document.getElementById("order-ref").textContent = `Order #${ref}`;
        document.getElementById("success-overlay").classList.add("show");
        document.body.style.overflow = "hidden";
      }
      function closeSuccess() {
        document.getElementById("success-overlay").classList.remove("show");
        document.body.style.overflow = "";
        location.href = "shop.html";
      }

      /* ═══════════ TOAST ═══════════ */
      function showToast(msg, type = "success") {
        const t = document.getElementById("toast");
        document.getElementById("toast-msg").textContent = msg;
        t.className = `toast ${type}`;
        t.querySelector("i").className =
          type === "success"
            ? "fas fa-check-circle"
            : "fas fa-exclamation-circle";
        t.classList.add("show");
        clearTimeout(t._t);
        t._t = setTimeout(() => t.classList.remove("show"), 3000);
      }

      /* ═══════════ MOBILE NAV ═══════════ */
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

      /* ═══════════ REAL-TIME FIELD VALIDATION ═══════════ */
      [
        "first-name",
        "last-name",
        "email",
        "phone",
        "address",
        "city",
        "state",
      ].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener("input", () => {
          if (el.classList.contains("error")) {
            el.classList.remove("error");
            document.getElementById("err-" + id)?.classList.remove("show");
          }
        });
      });
      window.toggleSummary = toggleSummary;
      window.selectShipping = selectShipping;
      window.selectPayment = selectPayment;
      window.applyCoupon = applyCoupon;
      window.placeOrder = placeOrder;
      window.closeSuccess = closeSuccess;