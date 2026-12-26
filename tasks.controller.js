const tasksModel = require('../models/tasks.model');

async function getAll(req, res) {
  const tasks = await tasksModel.getAll(req.query.completed);
  res.status(200).json({
    count: tasks.length,
    data: tasks
  });
}

async function getById(req, res) {
  const task = await tasksModel.findById(req.params.id);

  if (!task) {
    return res.status(404).json({
      error: { status: 404, message: 'Task not found' }
    });
  }

  return res.status(200).json({ data: task });
}

async function create(req, res) {
  const task = await tasksModel.create(req.validatedBody);
  res.location(`${req.baseUrl}/${task.id}`);
  res.status(201).json({ data: task });
}

async function replace(req, res) {
  const task = await tasksModel.replace(req.params.id, req.validatedBody);

  if (!task) {
    return res.status(404).json({
      error: { status: 404, message: 'Task not found' }
    });
  }

  return res.status(200).json({ data: task });
}

async function update(req, res) {
  const task = await tasksModel.update(req.params.id, req.validatedBody);

  if (!task) {
    return res.status(404).json({
      error: { status: 404, message: 'Task not found' }
    });
  }

  return res.status(200).json({ data: task });
}

async function remove(req, res) {
  const wasDeleted = await tasksModel.remove(req.params.id);

  if (!wasDeleted) {
    return res.status(404).json({
      error: { status: 404, message: 'Task not found' }
    });
  }

  return res.status(204).send();
}

module.exports = {
  getAll,
  getById,
  create,
  replace,
  update,
  remove
};
