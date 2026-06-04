import Link from "next/link";
import BackButton from "@/components/ui/BackButton";

export default function TermsPage() {
  return (
    <article className="page-enter mx-auto max-w-[720px] px-4 py-12">
      <BackButton href="/" label="Home" />
      <h1 className="font-heading mb-2 text-4xl font-bold text-white">
        Terms &amp; Conditions
      </h1>
      <p className="mb-10 text-sm text-muted">Last updated: May 2026</p>

      <div className="prose prose-invert max-w-none space-y-8 leading-relaxed text-white/90">
        <section>
          <h2 className="font-heading mb-3 text-2xl font-bold text-white">
            1. Acceptance of Terms
          </h2>
          <p className="text-muted">
            By accessing or using SpotR (spotr.app), you agree to be bound
            by these Terms &amp; Conditions. If you do not agree, please do not use
            the service. We may update these terms from time to time; continued use
            after changes constitutes acceptance.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-2xl font-bold text-white">
            2. Description of Service
          </h2>
          <p className="text-muted">
            SpotR is a web-based sports scoring and line-call assistance
            platform for court sports including pickleball, tennis, badminton, and
            padel. Features include match room creation, live score tracking, OUT
            event detection, and match summaries. Some features require a registered
            account; guests may join existing matches with a room code.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-2xl font-bold text-white">
            3. User Accounts
          </h2>
          <p className="text-muted">
            You must provide accurate information when registering. You are
            responsible for maintaining the confidentiality of your password and
            for all activity under your account. Notify us immediately at{" "}
            <a href="mailto:hello@spotr.app" className="text-accent underline">
              hello@spotr.app
            </a>{" "}
            if you suspect unauthorized access.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-2xl font-bold text-white">
            4. Acceptable Use
          </h2>
          <p className="mb-3 text-muted">You agree not to:</p>
          <ul className="list-disc space-y-2 pl-6 text-muted">
            <li>Use the service for any unlawful purpose</li>
            <li>Manipulate scores, match data, or OUT events to cheat other players</li>
            <li>Harass, abuse, or impersonate other users</li>
            <li>Attempt to disrupt or reverse-engineer the platform</li>
            <li>Scrape or bulk-collect data from the service without permission</li>
          </ul>
          <p className="mt-4 text-muted">
            We reserve the right to suspend or terminate accounts that violate
            these rules.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-2xl font-bold text-white">
            5. Accuracy of Line Calls
          </h2>
          <p className="text-muted">
            SpotR assists with OUT detection but does not guarantee 100%
            accuracy. Match outcomes and line calls should be confirmed by players
            on court. SpotR is not liable for disputes arising from scoring
            or line-call decisions during matches.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-2xl font-bold text-white">
            6. Limitation of Liability
          </h2>
          <p className="text-muted">
            To the maximum extent permitted by law, SpotR and its operators
            shall not be liable for any indirect, incidental, special, or
            consequential damages arising from your use of the service. The service
            is provided &quot;as is&quot; without warranties of any kind, express or
            implied.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-2xl font-bold text-white">
            7. Intellectual Property
          </h2>
          <p className="text-muted">
            The SpotR name, logo, and platform design are owned by SpotR.
            You may not copy, modify, or distribute our branding without written
            permission.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-2xl font-bold text-white">
            8. Governing Law
          </h2>
          <p className="text-muted">
            These Terms are governed by the laws of India. Any disputes shall be
            subject to the exclusive jurisdiction of the courts in Gujarat, India.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-2xl font-bold text-white">
            9. Contact
          </h2>
          <p className="text-muted">
            Questions about these Terms? Email{" "}
            <a href="mailto:hello@spotr.app" className="text-accent underline">
              hello@spotr.app
            </a>
            . See also our{" "}
            <Link href="/privacy" className="text-accent underline">
              Privacy Policy
            </Link>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
