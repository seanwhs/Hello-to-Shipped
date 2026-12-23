import { useCallback, useState } from "react";
import { PROGRESS_KEY } from "@/lib/types";

export interface ReadingProgress {
  [bookId: string]: string; // bookId -> section id currently being read
}

function readAll(): ReadingProgress {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? "{}") as ReadingProgress;
  } catch {
    return {};
  }
}

/** Track which section of a book the reader is on (persisted locally). */
export function useReadingProgress(bookId: string) {
  const [current, setCurrent] = useState<string>(() => readAll()[bookId] ?? "");

  const mark = useCallback(
    (sectionId: string) => {
      setCurrent(sectionId);
      try {
        const all = readAll();
        all[bookId] = sectionId;
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(all));
      } catch {
        // persistence is best-effort (private mode)
      }
    },
    [bookId],
  );

  return { current, mark };
}
