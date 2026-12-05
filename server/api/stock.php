<?php
// Stock in / stock out (Remas)
//   POST stock.php    product_id, type ("in" or "out"), amount
require __DIR__ . '/../bootstrap.php';

$user = Auth::requireLogin(); // admin and staff can both do this

$productId = (int) ($_POST['product_id'] ?? 0);
$type = $_POST['type'] ?? '';
$amount = $_POST['amount'] ?? '';

if ($type !== 'in' && $type !== 'out') {
    Response::error('Type must be "in" or "out"');
}
if (!ctype_digit((string) $amount) || (int) $amount <= 0) {
    Response::error('Enter a whole number greater than 0');
}

$stock = new Stock($db);

try {
    $newQuantity = $stock->move($productId, $user['id'], $type, (int) $amount);
    Response::json(['quantity' => $newQuantity]);
} catch (Exception $e) {
    Response::error($e->getMessage());
}
