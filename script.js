const deliveryFee = 4.99;
let orderConfirmed = false;

function init() {
    loadBasket();
    renderFoods('burger-content', burgers);
    renderFoods('pizza-content', pizzas);
    renderFoods('salad-content', salads);
    renderBasket();
    window.addEventListener('resize', checkWindowSize);
}

function renderFoods(contentId, foods) {
    let contentRef = document.getElementById(contentId);
    contentRef.innerHTML = "";
    for (let index = 0; index < foods.length; index++) {
        contentRef.innerHTML += getFoodTemplate(foods[index]);
    }
}

function findFood(id) {
    let categories = [burgers, pizzas, salads];
    for (let category of categories) {
        for (let food of category) {
            if (food.id === id) {
                return food;
            }
        }
    }
}

function addToBasket(id) {
    if (orderConfirmed) closeOrderConfirmation();
    let food = findFood(id);
    if (!food) return;
    let existingFood = basket.find(item => item.id === id);
    if (existingFood) {
        changeAmount(id, 1);
    } else {
        createBasketFood(food, 1);
        renderBasket();
    }
}

function createBasketFood(food, amount) {
    basket.push({
        id: food.id,
        name: food.name,
        price: food.price,
        amount: amount
    });
}

function renderBasket() {
    let basketRef = document.getElementById('basket-content');
    let emptyBasketRef = document.querySelector('.empty-basket');
    let scrollPosition = basketRef.scrollTop;
    basketRef.innerHTML = "";
    emptyBasketRef.style.display = basket.length === 0 ? 'flex' : 'none';
    renderBasketItems(basketRef);
    renderBasketSummary();
    basketRef.scrollTop = scrollPosition;
    saveBasket();
    updateMobileBasket();
}

function renderBasketItems(basketRef) {
    for (let index = 0; index < basket.length; index++) {
        basketRef.innerHTML += getBasketTemplate(basket[index]);
    }
}

function changeAmount(id, amount) {
    let food = basket.find(item => item.id === id);
    if (!food) return;
    food.amount += amount;
    if (food.amount <= 0) {
        removeFromBasket(id);
    } else {
        renderBasket();
    }
}

function removeFromBasket(id) {
    let index = basket.findIndex(food => food.id === id);
    if (index !== -1) basket.splice(index, 1);
    renderBasket();
}

function calculateSubtotal() {
    let subtotal = 0;
    for (let index = 0; index < basket.length; index++) {
        subtotal += Math.round(basket[index].price * 100) * basket[index].amount;
    }
    return subtotal / 100;
}

function calculateTotal() {
    if (basket.length === 0) return 0;
    return calculateSubtotal() + deliveryFee;
}

function renderBasketSummary() {
    let summaryRef = document.getElementById('basket-summary');
    summaryRef.innerHTML = "";
    if (basket.length > 0) {
        summaryRef.innerHTML = getBasketSummaryTemplate(
            calculateSubtotal(), deliveryFee, calculateTotal()
        );
    }
}

function formatPrice(price) {
    return price.toFixed(2).replace('.', ',') + '€';
}

function placeOrder() {
    if (basket.length === 0) return;
    basket.length = 0;
    renderBasket();
    showOrderConfirmation();
}

function showOrderConfirmation() {
    orderConfirmed = true;
    let mobile = window.innerWidth <= 768;
    let overlay = document.getElementById('order-overlay');
    toggleMobileBasket(false);
    renderBasket();
    overlay.classList.toggle('active', mobile);
    document.body.classList.toggle('order-is-open', mobile);
    let target = mobile ? overlay : document.getElementById('basket-content');
    if (!mobile) document.querySelector('.empty-basket').style.display = 'none';
    overlay.innerHTML = '';
    target.innerHTML = getOrderConfirmationTemplate();
}

function closeOrderConfirmation() {
    orderConfirmed = false;
    let overlay = document.getElementById('order-overlay');
    overlay.classList.remove('active');
    overlay.innerHTML = '';
    document.body.classList.remove('order-is-open');
    renderBasket();
    toggleMobileBasket(false);
}

function toggleMobileBasket(isOpen) {
    if (isOpen && orderConfirmed) closeOrderConfirmation();
    let basketWrapperRef = document.querySelector('.basket-wrapper');
    basketWrapperRef.classList.toggle('basket-open', isOpen);
    document.body.classList.toggle('basket-is-open', isOpen);
}

function calculateBasketAmount() {
    let amount = 0;
    for (let index = 0; index < basket.length; index++) {
        amount += basket[index].amount;
    }
    return amount;
}

function updateMobileBasket() {
    let amount = calculateBasketAmount();
    let total = formatPrice(calculateTotal());
    let countRef = document.getElementById('mobile-basket-count');
    countRef.textContent = amount;
    countRef.hidden = amount === 0;
    let text = `Basket (${amount}) · ${total}`;
    document.getElementById('mobile-basket-text').textContent = text;
    document.getElementById('mobile-basket-button').setAttribute('aria-label', 'Open ' + text);
}

function checkWindowSize() {
    let mobile = window.innerWidth <= 768;
    let overlay = document.getElementById('order-overlay');
    if (orderConfirmed && overlay.classList.contains('active') !== mobile) {
        showOrderConfirmation();
    }
    if (!mobile) toggleMobileBasket(false);
}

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
        if (!Array.isArray(savedBasket)) return;
        basket = [];
        for (let item of savedBasket) restoreBasketItem(item);
    } catch (error) {
        basket = [];
        console.warn('Basket could not be loaded.', error);
    }
}

function restoreBasketItem(item) {
    if (!item || !Number.isSafeInteger(item.amount) || item.amount <= 0) return;
    let food = findFood(item.id);
    if (food && !basket.some(entry => entry.id === food.id)) {
        createBasketFood(food, item.amount);
    }
}

