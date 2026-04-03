import Link from "next/link";

const links = [
  { href: "/ideas", label: "Browse ideas" },
  { href: "/submit", label: "Post an idea" },
];

export function SiteNav() {
  return (
    <header className="border-b border-foreground/10 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-foreground"
        >
          Campus <span className="text-amber-600 dark:text-amber-400">Start</span>
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-foreground/75 hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
