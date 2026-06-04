import Link from "next/link";
import BackButton from "@/components/ui/BackButton";

export default function PrivacyPage() {
  return (
    <article className="page-enter mx-auto max-w-[720px] px-4 py-12">
      <BackButton href="/" label="Home" />
      <h1 className="font-heading mb-2 text-4xl font-bold text-white">
        Privacy Policy
      </h1>
      <p className="mb-10 text-sm text-muted">Last updated: May 2026</p>

      <div className="prose prose-invert max-w-none space-y-8 leading-relaxed text-white/90">
        <section>
          <h2 className="font-heading mb-3 text-2xl font-bold text-white">
            1. Introduction
          </h2>
          <p className="text-muted">
            SpotR (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) operates the
            spotr.app web application. This Privacy Policy explains how we
            collect, use, and protect your information when you use our service.
            By using SpotR, you agree to the practices described here.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-2xl font-bold text-white">
            2. What We Collect
          </h2>
          <p className="mb-3 text-muted">When you create an account, we collect:</p>
          <ul className="list-disc space-y-2 pl-6 text-muted">
            <li>Full name</li>
            <li>Email address</li>
            <li>Mobile number (10-digit Indian number)</li>
            <li>City of residence</li>
          </ul>
          <p className="mt-4 text-muted">
            When you use match features, we also store match data including room
            codes, sport type, scores, player names, OUT events, and timestamps.
            Guest users who join without an account may provide a nickname stored
            locally on their device.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-2xl font-bold text-white">
            3. How We Use Your Information
          </h2>
          <ul className="list-disc space-y-2 pl-6 text-muted">
            <li>To create and manage your account</li>
            <li>To host and sync live match rooms in real time</li>
            <li>To display your match statistics (matches played, wins, ELO rating)</li>
            <li>To send password reset emails when requested</li>
            <li>To improve our service and fix technical issues</li>
          </ul>
          <p className="mt-4 text-muted">
            We do not sell your personal data to third parties.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-2xl font-bold text-white">
            4. Firebase &amp; Google Services
          </h2>
          <p className="text-muted">
            SpotR uses Google Firebase for authentication, Realtime Database
            storage, and hosting infrastructure. Your data is processed according
            to{" "}
            <a
              href="https://firebase.google.com/support/privacy"
              className="text-accent underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google&apos;s Firebase Privacy Policy
            </a>
            . Firebase servers may be located outside India; Google applies
            appropriate safeguards for international data transfers.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-2xl font-bold text-white">
            5. Data Retention
          </h2>
          <p className="text-muted">
            We retain your account data for as long as your account is active. Match
            history is retained to power your dashboard statistics. You may request
            deletion of your account and associated data by contacting us at{" "}
            <a href="mailto:hello@spotr.app" className="text-accent underline">
              hello@spotr.app
            </a>
            . We will process deletion requests within 30 days.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-2xl font-bold text-white">
            6. Cookies &amp; Local Storage
          </h2>
          <p className="text-muted">
            We use browser local storage to maintain guest session preferences
            (nickname, guest mode flag) and Firebase authentication tokens. Our
            Progressive Web App may cache static assets for offline access via a
            service worker.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-2xl font-bold text-white">
            7. Your Rights
          </h2>
          <p className="text-muted">
            Under applicable Indian law, you have the right to access, correct, or
            delete your personal data. Contact us at{" "}
            <a href="mailto:hello@spotr.app" className="text-accent underline">
              hello@spotr.app
            </a>{" "}
            to exercise these rights.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-2xl font-bold text-white">
            8. Contact Us
          </h2>
          <p className="text-muted">
            For privacy-related questions, email{" "}
            <a href="mailto:hello@spotr.app" className="text-accent underline">
              hello@spotr.app
            </a>
            . You may also review our{" "}
            <Link href="/terms" className="text-accent underline">
              Terms &amp; Conditions
            </Link>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
