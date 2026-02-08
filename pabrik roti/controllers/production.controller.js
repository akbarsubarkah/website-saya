const db = require('../config/db');

exports.findAll = (req, res) => {
    db.query('SELECT * FROM production', (err, results) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send(results);
    });
};

exports.create = (req, res) => {
    const item = {
        id: req.body.id || 'prod_run_' + Date.now(),
        date: req.body.date,
        productId: req.body.productId,
        quantity: req.body.quantity,
        status: req.body.status || 'Planned'
    };
    db.query('INSERT INTO production SET ?', item, (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send(item);
    });
};

exports.updateStatus = (req, res) => {
    const { status } = req.body;
    db.query('UPDATE production SET status = ? WHERE id = ?', [status, req.params.id], (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send({ message: "Status updated" });
    });
};

exports.delete = (req, res) => {
    db.query('DELETE FROM production WHERE id = ?', [req.params.id], (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send({ message: "Deleted successfully" });
    });
};
