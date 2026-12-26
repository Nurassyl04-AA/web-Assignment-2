const express = require('express');
const tasksRoutes = require('./routes/tasks.routes');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Middleware order is important: request ID -> logger -> body parser -> routes.
app.use(requestId);
app.use(logger);
app.use(express.json({ limit: '100kb' }));

app
  .route('/')
  .get((req, res) => {
    res.status(200).json({
      name: 'Assignment 2 - Tasks API',
      version: '1.0.0',
      resource: 'tasks',
      endpoints: {
        list: 'GET /api/tasks',
        filter: 'GET /api/tasks?completed=true|false',
        getOne: 'GET /api/tasks/:id',
        create: 'POST /api/tasks',
        replace: 'PUT /api/tasks/:id',
        update: 'PATCH /api/tasks/:id',
        delete: 'DELETE /api/tasks/:id'
      }
    });
  })
  .all((req, res) => {
    res.set('Allow', 'GET').status(405).json({
      error: { status: 405, message: 'Method not allowed' }
    });
  });

app.use('/api/tasks', tasksRoutes);

// These two handlers must stay after all routes.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
