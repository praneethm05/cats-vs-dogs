const test = require("node:test");
const assert = require("node:assert");
const http = require("http");
const { handler } = require("../app");

function start() {
  return new Promise((resolve) => {
    const server = http.createServer(handler).listen(0, () => resolve(server));
  });
}

test("health returns ok", async () => {
  const server = await start();
  const res = await fetch(`http://localhost:${server.address().port}/health`);
  const body = await res.json();
  assert.strictEqual(res.status, 200);
  assert.strictEqual(body.status, "ok");
  server.close();
});

test("home page loads", async () => {
  const server = await start();
  const res = await fetch(`http://localhost:${server.address().port}/`);
  assert.strictEqual(res.status, 200);
  assert.ok((await res.text()).includes("Cats vs Dogs"));
  server.close();
});

test("voting adds a vote", async () => {
  const server = await start();
  const res = await fetch(`http://localhost:${server.address().port}/vote/cats`, { method: "POST" });
  const body = await res.json();
  assert.strictEqual(res.status, 200);
  assert.strictEqual(body.cats, 1);
  server.close();
});

test("unknown animal is rejected", async () => {
  const server = await start();
  const res = await fetch(`http://localhost:${server.address().port}/vote/fish`, { method: "POST" });
  assert.strictEqual(res.status, 400);
  server.close();
});

test("home page shows total votes", async () => {
  const server = await start();
  const res = await fetch(`http://localhost:${server.address().port}/`);
  assert.ok((await res.text()).includes("total votes"));
  server.close();
});
