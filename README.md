# Vehicle Owner CRUD

CRUD web app built with Bun, Express.js, PostgreSQL, EJS, Tailwind CSS, Multer and Cloudflare R2.

The system manages two related tables:

- `owners`: `id_owner`, `name`, `image`
- `vehicles`: `id_vehicle`, `model`, `image`, `id_owner`

Owners and vehicles can store uploaded images in Cloudflare R2.

## Features

- List, create, edit and delete owners.
- List, create, edit and delete vehicles.
- Show the owner associated with each vehicle.
- Upload or replace owner and vehicle images in Cloudflare R2.
- Basic backend validation for required fields.
- Prevent owner deletion when related vehicles exist.
- Organized routes, controllers, views and middleware.

## Requirements

- Bun
- PostgreSQL

## Setup

Install dependencies:

```bash
bun install
```

Create the tables:

Use the included Bun script:

```bash
bun run db:setup
```

Create the environment file:

```bash
cp .env.example .env
```

Update `.env` with your PostgreSQL and Cloudflare R2 credentials.

Start the app:

```bash
bun run dev
```

Open:

```text
http://localhost:3000
```

## Environment Variables

```text
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=web_prueba02_db
DB_USER=postgres
DB_PASSWORD=
R2_ENDPOINT=https://account-id.r2.cloudflarestorage.com
R2_BUCKET=web-lab02
R2_PUBLIC_URL=https://pub-example.r2.dev
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
```

## Deployment Notes

For Render or Railway:

1. Create a PostgreSQL database in the hosting provider or an external provider.
2. Run `database/schema.sql` in that database.
3. Set the environment variables from `.env.example`.
4. Use `bun install` as the install command.
5. Use `bun src/server.js` as the start command.

Owner and vehicle images are stored in Cloudflare R2. The database stores the object key and the app builds public image URLs with `R2_PUBLIC_URL`.
