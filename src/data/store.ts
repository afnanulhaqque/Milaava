import { useCallback, useEffect, useState } from "react";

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

export function useStoredList(key: string): [string[], (value: string[]) => void] {
  const [list, setList] = useState<string[]>([]);

  useEffect(() => {
    setList(readList(key));
  }, [key]);

  const updateList = useCallback(
    (value: string[]) => {
      setList(value);
      writeList(key, value);
    },
    [key],
  );

  return [list, updateList];
}
