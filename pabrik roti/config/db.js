const mysql = require('mysql2');

// Create a connection to the database
// Note: In a real environment, use .env variables
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',      // Default XAMPP/MySQL user
  password: '',      // Default XAMPP/MySQL password (empty)
  database: 'pabrik_roti'
});

// Open the MySQL connection
connection.connect(error => {
  if (error) {
    console.error('Successfully failed to connect to the database:', error);
    // We don't throw here to allow the server to start even if DB is down, 
    // but in production you might want to handle this differently.
    return;
  }
  console.log('Successfully connected to the database.');
});

module.exports = connection;
