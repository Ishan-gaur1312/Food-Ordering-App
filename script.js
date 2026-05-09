let foodMenu = [
  { id: 1, name: "Pizza", price: 199 },
  { id: 2, name: "Burger", price: 99 },
  { id: 3, name: "Pasta", price: 149 },
  { id: 4, name: "Sandwich", price: 79 },
  { id: 5, name: "Cold Drink", price: 49 },
  { id: 6, name: "French Fries", price: 89 }
];

let cart = JSON.parse(localStorage.getItem("cart")) || [];
let orderHistory = JSON.parse(localStorage.getItem("orders")) || [];

let discountAmount = 0;
let deliveryCharge = 0;

// Display Food Menu
function displayFood(items) {
  let foodList = document.getElementById("foodList");
  foodList.innerHTML = "";

  items.forEach((food) => {
    foodList.innerHTML += `
      <div class="food-item">
        <h3>${food.name}</h3>
        <p>Price: ₹${food.price}</p>
        <button onclick="addToCart(${food.id})">Add to Cart</button>
      </div>
    `;
  });
}

// Add to Cart
function addToCart(id) {
  let food = foodMenu.find(item => item.id === id);
  let cartItem = cart.find(item => item.id === id);

  if (cartItem) {
    cartItem.qty += 1;
  } else {
    cart.push({ ...food, qty: 1 });
  }

  saveCart();
  displayCart();
}

// Display Cart
function displayCart() {
  let cartItems = document.getElementById("cartItems");
  cartItems.innerHTML = "";

  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Cart is empty!</p>";
    document.getElementById("total").innerText = 0;
    document.getElementById("discount").innerText = 0;
    document.getElementById("delivery").innerText = 0;
    document.getElementById("finalAmount").innerText = 0;
    return;
  }

  cart.forEach((item) => {
    cartItems.innerHTML += `
      <div class="cart-item">
        <div>
          <b>${item.name}</b><br>
          ₹${item.price} x ${item.qty} = ₹${item.price * item.qty}
        </div>

        <div>
          <button class="plus" onclick="increaseQty(${item.id})">+</button>
          <button class="minus" onclick="decreaseQty(${item.id})">-</button>
          <button class="remove" onclick="removeItem(${item.id})">X</button>
        </div>
      </div>
    `;
  });

  updateTotal();
}

// Increase Quantity
function increaseQty(id) {
  let item = cart.find(item => item.id === id);
  item.qty += 1;
  saveCart();
  displayCart();
}

// Decrease Quantity
function decreaseQty(id) {
  let item = cart.find(item => item.id === id);

  if (item.qty > 1) {
    item.qty -= 1;
  } else {
    cart = cart.filter(item => item.id !== id);
  }

  saveCart();
  displayCart();
}

// Remove Item
function removeItem(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  displayCart();
}

// Update Total + Delivery Charge
function updateTotal() {
  let total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  // Delivery Charge Logic
  if (total >= 500) {
    deliveryCharge = 0;
  } else {
    deliveryCharge = 40;
  }

  document.getElementById("total").innerText = total;
  document.getElementById("discount").innerText = discountAmount;
  document.getElementById("delivery").innerText = deliveryCharge;

  let finalAmount = total - discountAmount + deliveryCharge;

  if (finalAmount < 0) finalAmount = 0;

  document.getElementById("finalAmount").innerText = finalAmount;
}

// Save Cart
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// Apply Coupon
function applyCoupon() {
  let coupon = document.getElementById("coupon").value.toUpperCase();
  let total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  if (coupon === "SAVE10") {
    discountAmount = Math.floor(total * 0.10);
    document.getElementById("message").innerText = "Coupon Applied! 10% Discount";
  } 
  else if (coupon === "SAVE50") {
    discountAmount = 50;
    document.getElementById("message").innerText = "Coupon Applied! ₹50 Discount";
  } 
  else {
    discountAmount = 0;
    document.getElementById("message").innerText = "Invalid Coupon!";
  }

  updateTotal();
}

// Checkout
function checkout() {
  if (cart.length === 0) {
    alert("Cart is empty!");
    return;
  }

  let total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  let finalAmount = total - discountAmount + deliveryCharge;

  // Save order to history
  let order = {
    id: Date.now(),
    items: cart,
    total: total,
    discount: discountAmount,
    delivery: deliveryCharge,
    finalAmount: finalAmount,
    date: new Date().toLocaleString()
  };

  orderHistory.push(order);
  localStorage.setItem("orders", JSON.stringify(orderHistory));

  alert("Order Placed Successfully!");

  cart = [];
  discountAmount = 0;
  deliveryCharge = 0;

  saveCart();
  displayCart();

  document.getElementById("coupon").value = "";
  document.getElementById("message").innerText = "";

  displayOrderHistory();
}

// Display Order History
function displayOrderHistory() {
  let historyDiv = document.getElementById("orderHistory");
  historyDiv.innerHTML = "";

  if (orderHistory.length === 0) {
    historyDiv.innerHTML = "<p>No orders yet!</p>";
    return;
  }

  orderHistory.slice().reverse().forEach((order) => {
    historyDiv.innerHTML += `
      <div class="order-box">
        <p><b>Order Date:</b> ${order.date}</p>
        <p><b>Final Amount:</b> ₹${order.finalAmount}</p>
      </div>
    `;
  });
}

// Search Food
function searchFood() {
  let searchText = document.getElementById("search").value.toLowerCase();

  let filteredFood = foodMenu.filter(food =>
    food.name.toLowerCase().includes(searchText)
  );

  displayFood(filteredFood);
}

// Initial Load
displayFood(foodMenu);
displayCart();
displayOrderHistory()