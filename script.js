document.addEventListener("DOMContentLoaded", () => {
    const cartCount = document.getElementById("cart-count");
    const cartButton = document.getElementById("cart-button");
    const priceRange = document.getElementById("price-range");
    const priceValue = document.getElementById("price-value");

    // Пример товаров
    const products = [
        {
            name: "Ноутбук Lenovo IdeaPad 1",
            brand: "Lenovo",
            price: 2999000,
            image: "https://via.placeholder.com/350x200?text=Lenovo+IdeaPad",
        },
        {
            name: "Ноутбук HP Pavilion",
            brand: "HP",
            price: 3499000,
            image: "https://via.placeholder.com/350x200?text=HP+Pavilion",
        },
        {
            name: "Ноутбук Huawei MateBook D14",
            brand: "Huawei",
            price: 4599000,
            image: "https://via.placeholder.com/350x200?text=Huawei+MateBook",
        },
        {
            name: "Ноутбук Asus VivoBook 15",
            brand: "Asus",
            price: 4199000,
            image: "https://via.placeholder.com/350x200?text=Asus+VivoBook",
        }
    ];

    // Функция для отображения товаров
    function displayProducts(productList) {
        const productsContainer = document.querySelector(".products");
        productsContainer.innerHTML = ""; // очищаем контейнер

        productList.forEach(product => {
            const productCard = document.createElement("div");
            productCard.classList.add("product-card");
            productCard.innerHTML = `
                <img src="${product.image}" alt="${product.name}">
                <h3>${product.name}</h3>
                <p>Производитель: ${product.brand}</p>
                <p>${product.price.toLocaleString()} сум</p>
                <button 
                    data-name="${product.name}" 
                    data-price="${product.price}" 
                    data-image="${product.image}">
                    Купить
                </button>
            `;
            productsContainer.appendChild(productCard);
        });
    }

    // Функция добавления товара в корзину
    function addToCart(product) {
        const cartItems = JSON.parse(localStorage.getItem("cart")) || [];
        cartItems.push(product);
        localStorage.setItem("cart", JSON.stringify(cartItems));
        updateCartCount();
    }

    // Функция обновления счетчика корзины
    function updateCartCount() {
        const cartItems = JSON.parse(localStorage.getItem("cart")) || [];
        cartCount.textContent = cartItems.length;
    }

    // Клик по кнопке "Купить"
    document.querySelector(".products").addEventListener("click", (event) => {
        if (event.target.tagName === "BUTTON") {
            const product = {
                name: event.target.dataset.name,
                price: Number(event.target.dataset.price),
                image: event.target.dataset.image
            };
            addToCart(product);
        }
    });

    // Обновление цены при движении ползунка
    priceRange.addEventListener("input", () => {
        priceValue.textContent = Number(priceRange.value).toLocaleString();
    });

    // Изначально загружаем товары
    displayProducts(products);

    // Переход в корзину
    cartButton.addEventListener("click", () => {
        window.location.href = "cart.html";
    });

    // Загружаем текущий счётчик корзины
    updateCartCount();
});
