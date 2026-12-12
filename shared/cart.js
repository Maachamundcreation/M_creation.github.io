/* ===== SHARED: wishlist toggle, add to cart, cart drawer ===== */
    function toggleWishlist(productId) {
      const idx = state.wishlist.indexOf(productId);
      if (idx === -1) { state.wishlist.push(productId); showToast("Saved to Wishlist"); }
      else { state.wishlist.splice(idx, 1); showToast("Removed from Wishlist"); }
      saveState();
      render();
    }

    function addToCart(productId, size, color) {
      const p = PRODUCTS.find(x => x.id === productId);
      if (!p) return;
      if (Number(p.stock ?? 10) <= 0) { showToast("Out of Stock"); return; }
      const chosenSize = size || p.sizes[1] || p.sizes[0];
      const chosenColor = color || p.colors[0];
      const key = `${productId}__${chosenSize}__${chosenColor}`;
      const existing = state.cart.find(item => item.key === key);
      if (existing) existing.qty += 1;
      else state.cart.push({ key, productId, name: p.name, image: p.image, price: p.price, size: chosenSize, color: chosenColor, qty: 1 });
      saveState();
      showToast("Added to Shopping Bag");
      openCartDrawer();
    }

    function updateCartQty(key, delta) {
      const idx = state.cart.findIndex(x => x.key === key);
      if (idx === -1) return;
      state.cart[idx].qty += delta;
      if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
      saveState();
      renderCartDrawer();
      if (state.route === "checkout") render();
    }

    function getCartTotals() {
      const totalItems = state.cart.reduce((s, i) => s + i.qty, 0);
      const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
      const shipping = totalItems === 0 ? 0 : (totalItems >= STORE_CONFIG.freeShippingMinItems ? 0 : STORE_CONFIG.singleItemShipping);
      return { totalItems, subtotal, shipping, total: subtotal + shipping };
    }

    function openCartDrawer() {
      renderCartDrawer();
      document.getElementById("cartOverlay").classList.add("open");
    }

    function closeCartDrawer() { document.getElementById("cartOverlay").classList.remove("open"); }

    
    function removeCartItem(key) {
      state.cart = state.cart.filter(x => x.key !== key);
      saveState(); renderCartDrawer();
      if (state.route === "checkout") render();
    }

    function brandParts() {
      const n = (STORE_CONFIG.brandName || "Store").trim();
      const m = n.match(/^(.+?)\s+(\S+)$/) || n.match(/^(.{4,}?)(creations?)$/i);
      return m ? [m[1], m[2]] : [n, ""];
    }

    const CH_ICON = {
      trash: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
      bag: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2"/></svg>',
      bolt: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
      arrow: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M14 6l6 6-6 6"/></svg>',
      x: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
    };

    const CH_CORNER = `<svg class="ch-corner" viewBox="0 0 170 170" aria-hidden="true"><defs><pattern id="pw" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="22" height="22" fill="#b3202a"/><rect x="2" y="2" width="9" height="9" fill="#1f6f4a"/><rect x="11" y="11" width="9" height="9" fill="#f2b33d"/><circle cx="16" cy="6" r="2.5" fill="#fff4dc"/><circle cx="6" cy="16" r="2.5" fill="#fff4dc"/></pattern></defs><path d="M0 0H140L0 140z" fill="url(#pw)"/><path d="M140 0L0 140" stroke="#7a1020" stroke-width="8"/><path d="M140 0L0 140" stroke="#f2b33d" stroke-width="2" stroke-dasharray="5 4"/>${[20,40,60,80,100,120].map(t=>`<path d="M${150-t} ${t+8}v${14+(t%40?0:8)}" stroke="#c98a2b" stroke-width="1.2"/><circle cx="${150-t}" cy="${t+26+(t%40?0:8)}" r="4" fill="#e9772b"/><circle cx="${150-t}" cy="${t+17}" r="2.2" fill="#f2b33d"/>`).join("")}</svg>`;

    const CH_DANCE = `<svg class="ch-dance" viewBox="0 0 400 190" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs><pattern id="cb" width="16" height="12" patternUnits="userSpaceOnUse"><rect width="16" height="12" fill="#b3202a"/><path d="M8 1l6 5-6 5-6-5z" fill="#f2b33d"/><path d="M8 4l3 2-3 2-3-2z" fill="#1f6f4a"/></pattern><g id="stk"><rect x="-1.8" width="3.6" height="30" rx="1.8" fill="#e0a43a"/><rect x="-2" y="6" width="4" height="4" fill="#b3202a"/><rect x="-2" y="19" width="4" height="4" fill="#b3202a"/></g></defs>
      <rect y="168" width="400" height="22" fill="url(#cb)"/><rect y="166" width="400" height="3" fill="#7a1020"/>
      ${[16,384].map(x=>`<g transform="translate(${x},0)"><path d="M0 166V118" stroke="#2f7a45" stroke-width="2"/><path d="M0 150q-14-4-16-14M0 140q14-4 16-14" stroke="#2f7a45" fill="none" stroke-width="2"/><circle cy="116" r="8" fill="#e9772b"/><circle cy="116" r="3.5" fill="#f6c94a"/><circle cx="-16" cy="134" r="5" fill="#e9772b"/><circle cx="16" cy="124" r="5" fill="#d8434a"/></g>`).join("")}
      <g transform="translate(140,14)"><g class="bob">
        <g transform="translate(0,106)"><g class="lg"><rect x="-13" width="12" height="44" rx="6" fill="#f6f1e7"/><ellipse cx="-7" cy="46" rx="9" ry="4" fill="#8a3b1f"/></g><g class="lg r"><rect x="1" width="12" height="44" rx="6" fill="#f6f1e7"/><ellipse cx="9" cy="46" rx="9" ry="4" fill="#8a3b1f"/></g></g>
        <g transform="translate(-14,76)"><g class="arm bB"><rect x="-4" width="8" height="24" rx="4" fill="#f6f1e7"/><circle cy="25" r="4.5" fill="#d99a6c"/><use href="#stk" y="18"/></g></g>
        <path d="M-17 70q17-8 34 0l5 40q-22 6-44 0z" fill="#fbf7ee"/><path d="M-9 70h18l2 38h-22z" fill="url(#cb)"/>
        <circle cy="54" r="11" fill="#d99a6c"/><path d="M-13 50q0-17 13-17t13 17q-13-6-26 0z" fill="#d1242f"/><path d="M-13 47q13 5 26 0" stroke="#f2b33d" stroke-width="2" fill="none"/><path d="M11 44q10 4 8 16" stroke="#d1242f" stroke-width="4" fill="none"/><path d="M-5 59q5 3 10 0" stroke="#3a2418" stroke-width="1.6" fill="none"/><circle cx="-4" cy="54" r="1.2" fill="#2a1710"/><circle cx="4" cy="54" r="1.2" fill="#2a1710"/>
        <g transform="translate(14,76)"><g class="arm fB"><rect x="-4" width="8" height="24" rx="4" fill="#f6f1e7"/><circle cy="25" r="4.5" fill="#d99a6c"/><use href="#stk" y="18"/></g></g>
      </g></g>
      <g transform="translate(260,14)"><g class="bob g">
        <g transform="translate(13,74)"><g class="arm bG"><rect x="-3.5" width="7" height="24" rx="3.5" fill="#e0a77c"/><rect x="-4.5" width="9" height="9" rx="3" fill="#c4262e"/><circle cy="25" r="4.5" fill="#e0a77c"/><use href="#stk" y="18"/></g></g>
        <g class="sk"><path d="M-12 98L-52 152Q0 162 52 152L12 98z" fill="#b3202a"/><g class="bd"><path d="M-30 122q30 8 60 0l6 9q-36 10-72 0z" fill="#1f6f4a"/><path d="M-42 138q42 10 84 0l4 8q-46 12-92 0z" fill="#f2b33d"/></g><path d="M-52 152Q0 162 52 152" stroke="#f2b33d" stroke-width="3" fill="none"/></g>
        <rect x="-12" y="86" width="24" height="13" fill="#e0a77c"/><path d="M-13 68q13-7 26 0l2 20h-30z" fill="#c4262e"/><path d="M-14 86h28v4h-28z" fill="#f2b33d"/>
        <circle cy="54" r="10.5" fill="#e0a77c"/><path d="M-11 52q0-17 11-17t11 17q-11-8-22 0z" fill="#2a1710"/><circle cx="-9" cy="41" r="5" fill="#2a1710"/><circle cx="-1" cy="49" r="1.2" fill="#b3202a"/><circle cx="-4" cy="55" r="1.2" fill="#2a1710"/><circle cx="3" cy="55" r="1.2" fill="#2a1710"/><circle cx="-10" cy="60" r="1.8" fill="#f2b33d"/>
        <g class="dp"><path d="M-12 44q12-15 24 0q9 14 11 42l-13 8q0-23-8-37q-7 4-14-2z" fill="#d1242f"/></g>
        <g transform="translate(-13,74)"><g class="arm fG"><rect x="-3.5" width="7" height="24" rx="3.5" fill="#e0a77c"/><rect x="-4.5" width="9" height="9" rx="3" fill="#c4262e"/><circle cy="25" r="4.5" fill="#e0a77c"/><use href="#stk" y="18"/></g></g>
      </g></g>
      <g transform="translate(200,88)"><g class="sp"><circle r="6" fill="#fff0b0"/><path d="M0-13v26M-13 0h26M-9-9l18 18M9-9l-18 18" stroke="#f2b33d" stroke-width="1.6" stroke-linecap="round"/></g></g></svg>`;

    function buildCartShell() {
      const [big, sub] = brandParts();
      const fs = Math.max(34, Math.min(74, Math.floor(330 / (big.length * 0.52))));
      return `${CH_CORNER}
        <button class="ch-close" onclick="closeCartDrawer()" aria-label="Close cart">${CH_ICON.x}</button>
        <div class="ch-head">
          <svg width="34" height="34" viewBox="0 0 40 40"><g fill="#8a1230"><ellipse cx="20" cy="9" rx="5" ry="8"/><ellipse cx="20" cy="31" rx="5" ry="8"/><ellipse cx="9" cy="20" rx="8" ry="5"/><ellipse cx="31" cy="20" rx="8" ry="5"/></g><circle cx="20" cy="20" r="3.5" fill="#f2b33d"/></svg>
          <div class="ch-logo" style="font-size:${fs}px">${big}</div>
          ${sub ? `<div class="ch-sub"><i></i><span>${sub}</span><i></i></div>` : ""}
          <div class="ch-title">YOUR SHOPPING CART</div>
          <div class="ch-div"><i></i><b></b><i></i></div>
        </div>
        <div class="ch-list" id="chList"></div>
        <div class="ch-foot" id="chFoot"></div>
        <div class="ch-scene">${CH_DANCE}</div>`;
    }

    function renderCartDrawer() {
      const sheet = document.getElementById("cartSheet");
      if (!sheet.querySelector("#chList")) sheet.innerHTML = buildCartShell();
      const { totalItems, subtotal } = getCartTotals();
      const min = STORE_CONFIG.freeShippingMinItems;
      const needed = Math.max(0, min - totalItems);
      const pct = Math.min(100, (totalItems / min) * 100);
      const inr = n => "₹" + Number(n).toLocaleString("en-IN");
      const list = document.getElementById("chList"), foot = document.getElementById("chFoot");

      list.innerHTML = state.cart.length === 0 ? `
        <div class="ch-empty"><p>Your shopping bag is currently empty.</p><button class="ch-btn ch-view" onclick="closeCartDrawer(); navigate('kurtis')">Explore Kurtis</button></div>`
      : state.cart.map(item => `
        <div class="ch-item">
          <img src="${resolveRealImageSrc(item.image)}" onerror="handleImgError(this, '${item.image}')" alt="${item.name}" />
          <div class="ch-info">
            <div class="ch-name">${item.name}</div>
            <div class="ch-size">Size: ${item.size}</div>
            <div class="ch-price">${inr(item.price * item.qty)}</div>
            <div class="ch-qty"><button onclick="updateCartQty('${item.key}', -1)" aria-label="Decrease">−</button><span>${item.qty}</span><button onclick="updateCartQty('${item.key}', 1)" aria-label="Increase">+</button></div>
          </div>
          <button class="ch-del" onclick="removeCartItem('${item.key}')" aria-label="Remove">${CH_ICON.trash}</button>
        </div>`).join("");

      foot.hidden = state.cart.length === 0;
      foot.innerHTML = `
        <div class="ch-sum"><span>Subtotal</span><strong>${inr(subtotal)}</strong></div>
        <div class="ch-offer">
          <svg width="58" height="52" viewBox="0 0 58 52"><rect x="8" y="22" width="42" height="28" rx="3" fill="#a3182c"/><rect x="26" y="22" width="6" height="28" fill="#f2b33d"/><rect x="5" y="15" width="48" height="10" rx="3" fill="#b3202a"/><rect x="26" y="15" width="6" height="10" fill="#f2b33d"/><path d="M29 15c-8-10-16-4-10 0zM29 15c8-10 16-4 10 0z" fill="none" stroke="#e0a43a" stroke-width="3"/></svg>
          <div><div class="ch-o1">${needed === 0 ? "Free Shipping unlocked! 🎉" : `Free Shipping on ${min}+ kurtis`}</div>
          <div class="ch-o2">${needed === 0 ? "Delivery on this order is FREE" : `You're just ${needed} kurti away!`}</div>
          <div class="ch-track"><div style="width:${pct}%"></div></div></div>
        </div>
        <button class="ch-btn ch-view" onclick="closeCartDrawer(); navigate('checkout')">${CH_ICON.bag}<span>View Cart</span></button>
        <button class="ch-btn ch-go" onclick="closeCartDrawer(); navigate('checkout')">${CH_ICON.bolt}<span>Checkout</span>${CH_ICON.arrow}</button>`;
    }
