document.addEventListener('DOMContentLoaded', () => {
  // Check current page
  const path = window.location.pathname;
  const filename = path.split('/').pop();
  
  // If already logged in, redirect from login/register pages
  if (Auth.isLoggedIn()) {
    if (filename === 'login.html' || filename === 'register.html') {
      window.location.href = '/index.html';
    }
  }

  // Setup login form
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  // Setup register form
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', handleRegister);
  }

  // Setup logout button
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
  }
});

async function handleLogin(e) {
  e.preventDefault();
  
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const errorElement = document.getElementById('error-message');
  const submitBtn = document.querySelector('#login-form button[type="submit"]');
  
  // Clear previous errors
  if (errorElement) errorElement.textContent = '';
  
  // Validate
  if (!email || !password) {
    showError('Please fill in all fields');
    return;
  }

  // Show loading state
  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = 'Logging in...';

  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Login failed');
    }

    // Save auth data
    Auth.login(data.token, data.user);
    
    // Check for pending cart item
    const pendingItem = sessionStorage.getItem('pendingCartItem');
    if (pendingItem) {
      const item = JSON.parse(pendingItem);
      try {
        const productResponse = await fetch(`${API_BASE_URL}/products/${item.productId}`);
        const productData = await productResponse.json();
        
        if (productData.success) {
          Cart.addToCart(productData.product, item.quantity);
        }
      } catch (err) {
        console.error('Failed to add pending item:', err);
      }
      sessionStorage.removeItem('pendingCartItem');
    }
    
    // Show success message
    showSuccess('Login successful! Redirecting...');
    
    // Redirect after delay
    setTimeout(() => {
      window.location.href = '/index.html';
    }, 1500);

  } catch (error) {
    showError(error.message);
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
}

async function handleRegister(e) {
  e.preventDefault();
  
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirm-password')?.value;
  const errorElement = document.getElementById('error-message');
  const submitBtn = document.querySelector('#register-form button[type="submit"]');
  
  // Clear previous errors
  if (errorElement) errorElement.textContent = '';
  
  // Validate
  if (!name || !email || !password) {
    showError('Please fill in all required fields');
    return;
  }

  if (confirmPassword !== undefined && password !== confirmPassword) {
    showError('Passwords do not match');
    return;
  }

  if (password.length < 6) {
    showError('Password must be at least 6 characters long');
    return;
  }

  // Show loading state
  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = 'Creating account...';

  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name, email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Registration failed');
    }

    // Auto-login after registration
    Auth.login(data.token, data.user);
    
    // Show success message
    showSuccess('Registration successful! Welcome!');
    
    // Redirect after delay
    setTimeout(() => {
      window.location.href = '/index.html';
    }, 1500);

  } catch (error) {
    showError(error.message);
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
}

function handleLogout() {
  if (confirm('Are you sure you want to logout?')) {
    Auth.logout();
  }
}

function showError(message) {
  // Remove existing error messages
  const existingErrors = document.querySelectorAll('.error-message');
  existingErrors.forEach(error => error.remove());
  
  // Create new error message
  const errorDiv = document.createElement('div');
  errorDiv.className = 'error-message';
  errorDiv.textContent = message;
  
  // Insert at the beginning of the form
  const form = document.querySelector('form');
  if (form) {
    form.insertBefore(errorDiv, form.firstChild);
  }
}

function showSuccess(message) {
  // Remove existing success messages
  const existingSuccess = document.querySelectorAll('.success-message');
  existingSuccess.forEach(success => success.remove());
  
  // Create new success message
  const successDiv = document.createElement('div');
  successDiv.className = 'success-message';
  successDiv.textContent = message;
  
  // Insert at the beginning of the form
  const form = document.querySelector('form');
  if (form) {
    form.insertBefore(successDiv, form.firstChild);
  }
}