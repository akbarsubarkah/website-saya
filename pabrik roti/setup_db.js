const db = require('./config/db');

const tables = [
    `CREATE TABLE IF NOT EXISTS inventory (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        unit VARCHAR(20),
        quantity DECIMAL(10, 2) DEFAULT 0,
        minStock DECIMAL(10, 2) DEFAULT 0
    )`,
    `CREATE TABLE IF NOT EXISTS employees (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        role VARCHAR(50),
        salary DECIMAL(15,2) DEFAULT 0,
        joinDate DATE,
        phone VARCHAR(20),
        address TEXT,
        status VARCHAR(20) DEFAULT 'Aktif',
        notes TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        price DECIMAL(15,2) DEFAULT 0,
        stock DECIMAL(10, 2) DEFAULT 0,
        yield INT DEFAULT 1,
        recipe JSON
    )`,
    `CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(50) PRIMARY KEY,
        customerName VARCHAR(100),
        customerId VARCHAR(50),
        contact VARCHAR(50),
        orderDate DATE,
        status VARCHAR(20) DEFAULT 'Pending',
        deliveryStatus VARCHAR(20) DEFAULT 'Waiting',
        total DECIMAL(15,2) DEFAULT 0,
        notes TEXT,
        items JSON
    )`,
    `CREATE TABLE IF NOT EXISTS production (
        id VARCHAR(50) PRIMARY KEY,
        date DATE,
        productId VARCHAR(50),
        quantity DECIMAL(10, 2) DEFAULT 0,
        status VARCHAR(20) DEFAULT 'Planned'
    )`,
    `CREATE TABLE IF NOT EXISTS customers (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        address TEXT,
        notes TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS finance (
        id VARCHAR(50) PRIMARY KEY,
        date DATE,
        type VARCHAR(10),
        amount DECIMAL(15,2) DEFAULT 0,
        description TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS attendance (
        id VARCHAR(50) PRIMARY KEY,
        date DATE,
        employeeId VARCHAR(50),
        status VARCHAR(20),
        checkIn VARCHAR(10),
        checkOut VARCHAR(10)
    )`,
    `CREATE TABLE IF NOT EXISTS holidays (
        id VARCHAR(50) PRIMARY KEY,
        date DATE,
        name VARCHAR(255)
    )`
];

const initTables = async () => {
    console.log('Initializing database tables...');
    for (const sql of tables) {
        await new Promise((resolve, reject) => {
            db.query(sql, (err, result) => {
                if (err) {
                    console.error('Error creating table:', err);
                    reject(err);
                } else {
                    console.log('Table created/verified.');
                    resolve(result);
                }
            });
        });
    }
    console.log('Database initialization complete.');
    process.exit(0);
};

initTables();
