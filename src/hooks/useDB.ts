import { useEffect, useState } from "react";
import { getDatabase } from "../db/schema";

export function useDBReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    void getDatabase().then(() => setReady(true));
  }, []);
  return ready;
}
