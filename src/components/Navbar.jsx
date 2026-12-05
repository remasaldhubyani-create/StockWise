// Navbar (Fay): the links are different for each role.
const LINKS = {
  admin: [
    { page: "home", label: "Home" },
    { page: "products", label: "Products" },
    { page: "reports", label: "Reports" },
    { page: "manage", label: "Manage" },
  ],
  staff: [
    { page: "home", label: "Home" },
    { page: "products", label: "Products" },
    { page: "my-reports", label: "My reports" },
  ],
};

export default function Navbar({ user, page, onNavigate, onLogout }) {
  const links = user.isAdmin() ? LINKS.admin : LINKS.staff;

  return (
    <header className="navbar">
      <b className="logo">
        <img
          src="/logo.png"
          alt="StockWise logo"
        />
        Stock<span>Wise</span>
      </b>
      <nav>
        {links.map((link) => (
          <button
            key={link.page}
            className={page === link.page ? "link active" : "link"}
            onClick={() => onNavigate(link.page)}
          >
            {link.label}
          </button>
        ))}
      </nav>
      <span className="who">
        {user.name} ({user.role})
      </span>
      <button
        className="link"
        onClick={onLogout}
      >
        Logout
      </button>
    </header>
  );
}
