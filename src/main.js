// main.js — единый, чистый файл для твоего проекта
// Работает с HTML, который ты прислала:
// input#searchInput, div#searchDrop (или #searchDropdown), div#searchCards,
// div#recentSearches, button#clearSearches

// ----------------- GLOBAL -----------------
let products = [];
let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
let recentSearches = JSON.parse(localStorage.getItem('recentSearches') || '[]');

// ---------- UTIL ----------
function q(id) { return document.getElementById(id); }
function saveFavorites() { localStorage.setItem('favorites', JSON.stringify(favorites)); }
function saveRecent() { localStorage.setItem('recentSearches', JSON.stringify(recentSearches)); }

// ----------------- FETCH PRODUCTS -----------------
fetch('../db.json')
  .then(res => {
    if (!res.ok) throw new Error('db.json не найден');
    return res.json();
  })
  .then(data => {
    products = data.products || data;
    // инициализация UI
    showProducts(products);
    renderFavorites();
    renderRecentSearches();
  })
  .catch(err => console.error(err));

// ----------------- SHOW PRODUCTS (главная сетка) -----------------
function showProducts(list) {
  const container = q('product-container');
  if (!container) return;
  container.innerHTML = '';

  list.forEach(product => {
    const card = document.createElement('div');
    card.className =
      "bg-white rounded-2xl shadow-md hover:shadow-lg transition hover:-translate-y-1 cursor-pointer w-[210px] flex flex-col relative overflow-hidden";

    card.onclick = (e) => {
      if (!e.target.closest('button'))
        window.location.href = `product.html?id=${product.id}`;
    };

    // badge
    const badge = document.createElement('div');
    badge.className =
      "absolute top-69 left-2 bg-red-500 text-white text-[10px] px-2 py-[2px] rounded-md font-semibold";
    badge.textContent =
      (typeof product.price === "number" && product.price < 50)
        ? "СУПЕРЦЕНА"
        : "ОРИГИНАЛ";
    card.appendChild(badge);

    // image
    const img = document.createElement('img');
    img.src = product.image || '';
    img.alt = product.title || '';
    img.className = "w-full h-[300px] object-cover rounded-xl mb-1";
    card.appendChild(img);

    // price block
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

    // title
    const title = document.createElement("h3");
    title.className =
      "text-[12px] text-gray-900 font-medium leading-snug px-2 line-clamp-2";
    title.textContent = product.title || "";
    card.appendChild(title);

    // star
    const star = document.createElement("p");
    star.className = "text-[11px] text-gray-500 px-2";
    star.textContent = product.star || "";
    card.appendChild(star);

    // button
    const btn = document.createElement("button");
    btn.className =
      "bg-purple-600 text-white text-[12px] font-medium rounded-lg py-1.5 mx-2 hover:bg-purple-700 transition mt-auto";
    btn.textContent = "Завтра";
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const cart = JSON.parse(localStorage.getItem("cart") || "{}");
      cart[product.id] = (cart[product.id] || 0) + 1;
      localStorage.setItem("cart", JSON.stringify(cart));

      btn.classList.remove("bg-purple-600");
      btn.classList.add("bg-gray-400", "text-gray-200");
      btn.disabled = true;
      btn.textContent = "Товар добавлен в корзину";

      if (typeof loadBasket === "function") loadBasket();
    });
    card.appendChild(btn);

    // favorite button
    const favBtn = document.createElement("button");
    favBtn.className =
      "absolute top-2 right-2 text-[20px] text-gray-800 hover:text-purple-600 transition bg-white rounded-full w-8 h-8 flex items-center justify-center";
    favBtn.dataset.id = product.id;

    favBtn.innerHTML = favorites.includes(product.id) ? "♥" : "♡";
    if (favorites.includes(product.id)) favBtn.classList.add("text-purple-600");

    favBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavorite(product.id);

      favBtn.innerHTML = favorites.includes(product.id) ? "♥" : "♡";

      if (favorites.includes(product.id)) favBtn.classList.add("text-purple-600");
      else favBtn.classList.remove("text-purple-600");
    });

    card.appendChild(favBtn);

    container.appendChild(card);
  });
}


