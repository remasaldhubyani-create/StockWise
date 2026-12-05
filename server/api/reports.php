<?php
// Reports (Remas)
//   GET reports.php?date=2026-12-05&user_id=2   (both are optional)
require __DIR__ . '/../bootstrap.php';

$user = Auth::requireLogin();
$date = $_GET['date'] ?? '';

// the admin can see everyone, the staff only see their own movements
if ($user['role'] === 'admin') {
    $userId = (int) ($_GET['user_id'] ?? 0);
} else {
    $userId = $user['id'];
}

$stock = new Stock($db);
Response::json($stock->report($userId, $date));
