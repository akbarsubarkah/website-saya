from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import mysql.connector
import json
import datetime
from decimal import Decimal

app = Flask(__name__, static_url_path='', static_folder='.')
CORS(app)

# Error Handlers
@app.errorhandler(mysql.connector.Error)
def handle_db_error(e):
    print(f"Database Error: {e}")
    return jsonify({"error": f"Database Error: {e}"}), 500

@app.errorhandler(Exception)
def handle_generic_error(e):
    print(f"Server Error: {e}")
    return jsonify({"error": f"Server Error: {e}"}), 500

# Custom JSON Encoder for Decimal and Date
class CustomJSONEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            return float(obj)
        if isinstance(obj, datetime.date):
            return obj.isoformat()
        return super(CustomJSONEncoder, self).default(obj)

app.json_encoder = CustomJSONEncoder

def get_db():
    return mysql.connector.connect(
        host='localhost',
        user='root',
        password='',
        database='pabrik_roti'
    )

def execute_query(query, params=None, commit=False):
    conn = get_db()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(query, params)
        if commit:
            conn.commit()
            return cursor.lastrowid
        else:
            return cursor.fetchall()
    finally:
        cursor.close()
        conn.close()

# --- Routes ---

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/api')
def api_root():
    return jsonify({"message": "Welcome to Nisa Bakery API (Python/Flask)"})

# 1. Inventory
@app.route('/api/inventory', methods=['GET'])
def get_inventory():
    rows = execute_query("SELECT * FROM inventory")
    return jsonify(rows)

@app.route('/api/inventory', methods=['POST'])
def add_inventory():
    data = request.json
    sql = "INSERT INTO inventory (id, name, unit, quantity, minStock) VALUES (%s, %s, %s, %s, %s)"
    params = (data.get('id'), data.get('name'), data.get('unit'), data.get('quantity'), data.get('minStock'))
    execute_query(sql, params, commit=True)
    return jsonify(data)

@app.route('/api/inventory/<id>', methods=['PUT'])
def update_inventory(id):
    data = request.json
    # Dynamic update
    fields = []
    values = []
    if 'name' in data: fields.append("name=%s"); values.append(data['name'])
    if 'unit' in data: fields.append("unit=%s"); values.append(data['unit'])
    if 'quantity' in data: fields.append("quantity=%s"); values.append(data['quantity'])
    if 'minStock' in data: fields.append("minStock=%s"); values.append(data['minStock'])
    
    if not fields: return jsonify({"error": "No fields to update"}), 400
    
    values.append(id)
    sql = f"UPDATE inventory SET {', '.join(fields)} WHERE id=%s"
    execute_query(sql, tuple(values), commit=True)
    return jsonify({"success": True})

@app.route('/api/inventory/<id>', methods=['DELETE'])
def delete_inventory(id):
    execute_query("DELETE FROM inventory WHERE id=%s", (id,), commit=True)
    return jsonify({"success": True})

# 2. Employees
@app.route('/api/employees', methods=['GET'])
def get_employees():
    rows = execute_query("SELECT * FROM employees")
    return jsonify(rows)

@app.route('/api/employees', methods=['POST'])
def add_employee():
    data = request.json
    sql = """INSERT INTO employees (id, name, role, dailySalary, mealAllowance, joinDate, phone, address, status, notes) 
             VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)"""
    params = (data.get('id'), data.get('name'), data.get('role'), 
              data.get('dailySalary', 0), data.get('mealAllowance', 0),
              data.get('joinDate'), data.get('phone'), data.get('address'), 
              data.get('status', 'Aktif'), data.get('notes'))
    execute_query(sql, params, commit=True)
    return jsonify(data)

@app.route('/api/employees/<id>', methods=['PUT'])
def update_employee(id):
    data = request.json
    fields = []
    values = []
    for k in ['name', 'role', 'dailySalary', 'mealAllowance', 'joinDate', 'phone', 'address', 'status', 'notes']:
        if k in data:
            fields.append(f"{k}=%s")
            values.append(data[k])
    
    if not fields: return jsonify({"error": "No fields"}), 400
    values.append(id)
    execute_query(f"UPDATE employees SET {', '.join(fields)} WHERE id=%s", tuple(values), commit=True)
    return jsonify({"success": True})

@app.route('/api/employees/<id>', methods=['DELETE'])
def delete_employee(id):
    execute_query("DELETE FROM employees WHERE id=%s", (id,), commit=True)
    return jsonify({"success": True})

# 3. Products
@app.route('/api/products', methods=['GET'])
def get_products():
    rows = execute_query("SELECT * FROM products")
    for row in rows:
        if row['recipe'] and isinstance(row['recipe'], str):
            row['recipe'] = json.loads(row['recipe'])
    return jsonify(rows)

