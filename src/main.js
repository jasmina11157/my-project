// Список продуктов (будет заполнен при загрузке)
let products = [];

// ❤️ Избранное (ids)
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

// 🔹 Ma'lumotlarni JSON fayldan olish
fetch('../db.json')
  .then(response => {
    if (!response.ok) throw new Error('Xatolik: db.json yuklanmadi');
    return response.json();
  })
  .then(data => {
    products = data.products;
    showProducts(products);
    renderFavorites();
  })
  .catch(error => console.error(error));

// 🔹 Kartочкаларды ko‘rsatish funksiyasi (Uzum Market uslubida)
function showProducts(productsList) {
  const mainContainer = document.getElementById("product-container");
  mainContainer.innerHTML = "";

  productsList.forEach(product => {
    const card = document.createElement("div");
    card.className =
      "bg-white rounded-2xl shadow-md hover:shadow-lg transition hover:-translate-y-1 cursor-pointer w-[210px] flex flex-col relative overflow-hidden";

    // Добавляем обработчик клика на карточку для открытия страницы товара
    card.onclick = (e) => {
      if (!e.target.closest('button')) {
        window.location.href = `product.html?id=${product.id}`;
      }
    };

    // 🏷 Badge
    const badge = document.createElement("div");
    badge.textContent = product.price < 50 ? "СУПЕРЦЕНА" : "ОРИГИНАЛ";
    badge.className =
      "absolute top-69 left-2 bg-red-500 text-white text-[10px] px-2 py-[2px] rounded-md font-semibold";
    card.appendChild(badge);

    // 🖼 Rasm
    const img = document.createElement('img');
    img.src = product.image;
    img.alt = product.title;
    img.className = "w-full h-[300px] object-cover rounded-xl mb-1";
    card.appendChild(img);

    // 💰 Narxlar
    const priceBox = document.createElement("div");
    priceBox.className = "flex flex-col px-2";

    const price = document.createElement("p");
    price.className = "text-[13px] font-bold text-purple-500";
    price.textContent = `${product.price} сум`;
    priceBox.appendChild(price);

    if (product.old_price) {
      const oldPrice = document.createElement("span");
      oldPrice.className = "text-[11px] text-gray-400 line-through";
      oldPrice.textContent = `${product.old_price} сум`;
      priceBox.appendChild(oldPrice);
    }

    const monthly = document.createElement("div");
    monthly.className =
      "bg-yellow-300 text-gray-800 text-[10px] font-semibold rounded-sm px-4 py-[1px] mt-[2px] w-fit";
    monthly.textContent = `${Math.round(product.price / 12)} сум/мес`;
    priceBox.appendChild(monthly);

    card.appendChild(priceBox);

    // 📦 Nomi
    const title = document.createElement("h3");
    title.className =
      "text-[12px] text-gray-900 font-medium leading-snug px-2 line-clamp-2";
    title.textContent = product.title;
    card.appendChild(title);

    // ⭐️ Reyting
    const star = document.createElement("p");
    star.className = "text-[11px] text-gray-500 px-2";
    star.textContent = product.star;
    card.appendChild(star);

    // Кнопка "В корзину"
    const btn = document.createElement("button");
    btn.className = "bg-purple-600 text-white text-[12px] font-medium rounded-lg py-1.5 mx-2 hover:bg-purple-700 transition mt-auto";
    btn.textContent = "В корзину";
    btn.dataset.id = product.id;
    btn.addEventListener('click', function() {
      const cart = JSON.parse(localStorage.getItem('cart') || '{}');
      cart[product.id] = (cart[product.id] || 0) + 1;
      localStorage.setItem('cart', JSON.stringify(cart));
      btn.classList.add('bg-gray-400', 'text-gray-200');
      btn.classList.remove('bg-purple-600', 'hover:bg-purple-700', 'text-white');
      btn.disabled = true;
      btn.textContent = 'Товар добавлен в корзину';
    });
    card.appendChild(btn);
 
    // ❤️ Yurakcha tugmasi
    const favBtn = document.createElement("button");
favBtn.innerHTML = favorites.includes(product.id) ? "♥" : "♡";
favBtn.title = favorites.includes(product.id) ? "Убрать из избранного" : "Добавить в избранное";
favBtn.className =
  "absolute top-2 right-2 text-[20px] text-gray-800 hover:text-purple-600 transition bg-white rounded-full w-8 h-8 flex items-center justify-center";
if (favorites.includes(product.id)) {
  favBtn.classList.add("text-purple-600");}
  favBtn.dataset.id = product.id;
    card.appendChild(favBtn);

    // Обработчик кнопки избранного
    favBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = product.id;
      toggleFavorite(id);
    });

    mainContainer.appendChild(card);
  });
}

