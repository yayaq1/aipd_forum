import Link from "next/link";
import { getIdeasPage } from "@/lib/data/ideas";
import { IdeaCard } from "@/components/idea-card";

type Props = {
  searchParams: Promise<{ page?: string; tag?: string }>;
};

export default async function IdeasPage({ searchParams }: Props) {
  const sp = await searchParams;
  const page = Number.parseInt(sp.page ?? "1", 10) || 1;
  const tag = sp.tag?.trim() || undefined;

  const { ideas, total, pageSize } = await getIdeasPage({ page, tag });
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const qs = (p: number, t?: string) => {
    const params = new URLSearchParams();
    if (p > 1) params.set("page", String(p));
    if (t) params.set("tag", t);
    const q = params.toString();
    return q ? `/ideas?${q}` : "/ideas";
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <header className="mb-8 space-y-2">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          All ideas
        </h1>
        <p className="text-foreground/70">
          {total} {total === 1 ? "idea" : "ideas"}
          {tag ? (
            <>
              {" "}
              tagged <span className="font-medium text-foreground">{tag}</span>
            </>
          ) : null}
        </p>
        {tag ? (
          <Link href="/ideas" className="text-sm text-amber-700 hover:underline dark:text-amber-400">
            Clear tag filter
          </Link>
        ) : null}
      </header>

      {ideas.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-foreground/20 px-4 py-12 text-center text-foreground/65">
          Nothing here yet.{" "}
          <Link href="/submit" className="text-amber-700 underline dark:text-amber-400">
            Post the first idea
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

      {totalPages > 1 ? (
        <nav
          className="mt-10 flex items-center justify-between gap-4 text-sm"
          aria-label="Pagination"
        >
          <span className="text-foreground/60">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link
                href={qs(page - 1, tag)}
                className="rounded-lg border border-foreground/20 px-3 py-1.5 hover:border-foreground/40"
              >
                Previous
              </Link>
            ) : (
              <span className="rounded-lg border border-transparent px-3 py-1.5 text-foreground/35">
                Previous
              </span>
            )}
            {page < totalPages ? (
              <Link
                href={qs(page + 1, tag)}
                className="rounded-lg border border-foreground/20 px-3 py-1.5 hover:border-foreground/40"
              >
                Next
              </Link>
            ) : (
              <span className="rounded-lg border border-transparent px-3 py-1.5 text-foreground/35">
                Next
              </span>
            )}
          </div>
        </nav>
      ) : null}
    </div>
  );
}