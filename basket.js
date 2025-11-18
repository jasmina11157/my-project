function getCart() {
  const cart = localStorage.getItem('cart');
  return cart ? JSON.parse(cart) : {};
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function updateQuantity(productId, delta) {
  const cart = getCart();
  cart[productId] = (cart[productId] || 0) + delta;

  if (cart[productId] <= 0) {
    delete cart[productId];
  }

  saveCart(cart);
  loadBasket();
}

function removeItem(productId) {
  const cart = getCart();
  delete cart[productId];
  saveCart(cart);
  loadBasket();
}

function loadBasket() {
  const cart = getCart();
  
  fetch('../db.json')
    .then(res => res.json())
    .then(data => {
      const products = data.products;
      const container = document.getElementById('basket-items');
      const countEl = document.getElementById('basket-count');
      const totalEl = document.getElementById('basket-total');
      
      container.innerHTML = '';
      let total = 0;
      let itemCount = 0;
      
      products.forEach(product => {
        const quantity = cart[product.id];
        if (!quantity) return;
        
        itemCount += quantity;
        total += product.price * quantity;
        
        const item = document.createElement('div');
        item.className = 'flex items-center justify-between border-b pb-4';
        
        item.innerHTML = `
          <div class="flex items-center gap-4">
            <img src="${product.image}" alt="${product.title}" class="w-24 h-24 object-cover rounded-xl bg-gray-200">
            <div>
              <h4 class="font-semibold">${product.title}</h4>
              <p class="text-sm text-gray-500">Доставим завтра</p>
              <p class="text-sm text-gray-500">Продавец: Uzum Market</p>
            </div>
          </div>
          
          <div class="text-right">
            <p class="font-bold text-purple-600">${product.price * quantity} ₽</p>
            <div class="flex items-center gap-2 mt-2">
              <button onclick="updateQuantity('${product.id}', -1)" class="px-2 py-1 bg-gray-200 rounded">–</button>
              <span>${quantity}</span>
              <button onclick="updateQuantity('${product.id}', 1)" class="px-2 py-1 bg-gray-200 rounded">+</button>
            </div>
            <button onclick="removeItem('${product.id}')" class="text-red-500 text-sm mt-2">Удалить</button>
          </div>
        `;
        
        container.appendChild(item);
      });
      
      countEl.textContent = itemCount;
      totalEl.textContent = `${total} ₽`;
      
      if (itemCount === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-10">Корзина пуста</p>';
      }
    })
    .catch(err => console.error('Ошибка загрузки товаров:', err));
}

document.addEventListener('DOMContentLoaded', loadBasket);
const checkoutBtn = document.getElementById("checkout-btn");
const orderModal = document.getElementById("order-modal");
const closeOrderModal = document.getElementById("close-order-modal");
const orderProducts = document.getElementById("order-products");

// Открытие модалки
checkoutBtn.addEventListener("click", async () => {
  const cart = getCart();

  if (Object.keys(cart).length === 0) {
    alert("Корзина пуста!");
    return;
  }

  const res = await fetch("../db.json");
  const data = await res.json();
  const products = data.products;

  orderProducts.innerHTML = "";

  Object.keys(cart).forEach(id => {
    const product = products.find(p => p.id == id);
    if (!product) return;

    const img = document.createElement("img");
    img.src = product.image;
    img.className = "w-14 h-14 rounded object-cover";
    orderProducts.appendChild(img);
  });

  // Показать модалку
  orderModal.classList.remove("hidden");
  orderModal.classList.add("flex");

  // Очистить корзину
  localStorage.removeItem("cart");

  // Перерисовать корзину (теперь пустая)
  loadBasket();
});

// Закрытие модалки и переход на главную
closeOrderModal.addEventListener("click", () => {
  orderModal.classList.add("hidden");
  orderModal.classList.remove("flex");
  window.location.href = "index.html";
});
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let products = [];

// Загружаем товары из db.json
fetch("../db.json")
  .then(res => res.json())
  .then(data => {
    products = data.products;
    renderCart();
  });

// =============================
// РЕНДЕР КОРЗИНЫ
// =============================
function renderCart() {
  const list = document.getElementById("cart-list");
  const countEl = document.getElementById("cart-count");
  const totalEl = document.getElementById("cart-total");

  list.innerHTML = "";

  if (!cart.length) {
    list.innerHTML = "<p>Корзина пуста</p>";
    countEl.textContent = "0";
    totalEl.textContent = "0";
    return;
  }

  let totalPrice = 0;

  cart.forEach(item => {
    const product = products.find(p => p.id === item.id);
    if (!product) return;

    const sum = product.price * item.quantity;
    totalPrice += sum;

    const row = document.createElement("div");
    row.className = "cart-row";

    row.innerHTML = `
      <img src="${product.image}" class="w-24 h-24 object-cover rounded-xl" />
      
      <div class="flex flex-col flex-1 ml-3">
        <h3 class="font-bold text-gray-800">${product.title}</h3>
        <p class="text-purple-600 font-semibold">${product.price} сум</p>
      </div>

      <div class="flex items-center gap-2">
        <button class="minus btn">-</button>
        <span>${item.quantity}</span>
        <button class="plus btn">+</button>
      </div>

      <div class="text-right w-24 font-bold">${sum} сум</div>

      <button class="delete text-red-600 ml-4">Удалить</button>
    `;

    // кнопка +
    row.querySelector(".plus").addEventListener("click", () => {
      item.quantity++;
      saveCart();
      renderCart();
    });

    // кнопка -
    row.querySelector(".minus").addEventListener("click", () => {
      if (item.quantity > 1) item.quantity--;
      else cart = cart.filter(c => c.id !== item.id);
      saveCart();
      renderCart();
    });

    // кнопка удалить
    row.querySelector(".delete").addEventListener("click", () => {
      cart = cart.filter(c => c.id !== item.id);
      saveCart();
      renderCart();
    });

    list.appendChild(row);
  });

  countEl.textContent = cart.length;
  totalEl.textContent = totalPrice;
}

// =============================
// СОХРАНЕНИЕ
// =============================
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

