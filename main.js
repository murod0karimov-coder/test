// main.js
// Подключай этот файл в index.html (в head) с defer (как в примере выше)

document.addEventListener("DOMContentLoaded", () => {
  // ====== Конфигурация ======
  const sheetUrl = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTrfhAuehNHxlUtUZcIYSo5JbSUOKY5X7XLmv56lOMbqKHMeGTmROhSOpaOjJivkKMATQgGdJFg7WH0/pub?output=csv";

  // Элементы (используются те же id/классы, что в твоём HTML)
  const productsContainer = document.querySelector(".products");
  const cartButton = document.getElementById("cart-button");
  const cartCountEl = document.getElementById("cart-count");
  const searchInput = document.getElementById("search");

  const manufacturerSelect = document.getElementById("manufacturer");
  const priceRange = document.getElementById("price-range");
  const priceValue = document.getElementById("price-value");
  const screenSelect = document.getElementById("screen-size");
  const processorSelect = document.getElementById("processor");
  const ramSelect = document.getElementById("ram");
  const applyFiltersBtn = document.getElementById("apply-filters");
  const resetFiltersBtn = document.getElementById("reset-filters");

  // Данные
  let products = [];      // все товары
  let visibleProducts = []; // отфильтрованные

  // ====== Утилиты ======
  function normalizeKey(s) {
    return String(s || "").toLowerCase().replace(/[^a-zа-яё0-9]/g, "");
  }

  function parsePrice(val) {
    if (!val && val !== 0) return 0;
    // Убираем все, что не цифры
    const digits = String(val).replace(/\s+/g, "").replace(/[^0-9]/g, "");
    const n = parseInt(digits, 10);
    return Number.isFinite(n) ? n : 0;
  }

  // Левенштейн (fuzzy search)
  function levenshtein(a = "", b = "") {
    a = a.toLowerCase();
    b = b.toLowerCase();
    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
        );
      }
    }
    return dp[m][n];
  }

  function fuzzyMatch(term, text) {
    if (!term) return true;
    term = term.trim().toLowerCase();
    text = (text || "").toLowerCase();
    if (text.includes(term)) return true;
    const distance = levenshtein(term, text);
    // порог динамический: 1 для коротких слов, 2 для средней длины, 3 для длинных
    const threshold = Math.max(1, Math.floor(term.length * 0.3));
    return distance <= threshold;
  }

  // ====== Логика корзины ======
  function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    cartCountEl.textContent = cart.length;
  }

  function addToCart(product, buttonEl) {
    // защита от двойного добавления дублирующими слушателями —
    // при добавлении быстро временно дизейблим кнопку
    try {
      buttonEl.disabled = true;
      setTimeout(() => (buttonEl.disabled = false), 600);
    } catch (e) {}

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.push(product);
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
    // небольшая подсказка пользователю
    buttonEl && buttonEl.classList.add("added");
    setTimeout(() => buttonEl && buttonEl.classList.remove("added"), 700);
  }

  // ====== Отрисовка карточек (сохраняем класс product-card) ======
  function renderProducts(list) {
    productsContainer.innerHTML = "";
    if (!list || list.length === 0) {
      productsContainer.innerHTML = `<div class="no-products">Товары не найдены</div>`;
      return;
    }

    list.forEach((p, idx) => {
      const card = document.createElement("div");
      card.className = "product-card";
      card.innerHTML = `
        <img src="${p.image || 'https://via.placeholder.com/350x200?text=No+Image'}" alt="${p.name || ''}">
        <h3>${p.name || 'Без названия'}</h3>
        <p>Производитель: ${p.brand || '—'}</p>
        <p>${p.price ? p.price.toLocaleString() + ' сум' : '— сум'}</p>
        <button class="buy-button" data-idx="${idx}" data-name="${encodeURIComponent(p.name||'')}" data-price="${p.price || 0}" data-image="${encodeURIComponent(p.image||'')}">Купить</button>
      `;
      productsContainer.appendChild(card);
    });
  }

  // ====== Применение фильтров (используем значения элементов, как в HTML) ======
  function applyFilters() {
    const searchTerm = (searchInput.value || "").trim();
    const manuf = (manufacturerSelect.value || "all").toLowerCase();
    const maxPrice = parseInt(priceRange.value, 10) || Infinity;
    const screen = (screenSelect.value || "all").toLowerCase();
    const proc = (processorSelect.value || "all").toLowerCase();
    const ramVal = (ramSelect.value || "all").toLowerCase();

    visibleProducts = products.filter(p => {
      // search fuzzy: проверяем имя и бренд
      const okSearch = (!searchTerm) || fuzzyMatch(searchTerm, p.name) || fuzzyMatch(searchTerm, p.brand);

      const okManuf = (manuf === "all") || (p.brand && p.brand.toLowerCase() === manuf);
      const okPrice = (p.price || 0) <= maxPrice;
      const okScreen = (screen === "all") || String(p.screen) === screen;
      const okProc = (proc === "all") || ((p.cpu||'').toLowerCase().includes(proc));
      const okRam = (ramVal === "all") || String(p.ram) === ramVal;

      return okSearch && okManuf && okPrice && okScreen && okProc && okRam;
    });

    renderProducts(visibleProducts);
  }

  // ====== Сброс фильтров ======
  function resetFilters() {
    manufacturerSelect.value = "all";
    priceRange.value = priceRange.max;
    priceValue.textContent = Number(priceRange.value).toLocaleString();
    screenSelect.value = "all";
    processorSelect.value = "all";
    ramSelect.value = "all";
    searchInput.value = "";
    visibleProducts = [...products];
    renderProducts(visibleProducts);
  }

  // ====== Подстановка уникальных опций производителей в select (мы не удаляем элемент, только наполняем его) ======
  function populateManufacturerOptions() {
    const brands = Array.from(new Set(products.map(p => (p.brand || "").toLowerCase()).filter(Boolean))).sort();
    // Удалим все опции кроме первой (All), чтобы не сломать разметку
    while (manufacturerSelect.options.length > 1) manufacturerSelect.remove(1);
    brands.forEach(b => {
      const opt = document.createElement("option");
      opt.value = b;
      opt.textContent = b.charAt(0).toUpperCase() + b.slice(1);
      manufacturerSelect.appendChild(opt);
    });
  }

  // ====== Инициализация: загрузка CSV через PapaParse (безопасно обрабатывает кавычки и запятые) ======
  function loadProductsFromSheet() {
    Papa.parse(sheetUrl, {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: function(results) {
        const data = results.data || [];
        products = data.map(row => {
          // ищем поля по возможным заголовкам (ру/eng)
          function f(names) {
            for (const k of Object.keys(row)) {
              if (names.includes(normalizeKey(k))) return row[k];
            }
            return "";
          }
          const name = f(["name","title","название","model","product"]) || "";
          const brand = f(["brand","производитель","vendor"]) || "";
          const priceRaw = f(["price","цена","cost"]) || f(["price_uzs"]) || "";
          const image = f(["image","img","picture","изображение","link","photo"]) || "";
          const screen = f(["screen","диагональ","display"]) || "";
          const cpu = f(["cpu","processor","процессор"]) || "";
          const ram = f(["ram","оперативная","memory"]) || "";

          const price = parsePrice(priceRaw);

          return {
            name: name,
            brand: brand,
            price: price,
            image: image,
            screen: screen,
            cpu: cpu,
            ram: ram
          };
        });

        // установим предел ползунка по максимальной цене (чтобы ползунок не "вылазил")
        const maxPrice = Math.max(1000, ...products.map(p => p.price || 0));
        priceRange.max = Math.max(maxPrice, priceRange.max || 10000000);
        if (Number(priceRange.value) > priceRange.max) priceRange.value = priceRange.max;
        priceValue.textContent = Number(priceRange.value).toLocaleString();

        visibleProducts = [...products];
        populateManufacturerOptions();
        renderProducts(visibleProducts);
        updateCartCount();
      },
      error: function(err) {
        console.error("Ошибка парсинга CSV:", err);
      }
    });
  }

  // ====== Слушатели событий ======
  // Делегирование кликов по кнопкам "Купить" — только один обработчик
  productsContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.classList.contains("buy-button") || btn.classList.contains("buy-btn")) {
      // data-idx у нас был задан, но нельзя полагаться на индекс при динамике, поэтому
      // берём ближайшую карточку и вычитываем из DOM
      const card = btn.closest(".product-card");
      if (!card) {
        // совместимость с любым шаблоном — стащим данные из data-attributes
        const name = decodeURIComponent(btn.dataset.name || "");
        const price = Number(btn.dataset.price || 0);
        const image = decodeURIComponent(btn.dataset.image || "");
        addToCart({ name, price, image }, btn);
        return;
      }
      // если карточка есть — достаём из элементов
      const name = card.querySelector("h3") ? card.querySelector("h3").textContent.trim() : (btn.dataset.name ? decodeURIComponent(btn.dataset.name) : "Товар");
      const priceText = card.querySelector("p:nth-of-type(2)") ? card.querySelector("p:nth-of-type(2)").textContent : (btn.dataset.price || "0");
      const price = parsePrice(priceText) || Number(btn.dataset.price || 0);
      const img = card.querySelector("img") ? card.querySelector("img").src : (btn.dataset.image ? decodeURIComponent(btn.dataset.image) : "");
      addToCart({ name, price, image: img }, btn);
    }
  });

  // Кнопка применения фильтров
  applyFiltersBtn && applyFiltersBtn.addEventListener("click", (e) => {
    e.preventDefault();
    applyFilters();
  });

  // Сброс фильтров
  resetFiltersBtn && resetFiltersBtn.addEventListener("click", (e) => {
    e.preventDefault();
    resetFilters();
  });

  // Поиск при нажатии Enter в поле (пользователь хотел поведение "ввод -> искать")
  searchInput && searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      applyFilters();
    }
  });

  // Ползунок — обновляем надпись
  priceRange && priceRange.addEventListener("input", () => {
    priceValue.textContent = Number(priceRange.value).toLocaleString();
  });

  // Кнопка корзина — переход на страницу корзины
  cartButton && cartButton.addEventListener("click", () => {
    window.location.href = "cart.html";
  });

  // Заменяем картинку корзины на ion-icon (сохраняем img в DOM, но скрываем)
  (function replaceCartIcon() {
    const img = document.getElementById("cart-icon");
    if (!img) return;
    img.style.display = "none"; // сохраняем элемент, но скрываем
    const ion = document.createElement("ion-icon");
    ion.setAttribute("name", "cart-outline");
    ion.className = "header-ion-cart";
    // вставим иконку перед счетчиком
    img.parentNode.insertBefore(ion, img.parentNode.querySelector("#cart-count"));
  })();

  // ====== Старт загрузки ======
  loadProductsFromSheet();
});
