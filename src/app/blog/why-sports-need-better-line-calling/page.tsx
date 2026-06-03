import Link from "next/link";

const sections = [
  {
    heading: "The argument we all know",
    paragraphs: [
      "Every recreational player has been there. The rally is fast, the point matters, and the ball lands close enough to the line that everyone sees something different. One player calls it out, another is sure it clipped the edge, and suddenly the match stops feeling like a match.",
      "What should be a quick decision turns into a debate. The energy drops, trust gets tested, and the fun of playing gets replaced by the awkwardness of defending your call. Even when everyone means well, close calls can leave a little tension behind.",
    ],
  },
  {
    heading: "Why it matters more than you think",
    paragraphs: [
      "Unresolved disputes do more than decide a single point. They change how players feel about the game and about each other. A friendly match can start to feel competitive in the wrong way when people feel they have to argue just to be treated fairly.",
      "Over time, that can make people less excited to play. The best recreational sport communities are built on trust, rhythm, and shared enjoyment. Better line calling protects those things by keeping the focus on the rally, not the argument after it.",
    ],
  },
  {
    heading: "What professional sports got right",
    paragraphs: [
      "Professional sports solved this problem by adding neutral systems around the game. Technologies like Hawk-Eye, instant replay, and trained officiating teams give elite players a shared source of truth when the human eye is not enough.",
      "The important part is not just accuracy. It is confidence. Players can accept a decision more easily when it comes from a consistent system instead of from the person on the other side of the net.",
    ],
  },
  {
    heading: "Bringing it to every court",
    paragraphs: [
      "For years, that kind of fairness was only available at the highest levels because it required expensive cameras, trained operators, and venue infrastructure. But phones are now powerful enough to bring smarter tools to everyday courts.",
      "Technology can make recreational matches smoother without making them less human. When close calls are handled quickly and fairly, players can get back to what they came for: better rallies, better games, and a lot less arguing.",
    ],
  },
];

export default function BlogPostPage() {
  return (
    <main className="min-h-screen bg-navy px-4 py-24 text-white">
      <article className="mx-auto max-w-[720px]">
        <Link
          href="/blog"
          className="text-sm font-semibold text-accent transition-colors hover:text-white"
        >
          Back to Blog
        </Link>

        <header className="mt-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-muted">
            May 2026 · 4 min read
          </p>
          <h1 className="mt-4 font-heading text-4xl font-extrabold leading-tight text-white md:text-5xl">
            Why recreational sports need better line calling
          </h1>
        </header>

        <div className="mt-12 space-y-12 text-[17px] leading-[1.8] text-muted">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-heading text-2xl font-bold text-white">
                {section.heading}
              </h2>
              <div className="mt-5 space-y-5">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>
    </main>
  );
}
