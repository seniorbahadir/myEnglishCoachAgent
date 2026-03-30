import { useQuizStore } from "../stores/quiz";

export function useQuizSession() {
  const mode = useQuizStore((s) => s.mode);
  const queue = useQuizStore((s) => s.queue);
  const index = useQuizStore((s) => s.index);
  const results = useQuizStore((s) => s.results);
  const current = queue[index] ?? null;
  const done = index >= queue.length;
  return { mode, queue, index, results, current, done };
}
