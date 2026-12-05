import { useState, useEffect } from "react";
import ApiClient from "../classes/ApiClient.js";

// Reports (Remas)
// Admin: all stock in / out. Staff: only their own (My reports).
export default function Reports({ user }) {
  const [rows, setRows] = useState([]);
  const [users, setUsers] = useState([]);
  const [date, setDate] = useState("");
  const [userId, setUserId] = useState("");
  const [error, setError] = useState("");

  function loadReport() {
    ApiClient.get("reports.php", { date: date, user_id: userId })
      .done((data) => setRows(data))
      .fail((xhr) => setError(ApiClient.errorText(xhr)));
  }

  // when the page opens: load the report (and the users for the admin)
  useEffect(() => {
    loadReport();
    if (user.isAdmin()) {
      ApiClient.get("auth.php?action=users")
        .done((data) => setUsers(data));
    }
  }, []);

  return (
    <>
      <h2>{user.isAdmin() ? "Reports" : "My reports"}</h2>
      {error && <p className="error">{error}</p>}

      <div className="tools no-print">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        {user.isAdmin() && (
          <select
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
          >
            <option value="">All users</option>
            {users.map((u) => (
              <option
                key={u.id}
                value={u.id}
              >
                {u.name}
              </option>
            ))}
          </select>
        )}
        <button onClick={loadReport}>Show</button>
        <button
          className="amber"
          onClick={() => window.print()}
        >
          Download PDF
        </button>
      </div>

      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Product</th>
            {user.isAdmin() && <th>User</th>}
            <th>Type</th>
            <th>Qty</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{r.created_at}</td>
              <td>{r.product}</td>
              {user.isAdmin() && <td>{r.user}</td>}
              <td>{r.type}</td>
              <td>{r.quantity}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
