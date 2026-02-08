const db = require('../config/db');

// Retrieve all Inventory items
exports.findAll = (req, res) => {
  db.query('SELECT * FROM inventory', (err, results) => {
    if (err) {
      res.status(500).send({
        message: err.message || "Some error occurred while retrieving inventory."
      });
    } else {
      res.send(results);
    }
  });
};

// Create a new Inventory item
exports.create = (req, res) => {
  if (!req.body.name) {
    res.status(400).send({ message: "Content can not be empty!" });
    return;
  }

  const item = {
    id: req.body.id || 'inv_' + Date.now(),
    name: req.body.name,
    unit: req.body.unit,
    quantity: req.body.quantity,
    minStock: req.body.minStock || req.body.min_stock
  };

  db.query('INSERT INTO inventory SET ?', item, (err, resDb) => {
    if (err) {
      res.status(500).send({
        message: err.message || "Some error occurred while creating the Inventory item."
      });
    } else {
      res.send(item);
    }
  });
};

// Update an Inventory item
exports.update = (req, res) => {
  if (!req.body) {
    res.status(400).send({ message: "Content can not be empty!" });
    return;
  }

  // Handle camelCase to snake_case mapping if needed, or assume frontend sends correct keys
  // For simplicity, we just update specific fields
  const updates = {};
  if (req.body.name) updates.name = req.body.name;
  if (req.body.unit) updates.unit = req.body.unit;
  if (req.body.quantity !== undefined) updates.quantity = req.body.quantity;
  if (req.body.minStock !== undefined) updates.minStock = req.body.minStock;
  if (req.body.min_stock !== undefined) updates.minStock = req.body.min_stock;

  db.query(
    'UPDATE inventory SET ? WHERE id = ?',
    [updates, req.params.id],
    (err, resDb) => {
      if (err) {
        res.status(500).send({
          message: "Error updating Inventory with id " + req.params.id
        });
      } else {
        res.send({ message: "Inventory was updated successfully!" });
      }
    }
  );
};

// Delete an Inventory item
exports.delete = (req, res) => {
  db.query('DELETE FROM inventory WHERE id = ?', [req.params.id], (err, resDb) => {
    if (err) {
      res.status(500).send({
        message: "Could not delete Inventory with id " + req.params.id
      });
    } else {
      res.send({ message: "Inventory was deleted successfully!" });
    }
  });
};
