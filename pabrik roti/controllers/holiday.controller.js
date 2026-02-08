const db = require('../config/db');

exports.findAll = (req, res) => {
    db.query('SELECT * FROM holidays ORDER BY date ASC', (err, results) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send(results);
    });
};

exports.create = (req, res) => {
    const item = {
        id: req.body.id || 'hol_' + Date.now(),
        date: req.body.date,
        name: req.body.name
    };
    db.query('INSERT INTO holidays SET ?', item, (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send(item);
    });
};

exports.delete = (req, res) => {
    db.query('DELETE FROM holidays WHERE id = ?', [req.params.id], (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send({ message: "Deleted successfully" });
    });
};
