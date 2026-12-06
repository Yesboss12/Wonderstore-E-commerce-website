import { useEffect, useMemo, useState } from "react";
import API, { getMessage } from "../services/api";
import { useToast } from "../context/ToastContext";

const createInitialForm = product => ({
  name: product?.name || "",
  category: product?.category || "",
  price: product?.price?.toString() || "",
  description: product?.description || "",
  countInStock: product?.countInStock?.toString() || "",
  image: null,
  existingImage: product?.image || ""
});

export default function AdminProductForm({
  initialProduct = null,
  onProductCreated,
  onProductSaved,
  onCancel,
  submitLabel,
  heading = "Add an item to the catalog.",
  eyebrow = "New product"
}) {
  const handleStockBlur = event => {
    const { value } = event.target;

    if (value === "") {
      return;
    }

    setForm(current => ({
      ...current,
      countInStock: String(Math.max(0, Math.trunc(Number(value) || 0)))
    }));
  };

  const preventStockScroll = event => {
    event.currentTarget.blur();
  };

  const blockInvalidStockKeys = event => {
    if (["e", "E", "+", "-", ".", ","].includes(event.key)) {
      event.preventDefault();
    }
  };

  const { addToast } = useToast();
  const [form, setForm] = useState(() => createInitialForm(initialProduct));
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const isEditMode = Boolean(initialProduct?._id);

  useEffect(() => {
    setForm(createInitialForm(initialProduct));
    setMessage("");
  }, [initialProduct]);

  const validationMessage = useMemo(() => {
    if (!form.name.trim()) {
      return "Enter a product name.";
    }

    if (!form.category.trim()) {
      return "Enter a category.";
    }

    if (!form.price || Number(form.price) <= 0) {
      return "Enter a valid price.";
    }

    if (form.countInStock === "" || Number(form.countInStock) < 0) {
      return "Enter a valid stock count.";
    }

    return "";
  }, [form]);

  const imagePreview = useMemo(() => {
    if (form.image) {
      return URL.createObjectURL(form.image);
    }

    return form.existingImage || "";
  }, [form.existingImage, form.image]);

  const handleChange = event => {
    const { name, value, files } = event.target;

    if (name === "image") {
      setForm(current => ({
        ...current,
        image: files?.[0] || null
      }));
      return;
    }

    setForm(current => ({
      ...current,
      [name]: value
    }));
  };

  const resetForm = () => {
    setForm(createInitialForm(initialProduct));
  };

  const handleSubmit = async event => {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    if (validationMessage) {
      setMessage(validationMessage);
      addToast(validationMessage, "error");
      return;
    }

    try {
      setIsLoading(true);
      setMessage("");

      const formData = new FormData();
      formData.append("name", form.name.trim());
      formData.append("category", form.category.trim());
      formData.append("description", form.description.trim());
      formData.append("price", Number(form.price));
      formData.append("countInStock", Number(form.countInStock));
      formData.append("image", form.image || form.existingImage || "");

      if (isEditMode) {
        await API.put(`/products/${initialProduct._id}`, formData, {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        });

        onProductSaved?.();
      } else {
        await API.post("/products", formData, {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        });

        setForm(createInitialForm(null));
        setMessage("Product created successfully.");
        addToast("Product created successfully.", "success");
        onProductCreated?.();
      }
    } catch (error) {
      const nextMessage = getMessage(error) || `Unable to ${isEditMode ? "update" : "create"} product.`;
      setMessage(nextMessage);
      addToast(nextMessage, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="form-panel" onSubmit={handleSubmit}>
      <div className="section-heading">
        <p className="eyebrow">{eyebrow}</p>
        <h2>{heading}</h2>
      </div>
      <input
        name="name"
        placeholder="Name"
        value={form.name}
        onChange={handleChange}
      />
      <input
        name="category"
        placeholder="Category"
        value={form.category}
        onChange={handleChange}
      />
      <input
        name="price"
        type="number"
        placeholder="Price"
        value={form.price}
        onChange={handleChange}
      />
      <input
        name="description"
        placeholder="Description"
        value={form.description}
        onChange={handleChange}
      />
      <input
        name="countInStock"
        type="number"
        min="0"
        step="1"
        inputMode="numeric"
        placeholder="Count in stock"
        value={form.countInStock}
        onChange={handleChange}
        onBlur={handleStockBlur}
        onWheel={preventStockScroll}
        onKeyDown={blockInvalidStockKeys}
      />
      <label className="file-input-field">
        <span>Product image</span>
        <input
          name="image"
          type="file"
          accept="image/*"
          onChange={handleChange}
        />
      </label>
      {imagePreview ? (
        <img className="image-preview" src={imagePreview} alt="Selected product preview" />
      ) : null}
      <div className="card-actions">
        <button type="submit" disabled={isLoading}>
          <span className="button-content">
            {isLoading ? <span className="spinner" aria-hidden="true" /> : null}
            <span>{isLoading ? (isEditMode ? "Saving..." : "Creating...") : (submitLabel || (isEditMode ? "Save changes" : "Create"))}</span>
          </span>
        </button>
        {isEditMode ? (
          <button type="button" className="secondary-link" onClick={() => { resetForm(); onCancel?.(); }}>
            Cancel
          </button>
        ) : null}
      </div>
      {message ? <p className="info-banner">{message}</p> : null}
    </form>
  );
}
