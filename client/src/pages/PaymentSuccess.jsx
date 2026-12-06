import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import API, { getMessage, getPayload } from "../services/api";
import { useDispatch, useSelector } from "react-redux";
import { clearCart } from "../redux/slices/cartSlice";

const checkoutStorageKey = "checkoutDetails";

const readCheckoutDetails = () => {
  try {
    const savedDetails = localStorage.getItem(checkoutStorageKey);
    return savedDetails ? JSON.parse(savedDetails) : null;
  } catch {
    return null;
  }
};

const getShippingPrice = (checkoutDetails, itemCount, subtotal) => {
  const normalizedCountry = checkoutDetails?.country?.trim().toLowerCase() || "";
  const normalizedState = checkoutDetails?.state?.trim().toLowerCase() || "";
  let shipping = normalizedCountry === "nigeria" ? 2500 : 12000;

  if (normalizedCountry === "nigeria") {
    if (["lagos", "abuja", "fct"].includes(normalizedState)) {
      shipping = 1800;
    } else if (["rivers", "oyo", "ogun", "kaduna"].includes(normalizedState)) {
      shipping = 2800;
    } else {
      shipping = 3500;
    }
  }

  if (itemCount >= 4) {
    shipping += 750;
  }

  if (subtotal >= 150000) {
    shipping = Math.max(0, shipping - 1000);
  }

  return shipping;
};

export default function PaymentSuccess() {
  const dispatch = useDispatch();
  const { cartItems } = useSelector(state => state.cart);
  const location = useLocation();
  const processedReference = useRef(null);
  const [statusMessage, setStatusMessage] = useState(
    "Your order confirmation is being processed."
  );

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const reference = query.get("reference");

    if (!reference || processedReference.current === reference) {
      return;
    }

    const verifyAndCreateOrder = async () => {
      try {
        processedReference.current = reference;
        const checkoutDetails = readCheckoutDetails();
        const subtotal = cartItems.reduce(
          (acc, item) => acc + item.price * item.quantity,
          0
        );
        const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
        const shippingPrice = getShippingPrice(checkoutDetails, itemCount, subtotal);

        const verifyRes = await API.get(`/payment/verify?reference=${reference}`);
        const verifyPayload = getPayload(verifyRes);

        if (verifyPayload.status === "success") {
          await API.post("/orders", {
            items: cartItems,
            totalPrice: subtotal + shippingPrice,
            shippingPrice,
            paymentRef: reference,
            customerDetails: checkoutDetails
              ? {
                  fullName: checkoutDetails.fullName,
                  email: checkoutDetails.email,
                  phone: checkoutDetails.phone
                }
              : undefined,
            shippingAddress: checkoutDetails
              ? {
                  addressLine: checkoutDetails.addressLine,
                  city: checkoutDetails.city,
                  state: checkoutDetails.state,
                  country: checkoutDetails.country,
                  notes: checkoutDetails.notes
                }
              : undefined
          });

          dispatch(clearCart());
          localStorage.removeItem(checkoutStorageKey);
          setStatusMessage("Your payment was confirmed, your order was saved, and your cart has been cleared.");
          return;
        }

        setStatusMessage("Payment could not be confirmed.");
      } catch (err) {
        processedReference.current = null;
        setStatusMessage(getMessage(err) || "We could not verify your payment right now.");
      }
    };

    verifyAndCreateOrder();
  }, [cartItems, dispatch, location.search]);

  return (
    <section className="card status-card payment-success-card reveal-card">
      <p className="eyebrow">Payment complete</p>
      <h2>Payment successful</h2>
      <p>{statusMessage}</p>
      <div className="card-actions">
        <Link className="button-link" to="/orders">
          View my orders
        </Link>
        <Link className="button-link secondary-link" to="/">
          Back to catalog
        </Link>
      </div>
    </section>
  );
}
