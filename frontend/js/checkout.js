// This file is already mostly covered in main.js
// Additional checkout-specific functionality can be added here

// Validate checkout form before submission
function validateCheckoutForm() {
  const requiredFields = [
    'fullName', 'street', 'city', 'state', 'zipCode', 'country', 'email'
  ];
  
  for (const fieldId of requiredFields) {
    const field = document.getElementById(fieldId);
    if (!field || !field.value.trim()) {
      showError(`Please fill in the ${fieldId.replace(/([A-Z])/g, ' $1').toLowerCase()}`);
      field?.focus();
      return false;
    }
  }
  
  // Validate email format
  const email = document.getElementById('email').value;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    showError('Please enter a valid email address');
    return false;
  }
  
  return true;
}

// Show payment processing modal (for future integration)
function showPaymentModal() {
  // This would be implemented when adding real payment processing
  console.log('Payment processing would start here');
}

// Export checkout functions
window.checkoutFunctions = {
  validateCheckoutForm
};