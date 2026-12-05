<?php
// Every API file starts with: require __DIR__ . '/../bootstrap.php';
// It loads the settings and the classes, starts the session
// and opens the database connection ($db).
header('Content-Type: application/json');

require __DIR__ . '/config.php';
require __DIR__ . '/classes/Response.php';
require __DIR__ . '/classes/Database.php';
require __DIR__ . '/classes/Auth.php';
require __DIR__ . '/classes/User.php';
require __DIR__ . '/classes/Category.php';
require __DIR__ . '/classes/Product.php';
require __DIR__ . '/classes/Stock.php';

Auth::start();

try {
    $database = new Database();
    $db = $database->connect();
} catch (PDOException $e) {
    Response::error('Cannot connect to the database. Check server/config.php', 500);
}
