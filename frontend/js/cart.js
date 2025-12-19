// This file is already mostly covered in main.js
// We'll export cart functions for direct use if needed

// Export cart functions to global scope
window.cartFunctions = {
  addToCart: Cart.addToCart,
  removeFromCart: Cart.removeFromCart,
  updateQuantity: Cart.updateQuantity,
  getCart: Cart.getCart,
  clearCart: Cart.clearCart,
  getCartTotal: Cart.getCartTotal
};