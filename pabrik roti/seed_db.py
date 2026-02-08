import mysql.connector
import json
import datetime

def get_db():
    return mysql.connector.connect(
        host='localhost',
        user='root',
        password='',
        database='pabrik_roti'
    )

def seed_data():
    conn = get_db()
    cursor = conn.cursor()

    # 1. Inventory
    inventory = [
        ('inv_1', 'Tepung Terigu', 'kg', 100, 20),
        ('inv_2', 'Gula Pasir', 'kg', 50, 10),
        ('inv_4', 'Ragi', 'gram', 500, 100),
        ('inv_5', 'Mentega', 'kg', 30, 5),
        ('inv_7', 'Kalsium', 'gram', 1000, 100),
        ('inv_9', 'Garam', 'kg', 10, 1),
        ('inv_10', 'Susu Bubuk', 'gram', 1000, 100)
    ]
    print("Seeding Inventory...")
    for item in inventory:
        cursor.execute("INSERT IGNORE INTO inventory (id, name, unit, quantity, minStock) VALUES (%s, %s, %s, %s, %s)", item)

    # 2. Products (with Recipe)
    # Roti Tawar Recipe: 0.5kg Tepung, 0.1kg Gula, 10g Ragi
    recipe_tawar = [
        {"inventoryId": "inv_1", "amount": 0.5},
        {"inventoryId": "inv_2", "amount": 0.1},
        {"inventoryId": "inv_4", "amount": 10}
    ]
    # Roti Manis Recipe: 0.4kg Tepung, 0.2kg Gula, 10g Ragi, 0.1kg Mentega
    recipe_manis = [
        {"inventoryId": "inv_1", "amount": 0.4},
        {"inventoryId": "inv_2", "amount": 0.2},
        {"inventoryId": "inv_4", "amount": 10},
        {"inventoryId": "inv_5", "amount": 0.1}
    ]
    
    products = [
        ('prod_1', 'Roti Tawar', 15000, 10, 1, json.dumps(recipe_tawar)),
        ('prod_2', 'Roti Manis Coklat', 8000, 5, 1, json.dumps(recipe_manis))
    ]
    print("Seeding Products...")
    for item in products:
        cursor.execute("INSERT IGNORE INTO products (id, name, price, stock, yield, recipe) VALUES (%s, %s, %s, %s, %s, %s)", item)

    # 3. Employees
    employees = [
        ('emp_1', 'Budi Santoso', 'Baker', 3500000, '2025-01-10', '081234567890', 'Jl. Merdeka No. 10', 'Aktif', ''),
        ('emp_2', 'Siti Aminah', 'Kasir', 3000000, '2025-02-01', '089876543210', 'Jl. Sudirman No. 5', 'Aktif', '')
    ]
    print("Seeding Employees...")
    for item in employees:
        cursor.execute("INSERT IGNORE INTO employees (id, name, role, salary, joinDate, phone, address, status, notes) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)", item)

    # 4. Customers
    customers = [
        ('cust_1', 'Ibu Ratna', '08123456789', 'Jl. Melati No. 5', 'Langganan Roti Tawar'),
        ('cust_2', 'Warung Pak Joko', '08129876543', 'Pasar Baru Blok A', 'Reseller')
    ]
    print("Seeding Customers...")
    for item in customers:
        cursor.execute("INSERT IGNORE INTO customers (id, name, phone, address, notes) VALUES (%s, %s, %s, %s, %s)", item)

    # 5. Orders
    order_items = [{"productId": "prod_1", "quantity": 50}]
    orders = [
        ('ord_1', 'Ibu Ratna', 'cust_1', '08123456789', '2026-02-10', 'Pending', 'Waiting', 750000, 'Dikemas satuan plastik', json.dumps(order_items))
    ]
    print("Seeding Orders...")
    for item in orders:
        cursor.execute("INSERT IGNORE INTO orders (id, customerName, customerId, contact, orderDate, status, deliveryStatus, total, notes, items) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)", item)

    # 6. Finance
    finance = [
        ('fin_1', '2026-02-01', 'expense', 5000000, 'Belanja Bahan Baku Awal'),
        ('fin_2', '2026-02-04', 'income', 1500000, 'Penjualan Harian')
    ]
    print("Seeding Finance...")
    for item in finance:
        cursor.execute("INSERT IGNORE INTO finance (id, date, type, amount, description) VALUES (%s, %s, %s, %s, %s)", item)

    conn.commit()
    conn.close()
    print("Database seeding complete!")

if __name__ == "__main__":
    seed_data()
