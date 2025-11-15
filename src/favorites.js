
let products = [];
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

fetch('../db.json')
  .then(response => response.json())
  .then(data => {
    products = data.products;
    renderFavorites();
  });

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

    const card = document.createElement('div');
    card.className =
      "bg-white rounded-2xl shadow-md hover:shadow-lg transition hover:-translate-y-1 cursor-pointer w-[210px] flex flex-col relative overflow-hidden";


    const badge = document.createElement("div");
    badge.textContent = product.price < 50 ? "СУПЕРЦЕНА" : "ОРИГИНАЛ";
    badge.className =
      "absolute top-69 left-2 bg-red-500 text-white text-[10px] px-2 py-[2px] rounded-md font-semibold";
    card.appendChild(badge);


    const img = document.createElement('img');
    img.src = product.image;
    img.alt = product.title;
    img.className = "w-full h-[300px] object-cover rounded-xl mb-1";
    card.appendChild(img);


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


    const title = document.createElement("h3");
    title.className =
      "text-[12px] text-gray-900 font-medium leading-snug px-2 line-clamp-2";
    title.textContent = product.title;
    card.appendChild(title);


    const star = document.createElement("p");
    star.className = "text-[11px] text-gray-500 px-2";
    star.textContent = product.star;
    card.appendChild(star);


    const btn = document.createElement("button");
    btn.className =
    "bg-purple-600 text-white text-[12px] font-medium rounded-lg py-1.5 mx-2 hover:bg-purple-700 transition mt-auto";
    btn.textContent = "Завтра";
    card.appendChild(btn);


 const favBtn = document.createElement("button");
favBtn.innerHTML = favorites.includes(product.id) ? "♥" : "♡";
favBtn.title = favorites.includes(product.id) ? "Убрать из избранного" : "Добавить в избранное";
favBtn.className =
  "absolute top-2 right-2 text-[20px] text-gray-800 hover:text-purple-600 transition bg-white rounded-full w-8 h-8 flex items-center justify-center";
if (favorites.includes(product.id)) {
  favBtn.classList.add("text-purple-600");
}
    favBtn.dataset.id = product.id;
    card.appendChild(favBtn);

    favBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(product.id);
    });

    listEl.appendChild(card);
  });
}

function toggleFavorite(id) {
  const idx = favorites.indexOf(id);
  if (idx === -1) {
    favorites.push(id);
  } else {
    favorites.splice(idx, 1);
  }
  localStorage.setItem("favorites", JSON.stringify(favorites));
  renderFavorites();
}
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
