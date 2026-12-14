// login

function login() {
    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const email = document.getElementById("email").value;
            const password = document.getElementById("password").value;

            if (email === "ryug@gmail.com" && password === "2026") {
                window.location.href = "home.html";
            } else {
                alert("Incorrect email or password.");
            }
        });
    }
}

login();

// countdown timer
const countdown = document.getElementById("countdown");
if (countdown) {
    const Christmas2026 = new Date("December 25, 2026 00:00:00").getTime();

    setInterval(function () {
        const currentTime = new Date().getTime();
        const timeDifference = Christmas2026 - currentTime;

        if (timeDifference < 0) {
            countdown.textContent = "Merry Christmas!";
            return;
        }

        // convert the time string to readable format
        const days = Math.floor(timeDifference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((timeDifference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((timeDifference / (1000 * 60)) % 60);
        const seconds = Math.floor((timeDifference / 1000) % 60);

        countdown.textContent =
            days + " days, " +
            hours + " hours, " +
            minutes + " minutes, and " +
            seconds + " seconds until Christmas";
    }, 1000); // 1 second
}

// search bar on home page
const searchBar = document.getElementById("search-bar");
if (searchBar) {
    searchBar.addEventListener("input", function () {
        const searchTerm = searchBar.value.toLowerCase();
        const cards = document.querySelectorAll(".card");
        cards.forEach(function (card) {
            const itemName = card.querySelector(".item").textContent.toLowerCase();
            if (itemName.includes(searchTerm)) {
                card.style.display = "";
            } else {
                card.style.display = "none";
            }
        });
    });
}

// word count - updates every second to handle page content changes
function updateWordCount() {
    const counter = document.getElementById("word-count");
    if (!counter) return;

    // Exclude the entire Word Count heading from the page text.
    const heading = counter.parentElement;
    heading.hidden = true;
    const words = document.body.innerText.match(/\S*[a-zA-Z0-9]\S*/g);
    heading.hidden = false;
    counter.textContent = words ? words.length : 0;
}

document.addEventListener("DOMContentLoaded", updateWordCount);
setInterval(updateWordCount, 1000);

// discount game
let flipped = JSON.parse(localStorage.getItem("flipped")) || false;

function flipCard(card) {
    if (flipped === true) {
        return;
    }
    flipped = true;
    card.classList.add("flipped");
    const cardBack = card.getElementsByClassName("card-back")[0];
    const discounts = [5, 10, 15, 20, 25, 30];
    // get random discount from the values in the array
    const discount = discounts[Math.floor(Math.random() * discounts.length)];

    cardBack.textContent = discount + "%";

    const confirmationMessage = document.getElementById("confirmationMessage");
    confirmationMessage.textContent = "Congratulations! You won a " + discount + "% discount!";
    confirmationMessage.hidden = false;

    localStorage.setItem("discount", JSON.stringify(discount));
    // save flipped to local storage so that the user cannot flip the card again
    localStorage.setItem("flipped", JSON.stringify(true));
}

// scroll text on history
let scrollInterval = null;

function scrollText(text) {
    if (scrollInterval) {
        clearInterval(scrollInterval);
        scrollInterval = null;
        return;
    }

    scrollInterval = setInterval(function () {
        text.scrollTop += 1;
    }, 30);
}

// navbar
document.addEventListener("DOMContentLoaded", function () {
    const navbar = document.getElementById("navbar");
    if (!navbar) return;

    fetch("navbar.html")
        .then(res => res.text())
        .then(data => {
        const page = new DOMParser().parseFromString(data, "text/html");
        navbar.replaceChildren(page.querySelector("nav"));
    });
});

// cart
// prevents items from being overwritten if there are already items in the cart.
const maxQuantity = 10;

function loadCart() {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.forEach(function (product) {
        product.quantity = Math.min(maxQuantity, Math.max(1, parseInt(product.quantity, 10) || 1));
        product.price = product.price.replace(/(undefined)+$/, "");
    });
    return cart;
}

function addItemToCart(button) {
    const cart = loadCart();
    const card = button.closest(".card");
    const price = card.querySelector(".price").textContent;
    const item = card.querySelector(".item").textContent;
    const image = card.querySelector(".image").src;

    let existingItem = cart.find(product => product.item === item);

    if (existingItem) {
        existingItem.quantity = Math.min(existingItem.quantity + 1, maxQuantity);
        existingItem.price = price;
    } else {
        cart.push({ price, item, image, quantity: 1 });
    }

    // save item to local storage to view in cart.html
    localStorage.setItem("cart", JSON.stringify(cart));
}

function removeItemFromCart(index) {
    const cart = loadCart();
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    displayCart();
}

function displayCart() {
    const cartItems = document.getElementById("cartItems");

    if (!cartItems) return;

    const cart = loadCart();
    localStorage.setItem("cart", JSON.stringify(cart));

    // hide button when cart is empty
    const cartButton = document.getElementById("cart-button");
    if (cart.length === 0) {
        cartButton.style.display = "none";
    } else {
        cartButton.style.display = "block";
    }

    cartItems.replaceChildren();
    if (!cart.length) {
        const message = cartItems.insertRow().insertCell();
        message.colSpan = 5;
        message.textContent = "Your cart is empty.";
        return;
    }

    cart.forEach(function (product, index) {
        const itemRow = document.createElement("tr");

        const itemImageCell = document.createElement("td");
        const itemImage = document.createElement("img");
        itemImage.src = product.image;
        itemImage.alt = product.item;
        itemImage.className = "cart-image";
        itemImageCell.appendChild(itemImage);

        const itemNameCell = document.createElement("td");
        itemNameCell.textContent = product.item;

        const itemPriceCell = document.createElement("td");
        const unitPrice = parseFloat(product.price.replace("$", ""));
        updatePrice(itemPriceCell, unitPrice, product);

        const quantityCell = document.createElement("td");
        const quantity = document.createElement("select");
        quantity.className = "form-select w-auto mx-auto"; // use class names to apply bootstrap

        // add 10 options
        for (let number = 1; number <= maxQuantity; number++) {
            quantity.add(new Option(number, number));
        }
        quantity.value = product.quantity;
        // update the qauntity of the product when the form changes the number
        quantity.addEventListener("change", function () {
            product.quantity = Number(quantity.value);
            updatePrice(itemPriceCell, unitPrice, product);
            localStorage.setItem("cart", JSON.stringify(cart));
        });
        quantityCell.appendChild(quantity);

        itemRow.appendChild(itemImageCell);
        itemRow.appendChild(itemNameCell);
        itemRow.appendChild(itemPriceCell);
        itemRow.appendChild(quantityCell);

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "btn btn-sm";
        removeButton.textContent = "Remove";
        removeButton.addEventListener("click", function () {
            removeItemFromCart(index);
        });
        itemRow.insertCell().appendChild(removeButton);
        cartItems.appendChild(itemRow);
    });
}

document.addEventListener("DOMContentLoaded", displayCart);

function updatePrice(itemPriceCell, unitPrice, product) {
    const subtotal = unitPrice * product.quantity;
    const discount = Number(localStorage.getItem("discount"));
    itemPriceCell.textContent = "$" + subtotal.toFixed(2);

    if (discount) {
        const original = document.createElement("s");
        original.textContent = itemPriceCell.textContent;
        const discounted = document.createElement("strong");
        discounted.className = "d-block";
        discounted.textContent = "$" + (subtotal * (100 - discount) / 100).toFixed(2);
        itemPriceCell.replaceChildren(original, discounted);
    }
}

// audio
const music = document.getElementById("music");

document.addEventListener("click", function () {
    music.play();
    music.loop = true;
}, { once: true });
