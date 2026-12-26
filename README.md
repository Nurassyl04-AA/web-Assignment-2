# Assignment 2 — Web Application Architecture with Express

**Student:** Adilbek Nurassyl  
**Group:** SE-2532  
**Last digit of Student ID:** `292524`  
**Assignment 1 variant:** `Assignment 1 variant: Tasks API (resource: tasks, filter: completed)`

> **Variant check before submission:** this working implementation currently uses the example resource `tasks`, with fields `title`, `description`, `completed`, and the filter `completed`. The Assignment 2 brief says these must match the student's Assignment 1 variant. The exact Assignment 1 variant table and API specification were not present in the available materials, so confirm this resource/schema/filter before submitting. If your variant is different, update the resource, model validation, sample JSON data, routes, Postman URLs and this README together.

## Requirements

- Node.js 22 or newer
- npm

Only Express 5 is used as a runtime package. Logging, request IDs, validation, 404 handling and centralized error handling are custom middleware written for this assignment.

## Install and run

```bash
npm install
npm start
```

For development with Node's watch mode:

```bash
npm run dev
```

The server starts at `http://localhost:3000` by default. Set `PORT` to use another port.

## Endpoints

| Method | Endpoint | Description | Success |
|---|---|---|---|
| GET | `/` | API information | 200 |
| GET | `/api/tasks` | List all tasks | 200 |
| GET | `/api/tasks?completed=true` | Filter by completion | 200 |
| GET | `/api/tasks/:id` | Get one task | 200 |
| POST | `/api/tasks` | Create a task | 201 + `Location` |
| PUT | `/api/tasks/:id` | Replace all task fields | 200 |
| PATCH | `/api/tasks/:id` | Update supplied task fields | 200 |
| DELETE | `/api/tasks/:id` | Delete a task | 204 |

Not-found responses use 404. Unsupported methods on known paths use 405 and an `Allow` header. Invalid request JSON and validation errors use 400. Unexpected server errors use a generic 500 response containing the request ID.

## Example request bodies

### POST `/api/tasks`

```json
{
  "title": "Prepare for the defense",
  "description": "Review MVC, routing and middleware.",
  "completed": false
}
```

### PUT `/api/tasks/:id`

PUT requires all three resource fields:

```json
{
  "title": "Prepare for the defense",
  "description": "Review all assignment requirements.",
  "completed": true
}
```

### PATCH `/api/tasks/:id`

PATCH accepts one or more fields:

```json
{
  "completed": true
}
```

## Architecture

Every request first passes through the request ID middleware, which creates a UUID and returns it in the `X-Request-Id` header, and then through the logger middleware. `express.json()` parses the JSON body before the request reaches the routes. The router maps the HTTP method and path to a controller, while the reusable validation middleware checks POST, PUT and PATCH data using rules defined in the model. The controller reads request parameters, calls the model and sends the JSON response; the model accesses `data/tasks.json` asynchronously with `fs/promises`. Unknown routes are handled by the 404 middleware, and the centralized four-argument error handler is registered last.

## What Express replaced from Assignment 1

1. Manual URL and HTTP method routing is replaced by `express.Router()` and route definitions.
2. Manual JSON request-body stream reading is replaced by `express.json()`.
3. Manually extracting route parameters and query parameters is replaced by `req.params` and `req.query`.
4. Manual response construction and status handling are simplified with `res.status()`, `res.json()` and `res.set()`.
5. Repeated request-processing steps can be organized as middleware and registered in a clear order.

## Postman

Import `postman/assignment2.postman_collection.json` into Postman. The collection uses `baseUrl` (default `http://localhost:3000`) and `taskId` variables. It includes each endpoint and five required error cases: invalid JSON, validation failure, record not found, unsupported method (405), and unknown path (404).

## Git commit plan

The assignment requires at least five meaningful commits spread across the work period. Make commits as you complete each stage rather than creating all of them at the end. Suggested stages:

```bash
git init
git add package.json .gitignore src/app.js src/server.js
git commit -m "Set up Express application and server"

git add src/routes src/controllers
git commit -m "Add task routes and controllers"

git add src/models data
git commit -m "Add JSON data model and validation rules"

git add src/middleware
git commit -m "Add custom request and error middleware"

git add postman README.md
git commit -m "Add Postman collection and project documentation"
```

## AI usage statement

ChatGPT was used to help draft the Express project structure, middleware, controllers, model and Postman collection. The student should review and understand the implementation and adapt the resource/schema to the exact Assignment 1 variant before the defense.
