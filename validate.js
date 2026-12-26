const tasksModel = require('../models/tasks.model');

function validateResource(req, res, next) {
  const errors = req.method === 'PUT'
    ? tasksModel.validatePut(req.body)
    : tasksModel.validateTask(req.body, { partial: req.method === 'PATCH' });

  if (errors.length > 0) {
    return res.status(400).json({
      error: {
        status: 400,
        message: 'Validation failed',
        details: errors
      }
    });
  }

  req.validatedBody = req.body;
  return next();
}

module.exports = validateResource;
