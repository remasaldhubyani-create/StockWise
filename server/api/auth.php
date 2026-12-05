<?php
// Authentication (Fay)
//   POST auth.php?action=login    email, password
//   POST auth.php?action=signup   name, email, password
//   POST auth.php?action=logout
//   GET  auth.php?action=me       who is logged in now
//   GET  auth.php?action=users    all users (admin only)
//   POST auth.php?action=role     id, role  (admin only)
require __DIR__ . '/../bootstrap.php';

$action = $_GET['action'] ?? '';
$userModel = new User($db);

// every POST (login, signup, logout, role) must send the CSRF token
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    Auth::verifyCsrf();
}

if ($action === 'me') {
    Response::json(['user' => Auth::user(), 'csrf' => Auth::csrfToken()]);
}

if ($action === 'login') {
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    // login limit: 5 wrong tries, then wait 5 minutes (300 seconds)
    $failures = $_SESSION['login_failures'] ?? 0;
    $lastFailure = $_SESSION['last_failure_time'] ?? 0;
    if ($failures >= 5 && time() - $lastFailure >= 300) {
        $failures = 0;
    }
    if ($failures >= 5) {
        Response::error('Too many attempts. Try again in 5 minutes', 429);
    }

    if ($email === '' || $password === '') {
        Response::error('Please enter your email and password');
    }

    $user = $userModel->login($email, $password);
    if ($user === null) {
        $_SESSION['login_failures'] = $failures + 1;
        $_SESSION['last_failure_time'] = time();
        Response::error('Wrong email or password', 401);
    }

    unset($_SESSION['login_failures'], $_SESSION['last_failure_time']);
    Auth::login($user);
    Response::json(['user' => Auth::user()]);
}

if ($action === 'signup') {
    $name = trim($_POST['name'] ?? '');
    $email = strtolower(trim($_POST['email'] ?? ''));
    $password = $_POST['password'] ?? '';

    // check again on the server (never trust the browser only)
    if (strlen($name) < 3) {
        Response::error('Name must be at least 3 letters');
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        Response::error('This email is not valid');
    }
    if (strlen($password) < 8) {
        Response::error('Password must be at least 8 characters');
    }
    if ($userModel->findByEmail($email)) {
        Response::error('This email is already used. Try logging in');
    }

    $userModel->create($name, $email, $password);
    Response::json(['message' => 'Account created'], 201);
}

if ($action === 'logout') {
    Auth::logout();
    Response::json(['message' => 'Logged out']);
}

if ($action === 'users') {
    Auth::requireAdmin();
    Response::json($userModel->all());
}

if ($action === 'role') {
    $admin = Auth::requireAdmin();
    $id = (int) ($_POST['id'] ?? 0);
    $role = $_POST['role'] ?? '';

    if ($role !== 'admin' && $role !== 'staff') {
        Response::error('Role must be admin or staff');
    }
    if ($id === $admin['id']) {
        Response::error('You cannot change your own role');
    }

    $userModel->updateRole($id, $role);
    Response::json(['message' => 'Role updated']);
}

Response::error('Unknown action', 404);
