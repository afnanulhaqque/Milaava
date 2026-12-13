import { useEffect, useState } from "react";

export type Locale = "en" | "ur";

const LOCALE_STORAGE_KEY = "mim-locale";

export const translations = {
  en: {
    shop: "Shop",
    packages: "Packages",
    customize: "Customize",
    account: "My Account",
    search: "Search",
    wishlist: "Wishlist",
    cart: "Shopping cart",
    switchLanguage: "Switch language",
    footerAbout: "Beautiful digital invitations that bring everyone together.",
    explore: "Explore",
    about: "About",
    contact: "Contact",
    whatsapp: "WhatsApp Support",
    emailUs: "Email us",
    openingHours: "Mon-Sat, 10am-6pm",
    ourStory: "Our Story",
    faqs: "FAQs",
    contactUs: "Contact Us",
    terms: "Terms & Conditions",
    trackOrder: "Track Order",
    customization: "Customization",
  },
  ur: {
    shop: "دکان",
    packages: "پیکیجز",
    customize: "حسب ضرورت",
    account: "میرا اکاؤنٹ",
    search: "تلاش",
    wishlist: "پسندیدہ",
    cart: "شاپنگ کارٹ",
    switchLanguage: "زبان تبدیل کریں",
    footerAbout: "خوبصورت ڈیجیٹل دعوت نامے جو سب کو اکٹھا کرتے ہیں۔",
    explore: "دریافت کریں",
    about: "ہمارے بارے میں",
    contact: "رابطہ",
    whatsapp: "واٹس ایپ سپورٹ",
    emailUs: "ہمیں ای میل کریں",
    openingHours: "پیر تا ہفتہ، صبح 10 سے شام 6 بجے",
    ourStory: "ہماری کہانی",
    faqs: "اکثر پوچھے گئے سوالات",
    contactUs: "ہم سے رابطہ کریں",
    terms: "شرائط و ضوابط",
    trackOrder: "آرڈر ٹریک کریں",
    customization: "کسٹمائزیشن",
  },
} satisfies Record<Locale, Record<string, string>>;

export function getLocale(): Locale {
  if (typeof window === "undefined") return "en";
  return window.localStorage.getItem(LOCALE_STORAGE_KEY) === "ur" ? "ur" : "en";
}

export function useLocale() {
  const [locale, setLocale] = useState<Locale>(getLocale);

  useEffect(() => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    document.documentElement.lang = locale === "ur" ? "ur" : "en";
    document.documentElement.dir = locale === "ur" ? "rtl" : "ltr";
  }, [locale]);

  function toggleLocale() {
    setLocale((current) => (current === "en" ? "ur" : "en"));
  }

  return { locale, toggleLocale, t: translations[locale] };
}

export function localeCode(locale: Locale) {
  return locale === "ur" ? "ur-PK" : "en-PK";
}
