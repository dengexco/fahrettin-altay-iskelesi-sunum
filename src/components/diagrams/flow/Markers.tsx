import { EDGE_STYLE, TONE_KEYS, TONES } from "./tones";
import type { Tone } from "./types";

export const markerId = (uid: string, tone: Tone) => `${uid}-arrow-${tone}`;

/** Her ton için tek ok başı tanımı; boyut hat kalınlığından bağımsız (userSpaceOnUse). */
export function ArrowMarkers({ uid }: { uid: string }) {
  const s = EDGE_STYLE.arrow;
  return (
    <defs>
      {TONE_KEYS.map((t) => (
        <marker
          key={t}
          id={markerId(uid, t)}
          viewBox="0 0 12 12"
          refX="11"
          refY="6"
          markerWidth={s}
          markerHeight={s}
          markerUnits="userSpaceOnUse"
          orient="auto-start-reverse"
        >
          <path d="M1,1.5 L11,6 L1,10.5 L3.6,6 z" fill={TONES[t]} />
        </marker>
      ))}
    </defs>
  );
}
