// Integration tests: start the real Express app (with an in-memory database)
// and send real HTTP requests to it. Run with: npm test
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";

// Must be set BEFORE the app is imported, so the database is created in memory
process.env.NODE_ENV = "test";
const { default: app } = await import("../app.js");

let server;
let baseUrl;

before(async () => {
  server = app.listen(0); // 0 = any free port
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://localhost:${server.address().port}/api`;
});

after(() => server.close());

const inDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
};

// Small helper: send a request and return { status, body }
async function call(method, path, { token, body } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(baseUrl + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

async function registerAndLogin(username) {
  await call("POST", "/users/register", { body: { username, password: "password123" } });
  const res = await call("POST", "/users/login", {
    body: { username, password: "password123" },
  });
  return res.body.token;
}

describe("users", () => {
  test("register does not send the password hash back", async () => {
    const res = await call("POST", "/users/register", {
      body: { username: "alice_reg", password: "password123" },
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.username, "alice_reg");
    assert.equal(res.body.password, undefined);
  });

  test("register rejects a taken username and a short password", async () => {
    const taken = await call("POST", "/users/register", {
      body: { username: "alice_reg", password: "password123" },
    });
    assert.equal(taken.status, 409);
    const short = await call("POST", "/users/register", {
      body: { username: "bob_short", password: "123" },
    });
    assert.equal(short.status, 400);
    assert.ok(short.body.errors.password);
  });

  test("login fails with a wrong password", async () => {
    const res = await call("POST", "/users/login", {
      body: { username: "alice_reg", password: "wrong-password" },
    });
    assert.equal(res.status, 401);
    assert.equal(res.body.token, undefined);
  });
});

describe("tasks require a valid login", () => {
  test("no token or a forged token gets 401", async () => {
    assert.equal((await call("GET", "/tasks")).status, 401);
    assert.equal((await call("GET", "/tasks", { token: "not.a.token" })).status, 401);
    assert.equal(
      (await call("PATCH", "/tasks/anything/status", { body: { status: "completed" } })).status,
      401
    );
  });
});

describe("task validation", () => {
  let token;
  before(async () => {
    token = await registerAndLogin("validator");
  });

  test("rejects invalid and past deadlines with a field error", async () => {
    for (const deadline of ["2026-02-30", "31/12/2026", "", inDays(-1)]) {
      const res = await call("POST", "/tasks", { token, body: { title: "T", deadline } });
      assert.equal(res.status, 400, `deadline "${deadline}" should be rejected`);
      assert.ok(res.body.errors.deadline);
    }
  });

  test("rejects a start date after the deadline", async () => {
    const res = await call("POST", "/tasks", {
      token,
      body: { title: "T", deadline: inDays(2), startDate: inDays(4) },
    });
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.startDate);
  });
});

describe("users can only access their own tasks", () => {
  let aliceToken;
  let bobToken;
  let aliceTask;

  before(async () => {
    aliceToken = await registerAndLogin("alice");
    bobToken = await registerAndLogin("bob");
    const res = await call("POST", "/tasks", {
      token: aliceToken,
      // userId in the body must be ignored - the owner comes from the token
      body: { title: "Alice's essay", deadline: inDays(5), userId: "someone-else" },
    });
    assert.equal(res.status, 201);
    aliceTask = res.body;
  });

  test("a new task belongs to the logged-in user", async () => {
    const list = await call("GET", "/tasks", { token: aliceToken });
    assert.deepEqual(
      list.body.map((t) => t.title),
      ["Alice's essay"]
    );
  });

  test("another user can't see it in their list", async () => {
    const list = await call("GET", "/tasks", { token: bobToken });
    assert.deepEqual(list.body, []);
  });

  test("another user can't read, edit, change status or delete it", async () => {
    const id = aliceTask._id;
    assert.equal((await call("GET", `/tasks/${id}`, { token: bobToken })).status, 404);
    assert.equal(
      (await call("PUT", `/tasks/${id}`, { token: bobToken, body: { title: "hacked" } })).status,
      404
    );
    assert.equal(
      (await call("PATCH", `/tasks/${id}/status`, {
        token: bobToken,
        body: { status: "completed" },
      })).status,
      404
    );
    assert.equal((await call("DELETE", `/tasks/${id}`, { token: bobToken })).status, 404);

    // ...and the task is unchanged
    const check = await call("GET", `/tasks/${id}`, { token: aliceToken });
    assert.equal(check.body.title, "Alice's essay");
    assert.equal(check.body.status, "not-started");
  });

  test("the owner can update and delete it", async () => {
    const id = aliceTask._id;
    const updated = await call("PATCH", `/tasks/${id}/status`, {
      token: aliceToken,
      body: { status: "completed" },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.status, "completed");
    assert.equal((await call("DELETE", `/tasks/${id}`, { token: aliceToken })).status, 200);
    assert.equal((await call("GET", `/tasks/${id}`, { token: aliceToken })).status, 404);
  });
});
