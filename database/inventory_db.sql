-- =========================================================
-- StockWise - Inventory Management System (CS382)
-- MySQL database: 4 tables + sample data
-- How to use: open phpMyAdmin (or HeidiSQL in Laragon),
-- then Import this file.
-- =========================================================

DROP DATABASE IF EXISTS stockwise_db;
CREATE DATABASE stockwise_db CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE stockwise_db;

-- ---------------------------------------------------------
-- users (Fay): who can log in, and their role
-- ---------------------------------------------------------
CREATE TABLE users (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(100) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,                  -- saved with password_hash()
    role       ENUM('admin', 'staff') NOT NULL DEFAULT 'staff',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------
-- categories (Renad): groups of products
-- ---------------------------------------------------------
CREATE TABLE categories (
    id   INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

-- ---------------------------------------------------------
-- products (Renad): one category -> many products (1 : N)
-- ---------------------------------------------------------
CREATE TABLE products (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    name         VARCHAR(100) NOT NULL,
    category_id  INT NOT NULL,
    quantity     INT NOT NULL DEFAULT 0,
    min_quantity INT NOT NULL DEFAULT 0,
    expiry_date  DATE NOT NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- ---------------------------------------------------------
-- stock_movements (Remas): every stock in / stock out
-- connects users and products (M : N)
-- ---------------------------------------------------------
CREATE TABLE stock_movements (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    user_id    INT NOT NULL,
    type       ENUM('in', 'out') NOT NULL,
    quantity   INT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- =========================================================
-- Sample data
-- Log in with:  admin@stockwise.com / Admin@123
--               staff@stockwise.com / Staff@123
-- =========================================================
INSERT INTO users (name, email, password, role) VALUES
('Noura Alharbi', 'admin@stockwise.com', '$2y$10$BPB61AIGr41SCLxGEiTIZOZaKoRXW5MiG.Eh3EplEq1sYqAVMEs4K', 'admin'),
('Lama Alsaleh',  'staff@stockwise.com', '$2y$10$cn6YwT9fIOdQFXvs4lYaOuCUOp2O5L92qb.jlonJRv7WwFm4A3IJS', 'staff');

INSERT INTO categories (name) VALUES
('Dairy'), ('Drinks'), ('Food'), ('Cleaning');

-- expiry dates are counted from today, so the alerts always show in the demo
INSERT INTO products (name, category_id, quantity, min_quantity, expiry_date) VALUES
('Milk 1L',  1, 3,  10, DATE_ADD(CURDATE(), INTERVAL 5 DAY)),
('Juice',    2, 24, 8,  DATE_ADD(CURDATE(), INTERVAL 30 DAY)),
('Cheese',   1, 18, 5,  DATE_ADD(CURDATE(), INTERVAL 3 DAY)),
('Rice 5kg', 3, 40, 10, DATE_ADD(CURDATE(), INTERVAL 200 DAY)),
('Soap',     4, 6,  10, DATE_ADD(CURDATE(), INTERVAL 365 DAY));

INSERT INTO stock_movements (product_id, user_id, type, quantity) VALUES
(1, 2, 'in',  12),
(1, 2, 'out', 9),
(2, 1, 'in',  24);
