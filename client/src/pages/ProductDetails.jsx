import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import API, { getMessage, getPayload } from "../services/api";
import { addItem } from "../redux/slices/cartSlice";
import { useToast } from "../context/ToastContext";
import formatCurrency from "../utils/formatCurrency";

const fallbackImage = "https://placehold.co/900x700/e9dfcf/213547?text=Product+Preview";

export default function ProductDetails() {
  const dispatch = useDispatch();
  const { addToast } = useToast();
  const { cartItems } = useSelector(state => state.cart);
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");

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

  if (error) {
    return (
      <section className="card detail-card detail-empty-state">
        <p className="eyebrow">Product unavailable</p>
        <h2>We could not find that product.</h2>
        <p>{error}</p>
        <Link className="button-link" to="/">
          Back to products
        </Link>
      </section>
    );
  }

  if (isLoading || !product) {
    return <p className="status-message info-banner">Loading product...</p>;
  }

  const cartItem = cartItems.find(item => item._id === product._id);
  const availableStock = Number(product.countInStock ?? 0);
  const quantityInCart = cartItem?.quantity ?? 0;
  const isOutOfStock = availableStock <= 0;
  const hasReachedStockLimit = availableStock > 0 && quantityInCart >= availableStock;
  const stockTone = isOutOfStock ? "Sold out" : availableStock <= 5 ? "Moving fast" : "Ready to ship";

  const handleAddToCart = () => {
    if (isOutOfStock) {
      setMessage("This product is currently out of stock.");
      addToast(`${product.name} is currently out of stock.`, "error");
      return;
    }

    if (hasReachedStockLimit) {
      setMessage("You have already added the available stock to your cart.");
      addToast(`You already have the available stock of ${product.name} in your cart.`, "error");
      return;
    }

    dispatch(addItem(product));
    setMessage("Added to cart.");
    addToast(`${product.name} added to cart.`, "success");
  };

  return (
    <section className="page-stack">
      <div className="card detail-card product-detail-layout">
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
          <div className="detail-kicker-row">
            <p className="eyebrow">WonderStore pick</p>
            <span className="catalog-tag">{product.category || "General"}</span>
          </div>
          <h2>{product.name}</h2>
          <p className="detail-summary">{product.description || "No description available."}</p>
          <div className="detail-meta-grid">
            <article>
              <span>Price</span>
              <strong>{formatCurrency(product.price)}</strong>
            </article>
            <article>
              <span>Status</span>
              <strong>{stockTone}</strong>
            </article>
            <article>
              <span>In your cart</span>
              <strong>{quantityInCart}</strong>
            </article>
          </div>
          <p className="catalog-tag stock-tag">
            {isOutOfStock ? "Out of stock" : `${availableStock} ready to ship`}
          </p>
          <div className="card-actions">
            <button type="button" onClick={handleAddToCart} disabled={isOutOfStock || hasReachedStockLimit}>
              {isOutOfStock ? "Out of stock" : hasReachedStockLimit ? "Stock limit reached" : "Add to cart"}
            </button>
            <Link className="button-link secondary-link" to="/">
              Continue shopping
            </Link>
          </div>
          {message ? <p className="info-banner success-banner">{message}</p> : null}
        </div>
      </div>
    </section>
  );
}

