const tasks = [
  {
    id: 1,
    title: "Configure Claude Code",
    completed: false,
  },
  {
    id: 2,
    title: "Create project rules",
    completed: true,
  },
];

function getAllTasks() {
  return tasks;
}

function getTaskCount() {
  return tasks.length;
}

function getTaskById(id) {
  return tasks.find((task) => task.id === id);
}

function createTask(title) {
  const task = {
    id: tasks.length + 1,
    title,
    completed: false,
  };

  tasks.push(task);
  return task;
}

function updateTaskCompleted(id, completed) {
  const task = getTaskById(id);

  if (task) {
    task.completed = completed;
  }

  return task;
}

function deleteAllTasks() {
  const deletedCount = tasks.length;

  tasks.length = 0;

  return deletedCount;
}

module.exports = {
  createTask,
  deleteAllTasks,
  getAllTasks,
  getTaskById,
  getTaskCount,
  updateTaskCompleted,
};
