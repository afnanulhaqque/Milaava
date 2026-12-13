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

export const textTranslations: Record<string, string> = {
  "My Account": "میرا اکاؤنٹ",
  "Create account": "اکاؤنٹ بنائیں",
  "Create your account": "اپنا اکاؤنٹ بنائیں",
  "Welcome back": "خوش آمدید",
  "CUSTOMER ACCOUNT": "گاہک کا اکاؤنٹ",
  "Sign in": "سائن ان کریں",
  "Sign out": "سائن آؤٹ کریں",
  "Login": "لاگ ان",
  "Sign up": "اکاؤنٹ بنائیں",
  "Full name": "پورا نام",
  "Email address": "ای میل",
  "Password": "پاس ورڈ",
  "At least 8 characters": "کم از کم 8 حروف",
  "Your name": "آپ کا نام",
  "you@example.com": "you@example.com",
  "Just checking an order?": "صرف آرڈر چیک کرنا ہے؟",
  "Track it without signing in": "بغیر سائن ان کیے ٹریک کریں",
  "Please wait...": "براہ کرم انتظار کریں...",
  "Shop": "دکان",
  "Packages": "پیکیجز",
  "Customize": "حسب ضرورت",
  "Shopping cart": "شاپنگ کارٹ",
  "Wishlist": "پسندیدہ",
  "Search": "تلاش",
  "Toggle menu": "مینو کھولیں یا بند کریں",
  "Main navigation": "مرکزی نیویگیشن",
  "Beautiful digital invitations that bring everyone together.":
    "خوبصورت ڈیجیٹل دعوت نامے جو سب کو اکٹھا کرتے ہیں۔",
  "Explore": "دریافت کریں",
  "Customization": "کسٹمائزیشن",
  "Track Order": "آرڈر ٹریک کریں",
  "Our Story": "ہماری کہانی",
  "FAQs": "اکثر پوچھے گئے سوالات",
  "Contact Us": "ہم سے رابطہ کریں",
  "Terms & Conditions": "شرائط و ضوابط",
  "WhatsApp Support": "واٹس ایپ سپورٹ",
  "Email us": "ہمیں ای میل کریں",
  "Mon–Sat, 10am–6pm": "پیر تا ہفتہ، صبح 10 سے شام 6 بجے",
  "Mon-Sat, 10am-6pm": "پیر تا ہفتہ، صبح 10 سے شام 6 بجے",
  "My events": "میرے پروگرام",
  "YOUR CELEBRATIONS": "آپ کی تقریبات",
  "Create event": "پروگرام بنائیں",
  "Keep your event details and guest responses together.":
    "اپنے پروگرام کی تفصیلات اور مہمانوں کے جوابات اکٹھے رکھیں۔",
  "Your next moment starts here": "آپ کی اگلی خوشی کا آغاز یہاں سے ہوتا ہے",
  "Create an event page, then share it with everyone you want there.":
    "پروگرام کا صفحہ بنائیں، پھر اسے اپنے پسندیدہ مہمانوں کے ساتھ شیئر کریں۔",
  "Create your first event": "اپنا پہلا پروگرام بنائیں",
  "Publishing...": "شائع کیا جا رہا ہے...",
  "Publish event": "پروگرام شائع کریں",
  "View event": "پروگرام دیکھیں",
  "Draft": "مسودہ",
  "attending": "شرکت کریں گے",
  "Manage responses": "جوابات کا انتظام",
  "LET'S MAKE IT A MOMENT": "اس یادگار لمحے کی تیاری کریں",
  "Start with the details.": "تفصیلات سے آغاز کریں۔",
  "Set up your event page and invite your people with one shareable link.":
    "ایک شیئر کرنے کے قابل لنک کے ذریعے اپنا پروگرام صفحہ بنائیں اور مہمانوں کو دعوت دیں۔",
  "Your event page will include the schedule, venue, map, and an RSVP form.":
    "آپ کے پروگرام صفحے میں شیڈول، مقام، نقشہ اور جواب نامہ شامل ہوگا۔",
  "Event details": "پروگرام کی تفصیلات",
  "Tell guests what they need to know.": "مہمانوں کو ضروری معلومات بتائیں۔",
  "Choose a one-time package": "ایک وقتی پیکیج منتخب کریں",
  "Recommended": "تجویز کردہ",
  "This is a one-time payment for one event.": "یہ ایک پروگرام کے لیے یک وقتی ادائیگی ہے۔",
  "Event title": "پروگرام کا عنوان",
  "Ali & Ayesha's Wedding": "علی اور عائشہ کی شادی",
  "Category": "قسم",
  "Occasion": "تقریب",
  "Starts": "شروع",
  "Ends": "اختتام",
  "Venue": "مقام",
  "The Garden Courtyard": "گارڈن کورٹ یارڈ",
  "Guest capacity": "مہمانوں کی گنجائش",
  "Address": "پتہ",
  "Street, city": "گلی، شہر",
  "Google Maps link": "گوگل میپس لنک",
  "A note for your guests": "مہمانوں کے لیے نوٹ",
  "Add a welcome note, dress code, or any helpful details.":
    "خوش آمدید کا پیغام، لباس کے اصول یا دیگر مفید تفصیلات شامل کریں۔",
  "Cover image": "سرورق تصویر",
  "JPG, PNG, or WebP, up to 1.5 MB.":
    "JPG، PNG یا WebP، 1.5 MB تک۔",
  "Who can view this event?": "یہ پروگرام کون دیکھ سکتا ہے؟",
  "Anyone with the invitation link": "دعوتی لنک رکھنے والا ہر شخص",
  "Public event": "عوامی پروگرام",
  "Event schedule": "پروگرام کا شیڈول",
  "Add each function that belongs to this celebration.":
    "اس تقریب سے متعلق ہر تقریب شامل کریں۔",
  "Remove": "ہٹائیں",
  "Function name": "تقریب کا نام",
  "Mehndi": "مہندی",
  "Function venue (optional)": "تقریب کا مقام (اختیاری)",
  "Venue, or leave blank": "مقام، یا خالی چھوڑ دیں",
  "Add a function": "ایک تقریب شامل کریں",
  "Let family choose a date": "خاندان کو تاریخ منتخب کرنے دیں",
  "Add up to three options for a quick date poll.":
    "فوری رائے شماری کے لیے تین تک اختیارات شامل کریں۔",
  "Option one": "پہلا اختیار",
  "Option two": "دوسرا اختیار",
  "Option three": "تیسرا اختیار",
  "Save as draft": "مسودہ محفوظ کریں",
  "Saving...": "محفوظ کیا جا رہا ہے...",
  "EVENT PAGE": "پروگرام صفحہ",
  "SAVE THE DATE": "تاریخ یاد رکھیں",
  "When": "وقت",
  "Where": "جگہ",
  "Open in Google Maps": "گوگل میپس میں کھولیں",
  "Guest list": "مہمانوں کی فہرست",
  "KINDLY RESPOND": "براہ کرم جواب دیں",
  "Can you make it?": "کیا آپ تشریف لائیں گے؟",
  "Your name": "آپ کا نام",
  "Your response": "آپ کا جواب",
  "Joyfully accepts": "خوشی سے قبول ہے",
  "Regretfully declines": "افسوس کے ساتھ عذر",
  "Number of guests": "مہمانوں کی تعداد",
  "A note for the host": "میزبان کے لیے پیغام",
  "Optional": "اختیاری",
  "Send RSVP": "جواب بھیجیں",
  "RESPONSE RECEIVED": "جواب وصول ہو گیا",
  "Thank you for letting us know.": "بتانے کا شکریہ۔",
  "ONE PLACE FOR EVERYONE": "سب کے لیے ایک جگہ",
  "Plan together, without the group-chat chaos.":
    "گروپ چیٹ کی پریشانی کے بغیر مل کر منصوبہ بندی کریں۔",
  "DATE POLL": "تاریخ کی رائے",
  "Which day works best?": "کون سا دن مناسب ہے؟",
  "Vote for this date": "اس تاریخ کے حق میں ووٹ دیں",
  "MEMORIES": "یادیں",
  "Shared photo album": "مشترکہ تصویری البم",
  "Photo URL": "تصویر کا لنک",
  "Photo caption": "تصویر کی تفصیل",
  "Caption (optional)": "تفصیل (اختیاری)",
  "Add photo": "تصویر شامل کریں",
  "COORDINATION": "ہم آہنگی",
  "Family task board": "خاندانی کاموں کا بورڈ",
  "What needs doing?": "کیا کام کرنا ہے؟",
  "Assigned to": "منتخب شخص",
  "Add task": "کام شامل کریں",
  "Food": "خوراک",
  "Gifts": "تحفے",
  "Purchases": "خریداری",
  "Other": "دیگر",
};