@app.route('/api/products', methods=['POST'])
def add_product():
    data = request.json
    recipe_json = json.dumps(data.get('recipe', []))
    sql = "INSERT INTO products (id, name, price, stock, yield, recipe) VALUES (%s, %s, %s, %s, %s, %s)"
    params = (data.get('id'), data.get('name'), data.get('price'), data.get('stock', 0), 
              data.get('yield', 1), recipe_json)
    execute_query(sql, params, commit=True)
    return jsonify(data)

@app.route('/api/products/<id>', methods=['PUT'])
def update_product(id):
    data = request.json
    fields = []
    values = []
    for k in ['name', 'price', 'stock', 'yield']:
        if k in data:
            fields.append(f"{k}=%s")
            values.append(data[k])
    if 'recipe' in data:
        fields.append("recipe=%s")
        values.append(json.dumps(data['recipe']))
        
    if not fields: return jsonify({"error": "No fields"}), 400
    values.append(id)
    execute_query(f"UPDATE products SET {', '.join(fields)} WHERE id=%s", tuple(values), commit=True)
    return jsonify({"success": True})

@app.route('/api/products/<id>', methods=['DELETE'])
def delete_product(id):
    execute_query("DELETE FROM products WHERE id=%s", (id,), commit=True)
    return jsonify({"success": True})

# 4. Orders
@app.route('/api/orders', methods=['GET'])
def get_orders():
    rows = execute_query("SELECT * FROM orders")
    for row in rows:
        if row['items'] and isinstance(row['items'], str):
            row['items'] = json.loads(row['items'])
    return jsonify(rows)

@app.route('/api/orders', methods=['POST'])
def add_order():
    data = request.json
    items_json = json.dumps(data.get('items', []))
    sql = """INSERT INTO orders (id, customerName, customerId, contact, orderDate, status, deliveryStatus, total, notes, items) 
             VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)"""
    params = (data.get('id'), data.get('customerName'), data.get('customerId'), data.get('contact'),
              data.get('orderDate'), data.get('status', 'Pending'), data.get('deliveryStatus', 'Waiting'),
              data.get('total'), data.get('notes'), items_json)
    execute_query(sql, params, commit=True)
    return jsonify(data)

@app.route('/api/orders/<id>', methods=['PUT'])
def update_order(id):
    data = request.json
    fields = []
    values = []
    for k in ['customerName', 'customerId', 'contact', 'orderDate', 'status', 'deliveryStatus', 'total', 'notes']:
        if k in data:
            fields.append(f"{k}=%s")
            values.append(data[k])
    if 'items' in data:
        fields.append("items=%s")
        values.append(json.dumps(data['items']))
        
    if not fields: return jsonify({"error": "No fields"}), 400
    values.append(id)
    execute_query(f"UPDATE orders SET {', '.join(fields)} WHERE id=%s", tuple(values), commit=True)
    return jsonify({"success": True})

@app.route('/api/orders/<id>/status', methods=['PUT'])
def update_order_status(id):
    data = request.json
    fields = []
    values = []
    if 'status' in data:
        fields.append("status=%s")
        values.append(data['status'])
    if 'deliveryStatus' in data:
        fields.append("deliveryStatus=%s")
        values.append(data['deliveryStatus'])
        
    if not fields: return jsonify({"error": "No fields"}), 400
    values.append(id)
    execute_query(f"UPDATE orders SET {', '.join(fields)} WHERE id=%s", tuple(values), commit=True)
    return jsonify({"success": True})

@app.route('/api/orders/<id>', methods=['DELETE'])
def delete_order(id):
    execute_query("DELETE FROM orders WHERE id=%s", (id,), commit=True)
    return jsonify({"success": True})

# 5. Production
@app.route('/api/production', methods=['GET'])
def get_production():
    rows = execute_query("SELECT * FROM production")
    return jsonify(rows)

@app.route('/api/production', methods=['POST'])
def add_production():
    data = request.json
    sql = "INSERT INTO production (id, date, productId, quantity, status) VALUES (%s, %s, %s, %s, %s)"
    params = (data.get('id'), data.get('date'), data.get('productId'), data.get('quantity'), data.get('status', 'Planned'))
    execute_query(sql, params, commit=True)
    return jsonify(data)

@app.route('/api/production/<id>/status', methods=['PUT'])
def update_production_status(id):
    data = request.json
    execute_query("UPDATE production SET status=%s WHERE id=%s", (data.get('status'), id), commit=True)
    return jsonify({"success": True})

@app.route('/api/production/<id>', methods=['DELETE'])
def delete_production(id):
    execute_query("DELETE FROM production WHERE id=%s", (id,), commit=True)
    return jsonify({"success": True})

