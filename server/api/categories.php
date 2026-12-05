<?php
// Categories (Renad)
//   GET  categories.php                       all categories (with the number of products)
//   POST categories.php                       add a category      (admin only)
//   POST categories.php?action=update         rename a category   (admin only)
//   POST categories.php?action=delete         delete a category   (admin only)
require __DIR__ . '/../bootstrap.php';

Auth::requireLogin();
$categoryModel = new Category($db);

// number of letters in a text (works for Arabic too, and needs no extension)
function textLength($text)
{
    return preg_match_all('/./us', $text);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    Response::json($categoryModel->all());
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    Auth::requireAdmin();
    $action = $_GET['action'] ?? 'create';
    $name = trim($_POST['name'] ?? '');
    $id = (int) ($_POST['id'] ?? 0);

    if ($action === 'create' || $action === 'update') {
        if ($name === '') {
            Response::error('Please enter the category name');
        }
        if (textLength($name) < 2) {
            Response::error('The name must be at least 2 letters');
        }
        if (textLength($name) > 50) {
            Response::error('The name is too long (50 letters at most)');
        }
        if ($categoryModel->nameTaken($name, $id)) {
            Response::error('This category already exists', 409);
        }
    }

    if ($action === 'create') {
        $newId = $categoryModel->create($name);
        Response::json($categoryModel->find($newId), 201);
    }

    if ($action === 'update') {
        if (!$categoryModel->find($id)) {
            Response::error('Category not found', 404);
        }
        $categoryModel->update($id, $name);
        Response::json($categoryModel->find($id));
    }

    if ($action === 'delete') {
        if (!$categoryModel->find($id)) {
            Response::error('Category not found', 404);
        }
        $count = $categoryModel->countProducts($id);
        if ($count > 0) {
            Response::error("This category still has $count product(s). Move or delete them first.", 409);
        }
        $categoryModel->delete($id);
        Response::json(['deleted' => true]);
    }

    Response::error('Unknown action');
}
