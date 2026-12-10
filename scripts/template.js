function getFoodTemplate(food) {
    return `
        <div class="food-card">

            <img class="food-image" src="${food.image}" alt="${food.name}">

            <div class="food-details">
                <h3>${food.name}</h3>
                <p>${food.description}</p>
            </div>

            <div class="food-order">

                <span class="food-price">
                    ${formatPrice(food.price)}
                </span>

                <button class="basket-button" onclick="addToBasket(${food.id})">
                    Add to basket
                </button>

            </div>

        </div>
    `;
}


function getBasketTemplate(food) {
    return `
        <div class="basket-item">

            <h3>${food.name}</h3>

            <div class="basket-item-info">

                <div class="basket-amount">

                    <button class="amount-button"
                        aria-label="Decrease amount"
                        onclick="changeAmount(${food.id}, -1)">
                        −
                    </button>

                    <span>${food.amount}</span>

                    <button class="amount-button"
                        aria-label="Increase amount"
                        onclick="changeAmount(${food.id}, 1)">
                        +
                    </button>

                </div>

                <span class="basket-item-price">
                    ${formatPrice(food.price * food.amount)}
                </span>

                <button class="delete-button"
                    aria-label="Remove ${food.name}"
                    onclick="removeFromBasket(${food.id})">
                    &#128465;
                </button>

            </div>

        </div>
    `;
}


function getBasketSummaryTemplate(subtotal, deliveryFee, total) {
    return `
        <div class="basket-summary">

            <div class="basket-summary-row">
                <span>Subtotal</span>
                <span>${formatPrice(subtotal)}</span>
            </div>

            <div class="basket-summary-row">
                <span>Delivery fee</span>
                <span>${formatPrice(deliveryFee)}</span>
            </div>

            <div class="basket-summary-row basket-total">
                <span>Total</span>
                <span>${formatPrice(total)}</span>
            </div>

            <button class="order-button" onclick="placeOrder()">
                Order now (${formatPrice(total)})
            </button>

        </div>
    `;
}


function getOrderConfirmationTemplate() {
    return `
        <div class="order-confirmation">

            <div class="order-success-icon">
                &#10003;
            </div>

            <h3>Order successful!</h3>

            <p>Thank you for your order!</p>

            <p>Your basket is now empty.</p>

            <button class="order-button" onclick="closeOrderConfirmation()">
                Continue shopping
            </button>

        </div>
    `;
}

function getMobileConfirmationTemplate() {
    return `
        <div class="mobile-confirmation" role="dialog" aria-modal="true"
            aria-label="Order confirmed">
            <button class="confirmation-close"
                onclick="closeOrderConfirmation()" aria-label="Close">×</button>
            <div class="confirmation-icon">🚚</div>
            <h2>Order confirmed!</h2>
            <p>Your food is on the way!</p>
        </div>
    `;
}