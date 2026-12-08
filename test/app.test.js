const request = require("supertest");

const app = require("../src/app");

describe("Task API", () => {
  test("GET /health returns the service status", async () => {
    const response = await request(app).get("/health");

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual({
      status: "ok",
    });
  });

  test("GET /tasks returns the available tasks", async () => {
    const response = await request(app).get("/tasks");

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  test("GET /tasks/:id returns 404 for an unknown task", async () => {
    const response = await request(app).get("/tasks/999");

    expect(response.statusCode).toBe(404);
    expect(response.body).toEqual({
      error: "Task not found",
    });
  });

  test("POST /tasks creates a task", async () => {
    const response = await request(app).post("/tasks").send({
      title: "Build a reusable skill",
    });

    expect(response.statusCode).toBe(201);
    expect(response.body).toMatchObject({
      title: "Build a reusable skill",
      completed: false,
    });
  });

  describe("POST /tasks validation", () => {
    test("trims the surrounding whitespace of the title", async () => {
      const response = await request(app).post("/tasks").send({
        title: "  Padded title  ",
      });

      expect(response.statusCode).toBe(201);
      expect(response.body.title).toBe("Padded title");
    });

    test("accepts a title with the maximum allowed length", async () => {
      const title = "a".repeat(200);

      const response = await request(app).post("/tasks").send({ title });

      expect(response.statusCode).toBe(201);
      expect(response.body.title).toBe(title);
    });

    test("returns 400 when the request has no body", async () => {
      const response = await request(app).post("/tasks");

      expect(response.statusCode).toBe(400);
      expect(response.body).toEqual({
        error: "A task title is required",
      });
    });

    test.each([
      ["a missing field", {}],
      ["an empty string", { title: "" }],
      ["only whitespace", { title: "   " }],
      ["null", { title: null }],
      ["a number", { title: 42 }],
      ["a boolean", { title: true }],
      ["an array", { title: ["task"] }],
      ["an object", { title: { text: "task" } }],
    ])("returns 400 when the title is %s", async (_description, body) => {
      const response = await request(app).post("/tasks").send(body);

      expect(response.statusCode).toBe(400);
      expect(response.body).toEqual({
        error: "A task title is required",
      });
    });

    test("returns 400 when the title exceeds the maximum length", async () => {
      const response = await request(app)
        .post("/tasks")
        .send({ title: "a".repeat(201) });

      expect(response.statusCode).toBe(400);
      expect(response.body).toEqual({
        error: "The task title must be at most 200 characters",
      });
    });

    test("returns 400 as JSON when the body is not valid JSON", async () => {
      const response = await request(app)
        .post("/tasks")
        .set("Content-Type", "application/json")
        .send('{"title": ');

      expect(response.statusCode).toBe(400);
      expect(response.type).toBe("application/json");
      expect(response.body).toEqual({
        error: "The request body must be valid JSON",
      });
    });

    test("does not create a task when the request is rejected", async () => {
      const before = await request(app).get("/tasks/count");

      await request(app).post("/tasks").send({ title: "   " });
      await request(app)
        .post("/tasks")
        .send({ title: "a".repeat(201) });
      const after = await request(app).get("/tasks/count");

      expect(after.body).toEqual(before.body);
    });
  });

  describe("GET /tasks/count", () => {
    test("returns the number of available tasks", async () => {
      const tasksResponse = await request(app).get("/tasks");
      const response = await request(app).get("/tasks/count");

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        count: tasksResponse.body.length,
      });
    });

    test("reflects a newly created task", async () => {
      const before = await request(app).get("/tasks/count");

      await request(app).post("/tasks").send({
        title: "Count the tasks",
      });

      const after = await request(app).get("/tasks/count");

      expect(after.statusCode).toBe(200);
      expect(after.body).toEqual({
        count: before.body.count + 1,
      });
    });

    test("does not count a task rejected by validation", async () => {
      const before = await request(app).get("/tasks/count");

      const rejected = await request(app).post("/tasks").send({
        title: "",
      });

      const after = await request(app).get("/tasks/count");

      expect(rejected.statusCode).toBe(400);
      expect(rejected.body).toEqual({
        error: "A task title is required",
      });
      expect(after.statusCode).toBe(200);
      expect(after.body).toEqual(before.body);
    });
  });

  describe("DELETE /tasks", () => {
    test("deletes every task and reports how many were removed", async () => {
      await request(app).post("/tasks").send({
        title: "Task to delete",
      });
      const before = await request(app).get("/tasks/count");

      const response = await request(app).delete("/tasks");
      const tasksAfter = await request(app).get("/tasks");
      const countAfter = await request(app).get("/tasks/count");

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        deleted: before.body.count,
      });
      expect(tasksAfter.body).toEqual([]);
      expect(countAfter.body).toEqual({
        count: 0,
      });
    });

    test("returns zero deleted tasks when there are none", async () => {
      await request(app).delete("/tasks");

      const response = await request(app).delete("/tasks");

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        deleted: 0,
      });
    });

    test("allows creating tasks again after deleting them all", async () => {
      await request(app).delete("/tasks");

      const created = await request(app).post("/tasks").send({
        title: "Task after deletion",
      });
      const found = await request(app).get(`/tasks/${created.body.id}`);

      expect(created.statusCode).toBe(201);
      expect(found.statusCode).toBe(200);
      expect(found.body.title).toBe("Task after deletion");
    });

    test("makes a deleted task return 404", async () => {
      const created = await request(app).post("/tasks").send({
        title: "Task to lose",
      });

      await request(app).delete("/tasks");
      const response = await request(app).get(`/tasks/${created.body.id}`);

      expect(response.statusCode).toBe(404);
      expect(response.body).toEqual({
        error: "Task not found",
      });
    });
  });

  describe("PATCH /tasks/:id/completed", () => {
    async function createTaskForTest() {
      const response = await request(app).post("/tasks").send({
        title: "Task to complete",
      });

      return response.body;
    }

    test("marks a task as completed", async () => {
      const task = await createTaskForTest();

      const response = await request(app)
        .patch(`/tasks/${task.id}/completed`)
        .send({ completed: true });

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        id: task.id,
        title: "Task to complete",
        completed: true,
      });
    });

    test("marks a completed task as pending again", async () => {
      const task = await createTaskForTest();

      await request(app)
        .patch(`/tasks/${task.id}/completed`)
        .send({ completed: true });
      const response = await request(app)
        .patch(`/tasks/${task.id}/completed`)
        .send({ completed: false });

      expect(response.statusCode).toBe(200);
      expect(response.body.completed).toBe(false);
    });

    test("persists the new status for later reads", async () => {
      const task = await createTaskForTest();

      await request(app)
        .patch(`/tasks/${task.id}/completed`)
        .send({ completed: true });
      const response = await request(app).get(`/tasks/${task.id}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.completed).toBe(true);
    });

    test("returns 404 for an unknown task", async () => {
      const response = await request(app)
        .patch("/tasks/999999/completed")
        .send({ completed: true });

      expect(response.statusCode).toBe(404);
      expect(response.body).toEqual({
        error: "Task not found",
      });
    });

    test.each(["abc", "0", "-1", "1.5"])(
      "returns 400 for the invalid task id %s",
      async (invalidId) => {
        const response = await request(app)
          .patch(`/tasks/${invalidId}/completed`)
          .send({ completed: true });

        expect(response.statusCode).toBe(400);
        expect(response.body).toEqual({
          error: "The task id must be a positive integer",
        });
      },
    );

    test("returns 400 when the request has no body", async () => {
      const task = await createTaskForTest();

      const response = await request(app).patch(`/tasks/${task.id}/completed`);

      expect(response.statusCode).toBe(400);
      expect(response.body).toEqual({
        error: "A boolean completed value is required",
      });
    });

    test.each([
      ["a string", { completed: "true" }],
      ["a number", { completed: 1 }],
      ["null", { completed: null }],
      ["a missing field", {}],
    ])("returns 400 when completed is %s", async (_description, body) => {
      const task = await createTaskForTest();

      const response = await request(app)
        .patch(`/tasks/${task.id}/completed`)
        .send(body);

      expect(response.statusCode).toBe(400);
      expect(response.body).toEqual({
        error: "A boolean completed value is required",
      });
    });

    test("does not change the task when the body is invalid", async () => {
      const task = await createTaskForTest();

      await request(app)
        .patch(`/tasks/${task.id}/completed`)
        .send({ completed: "yes" });
      const response = await request(app).get(`/tasks/${task.id}`);

      expect(response.body.completed).toBe(false);
    });
  });
});
