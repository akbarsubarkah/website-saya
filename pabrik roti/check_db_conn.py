
import mysql.connector
import sys

try:
    conn = mysql.connector.connect(
        host='localhost',
        user='root',
        password='',
        database='pabrik_roti'
    )
    if conn.is_connected():
        print("SUCCESS: Connected to database 'pabrik_roti'")
        conn.close()
        sys.exit(0)
    else:
        print("FAILED: Connection established but not connected?")
        sys.exit(1)
except mysql.connector.Error as err:
    print(f"ERROR: {err}")
    sys.exit(1)
except Exception as e:
    print(f"ERROR: {e}")
    sys.exit(1)
