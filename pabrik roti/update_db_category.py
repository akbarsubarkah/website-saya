import mysql.connector
import sys

def add_category_column():
    try:
        conn = mysql.connector.connect(
            host='localhost',
            user='root',
            password='',
            database='pabrik_roti'
        )
        cursor = conn.cursor()
        
        # Check if column exists
        cursor.execute("SHOW COLUMNS FROM finance LIKE 'category'")
        result = cursor.fetchone()
        
        if not result:
            print("Adding category column to finance table...")
            cursor.execute("ALTER TABLE finance ADD COLUMN category VARCHAR(50) AFTER type")
            conn.commit()
            print("Column added successfully.")
        else:
            print("Column 'category' already exists.")
            
        cursor.close()
        conn.close()
    except mysql.connector.Error as err:
        print(f"Error: {err}")

if __name__ == "__main__":
    add_category_column()
