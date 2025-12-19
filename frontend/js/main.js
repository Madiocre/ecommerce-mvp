// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// Utility Functions
class Auth {
  static isLoggedIn() {
    return localStorage.getItem('token') !== null;
  }

  static getToken() {
    return localStorage.getItem('token');
  }

  static getUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  static async checkAuth() {
    const token = this.getToken();
    if (!token) return false;

    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        return true;
      } else {
        this.logout();
        return false;
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      return false;
    }
  }

  static login(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    this.updateNav();
  }

  static logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('cart'); // Clear cart on logout
    this.updateNav();
    window.location.href = '/index.html';
  }

  static updateNav() {
    const user = this.getUser();
    const isLoggedIn = this.isLoggedIn();
    
    // Update user info in navbar
    const userInfoElement = document.getElementById('user-info');
    const authLinksElement = document.getElementById('auth-links');
    
    if (userInfoElement && authLinksElement) {
      if (isLoggedIn) {
        userInfoElement.classList.remove('hidden');
        authLinksElement.classList.add('hidden');
        
        const userNameElement = document.getElementById('user-name');
        if (userNameElement) {
          userNameElement.textContent = user.name;
        }
      } else {
        userInfoElement.classList.add('hidden');
        authLinksElement.classList.remove('hidden');
      }
    }
  }
}

// Cart Management
class Cart {
  static getCart() {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
  }