// ----------------- FAVORITES -----------------
function toggleFavorite(id) {
  const idx = favorites.indexOf(id);
  if (idx === -1) favorites.push(id);
  else favorites.splice(idx, 1);
  saveFavorites();
  renderFavorites();
  // обновим товары на странице (иконки)
  showProducts(products);
}

function renderFavorites() {
  const listEl = q('favorites-list');
  const emptyEl = q('favorites-empty');
  if (!listEl) return;
  listEl.innerHTML = '';
  if (!favorites.length) {
    if (emptyEl) emptyEl.style.display = 'block';
    return;
  } else {
    if (emptyEl) emptyEl.style.display = 'none';
  }

  favorites.forEach(id => {
    const product = products.find(p => p.id === id);
    if (!product) return;
    const card = document.createElement('div');
    card.className = "bg-white rounded-2xl shadow-md hover:shadow-lg transition hover:-translate-y-1 cursor-pointer w-[210px] flex flex-col relative overflow-hidden";
    card.innerHTML = `
      <img src="${product.image||''}" alt="${product.title||''}" class="w-full object-cover rounded-xl mb-1">
      <div class="flex flex-col px-2">
        <p class="text-[13px] font-bold text-purple-500">${product.price} сум</p>
        ${product.old_price ? `<span class="text-[11px] text-gray-400 line-through">${product.old_price} сум</span>` : ''}
        <div class="bg-yellow-300 text-gray-800 text-[10px] font-semibold rounded-sm px-4  w-fit">${Math.round((product.price||0)/12)} сум/мес</div>
      </div>
      <h3 class="text-[12px] text-gray-900 font-medium leading-snug px-2 line-clamp-2">${product.title||''}</h3>
    `;
    listEl.appendChild(card);
  });
}

// ----------------- SEARCH (dropdown + recent + cards) -----------------
const elSearchInput = q('searchInput'); // твой input id
const elSearchDrop = q('searchDrop') || q('searchDropdown'); // один из них
const elSearchCards = q('searchCards');
const elRecentBox = q('recentSearches');
const elClearSearches = q('clearSearches');

// safe attach: wait DOMContentLoaded before adding listeners if elements not present yet
document.addEventListener('DOMContentLoaded', () => {
  // defensive checks
  if (!elSearchInput) {
    console.warn('searchInput не найден в DOM (id="searchInput")');
    return;
  }

  // focus -> show dropdown
  elSearchInput.addEventListener('focus', () => {
    if (elSearchDrop) elSearchDrop.classList.remove('hidden');
    // show recent if empty
    if (elSearchDrop && elRecentBox) {
      if (!elSearchInput.value.trim()) renderRecentSearches();
    }
  });

  // input -> filter products and render cards
  elSearchInput.addEventListener('input', (e) => {
    const qv = e.target.value.trim().toLowerCase();
    if (!elSearchDrop) return;
    elSearchDrop.classList.remove('hidden');

    if (!qv) {
      renderRecentSearches();
      elSearchCards && (elSearchCards.innerHTML = '');
      return;
    }

    // save query to recent (but don't spam: save when user stops typing? simple save here)
    saveSearchQuery(qv);

    const filtered = products.filter(p => (p.title||'').toLowerCase().includes(qv));
    renderSearchCards(filtered);
  });

  // clear recent
  if (elClearSearches) {
    elClearSearches.addEventListener('click', () => {
      recentSearches = [];
      saveRecent();
      renderRecentSearches();
    });
  }

  // click outside -> close dropdown
  document.addEventListener('click', (ev) => {
    if (!elSearchDrop) return;
    if (ev.target === elSearchInput) return;
    if (!elSearchDrop.contains(ev.target) && ev.target !== elSearchInput) {
      elSearchDrop.classList.add('hidden');
    }
  });

  // initial render of recent
  renderRecentSearches();
});

