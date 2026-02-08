module.exports = app => {
    const finance = require('../controllers/finance.controller.js');
    const router = require('express').Router();

    router.get('/', finance.findAll);
    router.post('/', finance.create);
    router.delete('/:id', finance.delete);

    app.use('/api/finance', router);
};