  static saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
    this.updateCartCount();
  }

  static addToCart(product, quantity = 1) {
    if (!Auth.isLoggedIn()) {
      this.showLoginAlert(product, quantity);
      return false;
    }

    const cart = this.getCart();
    const existingItem = cart.find(item => item.productId === product.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        quantity: quantity
      });
    }

    this.saveCart(cart);
    this.showNotification(`${product.name} added to cart!`);
    return true;
  }

  static removeFromCart(productId) {
    const cart = this.getCart();
    const newCart = cart.filter(item => item.productId !== productId);
    this.saveCart(newCart);
    return newCart;
  }

  static updateQuantity(productId, quantity) {
    const cart = this.getCart();
    const item = cart.find(item => item.productId === productId);
    
    if (item) {
      if (quantity <= 0) {
        return this.removeFromCart(productId);
      }
      item.quantity = quantity;
      this.saveCart(cart);
    }
    
    return cart;
  }

  static clearCart() {
    localStorage.removeItem('cart');
    this.updateCartCount();
  }

  static getCartCount() {
    const cart = this.getCart();
    return cart.reduce((total, item) => total + item.quantity, 0);
  }

  static getCartTotal() {
    const cart = this.getCart();
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  static updateCartCount() {
    const count = this.getCartCount();
    const cartCountElements = document.querySelectorAll('.cart-count');
    
    cartCountElements.forEach(element => {
      element.textContent = count;
      element.classList.toggle('hidden', count === 0);
    });
  }

  static showLoginAlert(product, quantity) {
    const confirmed = confirm('You need to login to add items to cart. Would you like to login now?');
    if (confirmed) {
      // Store intended action in session storage
      sessionStorage.setItem('pendingCartItem', JSON.stringify({
        productId: product.id,
        quantity: quantity
      }));
      window.location.href = '/login.html';
    }
  }

  static showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #10b981;
      color: white;
      padding: 1rem 1.5rem;
      border-radius: 0.5rem;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      z-index: 10000;
      animation: slideIn 0.3s ease;
    `;
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Add animation CSS
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
    
    // Remove after 3 seconds
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
}

// API Helper
class API {
  static async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = Auth.getToken();
    
    const defaultOptions = {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      }
    };

    try {
      const response = await fetch(url, { ...defaultOptions, ...options });
      
      if (!response.ok) {
        if (response.status === 401) {
          Auth.logout();
          throw new Error('Session expired. Please login again.');
        }
        
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  static async getProducts() {
    return this.request('/products');
  }

  static async getProduct(id) {
    return this.request(`/products/${id}`);
  }

  static async createOrder(orderData) {
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  }

  static async getOrders() {
    return this.request('/orders');
  }
}

// Page Initialization
class PageLoader {
  static async init() {
    // Update navigation
    Auth.updateNav();
    Cart.updateCartCount();
    
    // Check if user just logged in with pending cart item
    if (Auth.isLoggedIn()) {
      const pendingItem = sessionStorage.getItem('pendingCartItem');
      if (pendingItem) {
        const item = JSON.parse(pendingItem);
        // Here you would fetch the product details and add to cart
        sessionStorage.removeItem('pendingCartItem');
      }
    }
    
    // Load page-specific content
    await this.loadPageContent();
  }

  static async loadPageContent() {
    const path = window.location.pathname;
    const filename = path.split('/').pop();
    
    switch(filename) {
      case 'index.html':
        await this.loadProducts();
        break;
      case 'product.html':
        await this.loadProductDetails();
        break;
      case 'cart.html':
        await this.loadCart();
        break;
      case 'checkout.html':
        await this.loadCheckout();
        break;
    }
  }

  static async loadProducts() {
    const container = document.getElementById('products-container');
    if (!container) return;

    container.innerHTML = '<div class="loading">Loading products...</div>';

    try {
      const response = await API.getProducts();
      const products = response.products || [];
      
      if (products.length === 0) {
        container.innerHTML = '<div class="text-center p-8">No products available</div>';
        return;
      }

      container.innerHTML = '';
      products.forEach(product => {
        const productCard = this.createProductCard(product);
        container.appendChild(productCard);
      });
    } catch (error) {
      container.innerHTML = `
        <div class="error-message">
          Failed to load products: ${error.message}
        </div>
      `;
    }
  }

  static createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <img src="${product.imageUrl || 'https://via.placeholder.com/400x300'}" 
           alt="${product.name}" 
           class="product-image">
      <div class="product-info">
        <h3 class="product-name">${product.name}</h3>
        <p class="product-description">${product.description || ''}</p>
        <div class="product-stock ${product.inStock ? 'in-stock' : 'out-of-stock'}">
          ${product.inStock ? '✓ In Stock' : '✗ Out of Stock'}
        </div>
        <div class="product-price">$${product.price.toFixed(2)}</div>
        <div class="flex gap-2">
          <a href="/product.html?id=${product.id}" class="btn btn-outline btn-small">
            View Details
          </a>
          <button class="btn btn-small add-to-cart-btn" 
                  data-product-id="${product.id}"
                  ${!product.inStock ? 'disabled' : ''}>
            Add to Cart
          </button>
        </div>
      </div>
    `;
    
    // Add event listener for add to cart button
    const addToCartBtn = card.querySelector('.add-to-cart-btn');
    addToCartBtn.addEventListener('click', () => {
      Cart.addToCart(product);
    });
    
    return card;
  }

  static async loadProductDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    
    if (!productId) {
      window.location.href = '/index.html';
      return;
    }

    const container = document.getElementById('product-detail-container');
    if (!container) return;

    container.innerHTML = '<div class="loading">Loading product details...</div>';

    try {
      const response = await API.getProduct(productId);
      const product = response.product;
      
      container.innerHTML = `
        <div class="product-detail-container">
          <img src="${product.imageUrl || 'https://via.placeholder.com/600x400'}" 
               alt="${product.name}" 
               class="product-detail-image">
          <div class="product-detail-info">
            <h1 class="product-detail-name">${product.name}</h1>
            <div class="product-detail-price">$${product.price.toFixed(2)}</div>
            <div class="product-stock ${product.inStock ? 'in-stock' : 'out-of-stock'} mb-4">
              ${product.inStock ? '✓ In Stock' : '✗ Out of Stock'}
            </div>
            <p class="product-detail-description">${product.description || 'No description available.'}</p>
            
            <div class="product-quantity">
              <label>Quantity:</label>
              <div class="quantity-control">
                <button class="quantity-btn" id="decrease-qty">-</button>
                <input type="number" id="product-quantity" value="1" min="1" max="10" class="quantity-input">
                <button class="quantity-btn" id="increase-qty">+</button>
              </div>
            </div>
            
            <button id="add-to-cart-detail" class="btn w-full" 
                    ${!product.inStock ? 'disabled' : ''}>
              ${!product.inStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        </div>
      `;

      // Setup quantity controls
      const quantityInput = document.getElementById('product-quantity');
      const decreaseBtn = document.getElementById('decrease-qty');
      const increaseBtn = document.getElementById('increase-qty');
      const addToCartBtn = document.getElementById('add-to-cart-detail');

      decreaseBtn.addEventListener('click', () => {
        const current = parseInt(quantityInput.value) || 1;
        if (current > 1) quantityInput.value = current - 1;
      });

      increaseBtn.addEventListener('click', () => {
        const current = parseInt(quantityInput.value) || 1;
        if (current < 10) quantityInput.value = current + 1;
      });

      addToCartBtn.addEventListener('click', () => {
        const quantity = parseInt(quantityInput.value) || 1;
        Cart.addToCart(product, quantity);
      });
    } catch (error) {
      container.innerHTML = `
        <div class="error-message">
          Failed to load product: ${error.message}
        </div>
        <a href="/index.html" class="btn mt-4">Back to Products</a>
      `;
    }
  }

  static async loadCart() {
    const container = document.getElementById('cart-container');
    if (!container) return;

    const cart = Cart.getCart();
    
    if (cart.length === 0) {
      container.innerHTML = `
        <div class="cart-empty">
          <h2>Your cart is empty</h2>
          <p>Add some products to your cart to continue shopping.</p>
          <a href="/index.html" class="btn mt-4">Browse Products</a>
        </div>
      `;
      return;
    }

    const total = Cart.getCartTotal();
    
    container.innerHTML = `
      <div class="cart-container">
        <div class="cart-items" id="cart-items-list">
          <!-- Cart items will be populated here -->
        </div>
        <div class="cart-summary">
          <div class="cart-total">
            <span>Total:</span>
            <span>$${total.toFixed(2)}</span>
          </div>
          <div class="flex gap-2">
            <a href="/index.html" class="btn btn-secondary">Continue Shopping</a>
            <a href="/checkout.html" class="btn">Proceed to Checkout</a>
          </div>
        </div>
      </div>
    `;

    // Populate cart items
    const cartItemsList = document.getElementById('cart-items-list');
    cart.forEach(item => {
      const cartItem = document.createElement('div');
      cartItem.className = 'cart-item';
      cartItem.innerHTML = `
        <img src="${item.imageUrl || 'https://via.placeholder.com/100x100'}" 
             alt="${item.name}" 
             class="cart-item-image">
        <div class="cart-item-details">
          <h3 class="cart-item-name">${item.name}</h3>
          <div class="cart-item-price">$${item.price.toFixed(2)}</div>
        </div>
        <div class="cart-item-quantity">
          <button class="quantity-btn decrease-item" data-id="${item.productId}">-</button>
          <input type="number" value="${item.quantity}" min="1" 
                 class="quantity-input item-quantity" data-id="${item.productId}">
          <button class="quantity-btn increase-item" data-id="${item.productId}">+</button>
        </div>
        <button class="remove-item" data-id="${item.productId}">&times;</button>
      `;
      cartItemsList.appendChild(cartItem);
    });

    // Add event listeners for cart controls
    container.addEventListener('click', (e) => {
      if (e.target.classList.contains('decrease-item')) {
        const productId = e.target.dataset.id;
        const input = container.querySelector(`.item-quantity[data-id="${productId}"]`);
        const newQty = Math.max(1, parseInt(input.value) - 1);
        Cart.updateQuantity(productId, newQty);
        this.loadCart(); // Reload cart
      }
      
      if (e.target.classList.contains('increase-item')) {
        const productId = e.target.dataset.id;
        const input = container.querySelector(`.item-quantity[data-id="${productId}"]`);
        const newQty = parseInt(input.value) + 1;
        Cart.updateQuantity(productId, newQty);
        this.loadCart(); // Reload cart
      }
      
      if (e.target.classList.contains('remove-item')) {
        const productId = e.target.dataset.id;
        Cart.removeFromCart(productId);
        this.loadCart(); // Reload cart
      }
    });

    // Add input change listener for direct quantity editing
    container.addEventListener('change', (e) => {
      if (e.target.classList.contains('item-quantity')) {
        const productId = e.target.dataset.id;
        const newQty = parseInt(e.target.value) || 1;
        Cart.updateQuantity(productId, newQty);
        this.loadCart(); // Reload cart
      }
    });
  }

  static async loadCheckout() {
    // Check if user is logged in
    if (!Auth.isLoggedIn()) {
      alert('Please login to proceed with checkout');
      window.location.href = '/login.html';
      return;
    }

    const cart = Cart.getCart();
    if (cart.length === 0) {
      alert('Your cart is empty');
      window.location.href = '/cart.html';
      return;
    }

    const container = document.getElementById('checkout-container');
    if (!container) return;

    const total = Cart.getCartTotal();
    
    container.innerHTML = `
      <div class="checkout-container">
        <div class="checkout-form">
          <h2 class="checkout-title">Shipping Information</h2>
          <form id="checkout-form">
            <div class="form-group">
              <label for="fullName">Full Name *</label>
              <input type="text" id="fullName" class="form-control" required>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="street">Street Address *</label>
                <input type="text" id="street" class="form-control" required>
              </div>
              <div class="form-group">
                <label for="city">City *</label>
                <input type="text" id="city" class="form-control" required>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="state">State *</label>
                <input type="text" id="state" class="form-control" required>
              </div>
              <div class="form-group">
                <label for="zipCode">ZIP Code *</label>
                <input type="text" id="zipCode" class="form-control" required>
              </div>
            </div>
            
            <div class="form-group">
              <label for="country">Country *</label>
              <input type="text" id="country" class="form-control" value="United States" required>
            </div>
            
            <div class="form-group">
              <label for="phone">Phone Number</label>
              <input type="tel" id="phone" class="form-control">
            </div>
            
            <div class="form-group">
              <label for="email">Email Address *</label>
              <input type="email" id="email" class="form-control" required>
            </div>
            
            <button type="submit" class="btn btn-success w-full" id="place-order-btn">
              Place Order
            </button>
          </form>
        </div>
        
        <div class="checkout-summary">
          <h2 class="checkout-title">Order Summary</h2>
          <div id="checkout-items">
            <!-- Order items will be populated here -->
          </div>
          <div class="cart-total">
            <span>Total:</span>
            <span>$${total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    `;

    // Populate order items
    const checkoutItems = document.getElementById('checkout-items');
    cart.forEach(item => {
      const itemElement = document.createElement('div');
      itemElement.className = 'cart-item';
      itemElement.innerHTML = `
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span>${item.name} × ${item.quantity}</span>
          <span>$${(item.price * item.quantity).toFixed(2)}</span>
        </div>
      `;
      checkoutItems.appendChild(itemElement);
    });

    // Setup checkout form
    const checkoutForm = document.getElementById('checkout-form');
    checkoutForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const user = Auth.getUser();
      const cart = Cart.getCart();
      
      const orderData = {
        items: cart.map(item => ({
          productId: item.productId,
          quantity: item.quantity
        })),
        shippingAddress: {
          fullName: document.getElementById('fullName').value,
          street: document.getElementById('street').value,
          city: document.getElementById('city').value,
          state: document.getElementById('state').value,
          zipCode: document.getElementById('zipCode').value,
          country: document.getElementById('country').value,
          phone: document.getElementById('phone').value
        },
        totalAmount: Cart.getCartTotal()
      };

      // Disable button and show loading
      const submitBtn = document.getElementById('place-order-btn');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Processing...';

      try {
        const response = await API.createOrder(orderData);
        
        // Clear cart
        Cart.clearCart();
        
        // Show success message
        alert(`Order placed successfully! Order Number: ${response.order.orderNumber}`);
        
        // Redirect to home or order confirmation page
        window.location.href = '/index.html';
      } catch (error) {
        alert(`Failed to place order: ${error.message}`);
        submitBtn.disabled = false;
        submitBtn.textContent = 'Place Order';
      }
    });

    // Pre-fill form with user data if available
    const user = Auth.getUser();
    if (user) {
      document.getElementById('email').value = user.email;
      // You could pre-fill name as well if stored in user object
    }
  }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  PageLoader.init();
});

// Make classes available globally
window.Auth = Auth;
window.Cart = Cart;
window.API = API;
window.PageLoader = PageLoader;