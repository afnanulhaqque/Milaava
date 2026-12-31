import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, MessageCircle } from "lucide-react";
import { StoreLayout } from "@/components/Storefront";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/thank-you")({
  head: () =>
    createPageHead({
      title: "Thank You | Milaava",
      description:
        "Thank you for contacting Milaava. We have received your inquiry and will reply shortly.",
      path: "/thank-you",
      noindex: true,
    }),
  component: ThankYouPage,
});

function ThankYouPage() {
  return (
    <StoreLayout>
      <div className="page-width py-20 md:py-28">
        <div className="mx-auto max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 md:p-12 text-center space-y-6 shadow-sm">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <div className="space-y-2">
            <h1
              className="text-3xl md:text-4xl font-medium tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Thank you for reaching out
            </h1>
            <p className="text-sm md:text-base leading-relaxed text-[var(--muted-foreground)]">
              We&apos;ve received your message and our studio team typically replies within 1
              business day.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to="/" className="primary-button inline-flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
            <a
              href="https://wa.me/923457837766"
              target="_blank"
              rel="noreferrer"
              className="secondary-button inline-flex items-center gap-2"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </StoreLayout>
  );
}
