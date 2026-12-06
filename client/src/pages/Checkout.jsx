import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useMemo, useState } from "react";
import API, { getMessage, getPayload } from "../services/api";
import {
  decreaseItemQuantity,
  increaseItemQuantity,
  removeItem
} from "../redux/slices/cartSlice";
import { useToast } from "../context/ToastContext";
import formatCurrency from "../utils/formatCurrency";

const fallbackImage = "https://placehold.co/240x240/e9dfcf/213547?text=Item";
const checkoutStorageKey = "checkoutDetails";

const buildInitialDetails = user => {
  try {
    const savedDetails = localStorage.getItem(checkoutStorageKey);

    if (savedDetails) {
      return {
        fullName: user?.name || "",
        email: user?.email || "",
        phone: "",
        addressLine: "",
        city: "",
        state: "",
        country: "Nigeria",
        notes: "",
        ...JSON.parse(savedDetails)
      };
    }
  } catch {
    // Ignore storage parsing issues and fall back to the signed-in user.
  }

  return {
    fullName: user?.name || "",
    email: user?.email || "",
    phone: "",
    addressLine: "",
    city: "",
    state: "",
    country: "Nigeria",
    notes: ""
  };
};

const validateCheckoutDetails = details => {
  if (!details.fullName.trim()) {
    return "Enter the customer full name.";
  }

  if (!details.email.trim() || !/^\S+@\S+\.\S+$/.test(details.email)) {
    return "Enter a valid email address.";
  }

  if (!details.phone.trim()) {
    return "Enter a phone number for delivery updates.";
  }

  if (!details.addressLine.trim()) {
    return "Enter the delivery address.";
  }

  if (!details.city.trim()) {
    return "Enter the delivery city.";
  }

  if (!details.state.trim()) {
    return "Enter the delivery state.";
  }

  if (!details.country.trim()) {
    return "Enter the delivery country.";
  }

  return "";
};

const getShippingPrice = ({ country, state, itemCount, subtotal }) => {
  const normalizedCountry = country.trim().toLowerCase();
  const normalizedState = state.trim().toLowerCase();
  let shipping = normalizedCountry === "nigeria" ? 18 : 45;

  if (normalizedCountry === "nigeria") {
    if (["lagos", "abuja", "fct"].includes(normalizedState)) {
      shipping = 12;
    } else if (["rivers", "oyo", "ogun", "kaduna"].includes(normalizedState)) {
      shipping = 18;
    } else {
      shipping = 24;
    }
  }

  if (itemCount >= 4) {
    shipping += 6;
  }

  if (subtotal >= 250) {
    shipping = Math.max(8, shipping - 5);
  }

  return Math.min(shipping, 50);
};

