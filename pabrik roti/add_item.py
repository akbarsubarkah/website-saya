import mysql.connector

def get_db():
    return mysql.connector.connect(
        host='localhost',
        user='root',
        password='',
        database='pabrik_roti'
    )

def add_susu_bubuk():
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        # Cek apakah sudah ada
        cursor.execute("SELECT * FROM inventory WHERE name = 'Susu Bubuk'")
        exists = cursor.fetchone()
        
        if not exists:
            # Tambahkan Susu Bubuk
            # id='inv_10', name='Susu Bubuk', unit='gram', quantity=1000, minStock=100
            sql = "INSERT INTO inventory (id, name, unit, quantity, minStock) VALUES (%s, %s, %s, %s, %s)"
            val = ('inv_10', 'Susu Bubuk', 'gram', 1000, 100)
            cursor.execute(sql, val)
            conn.commit()
            print("✅ Berhasil menambahkan 'Susu Bubuk' ke database!")
        else:
            print("ℹ️ 'Susu Bubuk' sudah ada di database.")
            
        conn.close()
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    add_susu_bubuk()
