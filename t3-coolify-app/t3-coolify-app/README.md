# T3-style app on Coolify

A minimal but real **Next.js 15 + tRPC v11 + Prisma 6 + Tailwind** app, set up to
deploy on Coolify as **three separate resources**:

```
┌─────────────────────┐        ┌──────────────────────┐        ┌─────────────────────┐
│  Postgres            │        │  Migrator (Docker)   │        │  App (Docker)       │
│  you create manually │◀──────▶│  Dockerfile.migrate  │        │  Dockerfile         │
│  no public domain    │  push  │  `prisma db push`    │        │  app.your-domain    │
│  host: postgresql-…  │ schema │  runs then exits     │        │  reads/writes DB    │
└─────────────────────┘        └──────────────────────┘        └─────────────────────┘
        ▲                                                                  │
        └──────────────────── internal Docker network ────────────────────┘
                       (same Coolify project = same network)
```

- **Postgres** — you create it by hand in Coolify. No domain. It only talks on the internal network.
- **Migrator** — a tiny container whose only job is to push `prisma/schema.prisma` into Postgres, then exit. Built from `Dockerfile.migrate`. No domain needed.
- **App** — the actual T3 app, built from `Dockerfile`, with its own public domain.

The app and the migrator both connect to Postgres using the **same internal `DATABASE_URL`**.

---

## What's in here

```
Dockerfile            # builds + runs the app (standalone Next.js)
Dockerfile.migrate    # the "push schema to DB" container
prisma/schema.prisma  # one example model: Message
src/server/api/...    # tRPC router + context
src/trpc/react.tsx    # client-side tRPC provider
src/app/...           # Next.js App Router pages + the /api/trpc handler
.env.example          # the env vars you'll paste into Coolify
```

---

## 1. Create the Postgres database (manually, in Coolify)

1. In your project: **+ New Resource → Databases → PostgreSQL**.
2. Leave the defaults, click **Start**. Coolify generates the password for you.
3. Open the resource page and copy the **Internal connection string**. It looks like:

   ```
   postgresql://postgres:GENERATED_PASSWORD@postgresql-h0g0g8c00s4w:5432/postgres
   ```

   The host (`postgresql-h0g0g8c00s4w`) is the container name — you can't guess it,
   so copy it exactly. Use the **internal** string (not the public one); traffic stays
   on the Docker network and the DB is never exposed to the internet.

> Put the Postgres resource, the migrator, and the app **in the same Coolify project**.
> That's what places them on the same Docker network so the internal hostname resolves.
> (If the app can't reach the DB, this shared-network/same-project detail is the usual cause.)

---

## 2. Push your code to Git

Coolify deploys from a Git repo. Create one and push this folder:

```bash
git init && git add . && git commit -m "init"
git remote add origin <your-repo-url>
git push -u origin main
```

---

## 3. Deploy the migrator (pushes the schema into the DB)

1. **+ New Resource → Application → (your Git repo)**.
2. Build pack: **Dockerfile**, and set the Dockerfile path to **`Dockerfile.migrate`**.
3. Environment variables (Coolify → the resource → *Environment Variables*):

   ```
   DATABASE_URL=postgresql://postgres:GENERATED_PASSWORD@postgresql-xxxx:5432/postgres
   ```

4. Deploy. The container runs `prisma db push`, syncs the `Message` table into Postgres,
   and exits.

`db push` is idempotent and non-destructive on changes that don't drop data, so it's
safe to **re-deploy the migrator any time you change `schema.prisma`**.

> Note: a one-shot container that exits may get restarted by Coolify's restart policy.
> That's harmless here (it just pushes the same schema again), but if you want it to run
> exactly once, deploy it as a **Scheduled / One-time task**, or trigger it manually on
> each schema change.

---

## 4. Deploy the app (its own domain)

1. **+ New Resource → Application → (the same Git repo)**.
2. Build pack: **Dockerfile** (default path `Dockerfile`).
3. Set the **Domain** to whatever you want, e.g. `app.your-domain.com`.
4. Environment variables — same DB string, plus the port:

   ```
   DATABASE_URL=postgresql://postgres:GENERATED_PASSWORD@postgresql-xxxx:5432/postgres
   NODE_ENV=production
   PORT=3000
   ```

   Make sure the app's exposed port in Coolify is **3000** (matches the Dockerfile).
5. Deploy. Visit your domain — you should see the guestbook, backed by Postgres.

The app's Dockerfile sets `SKIP_ENV_VALIDATION=1` **only during the build** (there's no
DB at build time). At runtime, real env vars are validated by `src/env.js`.

---

## Local development

```bash
cp .env.example .env          # put a real DATABASE_URL in it
npm install
npm run db:push               # create tables locally
npm run dev                   # http://localhost:3000
```

To connect locally to the Coolify Postgres, enable **"Publicly Accessible"** on the DB
resource (temporarily) and use the external connection string, or use an SSH tunnel.

---

## Moving from `db push` to real migrations (recommended for production)

`db push` is great to get started, but it has no history. When you're ready:

```bash
npm run db:push -- --force-reset   # only locally, if needed
npx prisma migrate dev --name init # creates prisma/migrations/, commit these
```

Then change the migrator's command in `Dockerfile.migrate` from:

```dockerfile
CMD ["npx", "prisma", "db", "push", "--skip-generate"]
```
to:
```dockerfile
CMD ["npx", "prisma", "migrate", "deploy"]
```

`migrate deploy` applies your committed migration files in order and never guesses.

## Alternative: run migrations from the app instead of a separate container

If you'd rather not maintain a separate migrator, add an entrypoint to `Dockerfile`
that runs `npx prisma migrate deploy && node server.js` on startup. Keeping them
separate (as set up here) gives you a clean split: the app never needs DB write
privileges for schema changes, and you control exactly when the schema is touched.