export default function Checkout() {
  const dispatch = useDispatch();
  const { addToast } = useToast();
  const { user } = useSelector(state => state.auth);
  const { cartItems } = useSelector(state => state.cart);
  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [checkoutDetails, setCheckoutDetails] = useState(() => buildInitialDetails(user));

  useEffect(() => {
    setCheckoutDetails(current => ({
      ...current,
      fullName: current.fullName || user?.name || "",
      email: current.email || user?.email || ""
    }));
  }, [user?.email, user?.name]);

  useEffect(() => {
    try {
      localStorage.setItem(checkoutStorageKey, JSON.stringify(checkoutDetails));
    } catch {
      // Ignore storage failures so checkout still works.
    }
  }, [checkoutDetails]);

  const shippingSummary = useMemo(() => {
    return [
      checkoutDetails.addressLine,
      checkoutDetails.city,
      checkoutDetails.state,
      checkoutDetails.country
    ]
      .filter(Boolean)
      .join(", ");
  }, [checkoutDetails.addressLine, checkoutDetails.city, checkoutDetails.country, checkoutDetails.state]);

  const shippingPrice = useMemo(
    () => getShippingPrice({
      country: checkoutDetails.country,
      state: checkoutDetails.state,
      itemCount,
      subtotal
    }),
    [checkoutDetails.country, checkoutDetails.state, itemCount, subtotal]
  );

  const orderTotal = subtotal + shippingPrice;

  const handleRemoveItem = id => {
    dispatch(removeItem(id));
    addToast("Item removed from cart.", "success");
  };

  const handleIncreaseQuantity = item => {
    const availableStock = Number(item.countInStock ?? 0);

    if (availableStock > 0 && item.quantity >= availableStock) {
      const nextMessage = `Only ${availableStock} unit${availableStock === 1 ? "" : "s"} of ${item.name} left in stock.`;
      setMessage(nextMessage);
      addToast(nextMessage, "error");
      return;
    }

    setMessage("");
    dispatch(increaseItemQuantity(item._id));
  };

  const handleDecreaseQuantity = id => {
    setMessage("");
    dispatch(decreaseItemQuantity(id));
  };

  const handleInputChange = event => {
    const { name, value } = event.target;

    setCheckoutDetails(current => ({
      ...current,
      [name]: value
    }));
  };

  const handlePayment = async () => {
    if (!cartItems.length || isLoading) {
      return;
    }

    const validationMessage = validateCheckoutDetails(checkoutDetails);

    if (validationMessage) {
      setMessage(validationMessage);
      addToast(validationMessage, "error");
      return;
    }

    try {
      setIsLoading(true);
      setMessage("");
      const res = await API.post("/payment", {
        email: checkoutDetails.email,
        amount: orderTotal,
        customerDetails: {
          fullName: checkoutDetails.fullName,
          email: checkoutDetails.email,
          phone: checkoutDetails.phone
        },
        shippingAddress: {
          addressLine: checkoutDetails.addressLine,
          city: checkoutDetails.city,
          state: checkoutDetails.state,
          country: checkoutDetails.country,
          notes: checkoutDetails.notes
        },
        shippingPrice,
        items: cartItems
      });
      const payload = getPayload(res);

      window.location.href = payload.authorization_url;
    } catch (error) {
      setMessage(getMessage(error) || "Unable to start payment.");
      setIsLoading(false);
    }
  };

  if (!cartItems.length) {
    return (
      <section className="card checkout-card detail-empty-state">
        <div className="section-heading">
          <p className="eyebrow">Checkout</p>
          <h2>Your cart is empty.</h2>
        </div>
        <p>Add products from the home page to build your order.</p>
        <Link className="button-link" to="/">
          Browse products
        </Link>
      </section>
    );
  }

  return (
    <section className="page-stack">
      <div className="checkout-intro card">
        <div>
          <p className="eyebrow">Checkout</p>
          <h2>Review everything before payment.</h2>
          <p className="hero-summary">WonderStore keeps the final step simple: confirm your details, review your cart, and continue securely to payment.</p>
        </div>
        <div className="checkout-intro-stats">
          <div>
            <span>Items</span>
            <strong>{itemCount}</strong>
          </div>
          <div>
            <span>Total</span>
            <strong>{formatCurrency(orderTotal)}</strong>
          </div>
        </div>
      </div>
      <section className="checkout-shell">
        <div className="checkout-main-column">
          <div className="card checkout-card checkout-details-card">
            <div className="section-heading">
              <p className="eyebrow">Customer details</p>
              <h2>Tell us who this order is for.</h2>
              <p>These details help us route payment and prepare delivery.</p>
            </div>
            <div className="checkout-form-grid">
              <label>
                Full name
                <input name="fullName" value={checkoutDetails.fullName} onChange={handleInputChange} />
              </label>
              <label>
                Email address
                <input name="email" type="email" value={checkoutDetails.email} onChange={handleInputChange} />
              </label>
              <label>
                Phone number
                <input name="phone" value={checkoutDetails.phone} onChange={handleInputChange} />
              </label>
              <label>
                Delivery state
                <input name="state" value={checkoutDetails.state} onChange={handleInputChange} />
              </label>
              <label className="checkout-field-span">
                Delivery address
                <input name="addressLine" value={checkoutDetails.addressLine} onChange={handleInputChange} />
              </label>
              <label>
                City
                <input name="city" value={checkoutDetails.city} onChange={handleInputChange} />
              </label>
              <label>
                Country
                <input name="country" value={checkoutDetails.country} onChange={handleInputChange} />
              </label>
              <label className="checkout-field-span">
                Delivery notes
                <input
                  name="notes"
                  value={checkoutDetails.notes}
                  onChange={handleInputChange}
                  placeholder="Landmark, gate code, or anything helpful"
                />
              </label>
            </div>
          </div>

          <div className="card checkout-card checkout-items-card">
            <div className="section-heading">
              <p className="eyebrow">Order review</p>
              <h2>Your WonderStore selections.</h2>
              <p>{itemCount} item{itemCount === 1 ? "" : "s"} ready for delivery.</p>
            </div>
            <div className="checkout-list">
              {cartItems.map(item => {
                const availableStock = Number(item.countInStock ?? 0);
                const atStockLimit = availableStock > 0 && item.quantity >= availableStock;
                const itemSubtotal = item.price * item.quantity;

                return (
                  <article key={item._id} className="checkout-item-card">
                    <img
                      className="checkout-item-image"
                      src={item.image || fallbackImage}
                      alt={item.name}
                      onError={event => {
                        event.currentTarget.src = fallbackImage;
                      }}
                    />
                    <div className="checkout-item-copy">
                      <div className="checkout-item-head">
                        <div>
                          <h3>{item.name}</h3>
                          <p className="stock-copy">
                            {availableStock > 0 ? `${availableStock} in stock` : "Out of stock"}
                          </p>
                        </div>
                        <strong>{formatCurrency(itemSubtotal)}</strong>
                      </div>
                      <p>{formatCurrency(item.price)} each</p>
                      <div className="checkout-item-controls">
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
                        <button type="button" className="cart-remove-button" onClick={() => handleRemoveItem(item._id)}>
                          Remove
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>

        <aside className="card checkout-summary-card">
          <div className="section-heading">
            <p className="eyebrow">Order summary</p>
            <h2>Everything looks ready.</h2>
          </div>
          {message ? <p className="info-banner error-banner">{message}</p> : null}
          <div className="checkout-summary-list">
            <div className="checkout-summary-row">
              <span>Items</span>
              <strong>{itemCount}</strong>
            </div>
            <div className="checkout-summary-row">
              <span>Subtotal</span>
              <strong>{formatCurrency(subtotal)}</strong>
            </div>
            <div className="checkout-summary-row">
              <span>Shipping</span>
              <strong>{formatCurrency(shippingPrice)}</strong>
            </div>
            <div className="checkout-summary-row">
              <span>Customer</span>
              <strong>{checkoutDetails.fullName || "Add customer name"}</strong>
            </div>
            <div className="checkout-summary-row">
              <span>Payment email</span>
              <strong>{checkoutDetails.email || "Add email"}</strong>
            </div>
            <div className="checkout-summary-row">
              <span>Phone</span>
              <strong>{checkoutDetails.phone || "Add phone number"}</strong>
            </div>
            <div className="checkout-summary-row muted-row">
              <span>Ship to</span>
              <strong>{shippingSummary || "Add shipping address"}</strong>
            </div>
            <div className="checkout-summary-row checkout-total-row">
              <span>Total</span>
              <strong>{formatCurrency(orderTotal)}</strong>
            </div>
          </div>
          <div className="checkout-note">
            <p>
              Shipping is estimated from the delivery destination and cart size. Secure payment continues in the Paystack checkout flow.
            </p>
          </div>
          <button type="button" onClick={handlePayment} disabled={!cartItems.length || isLoading}>
            {isLoading ? "Redirecting..." : "Pay Now"}
          </button>
          <Link className="button-link secondary-link" to="/">
            Continue shopping
          </Link>
        </aside>
      </section>
    </section>
  );
}

