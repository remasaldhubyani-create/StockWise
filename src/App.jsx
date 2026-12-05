import { useState, useEffect } from "react";
import ApiClient from "./classes/ApiClient.js";
import { User } from "./classes/User.js";
import Navbar from "./components/Navbar.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Home from "./pages/Home.jsx";
import Products from "./pages/Products.jsx";
import ProductDetails from "./pages/ProductDetails.jsx";
import ProductForm from "./pages/ProductForm.jsx";
import Manage from "./pages/Manage.jsx";
import Reports from "./pages/Reports.jsx";

// Pages that only the admin can open
const ADMIN_PAGES = ["add-product", "edit-product", "manage", "reports"];

// App owns the data: who is logged in and which page is shown.
// The page changes with useState, so the browser never reloads (SPA).
function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authPage, setAuthPage] = useState("login"); // "login" or "signup"
  const [page, setPage] = useState("home");
  const [productId, setProductId] = useState(null);
  const [message, setMessage] = useState("");

  // when the app starts: ask PHP if someone is already logged in (session)
  useEffect(() => {
    ApiClient.get("auth.php?action=me")
      .done((res) => {
        ApiClient.csrf = res.csrf;
        if (res.user) {
          setUser(User.fromServer(res.user));
        }
      })
      .always(() => setLoading(false));
  }, []);

  // keep the browser tab title in sync with the page
  useEffect(() => {
    document.title = `StockWise · ${user ? page : authPage}`;
  }, [user, page, authPage]);

  function handleLogin(data) {
    setUser(User.fromServer(data));
    setMessage("");
    setPage("home");
  }

  function handleSignedUp() {
    setMessage("Account created. Log in with your new account.");
    setAuthPage("login");
  }

  function handleLogout() {
    ApiClient.post("auth.php?action=logout").always(() => {
      setUser(null);
      setAuthPage("login");
       // the old session is gone: get a new CSRF token
      ApiClient.get("auth.php?action=me").done((res) => (ApiClient.csrf = res.csrf));
    });
  }

  function openProduct(id) {
    setProductId(id);
    setPage("product");
  }

  if (loading) {
    return <p className="center">Loading...</p>;
  }

  // not logged in: show Log in or Sign up
  if (!user) {
    if (authPage === "signup") {
      return (
        <Signup
          onSignedUp={handleSignedUp}
          onShowLogin={() => setAuthPage("login")}
        />
      );
    }
    return (
      <Login
        message={message}
        onLogin={handleLogin}
        onShowSignup={() => setAuthPage("signup")}
      />
    );
  }

  // staff cannot open admin pages: show Home instead
  const current = ADMIN_PAGES.includes(page) && !user.isAdmin() ? "home" : page;

  let content;
  if (current === "products") {
    content = (
      <Products
        user={user}
        onOpen={openProduct}
        onAdd={() => setPage("add-product")}
      />
    );
  } else if (current === "product") {
    content = (
      <ProductDetails
        user={user}
        productId={productId}
        onBack={() => setPage("products")}
        onEdit={() => setPage("edit-product")}
        onDeleted={() => setPage("products")}
      />
    );
  } else if (current === "add-product") {
    content = (
      <ProductForm
        onSaved={() => setPage("products")}
        onCancel={() => setPage("products")}
      />
    );
  } else if (current === "edit-product") {
    content = (
      <ProductForm
        productId={productId}
        onSaved={() => setPage("product")}
        onCancel={() => setPage("product")}
      />
    );
  } else if (current === "reports") {
    content = <Reports user={user} />;
  } else if (current === "my-reports") {
    content = <Reports user={user} />;
  } else if (current === "manage") {
    content = <Manage user={user} />;
  } else {
    content = (
      <Home
        user={user}
        onOpen={openProduct}
      />
    );
  }

  return (
    <div className="app">
      <Navbar
        user={user}
        page={current}
        onNavigate={setPage}
        onLogout={handleLogout}
      />
      <main className="main">{content}</main>
      <footer className="footer">StockWise · Inventory Management System · CS382</footer>
    </div>
  );
}

export default App;