const originalValues = new WeakMap<Text, string>();
const originalAttributes = new WeakMap<Element, Map<string, string>>();

function translateTextNode(node: Text, locale: Locale) {
  if (locale !== "ur") {
    const original = originalValues.get(node);
    if (original !== undefined) node.nodeValue = original;
    return;
  }
  if (!originalValues.has(node)) originalValues.set(node, node.nodeValue ?? "");
  const original = originalValues.get(node) ?? "";
  const translated = textTranslations[original.trim()];
  if (translated) node.nodeValue = original.replace(original.trim(), translated);
}

function translateAttributes(element: Element, locale: Locale) {
  if (!originalAttributes.has(element)) originalAttributes.set(element, new Map());
  const originals = originalAttributes.get(element)!;
  const names = ["placeholder", "aria-label", "title", "alt"];
  for (const name of names) {
    if (!originals.has(name) && element.hasAttribute(name)) {
      originals.set(name, element.getAttribute(name) ?? "");
    }
    const original = originals.get(name);
    if (original === undefined) continue;
    if (locale === "ur") {
      const translated = textTranslations[original.trim()];
      if (translated) element.setAttribute(name, translated);
    } else {
      element.setAttribute(name, original);
    }
  }
}

function translatePage(locale: Locale) {
  document.documentElement.lang = locale === "ur" ? "ur" : "en";
  document.documentElement.dir = locale === "ur" ? "rtl" : "ltr";
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  for (const node of nodes) translateTextNode(node, locale);
  for (const element of document.querySelectorAll<HTMLElement>(
    "[placeholder],[aria-label],[title],[alt]",
  )) {
    translateAttributes(element, locale);
  }
}

export function getLocale(): Locale {
  if (typeof window === "undefined") return "en";
  return window.localStorage.getItem(LOCALE_STORAGE_KEY) === "ur" ? "ur" : "en";
}

export function useLocale() {
  const [locale, setLocale] = useState<Locale>(getLocale);

  useEffect(() => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    translatePage(locale);
    const observer = new MutationObserver(() => translatePage(locale));
    observer.observe(document.body, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["placeholder", "aria-label", "title", "alt"],
    });
    return () => observer.disconnect();
  }, [locale]);

  function toggleLocale() {
    setLocale((current) => (current === "en" ? "ur" : "en"));
  }

  return { locale, toggleLocale, t: translations[locale] };
}

export function localeCode(locale: Locale) {
  return locale === "ur" ? "ur-PK" : "en-PK";
}
