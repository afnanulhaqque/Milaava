import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Sparkles } from "lucide-react";
import {
  getDiscountedPrice,
  getSaleCountdown,
  isSaleActive,
  useSaleSettings,
  type SaleCountdown,
  type SaleSettings,
} from "@/data/sale";

export function SaleBannerPreview({
  settings,
  countdown = null,
}: {
  settings: SaleSettings;
  countdown?: SaleCountdown | null;
}) {
  return (
    <div
      role="region"
      aria-label="Sale announcement"
      className="relative w-full px-4 py-2 text-center text-xs sm:text-sm"
      style={{ backgroundColor: settings.bgColor, color: settings.textColor }}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <span className="inline-flex items-center gap-1.5 font-semibold tracking-wide">
          <Sparkles className="h-3.5 w-3.5 shrink-0 opacity-90" />
          <span>{settings.title}</span>
        </span>
        {settings.discountText && (
          <span
            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider"
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.16)",
              color: settings.textColor,
            }}
          >
            {settings.discountText}
          </span>
        )}
        {countdown && (
          <span
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums tracking-wide"
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.22)",
              color: settings.textColor,
            }}
            aria-live="polite"
          >
            <Clock className="h-3 w-3 shrink-0" />
            <span>{countdown.label}</span>
          </span>
        )}
        {settings.dateRange && (
          <span className="opacity-85">({settings.dateRange})</span>
        )}
        {settings.ctaText && settings.ctaLink && (
          <Link
            to={settings.ctaLink}
            className="inline-flex items-center gap-1 font-semibold underline decoration-current/60 underline-offset-4 transition-opacity hover:opacity-80"
          >
            <span>{settings.ctaText}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}

export function SaleBanner() {
  const settings = useSaleSettings();
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const countdown = getSaleCountdown(settings, now);
  const active = isSaleActive(settings, now);

  if (!active && !countdown) return null;
  return <SaleBannerPreview settings={settings} countdown={countdown} />;
}

export function SalePrice({
  price,
  prefix = "",
  className = "",
}: {
  price: number;
  prefix?: string;
  className?: string;
}) {
  const sale = useSaleSettings();
  const discounted = getDiscountedPrice(price, sale);
  const hasDiscount = isSaleActive(sale) && sale.discountPercent > 0 && discounted < price;

  if (!hasDiscount) {
    return (
      <strong className={className}>
        {prefix}PKR {price.toLocaleString()}
      </strong>
    );
  }

  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 ${className}`}>
      <strong className="font-semibold">
        {prefix}PKR {discounted.toLocaleString()}
      </strong>
      <span className="text-[0.8em] font-normal line-through opacity-55">
        PKR {price.toLocaleString()}
      </span>
      <span className="rounded bg-rose-600/10 px-1.5 py-0.5 text-[0.65em] font-bold uppercase tracking-wide text-rose-700">
        {sale.discountPercent}% off
      </span>
    </span>
  );
}
