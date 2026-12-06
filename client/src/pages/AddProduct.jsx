import AdminProductForm from "../component/AdminProductForm";

export default function AddProduct() {
  return (
    <section className="page-stack admin-shell">
      <div className="card admin-hero-card admin-hero-card-soft">
        <div>
          <p className="eyebrow">Admin product</p>
          <h2>Add a new WonderStore product.</h2>
          <p className="hero-summary">
            Create a polished catalog entry with the right name, stock, category, pricing, and image before it goes live.
          </p>
        </div>
      </div>
      <AdminProductForm />
    </section>
  );
}
