import { useCallback, useEffect, useMemo, useState } from "react";
import API, { getMessage, getPayload } from "../services/api";
import { useToast } from "../context/ToastContext";
import AdminProductForm from "./AdminProductForm";
import formatCurrency from "../utils/formatCurrency";

const fallbackImage = "https://placehold.co/220x180/e9dfcf/213547?text=Product";

export default function AdminProductList() {
  const { addToast } = useToast();
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeProductId, setActiveProductId] = useState("");
  const [editingProductId, setEditingProductId] = useState("");
  const [isDeleting, setIsDeleting] = useState("");
  const [pendingDeleteProduct, setPendingDeleteProduct] = useState(null);

  const fetchProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      const res = await API.get("/products");
      setProducts(getPayload(res));
    } catch (fetchError) {
      setError(getMessage(fetchError) || "Unable to load admin products.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const inventoryValue = useMemo(
    () => products.reduce((sum, product) => sum + (Number(product.price) || 0) * (Number(product.countInStock) || 0), 0),
    [products]
  );
  const lowStockCount = useMemo(
    () => products.filter(product => {
      const stock = Number(product.countInStock ?? 0);
      return stock > 0 && stock <= 5;
    }).length,
    [products]
  );
  const outOfStockCount = useMemo(
    () => products.filter(product => Number(product.countInStock ?? 0) <= 0).length,
    [products]
  );

  const handleSelectProduct = productId => {
    setActiveProductId(current => (current === productId ? "" : productId));
    setEditingProductId("");
  };

  const handleDeleteProduct = async () => {
    if (!pendingDeleteProduct) {
      return;
    }

    try {
      setIsDeleting(pendingDeleteProduct._id);
      await API.delete(`/products/${pendingDeleteProduct._id}`);
      setProducts(current => current.filter(product => product._id !== pendingDeleteProduct._id));
      setActiveProductId("");
      setEditingProductId("");
      setPendingDeleteProduct(null);
      addToast("Product deleted successfully.", "success");
    } catch (deleteError) {
      addToast(getMessage(deleteError) || "Unable to delete product.", "error");
    } finally {
      setIsDeleting("");
    }
  };

  const handleEditSaved = async () => {
    setEditingProductId("");
    await fetchProducts();
    addToast("Product updated successfully.", "success");
  };

  return (
    <>
      <section className="card admin-product-list-card admin-panel-card">
        <div className="section-heading admin-panel-heading">
          <div>
            <p className="eyebrow">Catalog overview</p>
            <h2>Current admin product list.</h2>
          </div>
          <div className="admin-summary-grid">
            <article>
              <span>Products</span>
              <strong>{products.length}</strong>
            </article>
            <article>
              <span>Low stock</span>
              <strong>{lowStockCount}</strong>
            </article>
            <article>
              <span>Out of stock</span>
              <strong>{outOfStockCount}</strong>
            </article>
            <article>
              <span>Inventory value</span>
              <strong>{formatCurrency(inventoryValue)}</strong>
            </article>
          </div>
        </div>
        {isLoading ? <p className="info-banner">Loading products...</p> : null}
        {error ? <p className="info-banner error-banner">{error}</p> : null}
        {!isLoading && !error ? (
          <div className="admin-product-list">
            {products.length ? (
              products.map(product => {
                const isActive = activeProductId === product._id;
                const isEditing = editingProductId === product._id;
                const stock = Number(product.countInStock ?? 0);
                const stockState = stock <= 0 ? "Out" : stock <= 5 ? "Low" : "Healthy";

                return (
                  <article
                    key={product._id}
                    className={`admin-product-item admin-surface-card${isActive ? " is-active" : ""}`}
                  >
                    <button
                      type="button"
                      className="admin-product-summary"
                      onClick={() => handleSelectProduct(product._id)}
                    >
                      <img
                        className="admin-product-thumb"
                        src={product.image || fallbackImage}
                        alt={product.name}
                        onError={event => {
                          event.currentTarget.src = fallbackImage;
                        }}
                      />
                      <div className="admin-product-copy">
                        <div className="admin-product-topline">
                          <h3>{product.name}</h3>
                          <span className={`catalog-tag admin-stock-state admin-stock-${stockState.toLowerCase()}`}>{stockState}</span>
                        </div>
                        <p>{product.description || "No description provided."}</p>
                        <p className="catalog-tag">{product.category || "General"}</p>
                      </div>
                      <div className="admin-metrics">
                        <span>{formatCurrency(product.price)}</span>
                        <span>Stock {stock}</span>
                        <span>{isActive ? "Hide actions" : "Show actions"}</span>
                      </div>
                    </button>
                    {isActive ? (
                      <div className="admin-product-actions-panel">
                        <div className="card-actions">
                          <button type="button" onClick={() => setEditingProductId(product._id)}>
                            Edit product
                          </button>
                          <button
                            type="button"
                            className="danger-button"
                            onClick={() => setPendingDeleteProduct(product)}
                            disabled={isDeleting === product._id}
                          >
                            <span className="button-content">
                              {isDeleting === product._id ? <span className="spinner" aria-hidden="true" /> : null}
                              <span>{isDeleting === product._id ? "Deleting..." : "Delete product"}</span>
                            </span>
                          </button>
                        </div>
                        {isEditing ? (
                          <AdminProductForm
                            initialProduct={product}
                            onProductSaved={handleEditSaved}
                            onCancel={() => setEditingProductId("")}
                            submitLabel="Save changes"
                            eyebrow="Edit product"
                            heading={`Update ${product.name}.`}
                          />
                        ) : null}
                      </div>
                    ) : null}
                  </article>
                );
              })
            ) : (
              <p className="info-banner">No admin products found.</p>
            )}
          </div>
        ) : null}
      </section>

      {pendingDeleteProduct ? (
        <div className="modal-shell" role="dialog" aria-modal="true" aria-label="Delete product confirmation">
          <button
            type="button"
            className="modal-backdrop"
            onClick={() => setPendingDeleteProduct(null)}
            aria-label="Close confirmation"
          />
          <div className="modal-card">
            <p className="eyebrow">Confirm delete</p>
            <h3>Delete {pendingDeleteProduct.name}?</h3>
            <p>This action cannot be undone. The product will be removed from your catalog immediately.</p>
            <div className="card-actions">
              <button type="button" className="secondary-link" onClick={() => setPendingDeleteProduct(null)}>
                Cancel
              </button>
              <button type="button" className="danger-button" onClick={handleDeleteProduct}>
                <span className="button-content">
                  {isDeleting === pendingDeleteProduct._id ? <span className="spinner" aria-hidden="true" /> : null}
                  <span>{isDeleting === pendingDeleteProduct._id ? "Deleting..." : "Yes, delete"}</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
