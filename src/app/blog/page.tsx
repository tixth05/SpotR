import Link from "next/link";
import BackButton from "@/components/ui/BackButton";

export default function BlogPage() {
  return (
    <main className="page-enter min-h-screen bg-navy px-4 py-24 text-white">
      <section className="mx-auto max-w-5xl">
        <BackButton href="/" label="Home" />
        <div className="text-center">
          <h1 className="font-heading text-4xl font-extrabold md:text-6xl">
            SpotR Blog
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">
            Tips, updates and stories from the court.
          </p>
        </div>

        <div className="mx-auto mt-14 max-w-3xl rounded-2xl border border-border bg-card p-8">
          <div className="flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-wider text-muted">
            <span>May 2026</span>
            <span>4 min read</span>
          </div>
          <h2 className="mt-4 font-heading text-2xl font-bold text-white md:text-3xl">
            Why recreational sports need better line calling
          </h2>
          <p className="mt-4 text-base leading-7 text-muted">
            Every weekend player knows the feeling. A shot lands near the line
            and suddenly nobody agrees on whether it was in or out...
          </p>
          <Link
            href="/blog/why-sports-need-better-line-calling"
            className="mt-6 inline-flex text-sm font-semibold text-accent transition-colors hover:text-white"
          >
            Read more
          </Link>
        </div>
      </section>
    </main>
  );
}
