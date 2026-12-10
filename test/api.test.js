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

test("database routes report missing Supabase configuration as 503", async () => {
  const keys = [
    "SUPABASE_URL",
    "SUPABASE_SECRET_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
  ];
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

test("invalid product body returns field-level validation errors", async () => {
  const response = await fetch(`${baseUrl}/api/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "A", price: -5 }),
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.deepEqual(
    body.errors.map((error) => error.field),
    ["name", "price", "categoryId"],
  );
});

test("invalid product query returns errors for sort and page", async () => {
  const response = await fetch(`${baseUrl}/api/products?sort=abc&page=0`);
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.deepEqual(
    body.errors.map((error) => error.field),
    ["sort", "page"],
  );
});

test("invalid order body returns field-level validation errors", async () => {
  const response = await fetch(`${baseUrl}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customerName: "",
      phone: "123",
      address: "",
      items: [],
    }),
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.ok(body.errors.length >= 4);
});

test("product IDs are validated before database access", async () => {
  const response = await fetch(`${baseUrl}/api/products/not-an-id`);
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.errors[0].field, "id");
});
