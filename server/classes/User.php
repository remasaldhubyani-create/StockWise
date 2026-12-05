<?php
// User (Fay): reads and writes the "users" table.
class User
{
    private $db;
    public function __construct($db)
    {
        $this->db = $db;
    }
    public function findByEmail($email)
    {
        $stmt = $this->db->prepare('SELECT * FROM users WHERE email = ?');
        $stmt->execute([$email]);
        return $stmt->fetch();
    }
    // returns the user if the email and password are correct, otherwise null
    public function login($email, $password)
    {
        $user = $this->findByEmail($email);
        if ($user && password_verify($password, $user['password'])) {
            return $user;
        }
        return null;
    }
    // a new account is always "staff" (only an admin can change the role)
    public function create($name, $email, $password)
    {
        $hash = password_hash($password, PASSWORD_DEFAULT);
        $stmt = $this->db->prepare("INSERT INTO users (name, email, password, role) VALUES 
(?, ?, ?, 'staff')");
        $stmt->execute([$name, $email, $hash]);
        return $this->db->lastInsertId();
    }
    // all users for the Manage page (without the password)
    public function all()
    {
        $stmt = $this->db->query('SELECT id, name, email, role FROM users ORDER BY name');
        return $stmt->fetchAll();
    }
    // change the role of one user
    public function updateRole($id, $role)
    {
        $stmt = $this->db->prepare('UPDATE users SET role = ? WHERE id = ?');
        $stmt->execute([$role, $id]);
    }
}
