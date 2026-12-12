import { createFileRoute } from "@tanstack/react-router";
import { Mail, MessageCircle } from "lucide-react";
import { StoreLayout } from "@/components/Storefront";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact Us | Moments In Motion" }] }),
  component: ContactPage,
});

function ContactPage() {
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
            <MessageCircle /><h2>WhatsApp</h2><p>Fastest response, Mon-Sat 10am-6pm</p>
          </a>
          <a href="mailto:hello@momentsinmotion.pk">
            <Mail /><h2>Email</h2><p>hello@momentsinmotion.pk</p>
          </a>
        </div>
      </section>
    </StoreLayout>
  );
}
