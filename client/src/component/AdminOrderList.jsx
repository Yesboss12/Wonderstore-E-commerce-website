import { useEffect, useMemo, useState } from "react";
import API, { getMessage, getPayload } from "../services/api";
import { useToast } from "../context/ToastContext";
import formatCurrency from "../utils/formatCurrency";

const formatDate = value => new Date(value).toLocaleString();
const statusOptions = ["processing", "shipped", "delivered", "cancelled"];

export default function AdminOrderList() {
  const { addToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusDrafts, setStatusDrafts] = useState({});
  const [savingOrderId, setSavingOrderId] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setIsLoading(true);
        setError("");
        const res = await API.get("/orders/admin");
        const nextOrders = getPayload(res);
        setOrders(nextOrders);
        setStatusDrafts(
          nextOrders.reduce((acc, order) => {
            acc[order._id] = order.status || "processing";
            return acc;
          }, {})
        );
      } catch (fetchError) {
        setError(getMessage(fetchError) || "Unable to load admin orders.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const paidOrders = useMemo(() => orders.filter(order => order.isPaid).length, [orders]);
  const totalRevenue = useMemo(() => orders.reduce((sum, order) => sum + (Number(order.totalPrice) || 0), 0), [orders]);
  const pendingOrders = useMemo(
    () => orders.filter(order => (order.status || "processing") === "processing").length,
    [orders]
  );

  const handleStatusChange = (orderId, value) => {
    setStatusDrafts(current => ({
      ...current,
      [orderId]: value
    }));
  };

  const handleSaveStatus = async orderId => {
    const nextStatus = statusDrafts[orderId];

    try {
      setSavingOrderId(orderId);
      const res = await API.patch(`/orders/admin/${orderId}/status`, {
        status: nextStatus
      });
      const updatedOrder = getPayload(res);

      setOrders(current => current.map(order => (order._id === orderId ? { ...order, ...updatedOrder } : order)));
      addToast(`Order status updated to ${nextStatus}.`, "success");
    } catch (updateError) {
      addToast(getMessage(updateError) || "Unable to update order status.", "error");
    } finally {
      setSavingOrderId("");
    }
  };

  return (
    <section className="card admin-orders-card admin-panel-card">
      <div className="section-heading admin-panel-heading">
        <div>
          <p className="eyebrow">Order desk</p>
          <h2>Recent customer orders.</h2>
        </div>
        <div className="admin-summary-grid">
          <article>
            <span>Orders</span>
            <strong>{orders.length}</strong>
          </article>
          <article>
            <span>Paid</span>
            <strong>{paidOrders}</strong>
          </article>
          <article>
            <span>Processing</span>
            <strong>{pendingOrders}</strong>
          </article>
          <article>
            <span>Revenue</span>
            <strong>{formatCurrency(totalRevenue)}</strong>
          </article>
        </div>
      </div>
      {isLoading ? <p className="info-banner">Loading orders...</p> : null}
      {error ? <p className="info-banner error-banner">{error}</p> : null}
      {!isLoading && !error ? (
        <div className="admin-order-list">
          {orders.length ? (
            orders.map(order => {
              const currentStatus = order.status || "processing";
              const draftStatus = statusDrafts[order._id] || currentStatus;
              const isSaving = savingOrderId === order._id;

              return (
                <article key={order._id} className="admin-order-item admin-surface-card reveal-card">
                  <div className="admin-order-head">
                    <div>
                      <h3>{order.customerDetails?.fullName || order.user?.name || "Customer order"}</h3>
                      <p>{order.customerDetails?.email || order.user?.email || "No email provided"}</p>
                      <p>{formatDate(order.createdAt)}</p>
                    </div>
                    <div className="admin-metrics">
                      <span>{formatCurrency(order.totalPrice)}</span>
                      <span>{order.isPaid ? "Paid" : "Pending"}</span>
                      <span>Shipping {formatCurrency(order.shippingPrice)}</span>
                      <span className={`status-badge status-${currentStatus}`}>{currentStatus}</span>
                    </div>
                  </div>
                  <div className="admin-order-grid">
                    <div>
                      <p className="catalog-tag">{order.orderItems?.length || 0} items</p>
                      <p>
                        {order.orderItems?.map(item => `${item.name} x${item.quantity}`).join(", ") || "No items recorded."}
                      </p>
                    </div>
                    <div>
                      <strong>Ship to</strong>
                      <p>
                        {[
                          order.shippingAddress?.addressLine,
                          order.shippingAddress?.city,
                          order.shippingAddress?.state,
                          order.shippingAddress?.country
                        ]
                          .filter(Boolean)
                          .join(", ") || "No shipping address recorded."}
                      </p>
                      {order.shippingAddress?.notes ? <p>Note: {order.shippingAddress.notes}</p> : null}
                    </div>
                  </div>
                  <div className="admin-order-actions">
                    <label className="admin-status-control">
                      <span>Update status</span>
                      <select
                        value={draftStatus}
                        onChange={event => handleStatusChange(order._id, event.target.value)}
                      >
                        {statusOptions.map(option => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      onClick={() => handleSaveStatus(order._id)}
                      disabled={isSaving || draftStatus === currentStatus}
                    >
                      <span className="button-content">
                        {isSaving ? <span className="spinner" aria-hidden="true" /> : null}
                        <span>{isSaving ? "Saving..." : "Save status"}</span>
                      </span>
                    </button>
                  </div>
                </article>
              );
            })
          ) : (
            <p className="info-banner">No orders have been placed yet.</p>
          )}
        </div>
      ) : null}
    </section>
  );
}
