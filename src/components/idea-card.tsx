import Link from "next/link";
import type { IdeaRow } from "@/lib/types";

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("en", {
      dateStyle: "medium",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function IdeaCard({ idea }: { idea: IdeaRow }) {
  return (
    <article className="group rounded-2xl border border-foreground/10 bg-foreground/[0.02] p-5 transition hover:border-amber-500/40 hover:shadow-md dark:hover:shadow-amber-500/10">
      <div className="space-y-2">
        <Link href={`/ideas/${idea.id}`} className="block">
          <h2 className="text-lg font-semibold tracking-tight group-hover:text-amber-700 dark:group-hover:text-amber-300">
            {idea.title}
          </h2>
          <p className="mt-2 line-clamp-3 text-sm text-foreground/80">{idea.summary}</p>
        </Link>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {idea.tags?.map((t) => (
            <Link
              key={t}
              href={`/ideas?tag=${encodeURIComponent(t)}`}
              className="rounded-full bg-foreground/10 px-2 py-0.5 text-xs text-foreground/70 hover:bg-foreground/20"
            >
              {t}
            </Link>
          ))}
          <span className="ml-auto text-xs text-foreground/50">
            {formatDate(idea.created_at)}
          </span>
        </div>
      </div>
    </article>
  );
}
