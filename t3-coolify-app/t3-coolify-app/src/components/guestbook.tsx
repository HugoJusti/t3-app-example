"use client";

import { useState } from "react";
import { api } from "~/trpc/react";

export function Guestbook() {
  const [name, setName] = useState("");
  const [body, setBody] = useState("");

  const utils = api.useUtils();
  const messages = api.message.list.useQuery();
  const create = api.message.create.useMutation({
    onSuccess: async () => {
      setBody("");
      await utils.message.list.invalidate();
    },
  });

  return (
    <div className="space-y-6">
      <div className="space-y-3 rounded-xl border border-neutral-800 bg-neutral-900/50 p-4">
        <input
          className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
          placeholder="Your name"
          value={name}
          maxLength={50}
          onChange={(e) => setName(e.target.value)}
        />
        <textarea
          className="w-full resize-none rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
          placeholder="Leave a message"
          rows={2}
          value={body}
          maxLength={280}
          onChange={(e) => setBody(e.target.value)}
        />
        <button
          className="rounded-md bg-emerald-500 px-4 py-2 text-sm font-medium text-neutral-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={create.isPending || !name.trim() || !body.trim()}
          onClick={() => create.mutate({ name: name.trim(), body: body.trim() })}
        >
          {create.isPending ? "Posting…" : "Post message"}
        </button>
        {create.error ? (
          <p className="text-sm text-red-400">{create.error.message}</p>
        ) : null}
      </div>

      <ul className="space-y-3">
        {messages.isLoading ? (
          <li className="text-sm text-neutral-500">Loading…</li>
        ) : messages.data && messages.data.length > 0 ? (
          messages.data.map((m) => (
            <li
              key={m.id}
              className="rounded-lg border border-neutral-800 bg-neutral-900/40 p-3"
            >
              <p className="text-sm">{m.body}</p>
              <p className="mt-1 text-xs text-neutral-500">
                {m.name} · {new Date(m.createdAt).toLocaleString()}
              </p>
            </li>
          ))
        ) : (
          <li className="text-sm text-neutral-500">
            No messages yet. Be the first.
          </li>
        )}
      </ul>
    </div>
  );
}
