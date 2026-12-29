# AksiMudah

Repository for AksiMudah.com, a [Next.js](https://nextjs.org) app backed by MySQL on [Aiven](https://aiven.io). The schema covers campaigns, team members, contributions, proofs, reviews and leader qualifications.

The project has two parts, each on its own branch:

| Part | Branch | Env file |
|---|---|---|
| Frontend (Next.js) | `main` | `.env.local` |
| Backend (API server) | `backend` | `.env` |

Setup order: **1. Database → 2. Backend → 3. Frontend**.

## Prerequisites

- Node.js (a current LTS release) and npm
- The `mysql` command-line client
- Accounts for Aiven, Cloudinary and Midtrans (Sandbox)

## 1. Aiven database setup

The table definitions are in `database/schema.sql` on the `backend` branch. Clone that branch first (step 2) so you have the file, and run these commands from the `backend` folder, with `ca.pem` placed there. Do not commit `ca.pem`.

1. In the Aiven Console, create a **MySQL** service and wait until it is **Running**.
2. From the service's **Overview** page, note the host, port, user (usually `avnadmin`) and password, and download the **CA certificate** (`ca.pem`).
3. Create the database:

```bash
mysql --host=HOST --port=PORT --user=avnadmin -p --ssl-mode=VERIFY_CA --ssl-ca=ca.pem defaultdb -e "CREATE DATABASE aksimudah_db;"
```

4. Import the tables from the `backend` folder.

> **Warning:** `database/schema.sql` drops existing tables with the same names. Run it only on a new or disposable database.

```bash
mysql --host=HOST --port=PORT --user=avnadmin -p --ssl-mode=VERIFY_CA --ssl-ca=ca.pem aksimudah_db -e "source database/schema.sql"
```

5. Check the result. `SHOW TABLES;` should list 8 tables.

The schema contains no data. Add rows to `categories` before creating a campaign, because each campaign requires one:

```sql
INSERT INTO categories (name) VALUES ('Education'), ('Health'), ('Disaster Relief');
```

(These names are examples.)

## 2. Backend setup (`backend` branch)

```bash
git clone -b backend https://github.com/ARK110110/AksiMudah.git backend
cd backend
npm install
```

Create `.env`:

```env
PORT=5000

DB_HOST=your-service.aivencloud.com
DB_PORT=12345
DB_USER=avnadmin
DB_PASSWORD=your-password
DB_NAME=aksimudah_db

JWT_SECRET=your-long-random-string

CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

MIDTRANS_SERVER_KEY=your-sandbox-server-key
MIDTRANS_CLIENT_KEY=your-sandbox-client-key
MIDTRANS_IS_PRODUCTION=false

CORS_ORIGIN=http://localhost:3000
```

Generate a `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Start the server with the script listed in `package.json` (usually `npm run dev` or `npm start`).

## 3. Frontend setup (`main` branch)

In a second terminal, outside the `backend` folder:

```bash
git clone https://github.com/ARK110110/AksiMudah.git frontend
cd frontend
npm install
```

Create `.env.local`:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your-upload-preset
MIDTRANS_SERVER_KEY=your-sandbox-server-key
```

- `NEXT_PUBLIC_API_BASE_URL` must use the backend's `PORT`. Add a path such as `/api` if the code expects one.
- Create the upload preset in your Cloudinary settings.
- `NEXT_PUBLIC_` values are visible in the browser. Never add that prefix to a secret such as `MIDTRANS_SERVER_KEY`.

```bash
npm run dev
```

Open http://localhost:3000.

## Making an admin account

Register through the app, then run:

```sql
UPDATE `user` SET role = 'admin' WHERE email = 'you@example.com';
```

## Security

Never commit `.env`, `.env.local`, database passwords or API keys.
