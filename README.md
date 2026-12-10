# Shop Hihi API

Express API for the Shop Hihi project. It continues to use Supabase
(PostgreSQL); the server-only Supabase secret must never be used in the client.

## Requirements and setup

- Node.js 22.9 or newer
- A Supabase project

1. In Supabase SQL Editor, run `database/schema.sql`, then `database/seed.sql`.
   The schema creates the five Shop Hihi tables and the RPC functions used for
   accent-insensitive product search and atomic order placement. Existing records
   are preserved.
2. Copy `.env.example` to `.env`.
3. Set `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. The legacy
   `SUPABASE_SERVICE_ROLE_KEY` is also accepted. Keep the secret only in this
   server's `.env`, never in the browser client.

Row Level Security is enabled on the tables. The API uses a server-side secret
key, which bypasses RLS; never expose that key to browsers.

## Run and test

```powershell
npm install
npm run dev
npm test
```

The API listens on `http://localhost:4000`. `GET /api/health` does not require
database credentials. Use the REST Client extension with `requests.http` to try
the database endpoints.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Health check |
| GET | `/api/categories` | List categories |
| GET | `/api/products` | Search/filter/sort/page products |
| GET | `/api/products/:id` | Read one product |
| POST | `/api/products` | Create a validated product (`201`) |
| PUT | `/api/products/:id` | Replace a validated product |
| DELETE | `/api/products/:id` | Delete a product (`204`) |
| POST | `/api/orders` | Place an order and decrement stock atomically (`201`) |
| GET | `/api/orders/:id` | Read an order |

Product listing accepts `keyword`, `categoryId`, `sort` (`newest`,
`price_asc`, or `price_desc`), `page`, and `limit` (1-50). Invalid input returns
`400` with field-level `errors`; missing records return `404`; insufficient
stock and products referenced by orders return `409`. Unexpected errors return
a generic `500` JSON response.
