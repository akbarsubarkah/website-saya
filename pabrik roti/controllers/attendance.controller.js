const db = require('../config/db');

exports.findAll = (req, res) => {
    db.query('SELECT * FROM attendance ORDER BY date DESC', (err, results) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send(results);
    });
};

exports.create = (req, res) => {
    const item = {
        id: req.body.id || 'att_' + Date.now(),
        date: req.body.date,
        employeeId: req.body.employeeId,
        status: req.body.status,
        checkIn: req.body.checkIn,
        checkOut: req.body.checkOut
    };
    db.query('INSERT INTO attendance SET ?', item, (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send(item);
    });
};

exports.delete = (req, res) => {
    db.query('DELETE FROM attendance WHERE id = ?', [req.params.id], (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send({ message: "Deleted successfully" });
    });
};
