const db = require('../config/db');

exports.findAll = (req, res) => {
    db.query('SELECT * FROM products', (err, results) => {
        if (err) res.status(500).send({ message: err.message });
        else {
            const data = results.map(row => ({
                ...row,
                recipe: typeof row.recipe === 'string' ? JSON.parse(row.recipe) : row.recipe
            }));
            res.send(data);
        }
    });
};

exports.create = (req, res) => {
    const item = {
        id: req.body.id || 'prod_' + Date.now(),
        name: req.body.name,
        price: req.body.price,
        stock: req.body.stock,
        yield: req.body.yield,
        recipe: JSON.stringify(req.body.recipe || [])
    };
    db.query('INSERT INTO products SET ?', item, (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send({ ...item, recipe: JSON.parse(item.recipe) });
    });
};

exports.update = (req, res) => {
    const updates = { ...req.body };
    if (updates.recipe) updates.recipe = JSON.stringify(updates.recipe);
    
    db.query('UPDATE products SET ? WHERE id = ?', [updates, req.params.id], (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send({ message: "Updated successfully" });
    });
};

exports.delete = (req, res) => {
    db.query('DELETE FROM products WHERE id = ?', [req.params.id], (err, result) => {
        if (err) res.status(500).send({ message: err.message });
        else res.send({ message: "Deleted successfully" });
    });
};
