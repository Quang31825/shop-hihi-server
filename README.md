# Shop Hihi API

Express REST API for the Shop Hihi project. Product and category data is stored in
Supabase PostgreSQL; the server-only Supabase key must never be used in the client.

## Requirements

- Node.js 22.9 or newer
- A Supabase project

## Supabase setup

1. In the Supabase Dashboard, open **SQL Editor**.
2. Run `database/schema.sql`, then run `database/seed.sql`.
3. Copy `.env.example` to `.env`.
4. Set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` from the project settings. A legacy
   `SUPABASE_SERVICE_ROLE_KEY` is also accepted. Keep either secret only in this
   server's `.env`; do not commit it or put it in the React client.

The schema creates the five lab tables: `categories`, `products`, `users`, `orders`,
and `order_items`. Row Level Security is enabled. The server uses a secret key, which
bypasses RLS; never expose that key to browsers. The seed contains the six current
Shop Hihi products and six additional lab examples. It can be run again without
duplicating those products.

## Run

```powershell
npm install
npm run dev
```

The API listens on `http://localhost:4000`. `GET /api/health` works without database
credentials; product endpoints require a configured Supabase project.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Health check |
| GET | `/api/products` | List products; optional `keyword` and `category` filters |
| GET | `/api/products/:id` | Read one product |
| POST | `/api/products` | Create a product (`201`) |
| PUT | `/api/products/:id` | Partially update a product, matching the lab example |
| PATCH | `/api/products/:id/stock` | Update only stock |
| DELETE | `/api/products/:id` | Delete a product (`204`) |
| GET | `/api/categories` | List category names |

Use the REST Client extension with `requests.http` to try the requests. Invalid
input returns `400`, missing records return `404`, and products referenced by an
order cannot be deleted.

The client project still reads its existing static JSON data. Connecting it to this
API can be done as a separate step after the Supabase project is configured.
