<?php
// Auth (Fay): keeps the logged-in user in the PHP session
// and checks the role before a page or action is allowed.
class Auth
{
    public static function start()
    {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }
    }

    // save only the safe fields (never the password)
    public static function login($user)
    {
        $_SESSION['user'] = [
            'id'    => (int) $user['id'],
            'name'  => $user['name'],
            'email' => $user['email'],
            'role'  => $user['role'],
        ];
    }

    public static function user()
    {
        return $_SESSION['user'] ?? null;
    }

    public static function logout()
    {
        $_SESSION = [];
        session_destroy();
    }

    // CSRF: one random token for each session (Module 5, part 7)
    public static function csrfToken()
    {
        if (empty($_SESSION['csrf'])) {
            $_SESSION['csrf'] = bin2hex(random_bytes(32));
        }
        return $_SESSION['csrf'];
    }

    // stop a POST request that does not send the right token
    public static function verifyCsrf()
    {
        $sent = $_POST['csrf'] ?? '';
        if (!hash_equals(self::csrfToken(), $sent)) {
            Response::error('Invalid request. Please refresh the page', 403);
        }
    }

    // stop the request if nobody is logged in
    public static function requireLogin()
    {
        if (self::user() === null) {
            Response::error('Please log in first', 401);
        }
        return self::user();
    }

    // stop the request if the user is not an admin
    public static function requireAdmin()
    {
        $user = self::requireLogin();
        if ($user['role'] !== 'admin') {
            Response::error('Only the admin can do this', 403);
        }
        return $user;
    }
}
