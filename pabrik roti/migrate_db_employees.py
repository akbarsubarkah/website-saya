import mysql.connector
import sys

def get_db():
    return mysql.connector.connect(
        host='localhost',
        user='root',
        password='',
        database='pabrik_roti'
    )

def migrate():
    print("Starting migration for 'employees' table...")
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        # 1. Add dailySalary column
        try:
            print("Adding 'dailySalary' column...")
            cursor.execute("ALTER TABLE employees ADD COLUMN dailySalary DECIMAL(15,2) DEFAULT 70000")
            print(" - Success")
        except mysql.connector.Error as err:
            if err.errno == 1060: # Duplicate column name
                print(" - Column 'dailySalary' already exists.")
            else:
                print(f" - Error: {err}")

        # 2. Add mealAllowance column
        try:
            print("Adding 'mealAllowance' column...")
            cursor.execute("ALTER TABLE employees ADD COLUMN mealAllowance DECIMAL(15,2) DEFAULT 30000")
            print(" - Success")
        except mysql.connector.Error as err:
            if err.errno == 1060:
                print(" - Column 'mealAllowance' already exists.")
            else:
                print(f" - Error: {err}")

        conn.commit()
        cursor.close()
        conn.close()
        print("Migration completed successfully.")
        
    except mysql.connector.Error as err:
        print(f"Connection/Migration Error: {err}")

if __name__ == "__main__":
    migrate()
