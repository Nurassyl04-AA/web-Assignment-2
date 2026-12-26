const express = require('express');
const tasksController = require('../controllers/tasks.controller');
const validateResource = require('../middleware/validate');

const router = express.Router();

router
  .route('/')
  .get(tasksController.getAll)
  .post(validateResource, tasksController.create)
  .all((req, res) => {
    res.set('Allow', 'GET, POST').status(405).json({
      error: { status: 405, message: 'Method not allowed' }
    });
  });

router
  .route('/:id')
  .get(tasksController.getById)
  .put(validateResource, tasksController.replace)
  .patch(validateResource, tasksController.update)
  .delete(tasksController.remove)
  .all((req, res) => {
    res.set('Allow', 'GET, PUT, PATCH, DELETE').status(405).json({
      error: { status: 405, message: 'Method not allowed' }
    });
  });

module.exports = router;
