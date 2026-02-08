const inventoryController = require('../controllers/inventory.controller');

module.exports = app => {
  const router = require('express').Router();

  // Retrieve all Inventory items
  router.get('/', inventoryController.findAll);

  // Create a new Inventory item
  router.post('/', inventoryController.create);

  // Update an Inventory item
  router.put('/:id', inventoryController.update);

  // Delete an Inventory item
  router.delete('/:id', inventoryController.delete);

  app.use('/api/inventory', router);
};
