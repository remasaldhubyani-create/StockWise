<?php
// Category (Renad): reads and writes the "categories" table.
class Category
{
    private $db;

    public function __construct($db)
    {
        $this->db = $db;
    }

    // all categories, with the number of products inside each one
    public function all()
    {
        $stmt = $this->db->query(
            'SELECT c.id, c.name, COUNT(p.id) AS products
             FROM categories c
             LEFT JOIN products p ON p.category_id = c.id
             GROUP BY c.id, c.name
             ORDER BY c.name'
        );
        return $stmt->fetchAll();
    }

    public function find($id)
    {
        $stmt = $this->db->prepare('SELECT id, name FROM categories WHERE id = ?');
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    public function exists($id)
    {
        $stmt = $this->db->prepare('SELECT COUNT(*) FROM categories WHERE id = ?');
        $stmt->execute([$id]);
        return $stmt->fetchColumn() > 0;
    }

    // is this name already used by another category?
    public function nameTaken($name, $ignoreId = 0)
    {
        $stmt = $this->db->prepare('SELECT COUNT(*) FROM categories WHERE name = ? AND id <> ?');
        $stmt->execute([$name, $ignoreId]);
        return $stmt->fetchColumn() > 0;
    }

    // how many products use this category
    public function countProducts($id)
    {
        $stmt = $this->db->prepare('SELECT COUNT(*) FROM products WHERE category_id = ?');
        $stmt->execute([$id]);
        return (int) $stmt->fetchColumn();
    }

    public function create($name)
    {
        $stmt = $this->db->prepare('INSERT INTO categories (name) VALUES (?)');
        $stmt->execute([$name]);
        return $this->db->lastInsertId();
    }

    public function update($id, $name)
    {
        $stmt = $this->db->prepare('UPDATE categories SET name = ? WHERE id = ?');
        $stmt->execute([$name, $id]);
    }

    public function delete($id)
    {
        $stmt = $this->db->prepare('DELETE FROM categories WHERE id = ?');
        $stmt->execute([$id]);
    }
}
