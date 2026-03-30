import { useCallback, useState } from "react";
import { countDueToday, getQuizQueueOrdered } from "../db/srs";
import type { WordWithSrs } from "../types";

export function useDueCount() {
  const [due, setDue] = useState(0);
  const refresh = useCallback(async () => {
    setDue(await countDueToday());
  }, []);
  return { due, refresh };
}

export async function loadQuizQueue(limit = 20): Promise<WordWithSrs[]> {
  return getQuizQueueOrdered(limit);
}
