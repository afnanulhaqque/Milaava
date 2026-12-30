export const SITE_NAME = "Milaava";
export const SITE_ALTERNATE_NAMES = [
  "Milava",
  "Milaawa",
  "Milawa",
  "Milaavah",
  "Milavah",
  "Millava",
  "Millaava",
  "Millawa",
  "Millaawa",
  "Meelaava",
  "Meelava",
  "Melaava",
  "Melava",
  "Milaaava",
  "Milaava Cards",
  "Milava Cards",
  "Milaava Invitations",
  "milaava.com",
];
export const SITE_TAGLINE = "Bring Everyone Together";
export const DEFAULT_SITE_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SITE_URL) ||
  "https://milaava.com";
export const DEFAULT_OG_IMAGE = "/images/hero-invite-main.jpg";
export const DEFAULT_DESCRIPTION =
  "Design and customize stunning digital invitation cards for weddings, nikkah, mehndi, engagements, birthdays, and every special occasion — share instantly on WhatsApp or order prints.";

export interface PageSeoOptions {
  title: string;
  description?: string;
  path?: string;
  image?: string;
  type?: "website" | "article" | "product";
  noindex?: boolean;
  keywords?: string;
}

export function buildCanonicalUrl(path = "/"): string {
  const base = DEFAULT_SITE_URL.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return normalizedPath === "/" ? `${base}/` : `${base}${normalizedPath}`;
}

export function buildImageUrl(image = DEFAULT_OG_IMAGE): string {
  if (/^https?:\/\//i.test(image)) return image;
  const base = DEFAULT_SITE_URL.replace(/\/+$/, "");
  const normalized = image.startsWith("/") ? image : `/${image}`;
  return `${base}${normalized}`;
}

export function createPageHead({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  image = DEFAULT_OG_IMAGE,
  type = "website",
  noindex = false,
  keywords,
}: PageSeoOptions) {
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  const canonical = buildCanonicalUrl(path);
  const imageUrl = buildImageUrl(image);

  const meta: Array<Record<string, string>> = [
    { title: fullTitle },
    { name: "description", content: description },
    {
      name: "robots",
      content: noindex ? "noindex, nofollow" : "index, follow",
    },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:type", content: type },
    { property: "og:url", content: canonical },
    { property: "og:image", content: imageUrl },
    { property: "og:locale", content: "en_US" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: imageUrl },
  ];

  if (keywords) {
    meta.push({ name: "keywords", content: keywords });
  }

  return {
    meta,
    links: [{ rel: "canonical", href: canonical }],
  };
}

export function getOrganizationJsonLd() {
  const url = buildCanonicalUrl("/");
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${url}#organization`,
    name: SITE_NAME,
    alternateName: SITE_ALTERNATE_NAMES,
    url,
    logo: buildImageUrl("/logo.png"),
    description: DEFAULT_DESCRIPTION,
  };
}

export function getWebsiteJsonLd() {
  const url = buildCanonicalUrl("/");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${url}#website`,
    name: SITE_NAME,
    alternateName: SITE_ALTERNATE_NAMES,
    url,
    publisher: {
      "@id": `${url}#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: `${buildCanonicalUrl("/shop")}?category={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function getBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}

export function getFaqJsonLd(faqs: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function getProductJsonLd(product: {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  currency?: string;
}) {
  const url = buildCanonicalUrl(`/product/${product.id}`);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    category: product.category,
    image: buildImageUrl(DEFAULT_OG_IMAGE),
    url,
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: product.currency ?? "PKR",
      price: product.price,
      availability: "https://schema.org/InStock",
    },
  };
}
