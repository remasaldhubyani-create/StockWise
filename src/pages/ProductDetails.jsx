import { useState, useEffect } from "react";
import ApiClient from "../classes/ApiClient.js";
import Product from "../classes/Product.js";
import { validateAmount } from "../utils/validation.js";

// Product details: info (Renad) + Stock In / Stock Out (Remas)
export default function ProductDetails({ user, productId, onBack, onEdit, onDeleted }) {
  const [product, setProduct] = useState(null);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [confirming, setConfirming] = useState(false); // "Delete this product?" step

  function loadProduct() {
    ApiClient.get("products.php", { id: productId })
      .done((row) => setProduct(new Product(row)))
      .fail((xhr) => setError(ApiClient.errorText(xhr)));
  }

  useEffect(() => {
    loadProduct();
  }, [productId]);

  // type is "in" or "out"
  function handleStock(type) {
    const problem = validateAmount(amount);
    if (problem !== "") {
      setError(problem);
      setMessage("");
      return;
    }

    ApiClient.post("stock.php", { product_id: productId, type: type, amount: amount })
      .done(() => {
        setError("");
        setMessage(type === "in" ? `Stock in: added ${amount}` : `Stock out: removed ${amount}`);
        setAmount("");
        loadProduct(); // show the new quantity from the database
      })
      .fail((xhr) => {
        setMessage("");
        setError(ApiClient.errorText(xhr));
      });
  }

  // admin only: delete the product, then go back to the list
  function handleDelete() {
    ApiClient.post("products.php?action=delete", { id: productId })
      .done(() => onDeleted())
      .fail((xhr) => {
        setConfirming(false);
        setError(ApiClient.errorText(xhr));
      });
  }

  if (!product) {
    return (
      <>
        <button
          className="secondary"
          onClick={onBack}
        >
          ← Back
        </button>
        {error && <p className="error">{error}</p>}
      </>
    );
  }

  return (
    <>
      <button
        className="secondary"
        onClick={onBack}
      >
        ← Back
      </button>
      <h2>{product.name}</h2>

      <div className="box top-teal">
        <p>Category: {product.category}</p>
        <p>
          Quantity: <b className={product.isLowStock() ? "low" : ""}>{product.quantity}</b>{" "}
          (minimum {product.minQuantity})
        </p>
        <p>Expiry date: {product.expiryDate}</p>
        {product.isLowStock() && <p className="alert">Low stock: the quantity is under the minimum.</p>}
        {product.isExpiringSoon() && <p className="alert">{product.expiryText()}</p>}
      </div>

      <div className="box top-amber">
        <h3>Stock in / out</h3>
        {message && <p className="ok">{message}</p>}
        {error && <p className="error">{error}</p>}
        <label>Amount</label>
        <input
          type="number"
          min="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <button onClick={() => handleStock("in")}>Stock In</button>
        <button
          className="amber"
          onClick={() => handleStock("out")}
        >
          Stock Out
        </button>
      </div>

      {user.isAdmin() && (
        <div className="box top-teal">
          <h3>Admin</h3>
          {!confirming ? (
            <>
              <button
                className="secondary"
                onClick={onEdit}
              >
                Edit
              </button>
              <button
                className="danger"
                onClick={() => setConfirming(true)}
              >
                Delete
              </button>
            </>
          ) : (
            <>
              <p className="alert">
                Delete "{product.name}"? Its stock history will be deleted too. This cannot be undone.
              </p>
              <button
                className="danger"
                onClick={handleDelete}
              >
                Yes, delete
              </button>
              <button
                className="secondary"
                onClick={() => setConfirming(false)}
              >
                Cancel
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
