import { useState } from "react";
import ApiClient from "../classes/ApiClient.js";
import { validateSignup } from "../utils/validation.js";

// Sign up (Fay): a new account is always Staff
export default function Signup({ onSignedUp, onShowLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    const problem = validateSignup(name, email, password);
    if (problem !== "") {
      setError(problem);
      return;
    }

    ApiClient.post("auth.php?action=signup", { name: name, email: email, password: password })
      .done(() => onSignedUp())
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
        <h2>Sign up</h2>
        <p className="muted">New accounts start as Staff.</p>
        {error && <p className="error">{error}</p>}

        <label>Full name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit">Create account</button>

        <p>
          Have an account?{" "}
          <button
            type="button"
            className="link-text"
            onClick={onShowLogin}
          >
            Log in
          </button>
        </p>
      </form>
    </div>
  );
}
