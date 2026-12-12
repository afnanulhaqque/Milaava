export function readList(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(key) ?? "[]");
  } catch {
    return [];
  }
}

export function writeList(key: string, value: string[]) {
  if (typeof window !== "undefined") localStorage.setItem(key, JSON.stringify(value));
}
