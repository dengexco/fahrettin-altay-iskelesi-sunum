"use client";

import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { useDeckEnv } from "@/components/deck/env";
import { EMPTY_VIEW, LiveClient, type LiveView } from "./client";
import { onTeamLogout } from "./session";
import type { Role } from "./types";

/** Ekran açık kaldığı sürece canlı bağlantıyı tutar. */
export function useLive(role: Role, person?: string): { client: LiveClient; view: LiveView } {
  const [client] = useState(() => new LiveClient(role, person));
  useEffect(() => client.open(), [client]);
  useEffect(() => (role === "teacher" ? undefined : onTeamLogout(() => window.location.replace("/"))), [role]);
  const view = useSyncExternalStore(client.subscribe, client.getView, () => EMPTY_VIEW);
  return { client, view };
}

/** Sunucu saatiyle şimdi; saniyede iki kez yenilenir. İlk çizimde 0. */
export function useServerNow(offset: number) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 500);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, []);
  return now ? now + offset : 0;
}

const SharedContext = createContext<LiveClient | null>(null);

/** İçindeki etkileşimli slaytlar durumlarını bütün ekranlarla paylaşır. */
export function SharedProvider({ client, children }: { client: LiveClient; children: ReactNode }) {
  return <SharedContext.Provider value={client}>{children}</SharedContext.Provider>;
}

const none = () => () => {};

/**
 * Etkileşimli slaytlar için useState karşılığı. Canlı ekranda değer sunucudan gelir;
 * sağlayıcı yoksa (kendi hızında gezerken, küçük önizlemede) yalnızca o ekranda kalır.
 */
export function useShared<T>(key: string, initial: T): [T, (v: T) => void] {
  const client = useContext(SharedContext);
  const { index } = useDeckEnv();
  const view = useSyncExternalStore(client?.subscribe ?? none, client?.getView ?? (() => EMPTY_VIEW), () => EMPTY_VIEW);
  const [local, setLocal] = useState(initial);

  const live = client && view.state?.index === index ? ((view.state.shared[key] as T | undefined) ?? initial) : null;
  // Slayt ekrandan çıkarken son değer korunur, geçişte başa dönmüş gibi görünmez
  if (live !== null && live !== local && JSON.stringify(live) !== JSON.stringify(local)) setLocal(live);

  const set = useCallback(
    (v: T) => {
      setLocal(v);
      client?.share(key, v);
    },
    [client, key],
  );
  return [live ?? local, set];
}
