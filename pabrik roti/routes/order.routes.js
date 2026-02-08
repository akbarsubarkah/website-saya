module.exports = app => {
    const orders = require('../controllers/order.controller.js');
    const router = require('express').Router();

    router.get('/', orders.findAll);
    router.post('/', orders.create);
    router.put('/:id', orders.update);
    router.put('/:id/status', orders.updateStatus);
    router.put('/:id/delivery', orders.updateDelivery);
    router.delete('/:id', orders.delete);

    app.use('/api/orders', router);
};
