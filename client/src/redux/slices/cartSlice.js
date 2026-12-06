import { createSlice } from "@reduxjs/toolkit";

const getAvailableStock = item => {
  const parsedStock = Number(item?.countInStock);

  if (Number.isFinite(parsedStock)) {
    return Math.max(0, parsedStock);
  }

  return Number.POSITIVE_INFINITY;
};

const initialState = {
  cartItems: []
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItem: (state, action) => {
      const availableStock = getAvailableStock(action.payload);

      if (availableStock <= 0) {
        return;
      }

      const existingItem = state.cartItems.find(
        item => item._id === action.payload._id
      );

      if (existingItem) {
        existingItem.quantity = Math.min(existingItem.quantity + 1, availableStock);
        existingItem.countInStock = action.payload.countInStock;
        existingItem.price = action.payload.price;
        existingItem.name = action.payload.name;
        existingItem.image = action.payload.image;
        return;
      }

      state.cartItems.push({
        ...action.payload,
        quantity: 1
      });
    },
    setCartItems: (state, action) => {
      state.cartItems = Array.isArray(action.payload) ? action.payload : [];
    },
    removeItem: (state, action) => {
      state.cartItems = state.cartItems.filter(item => item._id !== action.payload);
    },
    increaseItemQuantity: (state, action) => {
      const existingItem = state.cartItems.find(item => item._id === action.payload);

      if (!existingItem) {
        return;
      }

      const availableStock = getAvailableStock(existingItem);

      if (availableStock <= 0) {
        return;
      }

      existingItem.quantity = Math.min(existingItem.quantity + 1, availableStock);
    },
    decreaseItemQuantity: (state, action) => {
      const existingItem = state.cartItems.find(item => item._id === action.payload);

      if (!existingItem) {
        return;
      }

      if (existingItem.quantity <= 1) {
        state.cartItems = state.cartItems.filter(item => item._id !== action.payload);
        return;
      }

      existingItem.quantity -= 1;
    },
    clearCart: state => {
      state.cartItems = [];
    }
  }
});

export const {
  addItem,
  setCartItems,
  removeItem,
  increaseItemQuantity,
  decreaseItemQuantity,
  clearCart
} = cartSlice.actions;
export default cartSlice.reducer;
