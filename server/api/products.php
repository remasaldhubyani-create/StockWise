<?php
// Products (Renad)
//   GET  products.php                        all products (?search=milk&category_id=1)
//   GET  products.php?id=1                   one product
//   POST products.php                        add a product      (admin only)
//   POST products.php?action=update          edit a product     (admin only)
//   POST products.php?action=delete          delete a product   (admin only)
require __DIR__ . '/../bootstrap.php';

Auth::requireLogin();
$productModel = new Product($db);
$categoryModel = new Category($db);

// number of letters in a text (works for Arabic too, and needs no extension)
function textLength($text)
{
    return preg_match_all('/./us', $text);
}

// Checks the form data on the server (the browser check alone is not safe).
// Returns the clean values, or stops with an error message.
function readProductInput($categoryModel, $withQuantity)
{
    $name = trim($_POST['name'] ?? '');
    $categoryId = (int) ($_POST['category_id'] ?? 0);
    $quantity = $_POST['quantity'] ?? '0';
    $minQuantity = $_POST['min_quantity'] ?? '';
    $expiryDate = $_POST['expiry_date'] ?? '';

    if ($name === '') {
        Response::error('Please enter the product name');
    }
    if (textLength($name) > 100) {
        Response::error('The name is too long (100 letters at most)');
    }
    if (!$categoryModel->exists($categoryId)) {
        Response::error('Please choose a category');
    }
    if ($withQuantity && !ctype_digit((string) $quantity)) {
        Response::error('Quantity must be a whole number (0 or more)');
    }
    if (!ctype_digit((string) $minQuantity)) {
        Response::error('Minimum must be a whole number (0 or more)');
    }
    $date = DateTime::createFromFormat('Y-m-d', $expiryDate);
    if (!$date || $date->format('Y-m-d') !== $expiryDate) {
        Response::error('Please choose a valid expiry date');
    }

    return [$name, $categoryId, (int) $quantity, (int) $minQuantity, $expiryDate];
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (isset($_GET['id'])) {
        $product = $productModel->find((int) $_GET['id']);
        if (!$product) {
            Response::error('Product not found', 404);
        }
        Response::json($product);
    }

    $search = trim($_GET['search'] ?? '');
    $categoryId = $_GET['category_id'] ?? '';
    Response::json($productModel->all($search, $categoryId));
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    Auth::requireAdmin();
    $action = $_GET['action'] ?? 'create';

    if ($action === 'create') {
        [$name, $categoryId, $quantity, $minQuantity, $expiryDate] = readProductInput($categoryModel, true);
        $id = $productModel->create($name, $categoryId, $quantity, $minQuantity, $expiryDate);
        Response::json($productModel->find($id), 201);
    }

    if ($action === 'update') {
        $id = (int) ($_POST['id'] ?? 0);
        if (!$productModel->find($id)) {
            Response::error('Product not found', 404);
        }
        [$name, $categoryId, , $minQuantity, $expiryDate] = readProductInput($categoryModel, false);
        $productModel->update($id, $name, $categoryId, $minQuantity, $expiryDate);
        Response::json($productModel->find($id));
    }

    if ($action === 'delete') {
        $id = (int) ($_POST['id'] ?? 0);
        if (!$productModel->find($id)) {
            Response::error('Product not found', 404);
        }
        $productModel->delete($id);
        Response::json(['deleted' => true]);
    }

    Response::error('Unknown action');
}
