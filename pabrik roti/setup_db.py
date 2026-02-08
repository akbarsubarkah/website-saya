import mysql.connector
import sys

def get_db_connection():
    try:
        connection = mysql.connector.connect(
            host='localhost',
            user='root',
            password='',
            database='pabrik_roti'
        )
        return connection
    except mysql.connector.Error as err:
        if err.errno == 1049: # Unknown database
            # Create database if not exists
            conn = mysql.connector.connect(host='localhost', user='root', password='')
            cursor = conn.cursor()
            cursor.execute("CREATE DATABASE pabrik_roti")
            conn.close()
            return mysql.connector.connect(host='localhost', user='root', password='', database='pabrik_roti')
        else:
            print(f"Error connecting to database: {err}")
            sys.exit(1)

tables = [
    """CREATE TABLE IF NOT EXISTS inventory (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        unit VARCHAR(20),
        quantity DECIMAL(10, 2) DEFAULT 0,
        minStock DECIMAL(10, 2) DEFAULT 0
    )""",
    """CREATE TABLE IF NOT EXISTS employees (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        role VARCHAR(50),
        salary DECIMAL(15,2) DEFAULT 0,
        joinDate DATE,
        phone VARCHAR(20),
        address TEXT,
        status VARCHAR(20) DEFAULT 'Aktif',
        notes TEXT
    )""",
    """CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        price DECIMAL(15,2) DEFAULT 0,
        stock DECIMAL(10, 2) DEFAULT 0,
        yield INT DEFAULT 1,
        recipe JSON
    )""",
    """CREATE TABLE IF NOT EXISTS orders (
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
    )""",
    """CREATE TABLE IF NOT EXISTS production (
        id VARCHAR(50) PRIMARY KEY,
        date DATE,
        productId VARCHAR(50),
        quantity DECIMAL(10, 2) DEFAULT 0,
        status VARCHAR(20) DEFAULT 'Planned'
    )""",
    """CREATE TABLE IF NOT EXISTS customers (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        address TEXT,
        notes TEXT
    )""",
    """CREATE TABLE IF NOT EXISTS finance (
        id VARCHAR(50) PRIMARY KEY,
        date DATE,
        type VARCHAR(10),
        category VARCHAR(50) DEFAULT 'Lain-lain',
        amount DECIMAL(15,2) DEFAULT 0,
        description TEXT
    )""",
    """CREATE TABLE IF NOT EXISTS attendance (
        id VARCHAR(50) PRIMARY KEY,
        date DATE,
        employeeId VARCHAR(50),
        status VARCHAR(20),
        checkIn VARCHAR(10),
        checkOut VARCHAR(10)
    )""",
    """CREATE TABLE IF NOT EXISTS holidays (
        id VARCHAR(50) PRIMARY KEY,
        date DATE,
        name VARCHAR(255)
    )"""
]

def init_tables():
    print("Initializing database tables...")
    conn = get_db_connection()
    cursor = conn.cursor()
    
    for sql in tables:
        try:
            cursor.execute(sql)
            print("Table created/verified.")
        except mysql.connector.Error as err:
            print(f"Error creating table: {err}")
    
    conn.commit()
    cursor.close()
    conn.close()
    print("Database initialization complete.")

if __name__ == "__main__":
    init_tables()
