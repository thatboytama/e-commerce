
// ========================================
// DATA & STATE
// ========================================
const products = [
    { id: 1, name: "Wireless Noise-Canceling Headphones", category: "audio", price: 185000, rating: 4.8, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop", badge: "Best Seller" },
    { id: 2, name: "Smart Watch Series 8", category: "wearables", price: 250000, rating: 4.9, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop", badge: "New" },
    { id: 3, name: "4K Action Camera", category: "electronics", price: 120000, rating: 4.7, image: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&h=500&fit=crop" },
    { id: 4, name: "Portable Bluetooth Speaker", category: "audio", price: 45000, rating: 4.5, image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&h=500&fit=crop" },
    { id: 5, name: "Mechanical Gaming Keyboard", category: "electronics", price: 85000, rating: 4.8, image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&h=500&fit=crop", badge: "-20%" },
    { id: 6, name: "Fitness Tracker Band", category: "wearables", price: 35000, rating: 4.4, image: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=500&h=500&fit=crop" },
    { id: 7, name: "Wireless Earbuds Pro", category: "audio", price: 95000, rating: 4.6, image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&h=500&fit=crop" },
    { id: 8, name: "Smart Home Hub", category: "electronics", price: 65000, rating: 4.3, image: "https://images.unsplash.com/photo-1558002038-1055907df827?w=500&h=500&fit=crop" }
];

let cart = JSON.parse(localStorage.getItem('shopwave_cart')) || [];

// ========================================
// RENDER FUNCTIONS
// ========================================
function renderProducts(filter = 'all') {
    const grid = document.getElementById('productGrid');
    const filtered = filter === 'all' ? products : products.filter(p => p.category === filter);

    grid.innerHTML = filtered.map(product => `
                <div class="product-card">
                    <div class="product-image">
                        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
                        <img src="${product.image}" alt="${product.name}" loading="lazy">
                    </div>
                    <div class="product-info">
                        <span class="product-category">${product.category}</span>
                        <h3 class="product-title">${product.name}</h3>
                        <div class="product-rating">★ ${product.rating} (120 reviews)</div>
                        <div class="product-footer">
                            <span class="product-price">₦${product.price.toLocaleString()}</span>
                            <button class="add-to-cart-btn" onclick="addToCart(${product.id})">Add to Cart</button>
                        </div>
                    </div>
                </div>
            `).join('');
}

function renderCart() {
    const cartItemsEl = document.getElementById('cartItems');
    const badge = document.getElementById('cartBadge');
    const countHeader = document.getElementById('cartCountHeader');
    const totalEl = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    badge.textContent = totalItems;
    countHeader.textContent = totalItems;
    totalEl.textContent = `₦${totalPrice.toLocaleString()}`;
    checkoutBtn.disabled = cart.length === 0;

    if (cart.length === 0) {
        cartItemsEl.innerHTML = `
                    <div class="empty-cart">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                        <p>Your cart is empty</p>
                        <p style="font-size: 0.9rem; margin-top: 8px;">Add some products to get started!</p>
                    </div>
                `;
        return;
    }

    cartItemsEl.innerHTML = cart.map(item => `
                <div class="cart-item">
                    <div class="cart-item-image">
                        <img src="${item.image}" alt="${item.name}">
                    </div>
                    <div class="cart-item-details">
                        <h4 class="cart-item-title">${item.name}</h4>
                        <div class="cart-item-price">${item.price.toLocaleString()}</div>
                        <div class="quantity-controls">
                            <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">−</button>
                            <span>${item.quantity}</span>
                            <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                        </div>
                        <button class="remove-item" onclick="removeFromCart(${item.id})">Remove</button>
                    </div>
                </div>
            `).join('');
}

function renderCheckoutSummary() {
    const container = document.getElementById('checkoutItems');
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.05;
    const shipping = 2000;
    const total = subtotal + tax + shipping;

    container.innerHTML = cart.map(item => `
                <div class="summary-item">
                    <span>${item.name} x${item.quantity}</span>
                    <span>₦${(item.price * item.quantity).toLocaleString()}</span>
                </div>
            `).join('');

    document.getElementById('summarySubtotal').textContent = `₦${subtotal.toLocaleString()}`;
    document.getElementById('summaryTax').textContent = `₦${tax.toLocaleString()}`;
    document.getElementById('summaryTotal').textContent = `₦${total.toLocaleString()}`;
}

// ========================================
// CART LOGIC
// ========================================
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existing = cart.find(item => item.id === productId);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    renderCart();
    showToast(`${product.name} added to cart!`);
}

function updateQuantity(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            renderCart();
        }
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    renderCart();
}

function saveCart() {
    localStorage.setItem('shopwave_cart', JSON.stringify(cart));
}

// ========================================
// UI INTERACTIONS
// ========================================
function toggleCart() {
    document.getElementById('cartOverlay').classList.toggle('active');
    document.getElementById('cartDrawer').classList.toggle('active');
}

function goToCheckout() {
    toggleCart();
    document.getElementById('shopView').classList.add('hidden');
    document.getElementById('checkoutView').classList.add('active');
    renderCheckoutSummary();
    window.scrollTo(0, 0);
}

function showShop() {
    document.getElementById('shopView').classList.remove('hidden');
    document.getElementById('checkoutView').classList.remove('active');
}

function selectPayment(el) {
    document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('active'));
    el.classList.add('active');
}

function showToast(message) {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast success';
    toast.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg> ${message}`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ========================================
// EVENT LISTENERS
// ========================================
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        renderProducts(e.target.dataset.category);
    });
});

document.getElementById('searchInput').addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const grid = document.getElementById('productGrid');
    const filtered = products.filter(p => p.name.toLowerCase().includes(term));

    if (filtered.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">No products found.</p>';
    } else {
        grid.innerHTML = filtered.map(product => `
                    <div class="product-card">
                        <div class="product-image">
                            ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
                            <img src="${product.image}" alt="${product.name}" loading="lazy">
                        </div>
                        <div class="product-info">
                            <span class="product-category">${product.category}</span>
                            <h3 class="product-title">${product.name}</h3>
                            <div class="product-rating">★ ${product.rating}</div>
                            <div class="product-footer">
                                <span class="product-price">₦${product.price.toLocaleString()}</span>
                                <button class="add-to-cart-btn" onclick="addToCart(${product.id})">Add to Cart</button>
                            </div>
                        </div>
                    </div>
                `).join('');
    }
});

document.getElementById('checkoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    // Simulate payment processing
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.textContent = 'Processing...';
    btn.disabled = true;

    setTimeout(() => {
        alert('🎉 Payment Successful! Thank you for your order.\n\n(This is a template demo. Integrate Paystack/Stripe here for real payments.)');
        cart = [];
        saveCart();
        renderCart();
        showShop();
        btn.textContent = originalText;
        btn.disabled = false;
        e.target.reset();
    }, 2000);
});

// Initialize
renderProducts();
renderCart();

