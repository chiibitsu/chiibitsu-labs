import type { Metadata } from "next";
import Link from "next/link";
import { Mark } from "@/components/Mark";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  alternates: { canonical: "/research" },
  title: "Research · Chiibitsu Labs",
  description: "Case studies and tests from Chiibitsu Labs.",
};

export default function Research() {
  return (
    <div className="page">
      <Link href="/" className="brand" aria-label="Chiibitsu Labs, home">
        <Mark />
        <span className="wordmark">Chiibitsu Labs</span>
      </Link>
      <main className="audit">
        <h1>Research</h1>
        <p className="body">Case studies and tests from Chiibitsu Labs.</p>
        <p className="caption">5 Dec 2026</p>
        <h2>
          <Link href="/research/reviewer-test-v1">The Reviewer Test</Link>
        </h2>
        <p className="body">I gave several AI models the same broken rule from my own company and watched who noticed.</p>
        <Link href="/research/reviewer-test-v1" className="caption">Read the case study →</Link>
      </main>
      <SiteFooter left="Chiibitsu Labs · Based in Manila, working worldwide" middle="More human, by design" />
    </div>
  );
}
