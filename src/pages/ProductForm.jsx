import { useState, useEffect } from "react";
import ApiClient from "../classes/ApiClient.js";
import { validateProduct } from "../utils/validation.js";

// Add product and Edit product (Renad) - admin only.
// One form for both: when "productId" is given, it is the Edit form.
export default function ProductForm({ productId, onSaved, onCancel }) {
  const editing = productId !== undefined && productId !== null;

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: "",
    categoryId: "",
    quantity: "",
    minQuantity: "",
    expiryDate: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    ApiClient.get("categories.php")
      .done((rows) => setCategories(rows));
  }, []);

  // editing: load the product and fill the form with its values
  useEffect(() => {
    if (!editing) {
      return;
    }
    ApiClient.get("products.php", { id: productId })
      .done((row) => {
        setForm({
          name: row.name,
          categoryId: String(row.category_id),
          quantity: String(row.quantity),
          minQuantity: String(row.min_quantity),
          expiryDate: row.expiry_date,
        });
      })
      .fail((xhr) => setError(ApiClient.errorText(xhr)));
  }, [productId]);

  // one function for every input: uses the input's name
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();

    const problem = validateProduct(form, !editing);
    if (problem !== "") {
      setError(problem);
      return;
    }

    const data = {
      name: form.name.trim(),
      category_id: form.categoryId,
      min_quantity: form.minQuantity,
      expiry_date: form.expiryDate,
    };

    let request;
    if (editing) {
      request = ApiClient.post("products.php?action=update", { ...data, id: productId });
    } else {
      request = ApiClient.post("products.php", { ...data, quantity: form.quantity });
    }

    request
      .done(() => onSaved())
      .fail((xhr) => setError(ApiClient.errorText(xhr)));
  }

  return (
    <>
      <h2>{editing ? "Edit product" : "Add product"}</h2>
      <form
        className="box form top-amber"
        onSubmit={handleSubmit}
      >
        {error && <p className="error">{error}</p>}

        <label>Name</label>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
        />

        <label>Category</label>
        <select
          name="categoryId"
          value={form.categoryId}
          onChange={handleChange}
        >
          <option value="">Choose a category</option>
          {categories.map((c) => (
            <option
              key={c.id}
              value={c.id}
            >
              {c.name}
            </option>
          ))}
        </select>

        {editing ? (
          <p className="muted">
            Quantity: {form.quantity}. It changes only with Stock In / Stock Out.
          </p>
        ) : (
          <>
            <label>Quantity</label>
            <input
              name="quantity"
              type="number"
              min="0"
              value={form.quantity}
              onChange={handleChange}
            />
          </>
        )}

        <label>Minimum quantity</label>
        <input
          name="minQuantity"
          type="number"
          min="0"
          value={form.minQuantity}
          onChange={handleChange}
        />

        <label>Expiry date</label>
        <input
          name="expiryDate"
          type="date"
          value={form.expiryDate}
          onChange={handleChange}
        />

        <div>
          <button type="submit">Save</button>
          <button
            type="button"
            className="secondary"
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>
      </form>
    </>
  );
}