// render cards in dropdown
function renderSearchCards(list) {
  if (!elSearchCards) return;
  elSearchCards.innerHTML = '';
  if (!Array.isArray(list) || !list.length) {
    elSearchCards.innerHTML = '<p class="text-gray-500 text-sm">Ничего не найдено</p>';
    return;
  }

  list.forEach(product => {
    const card = document.createElement('div');
    card.className = "bg-white rounded-xl border hover:shadow-md cursor-pointer overflow-hidden p-2";
    card.onclick = () => { window.location.href = `product.html?id=${product.id}`; };
    card.innerHTML = `
      <div class="flex items-center gap-2">
        <img src="${product.image||''}" alt="${product.title||''}" class="w-16 h-16 object-cover rounded">
        <div class="flex-1">
          <p class="text-purple-600 font-bold text-sm">${product.price} сум</p>
          ${product.old_price ? `<p class="text-gray-400 line-through text-xs">${product.old_price} сум</p>` : ''}
          <p class="text-xs mt-1 line-clamp-2">${product.title||''}</p>
        </div>
      </div>
    `;
    elSearchCards.appendChild(card);
  });
}

// recent search helpers
function saveSearchQuery(query) {
  if (!query) return;
  // keep unique, newest first
  const idx = recentSearches.indexOf(query);
  if (idx !== -1) recentSearches.splice(idx, 1);
  recentSearches.unshift(query);
  recentSearches = recentSearches.slice(0, 6);
  saveRecent();
}

function renderRecentSearches() {
  if (!elRecentBox) return;
  elRecentBox.innerHTML = '';
  if (!recentSearches.length) {
    elRecentBox.innerHTML = '<p class="text-gray-400 text-sm">Истории поиска нет</p>';
    return;
  }
  recentSearches.forEach(item => {
    const p = document.createElement('p');
    p.className = "cursor-pointer hover:text-purple-600 text-sm";
    p.textContent = item;
    p.onclick = () => {
      if (elSearchInput) elSearchInput.value = item;
      const filtered = products.filter(p => (p.title||'').toLowerCase().includes(item));
      renderSearchCards(filtered);
      if (elSearchDrop) elSearchDrop.classList.remove('hidden');
    };
    elRecentBox.appendChild(p);
  });
}

// ----------------- CART (basic loader used on cart page) -----------------
function loadBasket() {
  // This function is safe to run on any page (will exit if elements missing)
  const container = q('basket-items');
  const countEl = q('basket-item-count');
  const totalEl = q('basket-total-price');

  if (!container) return;

  const cart = JSON.parse(localStorage.getItem('cart') || '{}');

  fetch('./db.json')
    .then(res => res.json())
    .then(data => {
      const productsData = data.products || data;
      container.innerHTML = '';
      let itemCount = 0;
      let total = 0;

      Object.keys(cart).forEach(id => {
        const qty = cart[id];
        const prod = productsData.find(p => p.id == id);
        if (!prod) return;
        itemCount += qty;
        total += prod.price * qty;

        const item = document.createElement('div');
        item.className = 'border-b border-gray-200 py-4 flex justify-between items-center';
        item.innerHTML = `
          <div>
            <h4 class="font-medium text-gray-900">${prod.title}</h4>
            <p class="text-sm text-gray-500">${prod.price} сум x ${qty}</p>
            <div class="mt-2 flex items-center gap-2">
              <button data-id="${prod.id}" class="decrease-btn bg-gray-200 text-gray-700 px-2 rounded">-</button>
              <span class="px-2">${qty}</span>
              <button data-id="${prod.id}" class="increase-btn bg-gray-200 text-gray-700 px-2 rounded">+</button>
              <button data-id="${prod.id}" class="remove-btn text-red-500 ml-4">Удалить</button>
            </div>
          </div>
          <p class="font-bold text-purple-600">${prod.price * qty} сум</p>
        `;
        container.appendChild(item);
      });

      if (countEl) countEl.textContent = itemCount;
      if (totalEl) totalEl.textContent = total + ' сум';

      container.querySelectorAll('.increase-btn').forEach(b => {
        b.addEventListener('click', () => {
          const id = b.dataset.id;
          cart[id] = (cart[id]||0) + 1;
          localStorage.setItem('cart', JSON.stringify(cart));
          loadBasket();
        });
      });
      container.querySelectorAll('.decrease-btn').forEach(b => {
        b.addEventListener('click', () => {
          const id = b.dataset.id;
          if (cart[id] > 1) cart[id] -= 1; else delete cart[id];
          localStorage.setItem('cart', JSON.stringify(cart));
          loadBasket();
        });
      });
      container.querySelectorAll('.remove-btn').forEach(b => {
        b.addEventListener('click', () => {
          const id = b.dataset.id;
          delete cart[id];
          localStorage.setItem('cart', JSON.stringify(cart));
          loadBasket();
        });
      });
    })
    .catch(err => console.error('Ошибка загрузки корзины:', err));
}

