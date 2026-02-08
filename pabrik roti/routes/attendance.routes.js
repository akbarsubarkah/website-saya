module.exports = app => {
    const attendance = require('../controllers/attendance.controller.js');
    const router = require('express').Router();

    router.get('/', attendance.findAll);
    router.post('/', attendance.create);
    router.delete('/:id', attendance.delete);

    app.use('/api/attendance', router);
};
