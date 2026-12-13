import { cloneElement, isValidElement, useEffect, useState, type ReactNode } from "react";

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

const staticUrdu: Record<string, string> = {
  "Milaava": "ملاوا",
  "Bring Everyone Together": "سب کو ایک جگہ لائیں",
  "BRING EVERYONE TOGETHER": "سب کو ایک جگہ لائیں",
  "Make Every": "ہر",
  "Occasion": "موقع",
  "Special": "خاص بنائیں",
  "Beautiful, personalised invitation cards that turn your most meaningful moments into lasting memories.":
    "خوبصورت اور آپ کی پسند کے مطابق دعوت نامے، جو آپ کے یادگار لمحات کو ہمیشہ کے لیے محفوظ کر دیں۔",
  "Create an event": "پروگرام بنائیں",
  "Explore Card Gallery": "دعوت ناموں کی گیلری دیکھیں",
  "Customise yours": "اپنا دعوت نامہ بنائیں",
  "YOU'RE INVITED": "آپ مدعو ہیں",
  "FIND YOUR STYLE": "اپنا پسندیدہ انداز تلاش کریں",
  "Shop by Category": "قسم کے لحاظ سے دیکھیں",
  "View all cards": "تمام دعوت نامے دیکھیں",
  "events": "تقریبات",
  "CUSTOMER FAVOURITES": "صارفین کے پسندیدہ",
  "Best Sellers": "سب سے زیادہ پسند کیے گئے",
  "Shop all": "سب دیکھیں",
  "JUST ADDED": "نئے شامل کردہ",
  "New Arrivals": "نئے ڈیزائن",
  "See what's new": "نئے ڈیزائن دیکھیں",
  "CUSTOM DESIGN SERVICE": "خصوصی ڈیزائن سروس",
  "Your story. Your details.": "آپ کی کہانی، آپ کی تفصیلات۔",
  "Our design.": "ہمارا ڈیزائن۔",
  "Share your names, date, venue and style preferences. Our design team will prepare a personalised invitation for you.":
    "اپنے نام، تاریخ، مقام اور پسندیدہ انداز بتائیں۔ ہماری ٹیم آپ کے لیے خاص دعوت نامہ تیار کرے گی۔",
  "Customize Your Card": "اپنا دعوت نامہ بنائیں",
  "EASY FROM START TO FINISH": "آغاز سے تکمیل تک آسان",
  "Your Invitation, Step by Step": "آپ کا دعوت نامہ، مرحلہ وار",
  "Browse Categories": "اقسام دیکھیں",
  "Start with a wedding, Nikkah, birthday, or another special occasion.":
    "شادی، نکاح، سالگرہ یا کسی اور خاص تقریب سے آغاز کریں۔",
  "Explore Designs": "ڈیزائن دیکھیں",
  "Browse the gallery and preview invitation styles.": "گیلری دیکھیں اور دعوت ناموں کے نمونے ملاحظہ کریں۔",
  "Select Card Design": "دعوت نامے کا ڈیزائن منتخب کریں",
  "Choose the invitation template you want to make your own.":
    "اپنی پسند کا دعوت نامے کا سانچہ منتخب کریں۔",
  "Choose Paid Package": "بامعاوضہ پیکیج منتخب کریں",
  "Select Basic, Premium, or Luxury to suit your needs.":
    "اپنی ضرورت کے مطابق بنیادی، پریمیم یا لگژری پیکیج منتخب کریں۔",
  "Customize Invitation": "دعوت نامہ حسبِ پسند بنائیں",
  "Share names, dates, venue, wording, and your preferences.":
    "نام، تاریخ، مقام، عبارت اور اپنی پسند کی تفصیلات بتائیں۔",
  "Checkout & Payment": "آرڈر اور ادائیگی",
  "Confirm your order after payment has been verified.":
    "ادائیگی کی تصدیق کے بعد اپنا آرڈر مکمل کریں۔",
  "Design & Approval": "ڈیزائن اور منظوری",
  "Our team prepares your card and shares it for your approval.":
    "ہماری ٹیم آپ کا دعوت نامہ تیار کرکے منظوری کے لیے بھیجے گی۔",
  "Final Card Delivered": "مکمل دعوت نامہ حاصل کریں",
  "Receive your finished card digitally, on WhatsApp, or by courier.":
    "اپنا مکمل دعوت نامہ ڈیجیٹل طور پر، واٹس ایپ یا کوریئر کے ذریعے حاصل کریں۔",
  "LOVE FROM OUR CLIENTS": "ہمارے صارفین کی محبت",
  "Customer Reviews": "صارفین کی آرا",
  "The Mehndi card was elegant and completely matched our colours. The family loved every detail.":
    "مہندی کا دعوت نامہ نہایت خوبصورت تھا اور ہمارے رنگوں سے پوری طرح میل کھاتا تھا۔ گھر والوں کو ہر تفصیل پسند آئی۔",
  "Mehndi invitation": "مہندی کا دعوت نامہ",
  "Clear process, beautiful preview and a very quick turnaround for our nikah. Highly recommended.":
    "آسان طریقۂ کار، خوبصورت نمونہ اور ہمارے نکاح کے لیے بہت جلد تیاری۔ ضرور تجویز کریں گے۔",
  "Nikkah invitation": "نکاح کا دعوت نامہ",
  "Collection": "کلیکشن",
  "Add to wishlist": "پسندیدہ فہرست میں شامل کریں",
  "Login or Sign Up": "لاگ اِن یا اکاؤنٹ بنائیں",
  "Welcome back": "خوش آمدید",
  "Create your account": "اپنا اکاؤنٹ بنائیں",
  "Sign in to review orders and keep your invitation details close.":
    "اپنے آرڈرز اور دعوت ناموں کی تفصیلات دیکھنے کے لیے سائن اِن کریں۔",
  "Join Milaava to save designs and manage your orders.":
    "ڈیزائن محفوظ کرنے اور آرڈرز سنبھالنے کے لیے ملاوا سے جڑیں۔",
  "CUSTOMER ACCOUNT": "صارف کا اکاؤنٹ",
  "Login": "لاگ اِن",
  "Sign up": "اکاؤنٹ بنائیں",
  "Full name": "پورا نام",
  "Email address": "ای میل",
  "Password": "پاس ورڈ",
  "At least 8 characters": "کم از کم 8 حروف",
  "Your name": "آپ کا نام",
  "Just checking an order?": "صرف آرڈر دیکھنا ہے؟",
  "Track it without signing in": "سائن اِن کیے بغیر آرڈر دیکھیں",
  "Sign out": "سائن آؤٹ",
  "Save changes": "تبدیلیاں محفوظ کریں",
  "My events": "میرے پروگرام",
  "YOUR CELEBRATIONS": "آپ کی تقریبات",
  "Create event": "پروگرام بنائیں",
  "Keep your event details and guest responses together.":
    "پروگرام کی تفصیلات اور مہمانوں کے جوابات ایک جگہ رکھیں۔",
  "Your next moment starts here": "آپ کی اگلی خوشی یہیں سے شروع ہوتی ہے",
  "Create an event page, then share it with everyone you want there.":
    "پروگرام کا صفحہ بنائیں اور اپنے مہمانوں کے ساتھ شیئر کریں۔",
  "Create your first event": "اپنا پہلا پروگرام بنائیں",
  "Publish event": "پروگرام شائع کریں",
  "View event": "پروگرام دیکھیں",
  "Draft": "مسودہ",
  "attending": "شرکت کریں گے",
  "LET'S MAKE IT A MOMENT": "اس لمحے کو یادگار بنائیں",
  "Start with the details.": "تفصیلات سے آغاز کریں۔",
  "Set up your event page and invite your people with one shareable link.":
    "اپنے پروگرام کا صفحہ بنائیں اور ایک لنک سے مہمانوں کو دعوت دیں۔",
  "Your event page will include the schedule, venue, map, and an RSVP form.":
    "پروگرام کے صفحے پر شیڈول، مقام، نقشہ اور جواب دینے کا فارم ہوگا۔",
  "Event details": "پروگرام کی تفصیلات",
  "Tell guests what they need to know.": "مہمانوں کو ضروری معلومات بتائیں۔",
  "Choose a one-time package": "ایک وقتی پیکیج منتخب کریں",
  "Recommended": "تجویز کردہ",
  "Event title": "پروگرام کا عنوان",
  "Category": "قسم",
  "Occasion": "تقریب",
  "Starts": "آغاز",
  "Ends": "اختتام",
  "Venue": "مقام",
  "Guest capacity": "مہمانوں کی گنجائش",
  "Address": "پتہ",
  "Google Maps link": "گوگل میپس کا لنک",
  "A note for your guests": "مہمانوں کے لیے پیغام",
  "Cover image": "سرورق کی تصویر",
  "Who can view this event?": "یہ پروگرام کون دیکھ سکتا ہے؟",
  "Anyone with the invitation link": "دعوتی لنک رکھنے والا ہر شخص",
  "Public event": "عوامی پروگرام",
  "Event schedule": "پروگرام کا شیڈول",
  "Add a function": "تقریب شامل کریں",
  "Save as draft": "مسودے کے طور پر محفوظ کریں",
  "EVENT PAGE": "پروگرام کا صفحہ",
  "SAVE THE DATE": "تاریخ محفوظ کر لیں",
  "When": "وقت",
  "Where": "مقام",
  "Open in Google Maps": "گوگل میپس میں کھولیں",
  "Guest list": "مہمانوں کی فہرست",
  "KINDLY RESPOND": "براہ کرم جواب دیں",
  "Can you make it?": "کیا آپ تشریف لا سکیں گے؟",
  "Your response": "آپ کا جواب",
  "Joyfully accepts": "خوشی سے شرکت کریں گے",
  "Regretfully declines": "معذرت کے ساتھ شرکت نہیں کر سکیں گے",
  "Number of guests": "مہمانوں کی تعداد",
  "A note for the host": "میزبان کے لیے پیغام",
  "Optional": "اختیاری",
  "Send RSVP": "جواب بھیجیں",
  "RESPONSE RECEIVED": "جواب موصول ہوگیا",
  "Thank you for letting us know.": "ہمیں بتانے کا شکریہ۔",
  "ONE PLACE FOR EVERYONE": "سب کے لیے ایک جگہ",
  "Plan together, without the group-chat chaos.": "گروپ چیٹ کی الجھن کے بغیر مل کر منصوبہ بنائیں۔",
  "DATE POLL": "تاریخ پر رائے",
  "Which day works best?": "کون سا دن بہتر رہے گا؟",
  "Vote for this date": "اس تاریخ کے لیے ووٹ دیں",
  "MEMORIES": "یادیں",
  "Shared photo album": "مشترکہ تصاویر کا البم",
  "Add photo": "تصویر شامل کریں",
  "COORDINATION": "انتظامات",
  "Family task board": "خاندانی کاموں کی فہرست",
  "Add task": "کام شامل کریں",
  "Food": "کھانا",
  "Gifts": "تحائف",
  "Purchases": "خریداری",
  "Other": "دیگر",
  "About": "ہمارے بارے میں",
  "Contact": "رابطہ",
  "Our Story": "ہماری کہانی",
  "FAQs": "اکثر پوچھے گئے سوالات",
  "Contact Us": "ہم سے رابطہ کریں",
  "Terms & Conditions": "شرائط و ضوابط",
  "WhatsApp Support": "واٹس ایپ معاونت",
  "Email us": "ہمیں ای میل کریں",
  "Mon–Sat, 10am–6pm": "پیر تا ہفتہ، صبح 10 سے شام 6 بجے",
  "Skip to main content": "مرکزی مواد پر جائیں",
  "Page not found": "صفحہ نہیں ملا",
  "OUR STORY": "ہماری کہانی",
  "We make celebrations feel personal.": "ہم تقریبات کو آپ کے لیے خاص بناتے ہیں۔",
  "YOUR SELECTION": "آپ کا انتخاب",
  "Shopping Cart": "شاپنگ کارٹ",
  "Order summary": "آرڈر کا خلاصہ",
  "Your cart is empty": "آپ کی ٹوکری خالی ہے",
  "ACCESS RESTRICTED": "رسائی محدود ہے",
  "Administrator access required": "ایڈمن کی اجازت درکار ہے",
  "Your account does not have permission to manage the Milaava workspace.":
    "آپ کے اکاؤنٹ کو ملاوا ورک اسپیس سنبھالنے کی اجازت نہیں ہے۔",
  "Go to my account": "میرے اکاؤنٹ پر جائیں",
  "Checking administrator access...": "ایڈمن کی اجازت چیک کی جا رہی ہے...",
  "No recent order yet. Checkout orders will appear here.":
    "ابھی کوئی حالیہ آرڈر نہیں۔ چیک آؤٹ کے بعد آرڈر یہاں دکھائی دیں گے۔",
  "Up to": "زیادہ سے زیادہ",
  "guests": "مہمان",
  "Active for": "فعال رہے گا",
  "days": "دن",
  "No recent order is available. Create an order from checkout to begin production.":
    "کوئی حالیہ آرڈر موجود نہیں۔ تیاری شروع کرنے کے لیے چیک آؤٹ سے آرڈر بنائیں۔",
  "Revision requests": "ترمیم کی درخواستیں",
  "Watermarked preview": "واٹرمارک والا نمونہ",
  "Final files": "حتمی فائلیں",
  "Prepare the approved artwork and add the final delivery URL.":
    "منظور شدہ ڈیزائن تیار کریں اور حتمی ڈیلیوری کا لنک شامل کریں۔",
  "No transactions available for verification.": "تصدیق کے لیے کوئی لین دین موجود نہیں۔",
  "No submitted customization details yet.": "ابھی تک حسبِ ضرورت تفصیلات موصول نہیں ہوئیں۔",
  "Upload customer preview": "صارف کے لیے نمونہ اپ لوڈ کریں",
  "Add a preview image or URL for customer approval.":
    "صارف کی منظوری کے لیے نمونے کی تصویر یا لنک شامل کریں۔",
  "No revision requests are currently pending.": "اس وقت ترمیم کی کوئی درخواست زیرِ التوا نہیں۔",
  "Send final artwork": "حتمی ڈیزائن بھیجیں",
  "Attach the approved final files and mark the order ready for delivery.":
    "منظور شدہ حتمی فائلیں منسلک کرکے آرڈر کو ڈیلیوری کے لیے تیار نشان زد کریں۔",
  "PERSONALISED DESIGN SERVICE": "آپ کی پسند کا ڈیزائن",
  "Customize your invitation": "اپنا دعوت نامہ حسبِ پسند بنائیں",
  "Request received": "درخواست موصول ہوگئی",
  "We will contact you on WhatsApp with the next steps.":
    "اگلے مراحل کے لیے ہم واٹس ایپ پر آپ سے رابطہ کریں گے۔",
  "Loading your events...": "آپ کے پروگرام لوڈ ہو رہے ہیں...",
  "Create your event first": "پہلے اپنا پروگرام بنائیں",
  "Event name, schedule, and venue are entered once in My Events.":
    "پروگرام کا نام، شیڈول اور مقام میرے پروگرام میں ایک بار درج کریں۔",
  "SECURE CHECKOUT": "محفوظ چیک آؤٹ",
  "Complete your order": "اپنا آرڈر مکمل کریں",
  "Customer details": "صارف کی تفصیلات",
  "Event information": "پروگرام کی معلومات",
  "Additional services": "اضافی خدمات",
  "CUSTOMER SUPPORT": "صارفین کی معاونت",
  "How can we help?": "ہم آپ کی کیا مدد کر سکتے ہیں؟",
  "Questions about a design, package or existing order? Our team is happy to help.":
    "ڈیزائن، پیکیج یا موجودہ آرڈر کے بارے میں سوال ہے؟ ہماری ٹیم مدد کے لیے حاضر ہے۔",
  "WhatsApp": "واٹس ایپ",
  "Fastest response, Mon-Sat 10am-6pm": "فوری جواب، پیر تا ہفتہ صبح 10 سے شام 6 بجے",
  "Email": "ای میل",
  "Add each function that belongs to this celebration.":
    "اس تقریب سے متعلق ہر فنکشن شامل کریں۔",
  "Let family choose a date": "خاندان کو تاریخ منتخب کرنے دیں",
  "Add up to three options for a quick date poll.":
    "تاریخ کے انتخاب کے لیے زیادہ سے زیادہ تین تجاویز دیں۔",
  "We'd love to celebrate with you.": "ہمیں آپ کے ساتھ خوشی منانے کی بہت چاہ ہے۔",
  "Celebrate with us": "ہمارے ساتھ جشن منائیں",
  "Share the invitation digitally or print the code for family and guests.":
    "دعوت نامہ ڈیجیٹل طور پر شیئر کریں یا مہمانوں کے لیے کوڈ پرنٹ کریں۔",
  "Your host's guest list has been updated.": "میزبان کی مہمانوں کی فہرست اپ ڈیٹ ہوگئی ہے۔",
  "Vote on a date, share memories, and make sure every detail has an owner.":
    "تاریخ منتخب کریں، یادیں شیئر کریں اور ہر کام کی ذمہ داری طے کریں۔",
  "The host has not added date options yet.": "میزبان نے ابھی تاریخ کے اختیارات شامل نہیں کیے۔",
  "HELP CENTRE": "مدد کا مرکز",
  "Frequently Asked Questions": "اکثر پوچھے جانے والے سوالات",
  "Loading your account...": "آپ کا اکاؤنٹ لوڈ ہو رہا ہے...",
  "CUSTOMER DASHBOARD": "صارف کا ڈیش بورڈ",
  "ACCOUNT SUMMARY": "اکاؤنٹ کا خلاصہ",
  "Everything at a glance": "تمام معلومات ایک نظر میں",
  "My Orders": "میرے آرڈرز",
  "Active Orders": "جاری آرڈرز",
  "Pending Approval": "منظوری کے منتظر",
  "Wishlist": "پسندیدہ فہرست",
  "Recent order": "حالیہ آرڈر",
  "DIGITAL DELIVERY": "ڈیجیٹل ڈیلیوری",
  "Printed order": "پرنٹ شدہ آرڈر",
  "Check progress by order number": "آرڈر نمبر سے پیش رفت دیکھیں",
  "Invitation suite": "دعوت ناموں کا مجموعہ",
  "POLICIES AND RULES": "پالیسیاں اور قواعد",
  "Custom designs": "حسبِ پسند ڈیزائن",
  "All invitations are custom-made after order confirmation. Approval is required before final delivery.":
    "آرڈر کی تصدیق کے بعد دعوت نامے حسبِ ضرورت بنائے جاتے ہیں۔ حتمی ڈیلیوری سے پہلے منظوری ضروری ہے۔",
  "Revisions": "ترمیم",
  "Revision allowances depend on the selected package. Further changes may incur an additional charge.":
    "ترمیم کی تعداد منتخب پیکیج کے مطابق ہوگی۔ اضافی تبدیلیوں پر مزید معاوضہ لیا جا سکتا ہے۔",
  "Payments and refunds": "ادائیگیاں اور رقم کی واپسی",
  "Payment must be confirmed before design work begins. Refund eligibility is assessed on a case-by-case basis.":
    "ڈیزائن کا کام شروع ہونے سے پہلے ادائیگی کی تصدیق ضروری ہے۔ رقم واپسی کا فیصلہ ہر معاملے کے مطابق ہوگا۔",
  "Delivery": "ڈیلیوری",
  "Digital orders are delivered through WhatsApp or email. Delivery times vary by package and revision requests.":
    "ڈیجیٹل آرڈرز واٹس ایپ یا ای میل کے ذریعے بھیجے جاتے ہیں۔ ڈیلیوری کا وقت پیکیج اور ترمیم کی درخواستوں کے مطابق ہوگا۔",
  "ONE-TIME EVENT PRICING": "تقریب کے لیے یک وقتی قیمت",
  "Choose your celebration package": "اپنی تقریب کا پیکیج منتخب کریں",
  "Pay once for the event. Your package stays active for the full listed period.":
    "تقریب کے لیے ایک بار ادائیگی کریں۔ پیکیج درج شدہ مدت تک فعال رہے گا۔",
  "Loading payment details…": "ادائیگی کی تفصیلات لوڈ ہو رہی ہیں…",
  "No order ready for payment": "ادائیگی کے لیے کوئی آرڈر تیار نہیں",
  "Complete checkout before continuing to payment.":
    "ادائیگی جاری رکھنے سے پہلے چیک آؤٹ مکمل کریں۔",
  "PAYMENT": "ادائیگی",
  "Confirm your payment": "اپنی ادائیگی کی تصدیق کریں",
  "Use the details below, then submit your payment for studio verification.":
    "نیچے دی گئی تفصیلات استعمال کریں اور اسٹوڈیو سے تصدیق کے لیے ادائیگی جمع کریں۔",
  "Payment instructions": "ادائیگی کی ہدایات",
  "Loved by our clients": "ہمارے صارفین کا پسندیدہ",
  "POLICIES AND RULES": "پالیسیاں اور قواعد",
  "THE CARD GALLERY": "دعوت ناموں کی گیلری",
  "Find your perfect design": "اپنی پسند کا بہترین ڈیزائن تلاش کریں",
  "No matching cards": "کوئی مماثل دعوت نامہ نہیں ملا",
  "Try adjusting your filters or search.": "فلٹر یا تلاش کے الفاظ تبدیل کرکے دیکھیں۔",
  "SAVED DESIGNS": "محفوظ کردہ ڈیزائن",
  "Your Wishlist": "آپ کی پسندیدہ فہرست",
  "No saved designs yet": "ابھی کوئی ڈیزائن محفوظ نہیں",
  "ORDER STATUS": "آرڈر کی کیفیت",
  "Track your order": "اپنا آرڈر ٹریک کریں",
  "Enter the order number from your confirmation or the phone number used at checkout.":
    "اپنی تصدیق میں درج آرڈر نمبر یا چیک آؤٹ پر دیا گیا فون نمبر درج کریں۔",
  "Review your customized card": "اپنے حسبِ پسند دعوت نامے کا جائزہ لیں",
  "Your approved design has been prepared for final delivery.":
    "آپ کا منظور شدہ ڈیزائن حتمی ڈیلیوری کے لیے تیار ہے۔",
  "Loading order confirmation…": "آرڈر کی تصدیق لوڈ ہو رہی ہے…",
  "NO RECENT ORDER": "کوئی حالیہ آرڈر نہیں",
  "We couldn't find your order": "آپ کا آرڈر نہیں مل سکا",
  "Start checkout from your cart to see your order confirmation here.":
    "آرڈر کی تصدیق دیکھنے کے لیے اپنی ٹوکری سے چیک آؤٹ شروع کریں۔",
  "ORDER RECEIVED": "آرڈر موصول ہوگیا",
  "ORDER RECEIPT": "آرڈر کی رسید",
  "Design ID:": "ڈیزائن نمبر:",
};

