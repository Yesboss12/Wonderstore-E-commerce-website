import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import cartReducer from "./slices/cartSlice";

const parseCartItems = savedCart => {
  if (!savedCart) {
    return [];
  }

  const parsedCart = JSON.parse(savedCart);

  if (!Array.isArray(parsedCart)) {
    return [];
  }

  return parsedCart
    .filter(item => item && item._id)
    .map(item => ({
      ...item,
      quantity: Math.max(1, Number(item.quantity) || 1)
    }));
};

const loadState = () => {
  try {
    const savedCart = localStorage.getItem("cart");
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    const parsedUser = savedUser ? JSON.parse(savedUser) : null;

    return {
      auth: {
        token: savedToken,
        isAuthenticated: Boolean(savedToken),
        user: parsedUser,
        role: parsedUser?.isAdmin ? "admin" : parsedUser ? "customer" : null,
        isLoadingProfile: false
      },
      cart: {
        cartItems: parseCartItems(savedCart)
      }
    };
  } catch {
    return undefined;
  }
};

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer
  },
  preloadedState: loadState()
});

store.subscribe(() => {
  try {
    const { token, user } = store.getState().auth;

    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }

    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("user");
    }

    localStorage.setItem("cart", JSON.stringify(store.getState().cart.cartItems));
  } catch {
    // Ignore storage failures so the app still works in restricted environments.
  }
});
