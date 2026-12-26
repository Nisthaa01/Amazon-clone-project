document.addEventListener("DOMContentLoaded", () => {
  // -------------------------------------------------------
  // 1. LIVE CART COUNTER & CART DRAWER (Uses your #cart-count)
  // -------------------------------------------------------
  const cartCountEl = document.getElementById("cart-count");
  const cartBtn = document.querySelector(".add-cart");

  // Store full cart items in localStorage so they stay on refresh
  let cartItems = JSON.parse(localStorage.getItem("amazonCartItems")) || [];

  // Default prices for your 10 boxes
  const productPrices = {
    box1: 999,
    box2: 799,
    box3: 599,
    box4: 349,
    box5: 699,
    box6: 499,
    box7: 299,
    box8: 249,
    box9: 299,
    box10: 399,
  };

  function updateCartCount() {
    const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
    if (cartCountEl) {
      cartCountEl.textContent = totalQty;
    }
    localStorage.setItem("amazonCartItems", JSON.stringify(cartItems));
  }

  // Create slide-out Cart Drawer
  const drawer = document.createElement("div");
  drawer.style.cssText =
    "position:fixed; top:0; right:-340px; width:320px; max-width:90vw; height:100vh; background:#fff; color:#0f1111; box-shadow:-4px 0 18px rgba(0,0,0,0.25); z-index:1000; display:flex; flex-direction:column; transition:right 0.3s ease; font-family:Arial,sans-serif;";
  drawer.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; padding:16px; background:#0f1111; color:#fff;">
      <h3 style="margin:0; font-size:16px;">Your Cart</h3>
      <button id="close-cart" style="background:none; border:none; color:#fff; font-size:20px; cursor:pointer;">✕</button>
    </div>
    <div id="cart-items-list" style="flex:1; overflow-y:auto; padding:14px;"></div>
    <div style="padding:14px; border-top:1px solid #ddd; background:#f7f7f7;">
      <div style="display:flex; justify-content:space-between; font-weight:bold; margin-bottom:10px;">
        <span>Total:</span>
        <span id="cart-total">₹0</span>
      </div>
      <button id="checkout-btn" style="width:100%; padding:10px; background:#ffd814; border:1px solid #fcd200; border-radius:8px; font-weight:bold; cursor:pointer;">Proceed to Buy</button>
    </div>
  `;
  document.body.appendChild(drawer);

  const itemsListEl = drawer.querySelector("#cart-items-list");
  const cartTotalEl = drawer.querySelector("#cart-total");

  function renderCartDrawer() {
    if (cartItems.length === 0) {
      itemsListEl.innerHTML =
        '<p style="color:#555; text-align:center; margin-top:40px;">Your Amazon Cart is empty.</p>';
      cartTotalEl.textContent = "₹0";
      return;
    }

    let total = 0;
    itemsListEl.innerHTML = "";

    cartItems.forEach((item, index) => {
      total += item.price * item.qty;
      const row = document.createElement("div");
      row.style.cssText =
        "display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid #eee; gap:8px;";
      row.innerHTML = `
        <div style="flex:1;">
          <div style="font-size:14px; font-weight:bold;">${item.title}</div>
          <div style="font-size:13px; color:#555;">₹${item.price} × ${item.qty}</div>
        </div>
        <button data-index="${index}" class="remove-item" style="background:#f3f3f3; border:1px solid #ccc; border-radius:4px; padding:4px 8px; cursor:pointer; font-size:12px;">Remove</button>
      `;
      itemsListEl.appendChild(row);
    });

    cartTotalEl.textContent = `₹${total}`;

    itemsListEl.querySelectorAll(".remove-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        cartItems.splice(idx, 1);
        updateCartCount();
        renderCartDrawer();
      });
    });
  }

  if (cartBtn) {
    cartBtn.addEventListener("click", () => {
      renderCartDrawer();
      drawer.style.right = "0";
    });
  }

  drawer.querySelector("#close-cart").addEventListener("click", () => {
    drawer.style.right = "-340px";
  });

  drawer.querySelector("#checkout-btn").addEventListener("click", () => {
    if (cartItems.length === 0) {
      alert("Your cart is empty! Add some items first.");
      return;
    }
    const total = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    alert(`Order placed successfully! Total paid: ₹${total}`);
    cartItems = [];
    updateCartCount();
    renderCartDrawer();
    drawer.style.right = "-340px";
  });

  // -------------------------------------------------------
  // 2. ADD "ADD TO CART" BUTTON ON EACH .box1 - .box10
  // -------------------------------------------------------
  const productCards = Array.from(document.querySelectorAll(".card > div"));

  productCards.forEach((box) => {
    const titleEl = box.querySelector(".item");
    const title = titleEl ? titleEl.textContent.trim() : "Product";
    const boxClass = Array.from(box.classList).find((c) => c.startsWith("box"));
    const price = productPrices[boxClass] || 499;

    const btn = document.createElement("button");
    btn.textContent = `Add • ₹${price}`;
    btn.style.cssText =
      "position:absolute; bottom:10px; right:10px; z-index:3; padding:6px 12px; background:#ffd814; color:#0f1111; border:1px solid #fcd200; border-radius:20px; font-size:12px; font-weight:bold; cursor:pointer; box-shadow:0 2px 6px rgba(0,0,0,0.25); transition:transform 0.15s ease, background 0.15s ease;";

    btn.addEventListener("mouseenter", () => {
      btn.style.background = "#f7ca00";
      btn.style.transform = "scale(1.05)";
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.background = "#ffd814";
      btn.style.transform = "scale(1)";
    });

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const existing = cartItems.find((item) => item.title === title);
      if (existing) {
        existing.qty++;
      } else {
        cartItems.push({ title, price, qty: 1 });
      }
      updateCartCount();

      btn.textContent = "Added ✓";
      btn.style.background = "#9be15d";
      setTimeout(() => {
        btn.textContent = `Add • ₹${price}`;
        btn.style.background = "#ffd814";
      }, 800);
    });

    box.appendChild(btn);
  });

  // -------------------------------------------------------
  // 3. LIVE SEARCH FILTER (Uses .search-input & .search-icon)
  // -------------------------------------------------------
  const searchInput = document.querySelector(".search-input");
  const searchIcon = document.querySelector(".search-icon");
  const cardContainer = document.querySelector(".card");

  const noResultMsg = document.createElement("p");
  noResultMsg.textContent = "No matching categories or deals found.";
  noResultMsg.style.cssText =
    "display:none; width:100%; text-align:center; padding:30px; font-size:16px; font-weight:bold; color:#0f1111;";
  if (cardContainer) {
    cardContainer.appendChild(noResultMsg);
  }

  function filterCards() {
    if (!searchInput) return;
    const query = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;

    productCards.forEach((box) => {
      const text = box.textContent.toLowerCase();
      if (!query || text.includes(query)) {
        box.style.display = "";
        visibleCount++;
      } else {
        box.style.display = "none";
      }
    });

    noResultMsg.style.display = visibleCount === 0 ? "block" : "none";
  }

  if (searchInput) {
    searchInput.addEventListener("input", filterCards);
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        filterCards();
      }
    });
  }
  if (searchIcon) {
    searchIcon.style.cursor = "pointer";
    searchIcon.addEventListener("click", filterCards);
  }

  // -------------------------------------------------------
  // 4. UPDATE DELIVERY LOCATION (.nav-address / .Add-second)
  // -------------------------------------------------------
  const navAddress = document.querySelector(".nav-address");
  const addressText = document.querySelector(".Add-second");

  if (navAddress && addressText) {
    navAddress.style.cursor = "pointer";
    const savedLocation = localStorage.getItem("amazonLocation");
    if (savedLocation) addressText.textContent = savedLocation;

    navAddress.addEventListener("click", () => {
      const newLoc = prompt("Enter your delivery city or country:", addressText.textContent.trim());
      if (newLoc && newLoc.trim() !== "") {
        addressText.textContent = newLoc.trim();
        localStorage.setItem("amazonLocation", newLoc.trim());
      }
    });
  }

  // -------------------------------------------------------
  // 5. SIGN IN & RETURNS (.nav-signin / .nav-return)
  // -------------------------------------------------------
  const signInBox = document.querySelector(".nav-signin");
  const signInSpan = document.querySelector(".nav-signin span");

  if (signInBox && signInSpan) {
    signInBox.style.cursor = "pointer";
    const savedUser = localStorage.getItem("amazonUser");
    if (savedUser) signInSpan.textContent = `Hello, ${savedUser}`;

    signInBox.addEventListener("click", () => {
      const name = prompt("Enter your name to sign in:");
      if (name && name.trim() !== "") {
        signInSpan.textContent = `Hello, ${name.trim()}`;
        localStorage.setItem("amazonUser", name.trim());
      }
    });
  }

  const returnBox = document.querySelector(".nav-return");
  if (returnBox) {
    returnBox.style.cursor = "pointer";
    returnBox.addEventListener("click", () => {
      alert("Sign in to view your orders and returns.");
    });
  }

  // -------------------------------------------------------
  // 6. PANEL LINKS & HERO LINK
  // -------------------------------------------------------
  document.querySelectorAll(".panel-op p").forEach((link) => {
    link.style.cursor = "pointer";
    link.addEventListener("click", () => {
      const category = link.textContent.trim();
      if (searchInput) {
        searchInput.value = category === "Bestsellers" || category === "Today's Deals" ? "" : category;
        filterCards();
        if (cardContainer) cardContainer.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  const heroLink = document.querySelector(".hero-msg a");
  if (heroLink) {
    heroLink.style.cursor = "pointer";
    heroLink.addEventListener("click", (e) => {
      e.preventDefault();
      if (cardContainer) cardContainer.scrollIntoView({ behavior: "smooth" });
    });
  }

  // -------------------------------------------------------
  // 7. BACK TO TOP BUTTON
  // -------------------------------------------------------
  const backToTop = document.createElement("button");
  backToTop.textContent = "↑ Top";
  backToTop.style.cssText =
    "position:fixed; bottom:20px; right:20px; padding:10px 14px; background:#222f3d; color:#fff; border:none; border-radius:6px; cursor:pointer; font-size:13px; font-weight:bold; box-shadow:0 2px 8px rgba(0,0,0,0.25); display:none; z-index:999;";
  document.body.appendChild(backToTop);

  window.addEventListener("scroll", () => {
    backToTop.style.display = window.scrollY > 200 ? "block" : "none";
  });

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Initialize cart count on load
  updateCartCount();
});