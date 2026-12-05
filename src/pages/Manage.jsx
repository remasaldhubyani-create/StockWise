import { useState, useEffect } from "react";
import ApiClient from "../classes/ApiClient.js";
import CategoriesSection from "../components/CategoriesSection.jsx";
// Manage (Fay): the admin sees all users and changes their role
export default function Manage({ user }) {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  function loadUsers() {
    ApiClient.get("auth.php?action=users")
      .done((rows) => setUsers(rows))
      .fail((xhr) => setError(ApiClient.errorText(xhr)));
  }
  // load the users when the page opens
  useEffect(() => {
    loadUsers();
  }, []);
  function changeRole(id, role) {
    ApiClient.post("auth.php?action=role", { id: id, role: role })
      .done(() => loadUsers())
      .fail((xhr) => setError(ApiClient.errorText(xhr)));
  }
  return (
    <>
      <h2>Manage</h2>
      {error && <p className="error">{error}</p>}
      <div className="box top-teal">
        <h3>Users and roles</h3>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>
                  {u.email === user.email ? (
                    u.role
                  ) : (
                    <select
                      value={u.role}
                      onChange={(e) => changeRole(u.id, e.target.value)}
                    >
                      <option value="staff">staff</option>
                      <option value="admin">admin</option>
                    </select>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Categories (Renad) */}
      <CategoriesSection />
    </>
  );
}