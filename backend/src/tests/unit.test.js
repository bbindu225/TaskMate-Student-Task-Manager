import { describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../app.js";
import {
  getStartOfTodayUTC,
  parseDueDate,
  isTaskOverdue,
  escapeRegex,
} from "../utils/dateUtils.js";
import {
  validateObjectId,
  validateCreateTask,
  validateUpdateTask,
  validateStatusToggle,
} from "../middleware/validateTask.js";

process.env.JWT_SECRET = process.env.JWT_SECRET || "unit-test-jwt-secret";
const app = createApp();

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe("Date & Regex Utilities", () => {
  it("parses valid YYYY-MM-DD dates into midnight UTC", () => {
    const parsed = parseDueDate("2026-12-25");
    assert.ok(parsed instanceof Date);
    assert.equal(parsed.toISOString(), "2026-12-25T00:00:00.000Z");
  });

  it("rejects rolled-over invalid calendar dates like 2026-02-31", () => {
    assert.equal(parseDueDate("2026-02-31"), null);
    assert.equal(parseDueDate("not-a-date"), null);
    assert.equal(parseDueDate(""), null);
    assert.equal(parseDueDate(null), null);
  });

  it("detects overdue tasks accurately relative to today", () => {
    const today = getStartOfTodayUTC();
    const yesterday = new Date(today.getTime() - 86_400_000);
    const tomorrow = new Date(today.getTime() + 86_400_000);

    assert.equal(isTaskOverdue({ status: "Pending", dueDate: yesterday }, today), true);
    assert.equal(isTaskOverdue({ status: "Pending", dueDate: today }, today), false);
    assert.equal(isTaskOverdue({ status: "Pending", dueDate: tomorrow }, today), false);
    assert.equal(isTaskOverdue({ status: "Completed", dueDate: yesterday }, today), false);
  });

  it("escapes regex metacharacters safely in search terms", () => {
    assert.equal(escapeRegex("C++ (Lab 1)?"), "C\\+\\+ \\(Lab 1\\)\\?");
  });
});

describe("Task Validation Middleware", () => {
  it("validateCreateTask rejects empty title, bad priority, and bad date", () => {
    const req = { body: { title: "   ", priority: "Urgent", dueDate: "bad" } };
    const res = createMockRes();
    let nextCalled = false;

    validateCreateTask(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 400);
    assert.ok(res.body.errors.title);
    assert.ok(res.body.errors.priority);
    assert.ok(res.body.errors.dueDate);
  });

  it("validateObjectId rejects invalid ObjectId", () => {
    const req = { params: { id: "not-a-valid-id" } };
    const res = createMockRes();
    validateObjectId(req, res, () => {
      assert.fail("next() should not be called for invalid ObjectId");
    });
    assert.equal(res.statusCode, 400);
  });

  it("validateUpdateTask rejects empty body", () => {
    const req = { body: {} };
    const res = createMockRes();
    validateUpdateTask(req, res, () => {
      assert.fail("next() should not be called for empty body");
    });
    assert.equal(res.statusCode, 400);
  });

  it("validateStatusToggle rejects invalid status", () => {
    const req = { body: { status: "Archived" } };
    const res = createMockRes();
    validateStatusToggle(req, res, () => {
      assert.fail("next() should not be called for invalid status");
    });
    assert.equal(res.statusCode, 400);
  });
});

describe("API Auth, Validation & Error Handling (No DB Required)", () => {
  it("GET / returns API metadata", async () => {
    const res = await request(app).get("/");
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.name, "TaskMate API");
  });

  it("GET /api/health reports degraded state when MongoDB is disconnected", async () => {
    const res = await request(app).get("/api/health");
    assert.equal(res.status, 503);
    assert.equal(res.body.database, "disconnected");
  });

  it("GET /api/unknown-route returns 404 JSON", async () => {
    const res = await request(app).get("/api/unknown-route");
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });

  it("POST /api/auth/signup validates name, email, and password", async () => {
    const res = await request(app).post("/api/auth/signup").send({
      name: "A",
      email: "invalid-email",
      password: "123",
    });

    assert.equal(res.status, 400);
    assert.ok(res.body.errors.name);
    assert.ok(res.body.errors.email);
    assert.ok(res.body.errors.password);
  });

  it("POST /api/auth/login validates email and password presence", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "bad",
      password: "",
    });

    assert.equal(res.status, 400);
    assert.ok(res.body.errors.email);
    assert.ok(res.body.errors.password);
  });

  it("GET /api/auth/me rejects missing token with 401", async () => {
    const res = await request(app).get("/api/auth/me");
    assert.equal(res.status, 401);
  });

  it("GET /api/tasks rejects unauthenticated requests with 401", async () => {
    const res = await request(app).get("/api/tasks");
    assert.equal(res.status, 401);
  });

  it("GET /api/tasks rejects invalid JWT with 401", async () => {
    const res = await request(app)
      .get("/api/tasks")
      .set("Authorization", "Bearer invalid.jwt.token");
    assert.equal(res.status, 401);
  });

  it("POST /api/auth/login rejects malformed JSON with 400", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send('{"email": "broken');

    assert.equal(res.status, 400);
    assert.match(res.body.message, /JSON/i);
  });
});
