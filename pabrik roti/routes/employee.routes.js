const employeeController = require('../controllers/employee.controller');

module.exports = app => {
  const router = require('express').Router();

  router.get('/', employeeController.findAll);
  router.post('/', employeeController.create);
  router.put('/:id', employeeController.update);
  router.delete('/:id', employeeController.delete);

  app.use('/api/employees', router);
};
