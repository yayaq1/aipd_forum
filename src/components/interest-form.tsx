"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { submitInterest } from "@/app/actions/interests";

function SendButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-xl bg-foreground px-5 py-2.5 text-sm font-medium text-background hover:opacity-90 disabled:opacity-60"
    >
      {pending ? "Sending…" : "Share interest"}
    </button>
  );
}

export function InterestForm({ ideaId }: { ideaId: string }) {
  const [state, formAction] = useActionState(submitInterest, null);

  return (
    <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.02] p-5">
      <h2 className="text-base font-semibold">Offer to collaborate</h2>
      <p className="mt-1 text-sm text-foreground/70">
        Your contact info is stored privately. Others only see your role and a short message snippet.
      </p>

      {state?.ok ? (
        <p className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-800 dark:text-emerald-200">
          Thanks — the founder will see your note alongside other interested collaborators.
        </p>
      ) : (
        <form action={formAction} className="mt-4 space-y-4">
          <input type="hidden" name="idea_id" value={ideaId} />
          <input type="text" name="company" tabIndex={-1} className="hidden" autoComplete="off" aria-hidden />

          {state && !state.ok ? (
            <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
              {state.error}
            </p>
          ) : null}

          <div className="space-y-1">
            <label htmlFor="role" className="text-sm font-medium">
              Your role or superpower
            </label>
            <input
              id="role"
              name="role"
              required
              maxLength={120}
              className="w-full rounded-lg border border-foreground/15 bg-background px-3 py-2 text-sm outline-none ring-amber-500/30 focus:ring-2"
              placeholder="Designer, ML engineer, campus ambassador…"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="message" className="text-sm font-medium">
              Message
            </label>
            <textarea
              id="message"
              name="message"
              required
              maxLength={1000}
              rows={4}
              className="w-full rounded-lg border border-foreground/15 bg-background px-3 py-2 text-sm outline-none ring-amber-500/30 focus:ring-2"
              placeholder="What you’d contribute, hours per week, relevant links…"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="contact" className="text-sm font-medium">
              Contact (private, optional)
            </label>
            <input
              id="contact"
              name="contact"
              maxLength={300}
              className="w-full rounded-lg border border-foreground/15 bg-background px-3 py-2 text-sm outline-none ring-amber-500/30 focus:ring-2"
              placeholder="Email or handle — not shown on the public page"
            />
          </div>

          <SendButton />
        </form>
      )}
    </div>
  );
}
