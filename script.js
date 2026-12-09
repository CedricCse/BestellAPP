const deliveryFee = 4.99;


function init() {
    loadBasket();
    renderBurgers();
    renderPizzas();
    renderSalads();
    renderBasket();
}


function renderBurgers() {
    renderFoods('burger-content', burgers);
}


function renderPizzas() {
    renderFoods('pizza-content', pizzas);
}


function renderSalads() {
    renderFoods('salad-content', salads);
}


function renderFoods(contentId, foods) {
    let contentRef = document.getElementById(contentId);

    contentRef.innerHTML = "";

    for (let index = 0; index < foods.length; index++) {
        contentRef.innerHTML += getFoodTemplate(foods[index]);
    }
}


function addToBasket(id) {
    let allFoods = [...burgers, ...pizzas, ...salads];

    let food = allFoods.find(food => food.id === id);

    if (!food) {
        return;
    }

    let existingFood = basket.find(food => food.id === id);

    if (existingFood) {
        existingFood.amount++;
    } else {
        basket.push({
            id: food.id,
            name: food.name,
            price: food.price,
            amount: 1
        });
    }

    renderBasket();
}


function renderBasket() {
    let basketRef = document.getElementById('basket-content');
    let emptyBasketRef = document.querySelector('.empty-basket');

    basketRef.innerHTML = "";

    saveBasket();
    updateMobileBasket();

    if (basket.length === 0) {
        emptyBasketRef.style.display = "flex";
        return;
    }

    emptyBasketRef.style.display = "none";

    for (let index = 0; index < basket.length; index++) {
        basketRef.innerHTML += getBasketTemplate(basket[index]);
    }

    renderBasketSummary();
}


function increaseAmount(id) {
    let food = basket.find(food => food.id === id);

    if (food) {
        food.amount++;
    }

    renderBasket();
}


function decreaseAmount(id) {
    let food = basket.find(food => food.id === id);

    if (food) {
        food.amount--;

        if (food.amount <= 0) {
            removeFromBasket(id);
            return;
        }
    }

    renderBasket();
}


function removeFromBasket(id) {
    let index = basket.findIndex(food => food.id === id);

    if (index !== -1) {
        basket.splice(index, 1);
    }

    renderBasket();
}


function calculateSubtotal() {
    let subtotal = 0;

    for (let index = 0; index < basket.length; index++) {
        subtotal += Math.round(basket[index].price * 100)
            * basket[index].amount;
    }

    return subtotal / 100;
}


function calculateTotal() {
    if (basket.length === 0) {
        return 0;
    }

    return calculateSubtotal() + deliveryFee;
}


function renderBasketSummary() {
    let basketRef = document.getElementById('basket-content');

    let subtotal = calculateSubtotal();
    let total = calculateTotal();

    basketRef.innerHTML += getBasketSummaryTemplate(
        subtotal,
        deliveryFee,
        total
    );
}


function formatPrice(price) {
    return price.toFixed(2).replace(".", ",") + "€";
}


function placeOrder() {
    if (basket.length === 0) {
        return;
    }

    basket.length = 0;

    saveBasket();
    updateMobileBasket();
    showOrderConfirmation();
}


function showOrderConfirmation() {
    let basketRef = document.getElementById('basket-content');
    let emptyBasketRef = document.querySelector('.empty-basket');

    emptyBasketRef.style.display = "none";

    basketRef.innerHTML = getOrderConfirmationTemplate();
}


function closeOrderConfirmation() {
    renderBasket();
    closeMobileBasket();
}


function openMobileBasket() {
    let basketWrapperRef = document.querySelector('.basket-wrapper');

    basketWrapperRef.classList.add('basket-open');
    document.body.classList.add('basket-is-open');
}


function closeMobileBasket() {
    let basketWrapperRef = document.querySelector('.basket-wrapper');

    basketWrapperRef.classList.remove('basket-open');
    document.body.classList.remove('basket-is-open');
}


function calculateBasketAmount() {
    let amount = 0;

    for (let index = 0; index < basket.length; index++) {
        amount += basket[index].amount;
    }

    return amount;
}


function updateMobileBasket() {
    let mobileBasketRef = document.getElementById('mobile-basket-text');
    let countRef = document.getElementById('mobile-basket-count');

    let amount = calculateBasketAmount();
    let total = calculateTotal();

    countRef.textContent = amount;
    countRef.hidden = amount === 0;

    document.getElementById('mobile-basket-button').setAttribute(
        'aria-label',
        `Open basket (${amount}) · ${formatPrice(total)}`
    );

    mobileBasketRef.innerHTML =
        `Basket (${amount}) · ${formatPrice(total)}`;
}


window.addEventListener('resize', function () {
    if (window.innerWidth > 768) {
        closeMobileBasket();
    }
});


function saveBasket() {
    try {
        localStorage.setItem('basket', JSON.stringify(basket));
    } catch (error) {
        console.warn('Basket could not be saved.', error);
    }
}


function loadBasket() {
    try {
        let savedBasket = JSON.parse(localStorage.getItem('basket'));

        if (!Array.isArray(savedBasket)) {
            return;
        }

        let allFoods = [...burgers, ...pizzas, ...salads];

        basket = [];

        for (let item of savedBasket) {

            if (!item || !Number.isSafeInteger(item.amount) || item.amount <= 0) {
                continue;
            }

            let food = allFoods.find(food => food.id === item.id);

            if (food && !basket.some(entry => entry.id === food.id)) {
                basket.push({
                    id: food.id,
                    name: food.name,
                    price: food.price,
                    amount: item.amount
                });
            }
        }

    } catch (error) {
        basket = [];

        console.warn('Basket could not be loaded.', error);
    }
}