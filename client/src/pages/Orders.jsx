import { useEffect, useState } from "react";
import API, { getMessage, getPayload } from "../services/api";
import formatCurrency from "../utils/formatCurrency";

const formatDate = value => new Date(value).toLocaleString();

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setIsLoading(true);
        setError("");
        const res = await API.get("/orders");
        setOrders(getPayload(res));
      } catch (fetchError) {
        setError(getMessage(fetchError) || "Unable to load your orders.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, []);

  return (
    <section className="page-stack orders-shell">
      <div className="card orders-hero-card">
        <div>
          <p className="eyebrow">My orders</p>
          <h2>Track your WonderStore purchases.</h2>
          <p className="hero-summary">
            Follow each order from payment to delivery and keep every shipping detail close at hand.
          </p>
        </div>
        <div className="orders-hero-stats">
          <article>
            <span>Total orders</span>
            <strong>{orders.length}</strong>
          </article>
          <article>
            <span>Loading state</span>
            <strong>{isLoading ? "Refreshing" : "Ready"}</strong>
          </article>
        </div>
      </div>
      {isLoading ? <p className="info-banner">Loading your orders...</p> : null}
      {error ? <p className="info-banner error-banner">{error}</p> : null}
      {!isLoading && !error ? (
        orders.length ? (
          <div className="order-history-list">
            {orders.map(order => (
              <article key={order._id} className="card order-history-card reveal-card">
                <div className="order-history-head">
                  <div>
                    <h3>Order #{order._id.slice(-6).toUpperCase()}</h3>
                    <p>{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="admin-metrics">
                    <span>{formatCurrency(order.totalPrice)}</span>
                    <span className={`status-badge status-${order.status || "processing"}`}>
                      {order.status || "processing"}
                    </span>
                    <span>{order.isPaid ? "Paid" : "Pending payment"}</span>
                  </div>
                </div>
                <div className="order-history-grid">
                  <div>
                    <strong>Items</strong>
                    <p>
                      {order.orderItems?.map(item => `${item.name} x${item.quantity}`).join(", ") || "No items recorded."}
                    </p>
                  </div>
                  <div>
                    <strong>Delivery address</strong>
                    <p>
                      {[
                        order.shippingAddress?.addressLine,
                        order.shippingAddress?.city,
                        order.shippingAddress?.state,
                        order.shippingAddress?.country
                      ]
                        .filter(Boolean)
                        .join(", ") || "No delivery address recorded."}
                    </p>
                    {order.shippingAddress?.notes ? <p>Note: {order.shippingAddress.notes}</p> : null}
                  </div>
                </div>
                <div className="order-history-summary">
                  <span>Shipping: {formatCurrency(order.shippingPrice)}</span>
                  <span>Email: {order.customerDetails?.email || "No email recorded"}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <section className="card detail-empty-state status-card">
            <p className="eyebrow">No orders yet</p>
            <h2>Your order history will appear here.</h2>
            <p>Once you complete a checkout, you will be able to track its status from this page.</p>
          </section>
        )
      ) : null}
    </section>
  );
}
