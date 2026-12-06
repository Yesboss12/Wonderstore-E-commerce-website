import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addItem } from "../redux/slices/cartSlice";
import { useToast } from "../context/ToastContext";
import formatCurrency from "../utils/formatCurrency";

const fallbackImage = "https://placehold.co/600x460/e9dfcf/213547?text=Product";
const truncateCopy = text => {
  const copy = text || "A dependable product ready for checkout.";
  return copy.length > 58 ? `${copy.slice(0, 55)}...` : copy;
};

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const { addToast } = useToast();
  const { cartItems } = useSelector(state => state.cart);
  const { user, role } = useSelector(state => state.auth);
  const cartItem = cartItems.find(item => item._id === product._id);
  const availableStock = Number(product.countInStock ?? 0);
  const quantityInCart = cartItem?.quantity ?? 0;
  const isOutOfStock = availableStock <= 0;
  const hasReachedStockLimit = availableStock > 0 && quantityInCart >= availableStock;
  const isAdmin = user?.isAdmin || role === "admin";
  const productLink = isAdmin ? `/admin/products/${product._id}` : `/products/${product._id}`;
  const stockLabel = isOutOfStock ? "Out of stock" : availableStock <= 5 ? "Low stock" : "In stock";

  const handleAddToCart = () => {
    if (isOutOfStock) {
      addToast(`${product.name} is currently out of stock.`, "error");
      return;
    }

    if (hasReachedStockLimit) {
      addToast(`You already have the available stock of ${product.name} in your cart.`, "error");
      return;
    }

    dispatch(addItem(product));
    addToast(`${product.name} added to cart.`, "success");
  };

  return (
    <article className="card product-card">
      <Link className="product-card-link" to={productLink}>
        <div className="product-card-media">
          <img
            className="product-card-image"
            src={product.image || fallbackImage}
            alt={product.name}
            onError={event => {
              event.currentTarget.src = fallbackImage;
            }}
          />
          <span className="product-card-badge">{product.category || "General"}</span>
        </div>
        <div className="product-card-copy">
          <div className="product-card-header-row">
            <h3>{product.name}</h3>
            <span className="product-card-stock">{stockLabel}</span>
          </div>
          <p>{truncateCopy(product.description)}</p>
        </div>
      </Link>
      <div className="product-card-footer">
        <div>
          <p className="price">{formatCurrency(product.price)}</p>
          <p className="catalog-tag stock-tag">
            {isOutOfStock ? "Unavailable" : `${availableStock} left`}
          </p>
        </div>
        <div className="card-actions product-card-actions">
          <Link className="button-link" to={productLink}>
            {isAdmin ? "Manage" : "Details"}
          </Link>
          {!isAdmin ? (
            <button type="button" onClick={handleAddToCart} disabled={isOutOfStock || hasReachedStockLimit}>
              {isOutOfStock ? "Out" : hasReachedStockLimit ? "Limit" : "Add"}
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

