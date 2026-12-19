import "dotenv/config";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../app.js";
import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { Task } from "../models/Task.js";
import { User } from "../models/User.js";

const hasMongoUri = Boolean(
  process.env.MONGODB_URI && process.env.MONGODB_URI.trim() !== ""
);

function formatOffsetDate(offsetDays) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

describe("TaskMate MongoDB Integration Tests", { skip: !hasMongoUri }, () => {
  const app = createApp();
  const marker = `${Date.now()}`;
  const userAEmail = `test_a_${marker}@example.com`;
  const userBEmail = `test_b_${marker}@example.com`;
  const testPassword = "TestPassword123!";
  let userAToken = "";
  let userBToken = "";
  const createdUserIds = [];
  const createdTaskIds = [];

  before(async () => {
    await connectDatabase();
  });

  after(async () => {
    if (createdTaskIds.length > 0) {
      await Task.deleteMany({ _id: { $in: createdTaskIds } });
    }
    if (createdUserIds.length > 0) {
      await User.deleteMany({ _id: { $in: createdUserIds } });
    }
    await disconnectDatabase();
  });

  it("GET /api/health reports connected when MongoDB is active", async () => {
    const res = await request(app).get("/api/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.database, "connected");
  });

  it("POST /api/auth/signup registers users and blocks duplicate email with 409", async () => {
    const resA = await request(app).post("/api/auth/signup").send({
      name: "Test Student A",
      email: userAEmail,
      password: testPassword,
    });
    assert.equal(resA.status, 201);
    assert.ok(resA.body.data.token);
    assert.equal(resA.body.data.user.password, undefined);
    userAToken = resA.body.data.token;
    createdUserIds.push(resA.body.data.user.id);

    const dupRes = await request(app).post("/api/auth/signup").send({
      name: "Duplicate",
      email: userAEmail,
      password: testPassword,
    });
    assert.equal(dupRes.status, 409);

    const resB = await request(app).post("/api/auth/signup").send({
      name: "Test Student B",
      email: userBEmail,
      password: testPassword,
    });
    assert.equal(resB.status, 201);
    userBToken = resB.body.data.token;
    createdUserIds.push(resB.body.data.user.id);
  });

  it("POST /api/auth/login validates credentials and rejects wrong password with 401", async () => {
    const badRes = await request(app).post("/api/auth/login").send({
      email: userAEmail,
      password: "WrongPassword!",
    });
    assert.equal(badRes.status, 401);

    const okRes = await request(app).post("/api/auth/login").send({
      email: userAEmail,
      password: testPassword,
    });
    assert.equal(okRes.status, 200);
    assert.ok(okRes.body.data.token);
    assert.equal(okRes.body.data.user.password, undefined);
    userAToken = okRes.body.data.token;
  });

  it("GET /api/auth/me returns the authenticated user profile", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${userAToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.user.email, userAEmail);
  });

  it("POST /api/tasks creates tasks scoped to the logged-in user in 'tasks' collection", async () => {
    assert.equal(Task.collection.name, "tasks");

    const upcomingRes = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${userAToken}`)
      .send({
        title: `DBMS Lab ${marker}`,
        description: "Complete normalization exercises",
        priority: "High",
        dueDate: formatOffsetDate(3),
      });

    assert.equal(upcomingRes.status, 201);
    assert.equal(upcomingRes.body.data.status, "Pending");
    assert.equal(upcomingRes.body.data.isOverdue, false);
    createdTaskIds.push(upcomingRes.body.data._id);

    const overdueRes = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${userAToken}`)
      .send({
        title: `OS Notes ${marker}`,
        description: "Revise deadlock avoidance",
        priority: "Medium",
        dueDate: formatOffsetDate(-2),
      });

    assert.equal(overdueRes.status, 201);
    assert.equal(overdueRes.body.data.isOverdue, true);
    createdTaskIds.push(overdueRes.body.data._id);
  });

  it("prevents User B from reading, updating, or deleting User A's tasks", async () => {
    const taskId = createdTaskIds[0];

    const listB = await request(app)
      .get("/api/tasks")
      .set("Authorization", `Bearer ${userBToken}`);
    assert.equal(listB.status, 200);
    assert.equal(listB.body.count, 0);

    const getB = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set("Authorization", `Bearer ${userBToken}`);
    assert.equal(getB.status, 404);

    const putB = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set("Authorization", `Bearer ${userBToken}`)
      .send({ title: "Hijacked" });
    assert.equal(putB.status, 404);

    const delB = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set("Authorization", `Bearer ${userBToken}`);
    assert.equal(delB.status, 404);
  });

  it("GET /api/tasks supports search, priority, and overdue filtering", async () => {
    const searchRes = await request(app)
      .get(`/api/tasks?search=DBMS Lab ${marker}`)
      .set("Authorization", `Bearer ${userAToken}`);
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.count, 1);

    const priorityRes = await request(app)
      .get(`/api/tasks?search=${marker}&priority=Medium`)
      .set("Authorization", `Bearer ${userAToken}`);
    assert.equal(priorityRes.status, 200);
    assert.equal(priorityRes.body.count, 1);

    const overdueRes = await request(app)
      .get(`/api/tasks?search=${marker}&overdue=true`)
      .set("Authorization", `Bearer ${userAToken}`);
    assert.equal(overdueRes.status, 200);
    assert.equal(overdueRes.body.count, 1);
  });

  it("PUT /api/tasks/:id updates an existing task", async () => {
    const id = createdTaskIds[0];
    const res = await request(app)
      .put(`/api/tasks/${id}`)
      .set("Authorization", `Bearer ${userAToken}`)
      .send({
        title: `DBMS Lab Updated ${marker}`,
        priority: "Low",
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.title, `DBMS Lab Updated ${marker}`);
    assert.equal(res.body.data.priority, "Low");
  });

  it("PATCH /api/tasks/:id/status toggles completion state", async () => {
    const id = createdTaskIds[0];
    const doneRes = await request(app)
      .patch(`/api/tasks/${id}/status`)
      .set("Authorization", `Bearer ${userAToken}`)
      .send({ status: "Completed" });
    assert.equal(doneRes.status, 200);
    assert.equal(doneRes.body.data.status, "Completed");

    const pendingRes = await request(app)
      .patch(`/api/tasks/${id}/status`)
      .set("Authorization", `Bearer ${userAToken}`)
      .send({ status: "Pending" });
    assert.equal(pendingRes.status, 200);
    assert.equal(pendingRes.body.data.status, "Pending");
  });

  it("GET /api/tasks/stats returns aggregated metrics scoped to user", async () => {
    const res = await request(app)
      .get("/api/tasks/stats")
      .set("Authorization", `Bearer ${userAToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.total, 2);
    assert.equal(res.body.data.overdue, 1);
    assert.ok(res.body.data.byPriority);
    assert.ok(Array.isArray(res.body.data.byTitle));
  });

  it("DELETE /api/tasks/:id deletes a task and returns 404 on subsequent lookup", async () => {
    const id = createdTaskIds.pop();
    const delRes = await request(app)
      .delete(`/api/tasks/${id}`)
      .set("Authorization", `Bearer ${userAToken}`);
    assert.equal(delRes.status, 200);

    const checkRes = await request(app)
      .get(`/api/tasks/${id}`)
      .set("Authorization", `Bearer ${userAToken}`);
    assert.equal(checkRes.status, 404);
  });
});
