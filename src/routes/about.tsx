import { createFileRoute } from "@tanstack/react-router";
import { StoreLayout } from "@/components/Storefront";

export const Route = createFileRoute("/about")({
  component: () => (
    <StoreLayout>
      <section className="page-width content-page">
        <p className="page-kicker">OUR STORY</p>
        <h1>We make celebrations feel personal.</h1>
        <p>
          Moments In Motion creates thoughtful digital invitation cards for the occasions that bring
          families and friends together. Every design is prepared with care, clarity and a
          distinctly warm South Asian sensibility.
        </p>
      </section>
    </StoreLayout>
  ),
});
