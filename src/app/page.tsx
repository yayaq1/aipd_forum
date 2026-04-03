import Link from "next/link";
import { getLatestIdeas } from "@/lib/data/ideas";
import { IdeaCard } from "@/components/idea-card";

export default async function HomePage() {
  const ideas = await getLatestIdeas(6);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <section className="space-y-6 text-center sm:text-left">
        <p className="text-sm font-medium uppercase tracking-widest text-amber-700 dark:text-amber-400">
          For students shipping something real
        </p>
        <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Share your startup idea.
          <span className="text-foreground/70"> Find collaborators.</span>
        </h1>
        <p className="max-w-2xl text-lg text-foreground/75">
          Post a short public pitch, tag what you need, and let builders, designers,
          and operators raise their hands—without DMs turning into spam.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
          <Link
            href="/submit"
            className="rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-medium text-white shadow hover:bg-amber-500 dark:bg-amber-500 dark:hover:bg-amber-400"
           >
            Post an idea
          </Link>
          <Link
            href="/ideas"
            className="rounded-xl border border-foreground/20 px-5 py-2.5 text-sm font-medium hover:border-foreground/40"
          >
            Browse all
          </Link>
        </div>
      </section>

      <section className="mt-16 space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold">Latest ideas</h2>
          <Link href="/ideas" className="text-sm text-amber-700 hover:underline dark:text-amber-400">
            See all
          </Link>
        </div>
        {ideas.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-foreground/20 px-4 py-10 text-center text-foreground/65">
            No ideas yet.{" "}
            <Link href="/submit" className="text-amber-700 underline dark:text-amber-400">
              Be the first
            </Link>
            .
          </p>
        ) : (
          <ul className="space-y-4">
            {ideas.map((idea) => (
              <li key={idea.id}>
                <IdeaCard idea={idea} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