// ----------------- MENU / MODALS (catalog, login, favorites) -----------------
document.addEventListener('click', (e) => {
  const catalogBtn = document.querySelector('header button');
  const catalogMenu = q('catalog-menu');
  if (catalogBtn && catalogMenu) {
    if (e.target === catalogBtn || catalogBtn.contains(e.target)) {
      // handled by specific listener below if needed
    } else {
      if (!catalogMenu.contains(e.target) && !catalogBtn.contains(e.target)) catalogMenu.classList.add('hidden');
    }
  }
});

// catalog toggle
const catalogBtn = document.querySelector("header button");
const catalogMenu = q("catalog-menu");
if (catalogBtn && catalogMenu) {
  catalogBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    catalogMenu.classList.toggle("hidden");
  });
}

// login modal (use id="loginBtn" if you prefer — current HTML uses href="/login" link)
const loginLink = document.querySelector('a[href="/login"]');
const loginModal = q('login-modal');
if (loginLink && loginModal) {
  loginLink.addEventListener('click', (e) => {
    e.preventDefault();
    loginModal.classList.remove('hidden');
    loginModal.classList.add('flex');
  });
  loginModal.addEventListener('click', (ev) => {
    if (ev.target === loginModal) {
      loginModal.classList.add('hidden');
      loginModal.classList.remove('flex');
    }
  });
}
// ---------- LOGIN (modal + отправка номера в db.json через json-server) ----------
const API = "http://localhost:3000/users";

const loginSendBtn = document.getElementById("login-send-btn");
const loginInput = document.querySelector("#login-modal input");

if (loginSendBtn && loginInput) {
  loginSendBtn.addEventListener("click", async () => {
    let phone = loginInput.value.trim();

    if (!phone) {
      alert("Введите номер телефона!");
      return;
    }

    // Проверяем, существует ли уже такой пользователь
    let exists = await fetch(`${API}?phone=${encodeURIComponent(phone)}`);
    let data = await exists.json();

    if (data.length > 0) {
      alert("Этот номер уже зарегистрирован!");
      loginModal.classList.add("hidden");
      loginModal.classList.remove("flex");
      return;
    }

    // Добавляем нового пользователя
    let response = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });

    if (response.ok) {
      alert("Код отправлен! (номер сохранён в db.json)");
      loginModal.classList.add("hidden");
      loginModal.classList.remove("flex");
      loginInput.value = "";
    } else {
      alert("Ошибка отправки");
    }
  });
}

// ensure basket loads when DOM ready (if relevant)
document.addEventListener('DOMContentLoaded', () => {
  if (typeof loadBasket === 'function') loadBasket();
});
