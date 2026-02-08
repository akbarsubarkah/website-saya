const db = require('../config/db');

exports.findAll = (req, res) => {
    db.query('SELECT * FROM orders', (err, results) => {
        if (err) res.status(500).send({ message: err.message });
        else {
            const data = results.map(row => ({
                ...row,
                items: typeof row.items === 'string' ? JSON.parse(row.items) : row.items
            }));
            res.send(data);
        }
    });
};

exports.create = (req, res) => {
    const item = {
        ...req.body,
        id: req.body.id || 'ord_' + Date.now(),
        items: JSON.stringify(req.body.items || [])
    };
    db.query('INSERT INTO orders SET ?', item, (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send({ ...item, items: JSON.parse(item.items) });
    });
};

exports.update = (req, res) => {
    const updates = { ...req.body };
    if (updates.items) updates.items = JSON.stringify(updates.items);
    db.query('UPDATE orders SET ? WHERE id = ?', [updates, req.params.id], (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send({ message: "Updated successfully" });
    });
};

exports.updateStatus = (req, res) => {
    const { status } = req.body;
    db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id], (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send({ message: "Status updated" });
    });
};

exports.updateDelivery = (req, res) => {
    const { deliveryStatus } = req.body;
    db.query('UPDATE orders SET deliveryStatus = ? WHERE id = ?', [deliveryStatus, req.params.id], (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send({ message: "Delivery Status updated" });
    });
};

exports.delete = (req, res) => {
    db.query('DELETE FROM orders WHERE id = ?', [req.params.id], (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send({ message: "Deleted successfully" });
    });
};