function translateText(text: string, locale: Locale): string {
  if (locale !== "ur") return text;
  const trimmed = text.trim();
  const translated = staticUrdu[trimmed];
  return translated ? text.replace(trimmed, translated) : text;
}

function translateTree(node: ReactNode, locale: Locale): ReactNode {
  if (typeof node === "string") return translateText(node, locale);
  if (Array.isArray(node)) return node.map((child) => translateTree(child, locale));
  if (!isValidElement<{ children?: ReactNode }>(node) || typeof node.type !== "string") {
    return node;
  }

  const props: Record<string, unknown> = {};
  for (const name of ["placeholder", "aria-label", "title", "alt"]) {
    const value = node.props[name as keyof typeof node.props];
    if (typeof value === "string") props[name] = translateText(value, locale);
  }

  return cloneElement(node, props, translateTree(node.props.children, locale));
}

export function LocalizedTree({ children, locale }: { children: ReactNode; locale: Locale }) {
  return translateTree(children, locale);
}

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
    const nextLocale = locale === "en" ? "ur" : "en";
    setLocale(nextLocale);
    window.dispatchEvent(new CustomEvent("mim-locale-change", { detail: nextLocale }));
  }

  useEffect(() => {
    const syncLocale = (event: Event) => {
      const nextLocale = (event as CustomEvent<Locale>).detail;
      if (nextLocale === "en" || nextLocale === "ur") setLocale(nextLocale);
    };
    window.addEventListener("mim-locale-change", syncLocale);
    return () => window.removeEventListener("mim-locale-change", syncLocale);
  }, []);

  return { locale, toggleLocale, t: translations[locale] };
}

export function localeCode(locale: Locale) {
  return locale === "ur" ? "ur-PK" : "en-PK";
}
