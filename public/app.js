// FoodExpress browser JavaScript: calls the Node.js REST API.
let selectedRestaurant = null;
let currentMenu = [];
let cart = [];
let toastTimer;

const $ = id => document.getElementById(id);
const money = value => `₹${Number(value).toLocaleString("en-IN")}`;

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

async function api(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

function notify(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}

function showSection(section) {
  ["homeSection", "menuSection", "cartSection", "confirmationSection", "trackingSection"]
    .forEach(id => $(id).hidden = id !== section);
  $("homeNav").classList.toggle("active", section === "homeSection");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showHome() { showSection("homeSection"); }
function showTrackOrder() {
  $("trackingResult").innerHTML = "";
  showSection("trackingSection");
}

async function loadRestaurants() {
  try {
    const restaurants = await api("/api/restaurants");
    $("restaurantList").innerHTML = restaurants.map(restaurant => `
      <article class="restaurant-card">
        <img src="${escapeHTML(restaurant.image)}" alt="${escapeHTML(restaurant.name)}" loading="lazy">
        <div class="restaurant-info">
          <h3>${escapeHTML(restaurant.name)}</h3>
          <p>${escapeHTML(restaurant.description)}</p>
          <div class="card-bottom">
            <span class="cuisine-tag">${escapeHTML(restaurant.cuisine)}</span>
            <button class="small-button" onclick="loadMenu(${Number(restaurant.id)})">View menu →</button>
          </div>
        </div>
      </article>
    `).join("");
  } catch (error) {
    $("restaurantList").innerHTML = `<p class="muted">${escapeHTML(error.message)}</p>`;
  }
}

async function loadMenu(id) {
  try {
    const [menu, restaurants] = await Promise.all([
      api(`/api/restaurants/${id}/menu`),
      api("/api/restaurants")
    ]);
    selectedRestaurant = restaurants.find(item => item.id === Number(id));
    currentMenu = menu;
    $("restaurantName").textContent = selectedRestaurant.name;
    $("menuList").innerHTML = menu.map((item, index) => `
      <article class="menu-item">
        <div><h3>${escapeHTML(item.item)}</h3><span class="price">${money(item.price)}</span></div>
        <button class="small-button" onclick="addToCart(${index})">Add to cart +</button>
      </article>
    `).join("");
    showSection("menuSection");
  } catch (error) { notify(error.message); }
}

function addToCart(index) {
  const item = currentMenu[index];
  if (!selectedRestaurant || !item) return;
  if (cart.length && cart[0].restaurantId !== selectedRestaurant.id) {
    notify("Please finish or clear your current restaurant cart first.");
    return;
  }
  const existing = cart.find(line => line.item === item.item);
  if (existing) existing.qty += 1;
  else cart.push({ restaurantId: selectedRestaurant.id, item: item.item, price: item.price, qty: 1 });
  updateCartCount();
  notify(`${item.item} added to cart`);
}

function updateCartCount() {
  $("cartCount").textContent = cart.reduce((sum, item) => sum + item.qty, 0);
}

function showCart() {
  if (!cart.length) {
    $("cartItems").innerHTML = "";
    $("emptyCart").hidden = false;
    $("cartSubtotal").textContent = money(0);
    $("cartTotal").textContent = money(0);
    showSection("cartSection");
    return;
  }
  $("emptyCart").hidden = true;
  $("cartItems").innerHTML = cart.map((item, index) => `
    <div class="cart-row">
      <div><h3>${escapeHTML(item.item)}</h3><p>${money(item.price)} each · ${money(item.price * item.qty)}</p></div>
      <div class="quantity">
        <button aria-label="Decrease quantity" onclick="changeQuantity(${index}, -1)">−</button>
        <strong>${item.qty}</strong>
        <button aria-label="Increase quantity" onclick="changeQuantity(${index}, 1)">+</button>
        <button class="remove-button" onclick="removeItem(${index})">Remove</button>
      </div>
    </div>
  `).join("");
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  $("cartSubtotal").textContent = money(total);
  $("cartTotal").textContent = money(total);
  showSection("cartSection");
}

function changeQuantity(index, amount) {
  if (!cart[index]) return;
  cart[index].qty += amount;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  updateCartCount();
  showCart();
}

function removeItem(index) {
  cart.splice(index, 1);
  updateCartCount();
  showCart();
}

async function placeOrder() {
  if (!cart.length) return notify("Your cart is empty.");
  const address = $("address").value.trim();
  if (address.length < 8) return notify("Please enter a complete delivery address.");

  const button = $("placeOrderButton");
  button.disabled = true;
  button.textContent = "Placing order...";
  try {
    const order = await api("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        restaurantId: selectedRestaurant.id,
        items: cart.map(({ item, qty }) => ({ item, qty })),
        address
      })
    });
    $("orderDetails").innerHTML = `
      <strong>Order ID:</strong> #${order.orderId}<br>
      <strong>Restaurant:</strong> ${escapeHTML(order.restaurant)}<br>
      <strong>Items:</strong> ${order.items.map(item => `${escapeHTML(item.item)} × ${item.qty}`).join(", ")}<br>
      <strong>Delivery address:</strong> ${escapeHTML(order.address)}<br>
      <strong>Total:</strong> ${money(order.total)}<br>
      <strong>Status:</strong> ${escapeHTML(order.status)}
    `;
    cart = [];
    selectedRestaurant = null;
    $("address").value = "";
    updateCartCount();
    showSection("confirmationSection");
  } catch (error) {
    notify(error.message);
  } finally {
    button.disabled = false;
    button.textContent = "Place order";
  }
}

async function trackOrder() {
  const id = $("orderId").value.trim();
  if (!id) return notify("Enter your Order ID.");
  try {
    const order = await api(`/api/orders/${encodeURIComponent(id)}`);
    $("trackingResult").innerHTML = `
      <div class="tracking-result">
        <strong>Order #${order.orderId}</strong><br>
        Restaurant: ${escapeHTML(order.restaurant)}<br>
        Items: ${order.items.map(item => `${escapeHTML(item.item)} × ${item.qty}`).join(", ")}<br>
        Total: ${money(order.total)}<br>
        Status: <strong>${escapeHTML(order.status)}</strong><br>
        Delivery address: ${escapeHTML(order.address)}
      </div>
    `;
  } catch (error) {
    $("trackingResult").innerHTML = `<p class="muted">${escapeHTML(error.message)}</p>`;
  }
}

$("trackingForm").addEventListener("submit", event => {
  event.preventDefault();
  trackOrder();
});

loadRestaurants();
