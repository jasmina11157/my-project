const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get('id');

let products = [];
let favorites = JSON.parse(localStorage.getItem("favorites") || "[]");

fetch('./db.json')
  .then(res => res.json())
  .then(data => {
    products = data.products;
    showProducts(products);
  

    if (productId) {
      const product = products.find(item => item.id == productId);
      if (!product) throw new Error('Товар не найден');

      const monthly12 = Math.round(product.price / 12);
      const monthlyEl = document.getElementById("monthly-12");
      if (monthlyEl) monthlyEl.textContent = monthly12 + " сум/мес";

      const titleEl = document.getElementById('product-title');
      if (titleEl) titleEl.textContent = product.title;

      const starEl = document.getElementById('product-star');
      if (starEl) starEl.textContent = product.star;

      const imgEl = document.getElementById('product-image');
      if (imgEl) imgEl.src = product.image;

      const priceEl = document.getElementById('product-price');
      if (priceEl) priceEl.textContent = product.price + ' сум';

      const oldPriceEl = document.getElementById('product-oldprice');
      if (oldPriceEl && product.old_price) oldPriceEl.textContent = product.old_price + ' сум';
    }
  })
  .catch(err => console.error('Ошибка загрузки товаров:', err));

function showProducts(productsList) {
  const mainContainer = document.getElementById("product-container");
  if (!mainContainer) return;
  mainContainer.innerHTML = "";

  productsList.forEach(product => {
    const card = document.createElement("div");
    card.className = "bg-white rounded-2xl shadow-md hover:shadow-lg transition hover:-translate-y-1 cursor-pointer w-[210px] flex flex-col relative overflow-hidden";

    const img = document.createElement('img');
    img.src = product.image;
    img.alt = product.title;
    img.className = "w-full h-[300px] object-cover rounded-xl mb-1";
    card.appendChild(img);

    const title = document.createElement("h3");
    title.className = "text-[12px] text-gray-900 font-medium px-2 line-clamp-2";
    title.textContent = product.title;
    card.appendChild(title);

    const price = document.createElement("p");
    price.className = "text-[13px] font-bold text-purple-500 px-2";
    price.textContent = product.price + ' сум';
    card.appendChild(price);

    const btn = document.createElement("button");
    btn.className = "add-to-cart-btn bg-purple-600 text-white text-[12px] font-medium rounded-lg py-1.5 mx-2 hover:bg-purple-700 transition mt-auto";
    btn.textContent = "В корзину";
    btn.dataset.id = product.id;
    btn.addEventListener('click', () => addToCart(product.id));
    card.appendChild(btn);

    const favBtn = document.createElement("button");
    favBtn.className = "favorite-btn absolute top-2 right-2 text-[20px] text-gray-800 hover:text-purple-600 transition bg-white rounded-full w-8 h-8 flex items-center justify-center";
    favBtn.dataset.id = product.id;
    favBtn.innerHTML = favorites.includes(product.id) ? "♥️" : "♡";
    favBtn.addEventListener('click', () => toggleFavorite(product.id, favBtn));
    card.appendChild(favBtn);

    mainContainer.appendChild(card);
  });
}

let quantity = 1;
const quantitySpan = document.getElementById('quantity');
const minusBtn = document.getElementById('minus-btn');
const plusBtn = document.getElementById('plus-btn');
const addToCartBtn = document.getElementById('add-to-cart');
const quantityBlock = document.getElementById('quantity-block');
let cartStep = 0;

addToCartBtn.onclick = () => {
  const cart = JSON.parse(localStorage.getItem('cart') || '{}');
  cart[productId] = (cart[productId] || 0) + 1;
  localStorage.setItem('cart', JSON.stringify(cart));
  addToCartBtn.classList.add('bg-gray-400', 'text-gray-200');
  addToCartBtn.classList.remove('bg-purple-500', 'hover:bg-purple-400', 'text-gray-800');
  addToCartBtn.disabled = true;
  addToCartBtn.textContent = 'Товар добавлен в корзину';
};

minusBtn.onclick = () => {
  if (quantity > 1) {
    quantity--;
    quantitySpan.textContent = quantity;
  }
};
plusBtn.onclick = () => {
  quantity++;
  quantitySpan.textContent = quantity;
};

addToCartBtn.addEventListener('click', () => {
  if (quantityBlock.style.display === 'flex') {
    const cart = JSON.parse(localStorage.getItem('cart') || '{}');
    cart[productId] = (cart[productId] || 0) + quantity;
    localStorage.setItem('cart', JSON.stringify(cart));
    addToCartBtn.classList.add('bg-gray-400', 'text-gray-200');
    addToCartBtn.classList.remove('bg-purple-500', 'hover:bg-purple-400', 'text-gray-800');
    addToCartBtn.disabled = true;
    addToCartBtn.textContent = 'Товар добавлен в корзину';
  }
});

function addToCart(productId) {
  const cart = JSON.parse(localStorage.getItem('cart') || '{}');
  cart[productId] = (cart[productId] || 0) + quantity;
  localStorage.setItem('cart', JSON.stringify(cart));
}


fetch('db.json')
  .then(res => res.json())
  .then(data => {
    const product = data.products.find(p => String(p.id) === String(productId));
    if (!product) return;

    function addToCart() {
      const cart = JSON.parse(localStorage.getItem('cart') || '{}');
      cart[product.id] = (cart[product.id] || 0) + 1;
      localStorage.setItem('cart', JSON.stringify(cart));
    }

    function toggleFavorite() {
      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
      const idx = favorites.indexOf(product.id);
      if (idx === -1) {
        favorites.push(product.id);
      } else {
        favorites.splice(idx, 1);
      }
      localStorage.setItem('favorites', JSON.stringify(favorites));
      updateFavoriteBtn();
    }

    function updateFavoriteBtn() {
      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
      const favBtn = document.getElementById('favorite-btn');
      const heartImg = document.getElementById('heart-img');
      if (!favBtn || !heartImg) return;
      if (favorites.includes(product.id)) {
        favBtn.title = 'Убрать из избранного';
        heartImg.style.filter = 'invert(24%) sepia(98%) saturate(7472%) hue-rotate(265deg) brightness(90%) contrast(110%)'; // фиолетовый
      } else {
        favBtn.title = 'Добавить в избранное';
        heartImg.style.filter = '';
      }
    }

    document.getElementById('buy-one-click').onclick = addToCart;
    document.getElementById('add-to-cart').onclick = () => addToCart(product.id);
    document.getElementById('favorite-btn').onclick = toggleFavorite;
    updateFavoriteBtn();
  });