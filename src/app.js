const express = require("express");

const {
  createTask,
  deleteAllTasks,
  getAllTasks,
  getTaskById,
  getTaskCount,
  updateTaskCompleted,
} = require("./task-service");

const app = express();

app.use(express.json());

app.get("/health", (request, response) => {
  response.status(200).json({
    status: "ok",
  });
});

app.get("/tasks", (request, response) => {
  response.status(200).json(getAllTasks());
});

// Must be registered before "/tasks/:id", which would otherwise capture "count" as an id.
app.get("/tasks/count", (request, response) => {
  response.status(200).json({
    count: getTaskCount(),
  });
});

app.get("/tasks/:id", (request, response) => {
  const taskId = Number(request.params.id);
  const task = getTaskById(taskId);

  if (!task) {
    return response.status(404).json({
      error: "Task not found",
    });
  }

  return response.status(200).json(task);
});

app.post("/tasks", (request, response) => {
  const { title } = request.body;

  if (!title || typeof title !== "string") {
    return response.status(400).json({
      error: "A task title is required",
    });
  }

  const task = createTask(title.trim());

  return response.status(201).json(task);
});

app.patch("/tasks/:id/completed", (request, response) => {
  const taskId = Number(request.params.id);

  if (!Number.isInteger(taskId) || taskId < 1) {
    return response.status(400).json({
      error: "The task id must be a positive integer",
    });
  }

  if (!request.body || typeof request.body.completed !== "boolean") {
    return response.status(400).json({
      error: "A boolean completed value is required",
    });
  }

  const task = updateTaskCompleted(taskId, request.body.completed);

  if (!task) {
    return response.status(404).json({
      error: "Task not found",
    });
  }

  return response.status(200).json(task);
});

app.delete("/tasks", (request, response) => {
  response.status(200).json({
    deleted: deleteAllTasks(),
  });
});

module.exports = app;
