import { useState, useEffect } from "react";
import ApiClient from "../classes/ApiClient.js";
import Product from "../classes/Product.js";

// Products list (Renad): search by name and filter by category
export default function Products({ user, onOpen, onAdd }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [error, setError] = useState("");

  // load the categories once
  useEffect(() => {
    ApiClient.get("categories.php")
      .done((rows) => setCategories(rows));
  }, []);

  // load the products again every time the search or the category changes
  useEffect(() => {
    ApiClient.get("products.php", { search: search, category_id: categoryId })
      .done((rows) => setProducts(rows.map((row) => new Product(row))))
      .fail((xhr) => setError(ApiClient.errorText(xhr)));
  }, [search, categoryId]);

  return (
    <>
      <h2>Products</h2>
      {error && <p className="error">{error}</p>}

      <div className="tools">
        <input
          type="text"
          placeholder="Search by name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option
              key={c.id}
              value={c.id}
            >
              {c.name}
            </option>
          ))}
        </select>
        {user.isAdmin() && (
          <button
            className="amber"
            onClick={onAdd}
          >
            + Add product
          </button>
        )}
      </div>

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Quantity</th>
            <th>Expiry date</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>{p.category}</td>
              <td className={p.isLowStock() ? "low" : ""}>{p.quantity}</td>
              <td>{p.expiryDate}</td>
              <td>
                <button
                  className="secondary"
                  onClick={() => onOpen(p.id)}
                >
                  View
                </button>
              </td>
            </tr>
          ))}
          {products.length === 0 && (
            <tr>
              <td colSpan="5">No products found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </>
  );
}
