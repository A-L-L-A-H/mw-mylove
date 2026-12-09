import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "M-Time Observatory",
  description:
    "Explainable time and crescent-visibility evaluation workspace pointers.",
  alternates: { canonical: "/mtime" },
};

const LAYERS = [
  {
    title: "Physical time",
    detail: "Clock and calendar reference values.",
  },
  {
    title: "Solar-lunar geometry",
    detail: "Ephemeris inputs and elongation estimates.",
  },
  {
    title: "Criteria profiles",
    detail: "Named evaluation thresholds as public reference data.",
  },
  {
    title: "Official authority",
    detail: "Human institutions remain authoritative for religious determination.",
  },
] as const;

export default function MTimePage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-3xl font-semibold">M-Time Observatory</h1>
      <p className="mt-4 text-base opacity-80">
        This workspace separates physical observation, calculation, and human
        authority. It does not issue religious rulings.
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {LAYERS.map((layer) => (
          <li key={layer.title} className="rounded-lg border p-5">
            <span className="text-lg font-medium">{layer.title}</span>
            <p className="mt-2 text-sm opacity-75">{layer.detail}</p>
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