// Сохранить избранное в localStorage
function saveFavorites() {
  localStorage.setItem("favorites", JSON.stringify(favorites));
}

// Добавить/удалить из избранного
function toggleFavorite(id) {
  const idx = favorites.indexOf(id);
  if (idx === -1) {
    favorites.push(id);
  } else {
    favorites.splice(idx, 1);
  }
  saveFavorites();
  // Обновляем список и кнопки
  showProducts(products);
  renderFavorites();
}

// Рендер избранных товаров в модальном окне
function renderFavorites() {
  const listEl = document.getElementById('favorites-list');
  const emptyEl = document.getElementById('favorites-empty');
  listEl.innerHTML = '';

  if (!favorites.length) {
    emptyEl.style.display = 'block';
    return;
  } else {
    emptyEl.style.display = 'none';
  }

  favorites.forEach(id => {
    const product = products.find(p => p.id === id);
    if (!product) return;

    // Карточка как на главной
    const card = document.createElement('div');
    card.className =
      "bg-white rounded-2xl shadow-md hover:shadow-lg transition hover:-translate-y-1 cursor-pointer w-[210px] flex flex-col relative overflow-hidden";

    // 🏷 Badge
    const badge = document.createElement("div");
    badge.textContent = product.price < 50 ? "СУПЕРЦЕНА" : "ОРИГИНАЛ";
    badge.className =
      "absolute top-2 left-2 bg-red-500 text-white text-[10px] px-2 py-[2px] rounded-md font-semibold";
    card.appendChild(badge);

    // 🖼 Rasm
    const img = document.createElement('img');
    img.src = product.image;
    img.alt = product.title;
    img.className = "w-full h-[300px] object-cover rounded-xl mb-1";
    card.appendChild(img);

    // 💰 Narxlar
    const priceBox = document.createElement("div");
    priceBox.className = "flex flex-col px-2";

    const price = document.createElement("p");
    price.className = "text-[13px] font-bold text-purple-500";
    price.textContent = `${product.price} сум`;
    priceBox.appendChild(price);

    if (product.old_price) {
      const oldPrice = document.createElement("span");
      oldPrice.className = "text-[11px] text-gray-400 line-through";
      oldPrice.textContent = `${product.old_price} сум`;
      priceBox.appendChild(oldPrice);
    }

    const monthly = document.createElement("div");
    monthly.className =
      "bg-yellow-300 text-gray-800 text-[10px] font-semibold rounded-sm px-4 py-[1px] mt-[2px] w-fit";
    monthly.textContent = `${Math.round(product.price / 12)} сум/мес`;
    priceBox.appendChild(monthly);

    card.appendChild(priceBox);

    // 📦 Nomi
    const title = document.createElement("h3");
    title.className =
      "text-[12px] text-gray-900 font-medium leading-snug px-2 line-clamp-2";
    title.textContent = product.title;
    card.appendChild(title);

    // ⭐️ Reyting
    const star = document.createElement("p");
    star.className = "text-[11px] text-gray-500 px-2";
    star.textContent = product.star;
    card.appendChild(star);

    // 🛒 Кнопка
    const btn = document.createElement("button");
    btn.className =
      "bg-purple-600 text-white text-[12px] font-medium rounded-lg py-1.5 mx-2 hover:bg-purple-700 transition";
    btn.textContent = "В корзину";
    btn.onclick = (e) => {
      e.stopPropagation();
      const cart = JSON.parse(localStorage.getItem('cart') || '{}');
      cart[product.id] = (cart[product.id] || 0) + 1;
      localStorage.setItem('cart', JSON.stringify(cart));
      alert('Товар добавлен в корзину!');
    };
    card.appendChild(btn);

    // ❤️ Yurakcha tugmasi
    const favBtn = document.createElement("button");
    favBtn.innerHTML = favorites.includes(product.id) ? "♥" : "♡";
    favBtn.title = favorites.includes(product.id) ? "Убрать из избранного" : "Добавить в избранное";
    favBtn.className =
      "absolute top-2 right-2 text-[20px] text-gray-800  bg-white rounded-full w-8 h-8 flex items-center justify-center";
    favBtn.dataset.id = product.id;
    card.appendChild(favBtn);

    favBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(product.id);
    });

    listEl.appendChild(card);
  });
}

