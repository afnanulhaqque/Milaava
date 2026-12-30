import * as React from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExpandableSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  expandedWidthClass?: string;
  type?: "text" | "search";
  ariaLabel?: string;
}

export function ExpandableSearch({
  value,
  onChange,
  placeholder = "Search...",
  className,
  expandedWidthClass = "w-64 sm:w-72",
  type = "search",
  ariaLabel,
}: ExpandableSearchProps) {
  const [open, setOpen] = React.useState(() => value.length > 0);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const isExpanded = open || value.length > 0;

  const handleOpen = () => {
    setOpen(true);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  const handleBlur = () => {
    if (!value.trim()) {
      setOpen(false);
    }
  };

  const handleClear = () => {
    onChange("");
    setOpen(false);
    inputRef.current?.blur();
  };

  return (
    <div
      className={cn(
        "relative inline-flex h-10 items-center overflow-hidden rounded-full border border-border bg-background/90 shadow-xs transition-[width,box-shadow,border-color,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        isExpanded
          ? cn(expandedWidthClass, "border-primary ring-2 ring-primary/15")
          : "w-10 cursor-pointer hover:border-foreground/30 hover:bg-muted/60",
        className,
      )}
    >
      <button
        type="button"
        onClick={handleOpen}
        aria-label={ariaLabel || placeholder}
        aria-expanded={isExpanded}
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center text-muted-foreground transition-colors",
          isExpanded ? "text-foreground" : "hover:text-foreground",
        )}
      >
        <Search className="h-4 w-4" />
      </button>

      <input
        ref={inputRef}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={handleBlur}
        placeholder={placeholder}
        tabIndex={isExpanded ? 0 : -1}
        aria-hidden={!isExpanded}
        className={cn(
          "h-full min-w-0 flex-1 bg-transparent pr-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none transition-opacity duration-200",
          isExpanded ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      {isExpanded && value.length > 0 && (
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleClear}
          aria-label="Clear search"
          className="mr-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
