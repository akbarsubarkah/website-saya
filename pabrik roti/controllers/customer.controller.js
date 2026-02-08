const db = require('../config/db');

exports.findAll = (req, res) => {
    db.query('SELECT * FROM customers', (err, results) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send(results);
    });
};

exports.create = (req, res) => {
    const item = {
        id: req.body.id || 'cust_' + Date.now(),
        name: req.body.name,
        phone: req.body.phone,
        address: req.body.address,
        notes: req.body.notes
    };
    db.query('INSERT INTO customers SET ?', item, (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send(item);
    });
};

exports.update = (req, res) => {
    const updates = { ...req.body };
    db.query('UPDATE customers SET ? WHERE id = ?', [updates, req.params.id], (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send({ message: "Updated successfully" });
    });
};

exports.delete = (req, res) => {
    db.query('DELETE FROM customers WHERE id = ?', [req.params.id], (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send({ message: "Deleted successfully" });
    });
};
