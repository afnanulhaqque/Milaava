import { createFileRoute } from "@tanstack/react-router";
import { Mail, MessageCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { StoreLayout } from "@/components/Storefront";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () =>
    createPageHead({
      title: "Contact Us | Milaava",
      description:
        "Get in touch with Milaava for custom invitation designs, order support, revisions, or event questions.",
      path: "/contact",
    }),
  component: ContactPage,
});

function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  function submitContactForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const subject = String(form.get("subject") ?? "").trim();
    const message = String(form.get("message") ?? "").trim();
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;

    window.location.href = `mailto:hello@milaava.pk?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSubmitted(true);
  }

  return (
    <StoreLayout>
      <section className="page-width contact-page">
        <div>
          <p className="page-kicker">CUSTOMER SUPPORT</p>
          <h1>How can we help?</h1>
          <p>Questions about a design, package or existing order? Our team is happy to help.</p>
        </div>
        <div className="contact-grid">
          <a href="https://wa.me/923001234567" target="_blank" rel="noreferrer">
          <a href="https://wa.me/923457837766" target="_blank" rel="noreferrer">
            <MessageCircle />
            <h2>WhatsApp</h2>
            <p>Fastest response, Mon-Sat 10am-6pm</p>
            <p>+92 345 7837766 · Mon-Sat 10am-6pm</p>
          </a>
          <a href="mailto:hello@milaava.pk">
            <Mail />
            <h2>Email</h2>
            <p>hello@milaava.pk</p>
          </a>
        </div>
        <form className="contact-form" onSubmit={submitContactForm}>
          <div className="form-two">
            <label>
              Your name
              <input name="name" type="text" autoComplete="name" required />
            </label>
            <label>
              Email address
              <input name="email" type="email" autoComplete="email" required />
            </label>
          </div>
          <label>
            Subject
            <input name="subject" type="text" required />
          </label>
          <label>
            Message
            <textarea name="message" rows={6} required />
          </label>
          <button type="submit" className="primary-button">
            Send message
          </button>
          {submitted && (
            <p className="contact-form-status" role="status">
              Your email app should open with the message ready to send.
            </p>
          )}
        </form>
      </section>
    </StoreLayout>
  );
}
