import { z } from "zod";

const schema = z.object({
  // Postgres connection string. On Coolify, use the INTERNAL connection string
  // shown on the Postgres resource page, e.g.
  // postgresql://postgres:PASSWORD@postgresql-xxxxxxxx:5432/postgres
  DATABASE_URL: z.string().url(),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

// During the Docker image build there is no database, so skip validation:
//   ENV SKIP_ENV_VALIDATION=1
const skip =
  !!process.env.SKIP_ENV_VALIDATION ||
  process.env.npm_lifecycle_event === "lint";

let env;
if (skip) {
  env = {
    DATABASE_URL: process.env.DATABASE_URL,
    NODE_ENV: process.env.NODE_ENV ?? "development",
  };
} else {
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    console.error(
      "Invalid environment variables:",
      parsed.error.flatten().fieldErrors,
    );
    throw new Error("Invalid environment variables");
  }
  env = parsed.data;
}

export { env };
