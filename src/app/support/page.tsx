/* src/app/support/page.tsx */
"use client";

import { TextInput } from "@/components/ui/TextInput";
import { useState } from "react";
import { useToast } from "@/hooks/useToast";
import { ref, push } from "firebase/database";
import { database } from "@/lib/firebase";
import BackButton from "@/components/ui/BackButton";

// Simple accordion component
function Accordion({ items }: { items: { question: string; answer: string }[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  return (
    <div className="space-y-2">
      {items.map((item, idx) => (
        <div key={idx} className="border border-white/10 rounded-xl ">
          <button
            onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
            className="w-full px-4 py-3 text-left flex justify-between items-center text-white"
          >
            <span>{item.question}</span>
            <span>{openIndex === idx ? "▲" : "▼"}</span>
          </button>
          {openIndex === idx && (
            <div className="px-4 py-2 text-muted">{item.answer}</div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function SupportPage() {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const faqItems = [
    {
      question: "Is SpotR free to use?",
      answer: "Yes — SpotR is free for up to 5 matches per month. For unlimited matches upgrade to Pro.",
    },
    {
      question: "Which sports does SpotR support?",
      answer: "Currently Pickleball, Cricket, Badminton, Lawn Tennis, Table Tennis, Squash, Volleyball and Football.",
    },
    {
      question: "Do I need to download an app?",
      answer: "No — SpotR works entirely in your browser. An app with AI ball detection is coming soon.",
    },
    {
      question: "How accurate are the court suggestions?",
      answer: "Court suggestions are based on community‑verified lists and are updated regularly. You can always enter a custom court name.",
    },
    {
      question: "Can I delete my data?",
      answer: "Yes, you can delete your account in the profile settings – all your data will be removed from Firebase.",
    },
    {
      question: "How can I get support if I have an issue?",
      answer: "Fill out the form below or email us directly at hello@spotr.app. We aim to respond within 24 hours.",
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      showToast("Please fill all fields", "error");
      return;
    }
    setSubmitting(true);
    try {
      await push(ref(database, "support_requests"), {
        name,
        email,
        message,
        createdAt: Date.now(),
      });
      showToast("Message sent! We'll reply within 24 hours.", "success");
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      console.error(err);
      showToast("Failed to send message", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main id="sfaq" className="page-enter max-w-4xl mx-auto p-6 space-y-12">
      <BackButton href="/" label="Home" />
      {/* Hero */}
      <section className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-white">How can we help?</h1>
        <p className="text-lg text-muted">We’re here for you. Browse the FAQs or drop us a message.</p>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="bg-card p-6 rounded-2xl">
        <h2 className="text-2xl font-semibold mb-4 text-white">Frequently Asked Questions</h2>
        <Accordion items={faqItems} />
      </section>

      {/* Contact Form */}
      <section id="contact" className="bg-card p-6 rounded-2xl shadow-lg">
        <h2 className="text-2xl font-semibold mb-4 text-white">Contact Us</h2>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <TextInput
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input"
          />
          <TextInput
            type="email"
            placeholder="Your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
          />
          <textarea
            placeholder="Your message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            className="input resize-none w-full bg-transparent border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
          />
          <button
            type="submit"
            disabled={submitting}
            className="bg-accent text-navy hover:brightness-110 py-2 px-4 rounded-xl disabled:opacity-50"
          >
            {submitting ? "Sending…" : "Send Message"}
          </button>
        </form>
      </section>

      {/* Quick Contact Cards */}
      <section className="grid md:grid-cols-2 gap-4">
        <div className="p-4 bg-card rounded-xl shadow">
          <h3 className="font-semibold text-white">Email</h3>
          <p className="text-muted">hello@spotr.app</p>
        </div>
        <div className="p-4 bg-card rounded-xl shadow">
          <h3 className="font-semibold text-white">Instagram</h3>
          <p className="text-muted">@spotrapp</p>
        </div>
      </section>
    </main>
  );
}
