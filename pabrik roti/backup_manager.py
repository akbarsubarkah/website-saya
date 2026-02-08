import os
import json
import datetime
import mysql.connector
import shutil

# Configuration
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'pabrik_roti'
}

BACKUP_DIR = 'backups'
TABLES = [
    'inventory', 
    'employees', 
    'products', 
    'orders', 
    'production', 
    'customers', 
    'finance', 
    'attendance', 
    'holidays'
]

def get_db_connection():
    return mysql.connector.connect(**DB_CONFIG)

def ensure_backup_dir():
    if not os.path.exists(BACKUP_DIR):
        os.makedirs(BACKUP_DIR)

def backup_database(timestamp_str):
    print("Starting database backup...")
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    backup_path = os.path.join(BACKUP_DIR, f"db_backup_{timestamp_str}")
    os.makedirs(backup_path)
    
    try:
        for table in TABLES:
            print(f"Backing up table: {table}")
            cursor.execute(f"SELECT * FROM {table}")
            rows = cursor.fetchall()
            
            # Handle Date and Decimal serialization
            def json_default(obj):
                if hasattr(obj, 'isoformat'):
                    return obj.isoformat()
                if hasattr(obj, 'is_nan'): # Decimal check
                    return float(obj)
                return str(obj)

            file_path = os.path.join(backup_path, f"{table}.json")
            with open(file_path, 'w') as f:
                json.dump(rows, f, default=json_default, indent=2)
                
        print(f"Database backup completed at {backup_path}")
    except Exception as e:
        print(f"Error during database backup: {e}")
    finally:
        cursor.close()
        conn.close()

def backup_files(timestamp_str):
    print("Starting file backup...")
    # Create a zip of the current directory, excluding backups, node_modules, .git
    
    def ignore_patterns(path, names):
        ignore_list = []
        if 'node_modules' in names: ignore_list.append('node_modules')
        if '.git' in names: ignore_list.append('.git')
        if 'backups' in names: ignore_list.append('backups')
        if '__pycache__' in names: ignore_list.append('__pycache__')
        if '.vscode' in names: ignore_list.append('.vscode')
        return ignore_list

    archive_name = os.path.join(BACKUP_DIR, f"files_backup_{timestamp_str}")
    
    try:
        shutil.make_archive(archive_name, 'zip', '.', logger=None)
        print(f"File backup completed: {archive_name}.zip")
    except Exception as e:
        print(f"Error during file backup: {e}")

def run_backup():
    ensure_backup_dir()
    timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    
    print(f"=== Backup Job Started: {timestamp} ===")
    backup_database(timestamp)
    # Uncomment the line below to enable full file backup (can be large)
    # backup_files(timestamp) 
    print(f"=== Backup Job Finished ===")

if __name__ == "__main__":
    run_backup()
