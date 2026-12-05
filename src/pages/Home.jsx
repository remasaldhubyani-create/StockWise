import { useState, useEffect } from "react";
import ApiClient from "../classes/ApiClient.js";
import Product from "../classes/Product.js";

// Home = Dashboard (Remas)
// Admin: totals + low-stock alerts + expiry alerts
// Staff: totals + low-stock alerts
export default function Home({ user, onOpen }) {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");

  // load the products from PHP when the page opens
  useEffect(() => {
    ApiClient.get("products.php")
      .done((rows) => setProducts(rows.map((row) => new Product(row))))
      .fail((xhr) => setError(ApiClient.errorText(xhr)));
  }, []);

  const lowStock = products.filter((p) => p.isLowStock());
  const expiring = products.filter((p) => p.isExpiringSoon());

  return (
    <>
      <h2>Hello, {user.firstName()}</h2>
      {error && <p className="error">{error}</p>}

      <div className="stats">
        <div className="box">
          <b>{products.length}</b>
          <span>Products</span>
        </div>
        <div className="box warn">
          <b>{lowStock.length}</b>
          <span>Low stock</span>
        </div>
        {user.isAdmin() && (
          <div className="box warn">
            <b>{expiring.length}</b>
            <span>Expiring soon</span>
          </div>
        )}
      </div>

      <div className="box top-teal">
        <h3>Low-stock alerts</h3>
        {lowStock.length === 0 && <p className="muted">All products are above their minimum.</p>}
        {lowStock.map((p) => (
          <p
            key={p.id}
            className="alert"
          >
            {p.name}: {p.quantity} left (minimum {p.minQuantity}){" "}
            <button
              className="secondary"
              onClick={() => onOpen(p.id)}
            >
              Restock
            </button>
          </p>
        ))}
      </div>

      {user.isAdmin() && (
        <div className="box top-amber">
          <h3>Expiry alerts (next {Product.EXPIRY_DAYS} days)</h3>
          {expiring.length === 0 && <p className="muted">No products expire soon.</p>}
          {expiring.map((p) => (
            <p
              key={p.id}
              className="alert"
            >
              {p.name}: {p.expiryText()} ({p.expiryDate}){" "}
              <button
                className="secondary"
                onClick={() => onOpen(p.id)}
              >
                View
              </button>
            </p>
          ))}
        </div>
      )}
    </>
  );
}
