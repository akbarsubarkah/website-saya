const db = require('../config/db');

exports.findAll = (req, res) => {
  db.query('SELECT * FROM employees', (err, results) => {
    if (err) {
      res.status(500).send({ message: err.message });
    } else {
      res.send(results);
    }
  });
};

exports.create = (req, res) => {
  const item = {
    id: req.body.id || 'emp_' + Date.now(),
    name: req.body.name,
    role: req.body.role,
    salary: req.body.salary,
    join_date: req.body.joinDate || req.body.join_date,
    phone: req.body.phone,
    address: req.body.address,
    status: req.body.status || 'Aktif'
  };

  db.query('INSERT INTO employees SET ?', item, (err, resDb) => {
    if (err) {
      res.status(500).send({ message: err.message });
    } else {
      res.send(item);
    }
  });
};

exports.update = (req, res) => {
  const updates = { ...req.body };
  // Convert camelCase to snake_case for specific fields if necessary
  if (updates.joinDate) {
    updates.join_date = updates.joinDate;
    delete updates.joinDate;
  }

  db.query(
    'UPDATE employees SET ? WHERE id = ?',
    [updates, req.params.id],
    (err, resDb) => {
      if (err) {
        res.status(500).send({ message: "Error updating Employee" });
      } else {
        res.send({ message: "Employee updated successfully!" });
      }
    }
  );
};

exports.delete = (req, res) => {
  db.query('DELETE FROM employees WHERE id = ?', [req.params.id], (err, resDb) => {
    if (err) {
      res.status(500).send({ message: "Could not delete Employee" });
    } else {
      res.send({ message: "Employee deleted successfully!" });
    }
  });
};
