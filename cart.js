document.addEventListener("DOMContentLoaded", () => {
    const cartItemsContainer = document.getElementById("cart-items");
    const totalPriceElement = document.getElementById("total-price");

    // Функция для обновления корзины
    function updateCart() {
        const cartItems = JSON.parse(localStorage.getItem("cart")) || [];
        cartItemsContainer.innerHTML = ""; // Очистить контейнер корзины

        let total = 0;

        cartItems.forEach(item => {
            const itemElement = document.createElement("div");
            itemElement.classList.add("cart-item");
            itemElement.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-details">
                    <h3>${item.name}</h3>
                    <p>${item.price.toLocaleString()} сум</p>
                </div>
            `;
            cartItemsContainer.appendChild(itemElement);
            total += item.price;
        });

        totalPriceElement.textContent = `${total.toLocaleString()} сум`; // Обновить итоговую цену
    }

    // Инициализация корзины при загрузке страницы
    updateCart();

    // Обработчик для отправки формы
    const checkoutForm = document.getElementById("checkout-form");
    checkoutForm.addEventListener("submit", (e) => {
        e.preventDefault(); // Останавливаем стандартное поведение формы

        // Получаем данные с формы
        const formData = new FormData(checkoutForm);
        const customerInfo = {
            name: formData.get("name"),
            phone: formData.get("phone"),
            address: formData.get("address")
        };

        console.log("Данные клиента:", customerInfo);

        // Здесь можно сделать отправку на сервер или другую обработку данных
        alert("Ваш заказ оформлен! Мы свяжемся с вами.");

        // Очистить корзину после оформления
        localStorage.removeItem("cart");
        updateCart();
    });
});
