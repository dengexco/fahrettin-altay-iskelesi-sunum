"use client";

import { createContext, useContext } from "react";

interface DeckEnv {
  /** Küçük önizleme: sürekli animasyonları kapatır. */
  thumbnail: boolean;
  index: number;
  total: number;
}

const DeckEnvContext = createContext<DeckEnv>({ thumbnail: false, index: 0, total: 0 });

export const DeckEnvProvider = DeckEnvContext.Provider;

export function useDeckEnv() {
  return useContext(DeckEnvContext);
}