// ----------------- UI: каталог, логин (сохраним вашу логику) -----------------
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

// Login modal
const loginBtn = document.querySelector('a[href=\"/login\"]');
const loginModal = document.getElementById('login-modal');

loginBtn.addEventListener('click', (e) => {
  e.preventDefault();
  loginModal.classList.toggle('hidden');
  loginModal.classList.toggle('flex');
});

loginModal.addEventListener('click', (e) => {
  if (e.target === loginModal) {
    loginModal.classList.add('hidden');
    loginModal.classList.remove('flex');
  }
});

// ----------------- Избранное: открытие/закрытие модалки -----------------
const favLink = document.querySelector('a[href=\"/favorites\"]');
const favModal = document.getElementById('favorites-modal');
const favClose = document.getElementById('favorites-close');

if (favLink) {
  favLink.addEventListener('click', (e) => {
    e.preventDefault();
    // Показать модалку
    favModal.classList.remove('hidden');
    favModal.classList.add('flex');
    renderFavorites();
  });
}

if (favClose) {
  favClose.addEventListener('click', () => {
    favModal.classList.add('hidden');
    favModal.classList.remove('flex');
  });
}

// Закрытие кликом за пределами карточки
if (favModal) {
  favModal.addEventListener('click', (e) => {
    if (e.target === favModal) {
      favModal.classList.add('hidden');
      favModal.classList.remove('flex');
    }
  });
}
// ----------------- Корзина: счетчик и кнопки + - -----------------
function loadBasket() {
  const container = document.getElementById('basket-items');
  const countEl = document.getElementById('basket-item-count');
  const totalEl = document.getElementById('basket-total-price');

  const cart = JSON.parse(localStorage.getItem('cart') || '{}');

  fetch('./db.json')
    .then(res => res.json())
    .then(data => {
      const products = data.products || data;
      container.innerHTML = '';
      let itemCount = 0;
      let total = 0;

      Object.keys(cart).forEach(productId => {
        const quantity = cart[productId];
        const product = products.find(p => p.id == productId);
        if (!product) return;

        itemCount += quantity;
        total += product.price * quantity;

        const item = document.createElement('div');
        item.className = 'border-b border-gray-200 py-4 flex justify-between items-center';

        item.innerHTML = `
          <div>
            <h4 class="font-medium text-gray-900">${product.title}</h4>
            <p class="text-sm text-gray-500">${product.price} сум x ${quantity}</p>
            <div class="mt-2 flex items-center gap-2">
              <button data-id="${product.id}" class="decrease-btn bg-gray-200 text-gray-700 px-2 rounded">-</button>
              <span class="px-2">${quantity}</span>
              <button data-id="${product.id}" class="increase-btn bg-gray-200 text-gray-700 px-2 rounded">+</button>
              <button data-id="${product.id}" class="remove-btn text-red-500 ml-4">Удалить</button>
            </div>
          </div>
          <p class="font-bold text-purple-600">${product.price * quantity} сум</p>
        `;

        container.appendChild(item);
      });

      countEl.textContent = itemCount;
      totalEl.textContent = total + ' сум';

      // Навешиваем обработчики на кнопки +
      container.querySelectorAll('.increase-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.id;
          cart[id] = (cart[id] || 0) + 1;
          localStorage.setItem('cart', JSON.stringify(cart));
          loadBasket();
        });
      });

      // Навешиваем обработчики на кнопки -
      container.querySelectorAll('.decrease-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.id;
          if (cart[id] > 1) {
            cart[id] -= 1;
          } else {
            delete cart[id];
          }
          localStorage.setItem('cart', JSON.stringify(cart));
          loadBasket();
        });
      });

      // Навешиваем обработчики на кнопки удалить
      container.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.id;
          delete cart[id];
          localStorage.setItem('cart', JSON.stringify(cart));
          loadBasket();
        });
      });
    })
    .catch(err => console.error('Ошибка загрузки корзины:', err));
}

// Загружаем корзину при загрузке страницы
document.addEventListener('DOMContentLoaded', loadBasket);