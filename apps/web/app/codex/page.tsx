import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Canon Codex",
  description:
    "Indexes of the MoonWitness corpus: chronicles, research, stewardship, and runtimes.",
  alternates: { canonical: "/codex" },
};

const DOORS = [
  {
    title: "Chronicles",
    href: "/worlds",
    detail: "Worlds and narratives in the public portal.",
  },
  {
    title: "Research",
    href: "/docs",
    detail: "Method, evidence, and corpus documentation.",
  },
  {
    title: "Stewardship",
    href: "/community",
    detail: "Human stewardship and participation.",
  },
  {
    title: "Runtimes",
    href: "/system-status",
    detail: "Live services and their status.",
  },
] as const;

export default function CodexPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-3xl font-semibold">Canon Codex</h1>
      <p className="mt-4 text-base opacity-80">
        Four entry points into the A-L-L-A-H portal. Records and research are
        served by the MoonWitness corpus engine.
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {DOORS.map((door) => (
          <li key={door.href} className="rounded-lg border p-5">
            <Link className="text-lg font-medium underline" href={door.href}>
              {door.title}
            </Link>
            <p className="mt-2 text-sm opacity-75">{door.detail}</p>
          </li>
        ))}
      </ul>
      <p className="mt-12 text-xs opacity-60">
        A-L-L-A-H (Accountable Life, Learning &amp; Action Hub), a human-directed
        project. Software does not pray, worship, reveal, or rule.
      </p>
    </main>
  );
}
