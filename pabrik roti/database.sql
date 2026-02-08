-- Database Creation
CREATE DATABASE IF NOT EXISTS pabrik_roti;
USE pabrik_roti;

-- 1. Inventory Table
CREATE TABLE IF NOT EXISTS inventory (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    unit VARCHAR(20),
    quantity DECIMAL(10, 2) DEFAULT 0,
    minStock DECIMAL(10, 2) DEFAULT 0
);

INSERT INTO inventory (id, name, unit, quantity, minStock) VALUES 
('inv_1', 'Tepung Terigu', 'kg', 100, 20),
('inv_2', 'Gula Pasir', 'kg', 50, 10),
('inv_4', 'Ragi', 'gram', 500, 100),
('inv_5', 'Mentega', 'kg', 30, 5),
('inv_7', 'Kalsium', 'gram', 1000, 100),
('inv_9', 'Garam', 'kg', 10, 1);

-- 2. Employees Table
CREATE TABLE IF NOT EXISTS employees (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(50),
    salary DECIMAL(15,2) DEFAULT 0,
    joinDate DATE,
    phone VARCHAR(20),
    address TEXT,
    status VARCHAR(20) DEFAULT 'Aktif',
    notes TEXT
);

INSERT INTO employees (id, name, role, salary, joinDate, phone, address, status) VALUES 
('emp_1', 'Budi Santoso', 'Baker', 3500000, '2025-01-10', '081234567890', 'Jl. Merdeka No. 10', 'Aktif'),
('emp_2', 'Siti Aminah', 'Kasir', 3000000, '2025-02-01', '089876543210', 'Jl. Sudirman No. 5', 'Aktif');

-- 3. Products Table
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price DECIMAL(15, 2) NOT NULL,
    stock DECIMAL(10, 2) DEFAULT 0,
    yield INT DEFAULT 1,
    recipe JSON
);

INSERT INTO products (id, name, price, stock, yield, recipe) VALUES 
('prod_1', 'Roti Tawar', 15000, 10, 1, '[]'),
('prod_2', 'Roti Manis Coklat', 8000, 5, 1, '[]');

-- 4. Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(50) PRIMARY KEY,
    customerName VARCHAR(100),
    customerId VARCHAR(50),
    contact VARCHAR(50),
    orderDate DATE,
    status VARCHAR(20) DEFAULT 'Pending',
    deliveryStatus VARCHAR(20) DEFAULT 'Waiting',
    total DECIMAL(15, 2) DEFAULT 0,
    items JSON,
    notes TEXT
);

INSERT INTO orders (id, customerId, customerName, contact, orderDate, status, deliveryStatus, total, items, notes) VALUES 
('ord_1', 'cust_1', 'Ibu Ratna', '08123456789', '2026-02-10', 'Pending', 'Waiting', 750000, '[{"productId":"prod_1","quantity":50,"price":15000}]', 'Dikemas satuan plastik');

-- 5. Production Table
CREATE TABLE IF NOT EXISTS production (
    id VARCHAR(50) PRIMARY KEY,
    date DATE,
    productId VARCHAR(50),
    quantity DECIMAL(10, 2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'Planned'
);

INSERT INTO production (id, productId, quantity, status, date) VALUES 
('prod_run_1', 'prod_1', 20, 'Completed', CURDATE()),
('prod_run_2', 'prod_2', 50, 'In Progress', CURDATE());

-- 6. Customers Table
CREATE TABLE IF NOT EXISTS customers (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    notes TEXT
);

INSERT INTO customers (id, name, phone, address, notes) VALUES 
('cust_1', 'Ibu Ratna', '08123456789', 'Jl. Melati No. 5', 'Langganan Roti Tawar'),
('cust_2', 'Warung Pak Joko', '08129876543', 'Pasar Baru Blok A', 'Reseller');

-- 7. Finance Table
CREATE TABLE IF NOT EXISTS finance (
    id VARCHAR(50) PRIMARY KEY,
    date DATE,
    type VARCHAR(10),
    amount DECIMAL(15, 2) DEFAULT 0,
    description TEXT
);

INSERT INTO finance (id, date, type, amount, description) VALUES 
('fin_1', '2026-02-01', 'expense', 5000000, 'Belanja Bahan Baku Awal'),
('fin_2', '2026-02-04', 'income', 1500000, 'Penjualan Harian');

-- 8. Attendance Table
CREATE TABLE IF NOT EXISTS attendance (
    id VARCHAR(50) PRIMARY KEY,
    date DATE,
    employeeId VARCHAR(50),
    status VARCHAR(20),
    checkIn VARCHAR(10),
    checkOut VARCHAR(10)
);

-- 9. Holidays Table
CREATE TABLE IF NOT EXISTS holidays (
    id VARCHAR(50) PRIMARY KEY,
    date DATE,
    name VARCHAR(255)
);
