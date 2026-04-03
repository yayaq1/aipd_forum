import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getIdeaById, getPublicInterestSnippets } from "@/lib/data/ideas";
import { InterestForm } from "@/components/interest-form";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const idea = await getIdeaById(id);
  if (!idea) return { title: "Idea not found" };
  return {
    title: idea.title,
    description: idea.summary,
    openGraph: {
      title: idea.title,
      description: idea.summary,
      type: "article",
    },
  };
}

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("en", {
      dateStyle: "long",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default async function IdeaDetailPage({ params }: Props) {
  const { id } = await params;
  const idea = await getIdeaById(id);
  if (!idea) notFound();

  const { count, snippets } = await getPublicInterestSnippets(idea.id);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link
        href="/ideas"
        className="text-sm text-amber-700 hover:underline dark:text-amber-400"
      >
        ← All ideas
      </Link>

      <article className="mt-6 space-y-6">
        <header className="space-y-3">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {idea.title}
          </h1>
          <p className="text-lg text-foreground/80">{idea.summary}</p>
          <div className="flex flex-wrap items-center gap-2 text-sm text-foreground/55">
            <span>{formatDate(idea.created_at)}</span>
            {idea.tags?.map((t) => (
              <Link
                key={t}
                href={`/ideas?tag=${encodeURIComponent(t)}`}
                className="rounded-full bg-foreground/10 px-2 py-0.5 text-foreground/75 hover:bg-foreground/15"
              >
                {t}
              </Link>
            ))}
          </div>
        </header>

        <div className="prose prose-stone max-w-none dark:prose-invert">
          {idea.body.split(/\n{2,}/).map((para, i) => (
            <p key={i} className="whitespace-pre-wrap text-foreground/90">
              {para}
            </p>
          ))}
        </div>

        {idea.contact_hint ? (
          <section className="rounded-2xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm">
            <p className="font-medium text-amber-900 dark:text-amber-200">
              How to reach the poster
            </p>
            <p className="mt-1 text-foreground/85">{idea.contact_hint}</p>
          </section>
        ) : null}

        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold">
            Collaborators interested
            {count > 0 ? (
              <span className="ml-2 text-base font-normal text-foreground/60">
                ({count})
              </span>
            ) : null}
          </h2>
          {snippets.length === 0 ? (
            <p className="text-sm text-foreground/65">
              No public notes yet. Be the first to raise your hand.
            </p>
          ) : (
            <ul className="space-y-3">
              {snippets.map((s) => (
                <li
                  key={s.id}
                  className="rounded-xl border border-foreground/10 bg-foreground/[0.02] px-4 py-3"
                >
                  <p className="text-sm font-medium text-foreground">{s.role}</p>
                  <p className="mt-1 text-sm text-foreground/75">{s.message_snippet}</p>
                  <p className="mt-2 text-xs text-foreground/45">
                    {formatDate(s.created_at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <p className="text-xs text-foreground/50">
            Contact details stay private. Snippets may be truncated.
          </p>
        </section>

        <InterestForm ideaId={idea.id} />

        <p className="text-center text-xs text-foreground/45">
          <a
            href={`mailto:?subject=${encodeURIComponent("Report idea")}&body=${encodeURIComponent(`Idea id: ${idea.id}\n\nDescribe the issue:\n`)}`}
            className="underline"
          >
            Report this listing
          </a>{" "}
          if something looks off.
        </p>
      </article>
    </div>
  );
}
