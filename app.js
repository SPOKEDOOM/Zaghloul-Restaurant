const starterMenu = [
  { id: "mixed-grill", name: "Zaghloul Mixed Grill", category: "grill", price: 28.95, description: "Char-grilled skewers, rice, salad, garlic sauce, and warm bread.", tags: ["Popular", "Dinner"], image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=700&q=80", active: true },
  { id: "kofta-plate", name: "Kofta Plate", category: "grill", price: 22.5, description: "Seasoned beef kofta with herb rice, pickles, and house sauce.", tags: ["Grilled", "Hearty"], image: "https://images.unsplash.com/photo-1598514983318-2f64f8f4796c?auto=format&fit=crop&w=700&q=80", active: true },
  { id: "chicken-wrap", name: "Chicken Shawarma Wrap", category: "wraps", price: 14.95, description: "Marinated chicken, crisp vegetables, pickles, and garlic sauce.", tags: ["Quick", "Lunch"], image: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=700&q=80", active: true },
  { id: "falafel-wrap", name: "Falafel Wrap", category: "wraps", price: 12.95, description: "Crispy falafel, tahini, tomato, cucumber, and greens.", tags: ["Vegetarian", "Fresh"], image: "https://images.unsplash.com/photo-1585238342028-4bbc828a40f5?auto=format&fit=crop&w=700&q=80", active: true },
  { id: "hummus", name: "Hummus and Bread", category: "sides", price: 8.5, description: "Creamy chickpea dip with olive oil and warm flatbread.", tags: ["Shareable", "Vegetarian"], image: "https://images.unsplash.com/photo-1577906096429-f73c2c312435?auto=format&fit=crop&w=700&q=80", active: true },
  { id: "fattoush", name: "Fattoush Salad", category: "sides", price: 10.95, description: "Crisp vegetables, toasted bread, herbs, and bright dressing.", tags: ["Fresh", "Vegetarian"], image: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=700&q=80", active: true },
  { id: "mint-tea", name: "Mint Tea", category: "drinks", price: 4.5, description: "Hot tea with fresh mint.", tags: ["Hot", "Classic"], image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=700&q=80", active: true },
  { id: "mango-juice", name: "Mango Juice", category: "drinks", price: 5.95, description: "Cold mango drink served bright, sweet, and refreshing.", tags: ["Cold", "Sweet"], image: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=700&q=80", active: true }
];

const starterReviews = [
  { id: "r1", name: "Deepanshi Sharma", rating: 5, comment: "Nice food and good service, must visit." },
  { id: "r2", name: "Sadia Sani", rating: 5, comment: "Rated the food and service highly on the restaurant listing." },
  { id: "r3", name: "Muhammad Imran Birmani", rating: 5, comment: "Local Guide review mentioning a price per person of $80-90." }
];

const fallbackImage = "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=700&q=80";
const money = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });

const state = {
  menu: load("zaghloulMenu", starterMenu),
  reviews: load("zaghloulReviews", starterReviews),
  cart: load("zaghloulCart", []),
  orders: load("zaghloulOrders", []),
  user: load("zaghloulUser", null),
  admin: load("zaghloulAdmin", null),
  settings: load("zaghloulSettings", { status: "Open", closingTime: "8:06 pm", announcement: "" }),
  category: "all",
  search: ""
};

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function showToast(message) {
  const toast = $("[data-toast]");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast("Account number copied.");
  } catch {
    const field = document.createElement("input");
    field.value = text;
    document.body.appendChild(field);
    field.select();
    document.execCommand("copy");
    field.remove();
    showToast("Account number copied.");
  }
}

function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function cartSummary() {
  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = subtotal * 0.05;
  const service = subtotal > 0 ? 1.5 : 0;
  return { subtotal, tax, service, total: subtotal + tax + service };
}

function renderMenu() {
  const query = state.search.trim().toLowerCase();
  const items = state.menu.filter(item => {
    const visible = item.active !== false;
    const inCategory = state.category === "all" || item.category === state.category;
    const inSearch = !query || [item.name, item.description, item.category].join(" ").toLowerCase().includes(query);
    return visible && inCategory && inSearch;
  });

  $("[data-menu-grid]").innerHTML = items.map(item => `
    <article class="menu-card">
      <img src="${item.image || fallbackImage}" alt="${item.name}">
      <div class="menu-card__body">
        <div class="menu-card__top">
          <div><h3>${item.name}</h3><p>${item.description}</p></div>
          <span class="price">${money.format(item.price)}</span>
        </div>
        <div class="pill-row">${(item.tags || [item.category]).map(tag => `<span class="pill">${tag}</span>`).join("")}</div>
        <button class="btn" type="button" data-add="${item.id}">Add to cart</button>
      </div>
    </article>
  `).join("") || `<div class="empty">No dishes match that search.</div>`;
}

function renderReviews() {
  $("[data-review-grid]").innerHTML = state.reviews.map(review => `
    <article class="review-card">
      <div class="review-head"><strong>${review.name}</strong><span class="stars">${review.rating}/5</span></div>
      <p>${review.comment}</p>
    </article>
  `).join("");
}

function renderCart() {
  const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
  $("[data-cart-count]").textContent = count;
  $("[data-cart-list]").innerHTML = state.cart.length ? state.cart.map(item => `
    <div class="cart-item">
      <img src="${item.image || fallbackImage}" alt="${item.name}">
      <div>
        <strong>${item.name}</strong>
        <div class="qty">
          <button type="button" data-dec="${item.id}">-</button>
          <span>${item.qty}</span>
          <button type="button" data-inc="${item.id}">+</button>
          <button type="button" data-remove="${item.id}">Remove</button>
        </div>
      </div>
      <span class="price">${money.format(item.price * item.qty)}</span>
    </div>
  `).join("") : `<div class="empty">Your cart is empty.</div>`;
  $("[data-cart-totals]").innerHTML = totalsMarkup(cartSummary());
  renderCheckoutSummary();
  save("zaghloulCart", state.cart);
}

function totalsMarkup(totals) {
  return `
    <div><span>Subtotal</span><strong>${money.format(totals.subtotal)}</strong></div>
    <div><span>Tax</span><strong>${money.format(totals.tax)}</strong></div>
    <div><span>Service</span><strong>${money.format(totals.service)}</strong></div>
    <div class="grand"><span>Total</span><strong>${money.format(totals.total)}</strong></div>
  `;
}

function renderCheckoutSummary() {
  $("[data-checkout-items]").innerHTML = state.cart.length ? state.cart.map(item => `
    <div class="summary-item"><span>${item.qty} x ${item.name}</span><strong>${money.format(item.price * item.qty)}</strong></div>
  `).join("") : `<div class="empty">No items selected.</div>`;
  $("[data-checkout-totals]").innerHTML = totalsMarkup(cartSummary());
}

function addToCart(id) {
  const item = state.menu.find(dish => dish.id === id);
  const existing = state.cart.find(cartItem => cartItem.id === id);
  if (existing) existing.qty += 1;
  else state.cart.push({ ...item, qty: 1 });
  renderCart();
  showToast(`${item.name} added to cart`);
}

function updateQty(id, change) {
  const item = state.cart.find(cartItem => cartItem.id === id);
  if (!item) return;
  item.qty += change;
  if (item.qty <= 0) state.cart = state.cart.filter(cartItem => cartItem.id !== id);
  renderCart();
}

function openLayer(selector) {
  $(selector).classList.add("is-open");
  $(selector).setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}

function closeLayer(selector) {
  $(selector).classList.remove("is-open");
  $(selector).setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

function setAuthTab(tab) {
  $$("[data-auth-tab]").forEach(button => button.classList.toggle("is-active", button.dataset.authTab === tab));
  $$("[data-auth-form]").forEach(form => form.classList.toggle("is-active", form.dataset.authForm === tab));
}

function openCheckout() {
  if (!state.cart.length) return showToast("Add at least one item before checkout.");
  closeLayer("[data-cart-drawer]");
  $("[data-checkout-view]").classList.add("is-open");
  $("[data-checkout-view]").scrollIntoView({ behavior: "smooth", block: "start" });
  if (state.user) {
    $("#checkout-email").value = state.user.email || "";
    const names = (state.user.name || "").split(" ");
    $("#first-name").value = names[0] || "";
    $("#last-name").value = names.slice(1).join(" ") || "";
  }
}

function setPayment(method) {
  $$("[data-payment-box]").forEach(box => box.classList.toggle("is-active", box.dataset.paymentBox === method));
  $$("[data-card-required]").forEach(input => {
    input.required = method === "Card";
  });
}

function renderAdmin() {
  const revenue = state.orders.reduce((sum, order) => sum + Number(order.totals.total || 0), 0);
  $("[data-admin-stats]").innerHTML = `
    <article class="admin-card"><span>Total orders</span><strong>${state.orders.length}</strong></article>
    <article class="admin-card"><span>Revenue</span><strong>${money.format(revenue)}</strong></article>
    <article class="admin-card"><span>Menu items</span><strong>${state.menu.length}</strong></article>
    <article class="admin-card"><span>Status</span><strong>${state.settings.status}</strong></article>
  `;

  $("[data-admin-orders]").innerHTML = state.orders.length ? state.orders.map(order => `
    <article class="admin-row">
      <div>
        <strong>${order.id}</strong>
        <p>${order.details.firstName || "Guest"} ${order.details.lastName || ""} - ${order.details.paymentMethod} - ${money.format(order.totals.total)} - ${order.status}</p>
        <small>${order.items.map(item => `${item.qty} x ${item.name}`).join(", ")}</small>
      </div>
      <div class="admin-actions">
        <button class="small-btn" type="button" data-status="${order.id}" data-next="Preparing">Preparing</button>
        <button class="small-btn" type="button" data-status="${order.id}" data-next="Ready">Ready</button>
        <button class="small-btn" type="button" data-status="${order.id}" data-next="Completed">Completed</button>
        <button class="small-btn danger" type="button" data-delete-order="${order.id}">Delete</button>
      </div>
    </article>
  `).join("") : `<div class="empty">No orders yet. Place a checkout order to see it here.</div>`;

  $("[data-admin-menu]").innerHTML = state.menu.map(item => `
    <article class="admin-row">
      <div><strong>${item.name}</strong><p>${item.category} - ${money.format(item.price)} - ${item.active === false ? "Hidden" : "Visible"}</p></div>
      <div class="admin-actions">
        <button class="small-btn" type="button" data-toggle-menu="${item.id}">${item.active === false ? "Show" : "Hide"}</button>
        <button class="small-btn danger" type="button" data-delete-menu="${item.id}">Delete</button>
      </div>
    </article>
  `).join("");

  $("[data-admin-reviews]").innerHTML = state.reviews.map(review => `
    <article class="admin-row">
      <div><strong>${review.name}</strong><p>${review.rating}/5 - ${review.comment}</p></div>
      <div class="admin-actions"><button class="small-btn danger" type="button" data-delete-review="${review.id}">Delete</button></div>
    </article>
  `).join("");
}

function openAdminDashboard() {
  state.admin = { signedIn: true };
  save("zaghloulAdmin", state.admin);
  closeLayer("[data-admin-modal]");
  $("[data-admin-dashboard]").classList.add("is-open");
  renderAdmin();
  $("#admin").scrollIntoView({ behavior: "smooth" });
}

document.addEventListener("click", event => {
  const target = event.target;
  const add = target.closest("[data-add]");
  if (add) addToCart(add.dataset.add);
  const inc = target.closest("[data-inc]");
  if (inc) updateQty(inc.dataset.inc, 1);
  const dec = target.closest("[data-dec]");
  if (dec) updateQty(dec.dataset.dec, -1);
  const remove = target.closest("[data-remove]");
  if (remove) {
    state.cart = state.cart.filter(item => item.id !== remove.dataset.remove);
    renderCart();
  }
  if (target.closest("[data-cart-open]")) openLayer("[data-cart-drawer]");
  if (target.closest("[data-cart-close]")) closeLayer("[data-cart-drawer]");
  const copyAccount = target.closest("[data-copy-account]");
  if (copyAccount) copyText(copyAccount.dataset.copyAccount);
  if (target.closest("[data-auth-open]")) { setAuthTab("login"); openLayer("[data-auth-modal]"); }
  if (target.closest("[data-auth-close]")) closeLayer("[data-auth-modal]");
  if (target.closest("[data-checkout-open]")) openCheckout();
  if (target.closest("[data-admin-open]")) {
    if (state.admin?.signedIn) {
      $("[data-admin-dashboard]").classList.add("is-open");
      renderAdmin();
      $("#admin").scrollIntoView({ behavior: "smooth" });
    } else {
      openLayer("[data-admin-modal]");
    }
  }
  if (target.closest("[data-admin-close]")) closeLayer("[data-admin-modal]");
  if (target.closest("[data-admin-logout]")) {
    state.admin = null;
    save("zaghloulAdmin", null);
    $("[data-admin-dashboard]").classList.remove("is-open");
    showToast("Admin logged out.");
  }
  const scroll = target.closest("[data-scroll]");
  if (scroll) $(scroll.dataset.scroll).scrollIntoView({ behavior: "smooth" });
  const authTab = target.closest("[data-auth-tab]");
  if (authTab) setAuthTab(authTab.dataset.authTab);
  const category = target.closest("[data-category]");
  if (category) {
    state.category = category.dataset.category;
    $$("[data-category]").forEach(tab => tab.classList.toggle("is-active", tab === category));
    renderMenu();
  }
  if (target.closest("[data-review-focus]")) {
    document.querySelector("[name='topic']").value = "Review feedback";
    $("#contact").scrollIntoView({ behavior: "smooth" });
  }
  const adminTab = target.closest("[data-admin-tab]");
  if (adminTab) {
    $$("[data-admin-tab]").forEach(tab => tab.classList.toggle("is-active", tab === adminTab));
    $$("[data-admin-panel]").forEach(panel => panel.classList.toggle("is-active", panel.dataset.adminPanel === adminTab.dataset.adminTab));
  }
  const status = target.closest("[data-status]");
  if (status) {
    const order = state.orders.find(item => item.id === status.dataset.status);
    if (order) order.status = status.dataset.next;
    save("zaghloulOrders", state.orders);
    renderAdmin();
  }
  const deleteOrder = target.closest("[data-delete-order]");
  if (deleteOrder) {
    state.orders = state.orders.filter(order => order.id !== deleteOrder.dataset.deleteOrder);
    save("zaghloulOrders", state.orders);
    renderAdmin();
  }
  const toggleMenu = target.closest("[data-toggle-menu]");
  if (toggleMenu) {
    const item = state.menu.find(menuItem => menuItem.id === toggleMenu.dataset.toggleMenu);
    if (item) item.active = item.active === false;
    save("zaghloulMenu", state.menu);
    renderMenu();
    renderAdmin();
  }
  const deleteMenu = target.closest("[data-delete-menu]");
  if (deleteMenu) {
    state.menu = state.menu.filter(item => item.id !== deleteMenu.dataset.deleteMenu);
    save("zaghloulMenu", state.menu);
    renderMenu();
    renderAdmin();
  }
  const deleteReview = target.closest("[data-delete-review]");
  if (deleteReview) {
    state.reviews = state.reviews.filter(review => review.id !== deleteReview.dataset.deleteReview);
    save("zaghloulReviews", state.reviews);
    renderReviews();
    renderAdmin();
  }
});

$("#menu-search").addEventListener("input", event => {
  state.search = event.target.value;
  renderMenu();
});

$$("[name='paymentMethod']").forEach(input => {
  input.addEventListener("change", event => setPayment(event.target.value));
});

$("[data-auth-form='signup']").addEventListener("submit", event => {
  event.preventDefault();
  state.user = { name: $("#signup-name").value.trim(), email: $("#signup-email").value.trim() };
  save("zaghloulUser", state.user);
  closeLayer("[data-auth-modal]");
  showToast(`Welcome, ${state.user.name}.`);
});

$("[data-auth-form='login']").addEventListener("submit", event => {
  event.preventDefault();
  const email = $("#login-email").value.trim();
  state.user = load("zaghloulUser", null) || { name: email.split("@")[0], email };
  save("zaghloulUser", state.user);
  closeLayer("[data-auth-modal]");
  showToast(`Logged in as ${state.user.email}.`);
});

$("[data-admin-login-form]").addEventListener("submit", event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  if (data.email === "admin@zaghloul.ca" && data.password === "admin123") openAdminDashboard();
  else showToast("Wrong admin credentials.");
});

$("[data-contact-form]").addEventListener("submit", event => {
  event.preventDefault();
  save("zaghloulLastMessage", { ...Object.fromEntries(new FormData(event.currentTarget).entries()), sentAt: new Date().toISOString() });
  $("[data-contact-success]").classList.add("is-visible");
  event.currentTarget.reset();
});

$("[data-checkout-form]").addEventListener("submit", event => {
  event.preventDefault();
  if (!state.cart.length) return showToast("Your cart is empty.");
  const order = {
    id: `ZG-${Date.now().toString().slice(-6)}`,
    items: state.cart,
    totals: cartSummary(),
    details: Object.fromEntries(new FormData(event.currentTarget).entries()),
    status: "New",
    createdAt: new Date().toISOString()
  };
  state.orders.unshift(order);
  save("zaghloulOrders", state.orders);
  save("zaghloulLastOrder", order);
  state.cart = [];
  renderCart();
  renderAdmin();
  $("[data-order-success]").textContent = `Order ${order.id} placed. Admin dashboard has been updated.`;
  $("[data-order-success]").classList.add("is-visible");
  showToast("Order placed successfully.");
});

$("[data-admin-menu-form]").addEventListener("submit", event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  state.menu.push({
    id: uid("item"),
    name: data.name,
    price: Number(data.price),
    category: data.category,
    description: data.description,
    image: data.image || fallbackImage,
    tags: [data.category],
    active: true
  });
  save("zaghloulMenu", state.menu);
  event.currentTarget.reset();
  renderMenu();
  renderAdmin();
  showToast("Menu item added.");
});

$("[data-admin-review-form]").addEventListener("submit", event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  state.reviews.unshift({ id: uid("review"), name: data.name, rating: Number(data.rating), comment: data.comment });
  save("zaghloulReviews", state.reviews);
  event.currentTarget.reset();
  renderReviews();
  renderAdmin();
  showToast("Review added.");
});

$("[data-admin-settings-form]").addEventListener("submit", event => {
  event.preventDefault();
  state.settings = Object.fromEntries(new FormData(event.currentTarget).entries());
  save("zaghloulSettings", state.settings);
  renderAdmin();
  showToast("Settings saved.");
});

$("#card-number").addEventListener("input", event => {
  event.target.value = event.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
});
$("#card-expiry").addEventListener("input", event => {
  const value = event.target.value.replace(/\D/g, "").slice(0, 4);
  event.target.value = value.length > 2 ? `${value.slice(0, 2)}/${value.slice(2)}` : value;
});
$("#card-cvc").addEventListener("input", event => {
  event.target.value = event.target.value.replace(/\D/g, "").slice(0, 4);
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeLayer("[data-cart-drawer]");
    closeLayer("[data-auth-modal]");
    closeLayer("[data-admin-modal]");
  }
});

renderMenu();
renderReviews();
renderCart();
setPayment("Card");
if (state.admin?.signedIn) {
  $("[data-admin-dashboard]").classList.add("is-open");
  renderAdmin();
} else {
  renderAdmin();
}
