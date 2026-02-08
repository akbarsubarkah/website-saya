const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve Static Files (Frontend)
app.use(express.static(__dirname));

// Test Route (Moved to /api)
app.get('/api', (req, res) => {
  res.json({ message: 'Welcome to Nisa Bakery API' });
});

// Import Routes
require('./routes/inventory.routes')(app);
require('./routes/employee.routes')(app);
require('./routes/product.routes')(app);
require('./routes/order.routes')(app);
require('./routes/production.routes')(app);
require('./routes/customer.routes')(app);
require('./routes/finance.routes')(app);
require('./routes/attendance.routes')(app);
require('./routes/holiday.routes')(app);

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
