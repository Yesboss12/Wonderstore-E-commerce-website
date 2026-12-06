import AdminProductList from "../component/AdminProductList";
import AdminOrderList from "../component/AdminOrderList";

export default function AdminDashboard() {
  return (
    <section className="page-stack admin-shell">
      <div className="card admin-hero-card">
        <div>
          <p className="eyebrow">Admin control</p>
          <h2>Manage WonderStore with clarity.</h2>
          <p className="hero-summary">
            Oversee the catalog, track customer demand, and keep orders moving with a dashboard built for fast decisions.
          </p>
        </div>
        <div className="admin-hero-stats">
          <article>
            <span>Catalog</span>
            <strong>Live management</strong>
          </article>
          <article>
            <span>Orders</span>
            <strong>Status tracking</strong>
          </article>
          <article>
            <span>Flow</span>
            <strong>Admin ready</strong>
          </article>
        </div>
      </div>
      <AdminProductList />
      <AdminOrderList />
    </section>
  );
}
