const db = require('../config/db');

exports.findAll = (req, res) => {
    db.query('SELECT * FROM finance ORDER BY date DESC', (err, results) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send(results);
    });
};

exports.create = (req, res) => {
    const item = {
        id: req.body.id || 'fin_' + Date.now(),
        date: req.body.date || new Date().toISOString().split('T')[0],
        type: req.body.type,
        amount: req.body.amount,
        description: req.body.description
    };
    db.query('INSERT INTO finance SET ?', item, (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send(item);
    });
};

exports.delete = (req, res) => {
    db.query('DELETE FROM finance WHERE id = ?', [req.params.id], (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send({ message: "Deleted successfully" });
    });
};
