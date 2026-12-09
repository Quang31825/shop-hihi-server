import assert from "node:assert/strict";
import { once } from "node:events";
import test, { after, before } from "node:test";
import app from "../src/app.js";

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server.close();
  await once(server, "close");
});

test("health endpoint returns an ISO timestamp", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.status, "ok");
  assert.ok(Number.isFinite(Date.parse(body.time)));
});

test("unknown paths return the lab 404 message", async () => {
  const response = await fetch(`${baseUrl}/api/xyz`);
  const body = await response.json();

  assert.equal(response.status, 404);
  assert.match(body.message, /GET \/api\/xyz/);
});

test("category endpoint is available at the lab route", async () => {
  const keys = ["SUPABASE_URL", "SUPABASE_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY"];
  const previous = new Map(keys.map((key) => [key, process.env[key]]));
  keys.forEach((key) => delete process.env[key]);

  try {
    const response = await fetch(`${baseUrl}/api/categories`);
    const body = await response.json();

    assert.equal(response.status, 503);
    assert.match(body.message, /SUPABASE_URL/);
  } finally {
    for (const [key, value] of previous) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  }
});

test("create rejects missing or invalid fields", async () => {
  const response = await fetch(`${baseUrl}/api/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "", price: -5 }),
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.match(body.message, /name|price|category/);
});

test("update rejects negative prices", async () => {
  const response = await fetch(`${baseUrl}/api/products/1`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ price: -1 }),
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.match(body.message, /price/);
});

test("stock patch accepts only a non-negative integer", async () => {
  const response = await fetch(`${baseUrl}/api/products/1/stock`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stock: -1 }),
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.match(body.message, /stock/);
});
