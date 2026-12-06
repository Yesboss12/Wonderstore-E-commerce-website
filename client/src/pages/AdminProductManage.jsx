import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import API, { getMessage, getPayload } from "../services/api";
import AdminProductForm from "../component/AdminProductForm";
import { useToast } from "../context/ToastContext";
import formatCurrency from "../utils/formatCurrency";

const fallbackImage = "https://placehold.co/900x700/f4f3ec/08060d?text=Product+Preview";

export default function AdminProductManage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingDelete, setPendingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setIsLoading(true);
        setError("");
        const res = await API.get(`/products/${id}`);
        setProduct(getPayload(res));
      } catch (fetchError) {
        setError(getMessage(fetchError) || "Unable to load product.");
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id]);

  const handleDelete = async () => {
    if (!product) {
      return;
    }

    try {
      setIsDeleting(true);
      await API.delete(`/products/${product._id}`);
      addToast("Product deleted successfully.", "success");
      navigate("/admin", { replace: true });
    } catch (deleteError) {
      addToast(getMessage(deleteError) || "Unable to delete product.", "error");
      setIsDeleting(false);
    }
  };

  if (error) {
    return (
      <section className="card detail-card detail-empty-state">
        <p className="eyebrow">Admin product</p>
        <h2>We could not load that product.</h2>
        <p>{error}</p>
        <Link className="button-link" to="/admin">
          Back to admin
        </Link>
      </section>
    );
  }

  if (isLoading || !product) {
    return <p className="status-message info-banner">Loading admin product...</p>;
  }

  return (
    <>
      <section className="page-stack">
        <div className="card admin-manage-card product-detail-layout">
          <div className="detail-image-wrap">
            <img
              className="detail-image"
              src={product.image || fallbackImage}
              alt={product.name}
              onError={event => {
                event.currentTarget.src = fallbackImage;
              }}
            />
          </div>
          <div className="detail-copy">
            <p className="eyebrow">Admin product</p>
            <h2>{product.name}</h2>
            <p>{product.description || "No description available."}</p>
            <p className="price">{formatCurrency(product.price)}</p>
            <p className="catalog-tag">{product.category || "General"}</p>
            <p>Stock available: {product.countInStock ?? 0}</p>
            <div className="card-actions">
              <Link className="button-link secondary-link" to="/admin">
                Back to admin
              </Link>
              <button type="button" className="danger-button" onClick={() => setPendingDelete(true)}>
                Delete product
              </button>
            </div>
          </div>
        </div>
        <AdminProductForm
          initialProduct={product}
          onProductSaved={() => {
            addToast("Product updated successfully.", "success");
            navigate("/admin", { replace: true });
          }}
          submitLabel="Save changes"
          eyebrow="Edit product"
          heading={`Update ${product.name}.`}
        />
      </section>

      {pendingDelete ? (
        <div className="modal-shell" role="dialog" aria-modal="true" aria-label="Delete product confirmation">
          <button
            type="button"
            className="modal-backdrop"
            onClick={() => setPendingDelete(false)}
            aria-label="Close confirmation"
          />
          <div className="modal-card">
            <p className="eyebrow">Confirm delete</p>
            <h3>Delete {product.name}?</h3>
            <p>This action cannot be undone. The product will be removed from the catalog immediately.</p>
            <div className="card-actions">
              <button type="button" className="secondary-link" onClick={() => setPendingDelete(false)}>
                Cancel
              </button>
              <button type="button" className="danger-button" onClick={handleDelete}>
                <span className="button-content">
                  {isDeleting ? <span className="spinner" aria-hidden="true" /> : null}
                  <span>{isDeleting ? "Deleting..." : "Yes, delete"}</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
