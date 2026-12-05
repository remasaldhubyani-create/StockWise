import { useState } from "react";
import ApiClient from "../classes/ApiClient.js";
import { validateLogin } from "../utils/validation.js";

// Log in (Fay)
export default function Login({ message, onLogin, onShowSignup }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    const problem = validateLogin(email, password);
    if (problem !== "") {
      setError(problem);
      return;
    }

    ApiClient.post("auth.php?action=login", { email: email, password: password })
      .done((res) => onLogin(res.user))
      .fail((xhr) => setError(ApiClient.errorText(xhr)));
  }

  return (
    <div className="auth">
      <img
        className="auth-logo"
        src="/logo.png"
        alt="StockWise logo"
      />
      <h1>Stock<span>Wise</span></h1>
      <p className="tagline">Inventory Management System</p>
      <form
        className="box top-amber"
        onSubmit={handleSubmit}
      >
        <h2>Log in</h2>
        {message && !error && <p className="ok">{message}</p>}
        {error && <p className="error">{error}</p>}

        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit">Log in</button>

        <p>
          New?{" "}
          <button
            type="button"
            className="link-text"
            onClick={onShowSignup}
          >
            Sign up
          </button>
        </p>
      </form>
    </div>
  );
}
