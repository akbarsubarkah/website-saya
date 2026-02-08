module.exports = app => {
    const production = require('../controllers/production.controller.js');
    const router = require('express').Router();

    router.get('/', production.findAll);
    router.post('/', production.create);
    router.put('/:id/status', production.updateStatus);
    router.delete('/:id', production.delete);

    app.use('/api/production', router);
};