# 6. Customers
@app.route('/api/customers', methods=['GET'])
def get_customers():
    rows = execute_query("SELECT * FROM customers")
    return jsonify(rows)

@app.route('/api/customers', methods=['POST'])
def add_customer():
    data = request.json
    sql = "INSERT INTO customers (id, name, phone, address, notes) VALUES (%s, %s, %s, %s, %s)"
    params = (data.get('id'), data.get('name'), data.get('phone'), data.get('address'), data.get('notes'))
    execute_query(sql, params, commit=True)
    return jsonify(data)

@app.route('/api/customers/<id>', methods=['PUT'])
def update_customer(id):
    data = request.json
    fields = []
    values = []
    for k in ['name', 'phone', 'address', 'notes']:
        if k in data:
            fields.append(f"{k}=%s")
            values.append(data[k])
    if not fields: return jsonify({"error": "No fields"}), 400
    values.append(id)
    execute_query(f"UPDATE customers SET {', '.join(fields)} WHERE id=%s", tuple(values), commit=True)
    return jsonify({"success": True})

@app.route('/api/customers/<id>', methods=['DELETE'])
def delete_customer(id):
    execute_query("DELETE FROM customers WHERE id=%s", (id,), commit=True)
    return jsonify({"success": True})

# 7. Finance
@app.route('/api/finance', methods=['GET'])
def get_finance():
    rows = execute_query("SELECT * FROM finance")
    return jsonify(rows)

@app.route('/api/finance', methods=['POST'])
def add_finance():
    data = request.json
    sql = "INSERT INTO finance (id, date, type, category, amount, description) VALUES (%s, %s, %s, %s, %s, %s)"
    params = (data.get('id'), data.get('date'), data.get('type'), data.get('category'), data.get('amount'), data.get('description'))
    execute_query(sql, params, commit=True)
    return jsonify(data)

@app.route('/api/finance/<id>', methods=['PUT'])
def update_finance(id):
    data = request.json
    fields = []
    values = []
    for k in ['date', 'type', 'category', 'amount', 'description']:
        if k in data:
            fields.append(f"{k}=%s")
            values.append(data[k])
    
    if not fields: return jsonify({"error": "No fields"}), 400
    values.append(id)
    execute_query(f"UPDATE finance SET {', '.join(fields)} WHERE id=%s", tuple(values), commit=True)
    return jsonify({"success": True})

@app.route('/api/finance/<id>', methods=['DELETE'])
def delete_finance(id):
    execute_query("DELETE FROM finance WHERE id=%s", (id,), commit=True)
    return jsonify({"success": True})

# 8. Attendance
@app.route('/api/attendance', methods=['GET'])
def get_attendance():
    rows = execute_query("SELECT * FROM attendance")
    return jsonify(rows)

@app.route('/api/attendance', methods=['POST'])
def add_attendance():
    data = request.json
    sql = "INSERT INTO attendance (id, date, employeeId, status, checkIn, checkOut) VALUES (%s, %s, %s, %s, %s, %s)"
    params = (data.get('id'), data.get('date'), data.get('employeeId'), data.get('status'), data.get('checkIn'), data.get('checkOut'))
    execute_query(sql, params, commit=True)
    return jsonify(data)

@app.route('/api/attendance/<id>', methods=['DELETE'])
def delete_attendance(id):
    execute_query("DELETE FROM attendance WHERE id=%s", (id,), commit=True)
    return jsonify({"success": True})

# 9. Holidays
@app.route('/api/holidays', methods=['GET'])
def get_holidays():
    rows = execute_query("SELECT * FROM holidays")
    return jsonify(rows)

@app.route('/api/holidays', methods=['POST'])
def add_holiday():
    data = request.json
    sql = "INSERT INTO holidays (id, date, name) VALUES (%s, %s, %s)"
    params = (data.get('id'), data.get('date'), data.get('name'))
    execute_query(sql, params, commit=True)
    return jsonify(data)

@app.route('/api/holidays/<id>', methods=['PUT'])
def update_holiday(id):
    data = request.json
    fields = []
    values = []
    for k in ['date', 'name']:
        if k in data:
            fields.append(f"{k}=%s")
            values.append(data[k])
            
    if not fields: return jsonify({"error": "No fields"}), 400
    values.append(id)
    execute_query(f"UPDATE holidays SET {', '.join(fields)} WHERE id=%s", tuple(values), commit=True)
    return jsonify({"success": True})

@app.route('/api/holidays/<id>', methods=['DELETE'])
def delete_holiday(id):
    execute_query("DELETE FROM holidays WHERE id=%s", (id,), commit=True)
    return jsonify({"success": True})

if __name__ == '__main__':
    # Use 0.0.0.0 to allow access from other devices (e.g. Mobile) on the same network
    app.run(host='0.0.0.0', port=3000, debug=False)
