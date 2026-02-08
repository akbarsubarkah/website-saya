module.exports = app => {
    const customers = require('../controllers/customer.controller.js');
    const router = require('express').Router();

    router.get('/', customers.findAll);
    router.post('/', customers.create);
    router.put('/:id', customers.update);
    router.delete('/:id', customers.delete);

    app.use('/api/customers', router);
};
