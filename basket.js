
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
            <img src="${product.image || ''}" alt="${product.title}" class="w-24 h-24 object-cover rounded-xl bg-gray-200">
            <div>
              <h4 class="font-semibold">${product.title}</h4>
              <p class="text-sm text-gray-500">Доставим завтра</p>
              <p class="text-sm text-gray-500">Продавец: Uzum Market</p>
            </div>
          </div>
          
          <div class="text-right">
            <p class="font-bold text-purple-600">${product.price * quantity} ₽</p>
            <div class="flex items-center gap-2 mt-2">
              <button onclick="updateQuantity('${product.id}', -1)" class="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300">–</button>
              <span>${quantity}</span>
              <button onclick="updateQuantity('${product.id}', 1)" class="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300">+</button>
            </div>
            <button onclick="removeItem('${product.id}')" class="text-red-500 text-sm mt-2 hover:text-red-600">Удалить</button>
          </div>
        `;
        
        container.appendChild(item);
      });
      
      countEl.textContent = itemCount;
      totalEl.textContent = `${total} $`;
      
      if (itemCount === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-10">Корзина пуста</p>';
      }
    })
    .catch(err => console.error('Ошибка загрузки товаров:', err));
}

document.addEventListener('DOMContentLoaded', loadBasket);
const catalogBtn = document.querySelector("header button");
const catalogMenu = document.getElementById("catalog-menu");

catalogBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  catalogMenu.classList.toggle("hidden");
});

document.addEventListener("click", (e) => {
  if (!catalogBtn.contains(e.target) && !catalogMenu.contains(e.target)) {
    catalogMenu.classList.add("hidden");
  }
});
const cartCount = document.getElementById('cart-count');

document.querySelectorAll('.product-card').forEach(card => {
  const minusBtn = card.querySelector('.minus');
  const plusBtn = card.querySelector('.plus');
  const qty = card.querySelector('.quantity');

  minusBtn.addEventListener('click', () => {
    let current = parseInt(qty.textContent);
    if (current > 0) {
      qty.textContent = current - 1;
      cartCount.textContent = parseInt(cartCount.textContent) - 1;
    }
  });

  plusBtn.addEventListener('click', () => {
    let current = parseInt(qty.textContent);
    qty.textContent = current + 1;
    cartCount.textContent = parseInt(cartCount.textContent) + 1;
  });
});
const checkoutBtn = document.getElementById("checkout-btn");

checkoutBtn.addEventListener("click", () => {

});

