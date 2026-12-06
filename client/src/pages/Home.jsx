import { useEffect, useMemo, useState } from "react";
import API, { getMessage, getPayload } from "../services/api";
import ProductCard from "../component/ProductCard";

const PRODUCTS_PER_PAGE = 10;

const normalizeCategory = category => category?.trim() || "General";

const sortProducts = (products, sortBy) => {
  const items = [...products];

  switch (sortBy) {
    case "price-asc":
      return items.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    case "price-desc":
      return items.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    case "name-asc":
      return items.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    case "stock-desc":
      return items.sort((a, b) => (b.countInStock ?? 0) - (a.countInStock ?? 0));
    default:
      return items.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }
};

export default function Home() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [stockFilter, setStockFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        setError("");
        const res = await API.get("/products");
        setProducts(getPayload(res));
      } catch (fetchError) {
        setError(getMessage(fetchError) || "We could not load products right now.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = useMemo(() => {
    const allCategories = products.map(product => normalizeCategory(product.category));
    return ["All", ...new Set(allCategories)];
  }, [products]);

  const featuredCategories = useMemo(() => categories.filter(category => category !== "All").slice(0, 4), [categories]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    const nextProducts = products.filter(product => {
      const category = normalizeCategory(product.category);
      const matchesQuery = !query || [product.name, product.description, category]
        .filter(Boolean)
        .some(value => value.toLowerCase().includes(query));
      const matchesCategory = selectedCategory === "All" || category === selectedCategory;
      const matchesStock = stockFilter === "all"
        || (stockFilter === "in-stock" && (product.countInStock ?? 0) > 0)
        || (stockFilter === "low-stock" && (product.countInStock ?? 0) > 0 && (product.countInStock ?? 0) <= 5)
        || (stockFilter === "out-of-stock" && (product.countInStock ?? 0) <= 0);

      return matchesQuery && matchesCategory && matchesStock;
    });

    return sortProducts(nextProducts, sortBy);
  }, [products, search, selectedCategory, stockFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE));

  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + PRODUCTS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const inStockCount = useMemo(
    () => products.filter(product => Number(product.countInStock ?? 0) > 0).length,
    [products]
  );

  const lowStockCount = useMemo(
    () => products.filter(product => {
      const stock = Number(product.countInStock ?? 0);
      return stock > 0 && stock <= 5;
    }).length,
    [products]
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCategory, stockFilter, sortBy]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  return (
    <section className="page-stack home-page">
      <section className="hero-shell card">
        <div className="hero-copy">
          <p className="eyebrow">WonderStore collection</p>
          <h2>Classic shopping, carefully arranged for modern life.</h2>
          <p className="hero-summary">
            Explore practical essentials, luxurious items, and dependable daily-use products in a catalog shaped to feel clear, warm, and timeless.
          </p>
          <div className="hero-actions">
            <button type="button" onClick={() => setSelectedCategory("All")}>Shop all</button>
            <button type="button" className="secondary-link" onClick={() => setStockFilter("in-stock")}>Only in stock</button>
          </div>
          <div className="hero-stat-grid">
            <article className="hero-stat-card">
              <strong>{products.length}</strong>
              <span>products live</span>
            </article>
            <article className="hero-stat-card">
              <strong>{featuredCategories.length || categories.length - 1 || 0}</strong>
              <span>Sharp categories</span>
            </article>
            <article className="hero-stat-card">
              <strong>{inStockCount}</strong>
              <span>ready to ship</span>
            </article>
          </div>
        </div>
        <div className="hero-panel">
          <p className="hero-panel-label">Featured selections</p>
          <h3>Browse with clarity and direction!.</h3>
          <p>
            Find thoughtfully grouped categories, current availability, and straightforward choices that make browsing feel settled rather than busy.
          </p>
          <div className="hero-chip-row">
            {featuredCategories.length ? featuredCategories.map(category => (
              <button
                key={category}
                type="button"
                className={`filter-chip${selectedCategory === category ? " is-selected" : ""}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            )) : <span className="catalog-tag">Catalog loading</span>}
          </div>
          <div className="hero-mini-grid">
            <div>
              <span>Low stock</span>
              <strong>{lowStockCount}</strong>
            </div>
            <div>
              <span>Current view</span>
              <strong>{filteredProducts.length}</strong>
            </div>
          </div>
        </div>
      </section>

      <div className="section-heading catalog-heading">
        <p className="eyebrow">Featured catalog</p>
        <h2>Browse what is available right now.</h2>
      </div>

      <section className="card catalog-toolbar">
        <div className="catalog-search-row">
          <input
            className="catalog-search"
            placeholder="Search products, descriptions, or categories"
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
          <select value={sortBy} onChange={event => setSortBy(event.target.value)}>
            <option value="newest">Newest first</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="name-asc">Name: A to Z</option>
            <option value="stock-desc">Stock: highest first</option>
          </select>
        </div>

        <div className="catalog-filter-row">
          <div className="filter-chip-group">
            {categories.map(category => (
              <button
                key={category}
                type="button"
                className={`filter-chip${selectedCategory === category ? " is-selected" : ""}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <select value={stockFilter} onChange={event => setStockFilter(event.target.value)}>
            <option value="all">All stock levels</option>
            <option value="in-stock">In stock</option>
            <option value="low-stock">Low stock</option>
            <option value="out-of-stock">Out of stock</option>
          </select>
        </div>

        <div className="catalog-summary">
          <span>{filteredProducts.length} product{filteredProducts.length === 1 ? "" : "s"} found</span>
          <span>Page {currentPage} of {totalPages}</span>
        </div>
      </section>

      {isLoading ? <p className="info-banner">Loading products...</p> : null}
      {error ? <p className="info-banner error-banner">{error}</p> : null}

      {!isLoading && !error ? (
        <>
          <div className="product-grid">
            {paginatedProducts.length ? (
              paginatedProducts.map(product => (
                <ProductCard key={product._id} product={product} />
              ))
            ) : (
              <section className="card detail-empty-state">
                <p className="eyebrow">No matches</p>
                <h3>No products match this combination yet.</h3>
                <p>Try changing your search, category, stock filter, or sorting option.</p>
              </section>
            )}
          </div>

          {filteredProducts.length > PRODUCTS_PER_PAGE ? (
            <div className="pagination-row">
              <button
                type="button"
                onClick={() => setCurrentPage(page => Math.max(1, page - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              <span className="pagination-pill">Page {currentPage}</span>
              <button
                type="button"
                onClick={() => setCurrentPage(page => Math.min(totalPages, page + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}



