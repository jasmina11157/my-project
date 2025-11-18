// =============================
// ИЗБРАННОЕ
// =============================
let products = [];
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

// загружаем товары
fetch('../db.json')
  .then(res => res.json())
  .then(data => {
    products = data.products;
    renderFavorites();
  });

// =============================
// РЕНДЕР ИЗБРАННЫХ
// =============================
function renderFavorites() {
  const listEl = document.getElementById("favorites-list");
  const emptyEl = document.getElementById("favorites-empty");

  listEl.innerHTML = "";

  if (!favorites.length) {
    emptyEl.style.display = "block";
    return;
  } else {
    emptyEl.style.display = "none";
  }

  favorites.forEach(id => {
    const product = products.find(p => p.id === id);
    if (!product) return;

    const card = document.createElement("div");
    card.className =
      "bg-white rounded-2xl shadow-md hover:shadow-lg transition hover:-translate-y-1 cursor-pointer w-[210px] flex flex-col relative overflow-hidden";

    // 🟣 Открытие product.html
    card.addEventListener("click", () => {
      window.location.href = `product.html?id=${product.id}`;
    });

    // Бейдж
    const badge = document.createElement("div");
    badge.textContent = product.price < 50 ? "СУПЕРЦЕНА" : "ОРИГИНАЛ";
    badge.className =
      "absolute top-2 left-2 bg-red-500 text-white text-[10px] px-2 py-[2px] rounded-md font-semibold";
    card.appendChild(badge);

    // Фото
    const img = document.createElement("img");
    img.src = product.image;
    img.alt = product.title;
    img.className = "w-full h-[300px] object-cover rounded-xl mb-1";
    card.appendChild(img);

    // Цена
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

    // Название
    const title = document.createElement("h3");
    title.className =
      "text-[12px] text-gray-900 font-medium leading-snug px-2 line-clamp-2";
    title.textContent = product.title;
    card.appendChild(title);

    // Звезды
    const star = document.createElement("p");
    star.className = "text-[11px] text-gray-500 px-2";
    star.textContent = product.star;
    card.appendChild(star);

    // Кнопка "Завтра" (добавить в корзину)
    const btn = document.createElement("button");
    btn.className =
      "bg-purple-600 text-white text-[12px] font-medium rounded-lg py-1.5 mx-2 hover:bg-purple-700 transition mt-auto";
    btn.textContent = "Завтра";

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      addToCart(product);
      alert("Товар добавлен в корзину!");
    });

    card.appendChild(btn);

    // Кнопка избранного
    const favBtn = document.createElement("button");
    favBtn.innerHTML = favorites.includes(product.id) ? "♥" : "♡";
    favBtn.className =
      "absolute top-2 right-2 text-[20px] text-gray-800 hover:text-purple-600 transition bg-white rounded-full w-8 h-8 flex items-center justify-center";

    favBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavorite(product.id);
    });

    card.appendChild(favBtn);

    listEl.appendChild(card);
  });
}

// =============================
// toggle избранное
// =============================
function toggleFavorite(id) {
  const idx = favorites.indexOf(id);

  if (idx === -1) favorites.push(id);
  else favorites.splice(idx, 1);

  localStorage.setItem("favorites", JSON.stringify(favorites));
  renderFavorites();
}

// =============================
// ДОБАВИТЬ В КОРЗИНУ
// =============================
function addToCart(product) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const item = cart.find(i => i.id === product.id);

  if (item) {
    item.quantity += 1;
  } else {
    cart.push({
      id: product.id,     // сохраняем ТОЛЬКО ID
      quantity: 1         // количество
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
}


// =============================
