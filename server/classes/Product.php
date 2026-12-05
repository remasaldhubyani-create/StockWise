<?php
// Product (Renad): reads and writes the "products" table.
class Product
{
    private $db;

    public function __construct($db)
    {
        $this->db = $db;
    }

    // all products, with optional search by name and filter by category
    public function all($search = '', $categoryId = '')
    {
        $sql = 'SELECT p.*, c.name AS category
                FROM products p
                JOIN categories c ON c.id = p.category_id
                WHERE p.name LIKE ?';
        $params = ['%' . $search . '%'];

        if ($categoryId !== '') {
            $sql .= ' AND p.category_id = ?';
            $params[] = $categoryId;
        }

        $sql .= ' ORDER BY p.name';
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public function find($id)
    {
        $stmt = $this->db->prepare(
            'SELECT p.*, c.name AS category
             FROM products p
             JOIN categories c ON c.id = p.category_id
             WHERE p.id = ?'
        );
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    public function create($name, $categoryId, $quantity, $minQuantity, $expiryDate)
    {
        $stmt = $this->db->prepare(
            'INSERT INTO products (name, category_id, quantity, min_quantity, expiry_date)
             VALUES (?, ?, ?, ?, ?)'
        );
        $stmt->execute([$name, $categoryId, $quantity, $minQuantity, $expiryDate]);
        return $this->db->lastInsertId();
    }

    // edit a product. The quantity is NOT changed here:
    // it only changes with Stock In / Stock Out, so the history stays correct.
    public function update($id, $name, $categoryId, $minQuantity, $expiryDate)
    {
        $stmt = $this->db->prepare(
            'UPDATE products
             SET name = ?, category_id = ?, min_quantity = ?, expiry_date = ?
             WHERE id = ?'
        );
        $stmt->execute([$name, $categoryId, $minQuantity, $expiryDate, $id]);
    }

    // delete a product (its stock movements are deleted too: ON DELETE CASCADE)
    public function delete($id)
    {
        $stmt = $this->db->prepare('DELETE FROM products WHERE id = ?');
        $stmt->execute([$id]);
    }
}
