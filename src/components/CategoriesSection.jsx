import { useState, useEffect } from "react";
import ApiClient from "../classes/ApiClient.js";
import { validateCategory } from "../utils/validation.js";

// Categories (Renad): add, rename and delete categories - admin only.
// A category that still has products cannot be deleted.
export default function CategoriesSection() {
  const [categories, setCategories] = useState([]);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function loadCategories() {
    ApiClient.get("categories.php")
      .done((rows) => setCategories(rows))
      .fail((xhr) => setError(ApiClient.errorText(xhr)));
  }

  useEffect(() => {
    loadCategories();
  }, []);

  // show a success message, or the error from PHP
  function done(text) {
    setError("");
    setMessage(text);
    loadCategories();
  }

  function failed(xhr) {
    setMessage("");
    setError(ApiClient.errorText(xhr));
  }

  function handleAdd(e) {
    e.preventDefault();
    const problem = validateCategory(newName);
    if (problem !== "") {
      setMessage("");
      setError(problem);
      return;
    }
    ApiClient.post("categories.php", { name: newName.trim() })
      .done(() => {
        setNewName("");
        done("Category added");
      })
      .fail(failed);
  }

  function startEdit(category) {
    setEditingId(category.id);
    setEditName(category.name);
    setDeletingId(null);
    setError("");
    setMessage("");
  }

  function saveEdit() {
    const problem = validateCategory(editName);
    if (problem !== "") {
      setMessage("");
      setError(problem);
      return;
    }
    ApiClient.post("categories.php?action=update", { id: editingId, name: editName.trim() })
      .done(() => {
        setEditingId(null);
        done("Category updated");
      })
      .fail(failed);
  }

  function handleDelete(category) {
    ApiClient.post("categories.php?action=delete", { id: category.id })
      .done(() => {
        setDeletingId(null);
        done("Category deleted");
      })
      .fail((xhr) => {
        setDeletingId(null);
        failed(xhr);
      });
  }

  return (
    <div className="box top-amber">
      <h3>Categories</h3>
      {message && <p className="ok">{message}</p>}
      {error && <p className="error">{error}</p>}

      <form onSubmit={handleAdd}>
        <input
          placeholder="New category name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <button type="submit">+ Add</button>
      </form>

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Products</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c.id}>
              <td>
                {editingId === c.id ? (
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                ) : (
                  c.name
                )}
              </td>
              <td>{c.products}</td>
              <td>
                {editingId === c.id ? (
                  <>
                    <button onClick={saveEdit}>Save</button>
                    <button
                      className="secondary"
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </button>
                  </>
                ) : deletingId === c.id ? (
                  <>
                    <span>Delete? </span>
                    <button
                      className="danger"
                      onClick={() => handleDelete(c)}
                    >
                      Yes
                    </button>
                    <button
                      className="secondary"
                      onClick={() => setDeletingId(null)}
                    >
                      No
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className="secondary"
                      onClick={() => startEdit(c)}
                    >
                      Edit
                    </button>
                    <button
                      className="danger"
                      onClick={() => {
                        setDeletingId(c.id);
                        setEditingId(null);
                        setError("");
                        setMessage("");
                      }}
                    >
                      Delete
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
          {categories.length === 0 && (
            <tr>
              <td colSpan="3">No categories yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
