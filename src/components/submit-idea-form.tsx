"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { submitIdea, type IdeaActionState } from "@/app/actions/ideas";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-medium text-white shadow hover:bg-amber-500 disabled:opacity-60 dark:bg-amber-500 dark:hover:bg-amber-400"
    >
      {pending ? "Publishing…" : "Publish idea"}
    </button>
  );
}

export function SubmitIdeaForm() {
  const router = useRouter();
  const [state, formAction] = useActionState(
    async (prev: IdeaActionState | null, formData: FormData) => {
      const result = await submitIdea(prev, formData);
      if (result.ok && result.id !== "00000000-0000-0000-0000-000000000000") {
        router.push(`/ideas/${result.id}`);
        router.refresh();
      }
      return result;
    },
    null,
  );

  return (
    <form action={formAction} className="mx-auto max-w-xl space-y-5">
      <input type="text" name="website" tabIndex={-1} className="hidden" autoComplete="off" aria-hidden />

      {state && !state.ok ? (
        <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {state.error}
        </p>
      ) : null}

      <div className="space-y-1">
        <label htmlFor="title" className="text-sm font-medium">
          Title
        </label>
        <input
          id="title"
          name="title"
          required
          maxLength={200}
          className="w-full rounded-lg border border-foreground/15 bg-background px-3 py-2 text-sm outline-none ring-amber-500/30 focus:ring-2"
          placeholder="What are you building?"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="summary" className="text-sm font-medium">
          One-line summary
        </label>
        <textarea
          id="summary"
          name="summary"
          required
          maxLength={500}
          rows={2}
          className="w-full rounded-lg border border-foreground/15 bg-background px-3 py-2 text-sm outline-none ring-amber-500/30 focus:ring-2"
          placeholder="Pitch it in a sentence or two."
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="body" className="text-sm font-medium">
          Full pitch
        </label>
        <textarea
          id="body"
          name="body"
          required
          maxLength={8000}
          rows={10}
          className="w-full rounded-lg border border-foreground/15 bg-background px-3 py-2 text-sm outline-none ring-amber-500/30 focus:ring-2"
          placeholder="Problem, audience, what you need from collaborators…"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="tags" className="text-sm font-medium">
          Tags (comma-separated)
        </label>
        <input
          id="tags"
          name="tags"
          className="w-full rounded-lg border border-foreground/15 bg-background px-3 py-2 text-sm outline-none ring-amber-500/30 focus:ring-2"
          placeholder="climate, design, api, b2b"
        />
        <p className="text-xs text-foreground/55">
          Lowercase words and hyphens only, e.g. <code>student-housing</code>
        </p>
      </div>

      <div className="space-y-1">
        <label htmlFor="contact_hint" className="text-sm font-medium">
          How can people reach you? (optional)
        </label>
        <input
          id="contact_hint"
          name="contact_hint"
          maxLength={300}
          className="w-full rounded-lg border border-foreground/15 bg-background px-3 py-2 text-sm outline-none ring-amber-500/30 focus:ring-2"
          placeholder="School email, Discord handle, “DM @you on X”…"
        />
      </div>

      <SubmitButton />
    </form>
  );
}
