import Link from "next/link";

export default function IdeaNotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="font-display text-2xl font-semibold">Idea not found</h1>
      <p className="mt-2 text-foreground/70">
        It may have been removed or the link is wrong.
      </p>
      <Link
        href="/ideas"
        className="mt-6 inline-block text-amber-700 underline dark:text-amber-400"
      >
        Browse ideas
      </Link>
    </div>
  );
}
