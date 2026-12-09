import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Scriptures Study",
  description:
    "Comparative study workspace pointers served by the MoonWitness corpus engine.",
  alternates: { canonical: "/scriptures" },
};

const SOURCES = [
  { label: "Taurat", detail: "Primary text collection" },
  { label: "Zabur", detail: "Primary text collection" },
  { label: "Injīl", detail: "Primary text collection" },
  { label: "Al-Qur’ān", detail: "Primary text collection" },
] as const;

export default function ScripturesPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-3xl font-semibold">Scriptures Study</h1>
      <p className="mt-4 text-base opacity-80">
        Source collections are indexed by the corpus engine. This page provides
        navigational context only; it does not issue religious rulings.
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {SOURCES.map((source) => (
          <li key={source.label} className="rounded-lg border p-5">
            <span className="text-lg font-medium">{source.label}</span>
            <p className="mt-2 text-sm opacity-75">{source.detail}</p>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-sm">
        <Link className="underline" href="/docs">
          Read the corpus method and evidence policy
        </Link>
      </p>
      <p className="mt-12 text-xs opacity-60">
        A-L-L-A-H (Accountable Life, Learning &amp; Action Hub), a human-directed
        project. Software does not pray, worship, reveal, or rule.
      </p>
    </main>
  );
}
