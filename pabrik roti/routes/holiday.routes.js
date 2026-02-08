module.exports = app => {
    const holidays = require('../controllers/holiday.controller.js');
    const router = require('express').Router();

    router.get('/', holidays.findAll);
    router.post('/', holidays.create);
    router.delete('/:id', holidays.delete);

    app.use('/api/holidays', router);
};
