const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const DATA_FILE = path.join(__dirname, '../../data/tasks.json');
const ALLOWED_FIELDS = new Set(['title', 'description', 'completed']);

async function readTasks() {
  const content = await fs.readFile(DATA_FILE, 'utf8');
  const tasks = JSON.parse(content);

  if (!Array.isArray(tasks)) {
    throw new Error('The tasks data file must contain a JSON array');
  }

  return tasks;
}

async function writeTasks(tasks) {
  await fs.writeFile(DATA_FILE, `${JSON.stringify(tasks, null, 2)}\n`, 'utf8');
}

// Validation rules belong to the model; middleware only calls this function.
function validateTask(input, { partial = false } = {}) {
  const errors = [];

  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return ['Request body must be a JSON object'];
  }

  const keys = Object.keys(input);
  if (keys.length === 0) {
    errors.push('Request body must contain at least one field');
  }

  for (const key of keys) {
    if (!ALLOWED_FIELDS.has(key)) {
      errors.push(`${key} is not an allowed field`);
    }
  }

  if (!partial && !Object.hasOwn(input, 'title')) {
    errors.push('title is required');
  }
  if (Object.hasOwn(input, 'title')) {
    if (typeof input.title !== 'string' || input.title.trim().length < 3) {
      errors.push('title must be a string with at least 3 characters');
    } else if (input.title.trim().length > 80) {
      errors.push('title must not exceed 80 characters');
    }
  }

  if (Object.hasOwn(input, 'description')) {
    if (typeof input.description !== 'string') {
      errors.push('description must be a string');
    } else if (input.description.length > 250) {
      errors.push('description must not exceed 250 characters');
    }
  }

  if (Object.hasOwn(input, 'completed') && typeof input.completed !== 'boolean') {
    errors.push('completed must be a boolean');
  }

  return errors;
}

function validatePut(input) {
  const errors = validateTask(input, { partial: false });
  for (const field of ['title', 'description', 'completed']) {
    if (!Object.hasOwn(input || {}, field)) {
      errors.push(`${field} is required for PUT`);
    }
  }
  return [...new Set(errors)];
}

async function getAll(completedFilter) {
  const tasks = await readTasks();

  if (completedFilter === undefined) {
    return tasks;
  }

  const normalized = String(completedFilter).toLowerCase();
  if (normalized !== 'true' && normalized !== 'false') {
    return tasks;
  }

  const completed = normalized === 'true';
  return tasks.filter((task) => task.completed === completed);
}

async function findById(id) {
  const tasks = await readTasks();
  return tasks.find((task) => String(task.id) === String(id)) || null;
}

async function create(input) {
  const tasks = await readTasks();
  const task = {
    id: randomUUID(),
    title: input.title.trim(),
    description: typeof input.description === 'string' ? input.description.trim() : '',
    completed: typeof input.completed === 'boolean' ? input.completed : false
  };

  tasks.push(task);
  await writeTasks(tasks);
  return task;
}

async function replace(id, input) {
  const tasks = await readTasks();
  const index = tasks.findIndex((task) => String(task.id) === String(id));

  if (index === -1) {
    return null;
  }

  const replacement = {
    id: tasks[index].id,
    title: input.title.trim(),
    description: input.description.trim(),
    completed: input.completed
  };

  tasks[index] = replacement;
  await writeTasks(tasks);
  return replacement;
}

async function update(id, input) {
  const tasks = await readTasks();
  const index = tasks.findIndex((task) => String(task.id) === String(id));

  if (index === -1) {
    return null;
  }

  const current = tasks[index];
  const updated = {
    ...current,
    ...(Object.hasOwn(input, 'title') ? { title: input.title.trim() } : {}),
    ...(Object.hasOwn(input, 'description') ? { description: input.description.trim() } : {}),
    ...(Object.hasOwn(input, 'completed') ? { completed: input.completed } : {})
  };

  tasks[index] = updated;
  await writeTasks(tasks);
  return updated;
}

async function remove(id) {
  const tasks = await readTasks();
  const remaining = tasks.filter((task) => String(task.id) !== String(id));

  if (remaining.length === tasks.length) {
    return false;
  }

  await writeTasks(remaining);
  return true;
}

module.exports = {
  validateTask,
  validatePut,
  getAll,
  findById,
  create,
  replace,
  update,
  remove
};
