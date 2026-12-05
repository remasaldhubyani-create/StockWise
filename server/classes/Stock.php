<?php
// Stock (Remas): stock in, stock out and reports.
class Stock
{
    private $db;

    public function __construct($db)
    {
        $this->db = $db;
    }

    // $type is "in" or "out". Returns the new quantity.
    public function move($productId, $userId, $type, $amount)
    {
        // 1) read the quantity now
        $stmt = $this->db->prepare('SELECT quantity FROM products WHERE id = ?');
        $stmt->execute([$productId]);
        $current = $stmt->fetchColumn();

        if ($current === false) {
            throw new Exception('Product not found');
        }

        // 2) in = add, out = subtract
        if ($type === 'in') {
            $newQuantity = $current + $amount;
        } else {
            $newQuantity = $current - $amount;
        }

        // 3) the quantity can never go below zero
        if ($newQuantity < 0) {
            throw new Exception("Only $current in stock. You can't remove $amount.");
        }

        // 4) save the new quantity
        $stmt = $this->db->prepare('UPDATE products SET quantity = ? WHERE id = ?');
        $stmt->execute([$newQuantity, $productId]);

        // 5) save the movement (for the reports)
        $stmt = $this->db->prepare('INSERT INTO stock_movements (product_id, user_id, type, quantity) VALUES (?, ?, ?, ?)');
        $stmt->execute([$productId, $userId, $type, $amount]);

        return $newQuantity;
    }

    // Reports: the movements, newest first.
    // $userId = 0 means all users. $date = '' means all dates.
    public function report($userId, $date)
    {
        $sql = 'SELECT m.id, m.created_at, p.name AS product, u.name AS user, m.type, m.quantity
                FROM stock_movements m
                JOIN products p ON p.id = m.product_id
                JOIN users u ON u.id = m.user_id
                WHERE 1 = 1';
        $params = [];

        if ($userId > 0) {
            $sql .= ' AND m.user_id = ?';
            $params[] = $userId;
        }
        if ($date !== '') {
            $sql .= ' AND DATE(m.created_at) = ?';
            $params[] = $date;
        }

        $sql .= ' ORDER BY m.created_at DESC';
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }
}
