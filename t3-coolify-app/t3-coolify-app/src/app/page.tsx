import { Guestbook } from "~/components/guestbook";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col gap-8 px-6 py-16">
      <header className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-emerald-400">
          Next.js · tRPC · Prisma · Postgres
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Guestbook</h1>
        <p className="text-sm text-neutral-400">
          A tiny end-to-end demo. Every message is written to Postgres through a
          type-safe tRPC call.
        </p>
      </header>
      <Guestbook />
    </main>
  );
}
