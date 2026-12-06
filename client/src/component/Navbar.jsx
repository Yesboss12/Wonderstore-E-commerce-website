import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/slices/authSlice";
import {
  clearCart,
  removeItem,
  increaseItemQuantity,
  decreaseItemQuantity
} from "../redux/slices/cartSlice";
import API from "../services/api";
import { useToast } from "../context/ToastContext";
import formatCurrency from "../utils/formatCurrency";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/checkout", label: "Checkout" }
];

function BrandMark() {
  return (
    <div className="brand-mark" aria-hidden="true">
      <span>W</span>
    </div>
  );
}

export default function Navbar() {
  const dispatch = useDispatch();
  const { addToast } = useToast();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { isAuthenticated, role, user } = useSelector(state => state.auth);
  const { cartItems } = useSelector(state => state.cart);
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + (item.price ?? 0) * item.quantity, 0);
  const isAdmin = user?.isAdmin || role === "admin";
  const fallbackImage = "https://placehold.co/160x160/e9dfcf/213547?text=Item";

  const handleLogout = async () => {
    try {
      await API.post("/auth/logout");
    } catch {
      // Clear local auth state even if the server is unavailable.
    } finally {
      dispatch(logout());
      dispatch(clearCart());
    }
  };

  const handleRemoveItem = id => {
    dispatch(removeItem(id));
    addToast("Item removed from cart.", "success");
  };

  const handleIncreaseQuantity = item => {
    const availableStock = Number(item.countInStock ?? 0);

    if (availableStock > 0 && item.quantity >= availableStock) {
      addToast(`Only ${availableStock} unit${availableStock === 1 ? "" : "s"} of ${item.name} left in stock.`, "error");
      return;
    }

    dispatch(increaseItemQuantity(item._id));
  };

  const handleDecreaseQuantity = id => {
    dispatch(decreaseItemQuantity(id));
  };

  return (
    <header className="app-header">
      <div className="brand-block">
        <div className="brand-top-row">
          <BrandMark />
          <div className="brand-copy-block">
            <div className="brand-kicker-row">
              <p className="eyebrow">WonderStore</p>
              <span className="brand-badge">Luxury at it's peak!</span>
            </div>
            <h1 className="brand-title">Let's get the shopping started!</h1>
          </div>
        </div>
        <p className="brand-subtitle">
          Discover everyday luxurious pieces, thoughtful gifts, and reliable essentials in a store designed to feel calm, refined, and easy to trust.
        </p>
      </div>
      <nav className="top-nav" aria-label="Primary navigation">
        <div className="nav-link-row">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}
            >
              {item.label}
            </NavLink>
          ))}
          {isAuthenticated ? (
            <NavLink
              to="/orders"
              className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}
            >
              My Orders
            </NavLink>
          ) : null}
          {isAdmin ? (
            <NavLink
              to="/admin/add-product"
              className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}
            >
              Add Product
            </NavLink>
          ) : null}
          {isAdmin ? (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}
            >
              Admin
            </NavLink>
          ) : null}
        </div>
        <div className="nav-action-row">
          {isAuthenticated ? (
            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}
              >
                Register
              </NavLink>
            </>
          )}
          <button type="button" className="cart-pill" onClick={() => setIsCartOpen(true)}>
            Cart <span className="cart-count">{itemCount}</span>
          </button>
        </div>
      </nav>
      {isCartOpen ? (
        <div className="cart-drawer-shell" role="dialog" aria-modal="true" aria-label="Shopping cart">
          <button
            type="button"
            className="cart-backdrop"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
          />
          <aside className="cart-drawer">
            <div className="cart-drawer-header">
              <div>
                <p className="eyebrow">Your cart</p>
                <h2>{itemCount} item{itemCount === 1 ? "" : "s"} ready</h2>
              </div>
              <button type="button" className="drawer-close" onClick={() => setIsCartOpen(false)}>
                Close
              </button>
            </div>
            {cartItems.length ? (
              <>
                <div className="cart-drawer-list">
                  {cartItems.map(item => {
                    const availableStock = Number(item.countInStock ?? 0);
                    const atStockLimit = availableStock > 0 && item.quantity >= availableStock;

                    return (
                      <div key={item._id} className="cart-drawer-item">
                        <img
                          className="cart-item-thumb"
                          src={item.image || fallbackImage}
                          alt={item.name}
                          onError={event => {
                            event.currentTarget.src = fallbackImage;
                          }}
                        />
                        <div className="cart-item-copy">
                          <strong>{item.name}</strong>
                          <p>{formatCurrency(item.price)}</p>
                          <p className="stock-copy">
                            {availableStock > 0 ? `${availableStock} in stock` : "Out of stock"}
                          </p>
                          <div className="cart-quantity-row">
                            <button
                              type="button"
                              className="quantity-button"
                              onClick={() => handleDecreaseQuantity(item._id)}
                            >
                              -
                            </button>
                            <span className="quantity-pill">{item.quantity}</span>
                            <button
                              type="button"
                              className="quantity-button"
                              onClick={() => handleIncreaseQuantity(item)}
                              disabled={availableStock <= 0 || atStockLimit}
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="cart-remove-button"
                          onClick={() => handleRemoveItem(item._id)}>
                          Remove
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div className="cart-drawer-footer">
                  <div className="cart-preview-footer">
                    <span>Total</span>
                    <strong>{formatCurrency(cartTotal)}</strong>
                  </div>
                  <NavLink
                    to="/checkout"
                    className="button-link cart-preview-link"
                    onClick={() => setIsCartOpen(false)}>
                    Go to checkout
                  </NavLink>
                </div>
              </>
            ) : (
              <div className="card detail-empty-state">
                <p className="eyebrow">Cart empty</p>
                <h3>Add something you love.</h3>
                <p>Your cart is empty for now. Browse the catalog and add items here.</p>
              </div>
            )}
          </aside>
        </div>
      ) : null}
    </header>
  );
}
