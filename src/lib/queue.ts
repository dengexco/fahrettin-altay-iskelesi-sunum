/**
 * M/M/c kuyruk modeli için analitik performans ölçütleri (Erlang C).
 * λ: geliş hızı, μ: hizmet noktası başına hizmet hızı, c: hizmet noktası sayısı.
 * Birimler tutarlı olmalı (ör. müşteri/dakika → süreler dakika).
 */
export interface MMcResult {
  stable: boolean;
  a: number; // trafik yoğunluğu λ/μ (Erlang)
  rho: number; // kullanım oranı λ/(cμ)
  p0: number; // sistemin boş olma olasılığı
  pWait: number; // gelen müşterinin beklemesi olasılığı (Erlang C)
  Lq: number; // kuyrukta ortalama müşteri
  Wq: number; // kuyrukta ortalama bekleme
  W: number; // sistemde ortalama süre
  L: number; // sistemde ortalama müşteri
}

function factorial(n: number) {
  let f = 1;
  for (let i = 2; i <= n; i++) f *= i;
  return f;
}

export function mmc(lambda: number, mu: number, c: number): MMcResult {
  const a = lambda / mu;
  const rho = a / c;
  if (rho >= 1) {
    return { stable: false, a, rho, p0: 0, pWait: 1, Lq: Infinity, Wq: Infinity, W: Infinity, L: Infinity };
  }
  let sum = 0;
  for (let n = 0; n < c; n++) sum += a ** n / factorial(n);
  const tail = a ** c / (factorial(c) * (1 - rho));
  const p0 = 1 / (sum + tail);
  const pWait = tail * p0;
  const Lq = (p0 * a ** c * rho) / (factorial(c) * (1 - rho) ** 2);
  const Wq = Lq / lambda;
  const W = Wq + 1 / mu;
  const L = lambda * W;
  return { stable: true, a, rho, p0, pWait, Lq, Wq, W, L };
}

export function mean(xs: number[]) {
  return xs.reduce((s, x) => s + x, 0) / xs.length;
}

export function std(xs: number[]) {
  const m = mean(xs);
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1));
}

/** Basit histogram: eşit genişlikli kutular. */
export function histogram(xs: number[], bins: number, max?: number) {
  const hi = max ?? Math.max(...xs);
  const w = hi / bins;
  const counts = Array.from({ length: bins }, () => 0);
  for (const x of xs) counts[Math.min(bins - 1, Math.floor(x / w))]++;
  return counts.map((count, i) => ({ x0: i * w, x1: (i + 1) * w, count }));
}

export const fmtNum = (x: number, d = 2) =>
  Number.isFinite(x) ? x.toLocaleString("tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d }) : "∞";

export const fmtPct = (x: number, d = 1) => `%${(x * 100).toLocaleString("tr-TR", { maximumFractionDigits: d, minimumFractionDigits: d })}`;

/** M/M/1 : GD/∞/∞ (ekibin mm1() fonksiyonunun TS karşılığı – etkileşimli slayt için). */
export function mm1(lam: number, mu: number) {
  const rho = lam / mu;
  if (rho >= 1) return { stable: false, rho, P0: 0, L: Infinity, Lq: Infinity, W: Infinity, Wq: Infinity };
  return { stable: true, rho, P0: 1 - rho, L: rho / (1 - rho), Lq: rho ** 2 / (1 - rho), W: 1 / (mu - lam), Wq: lam / (mu * (mu - lam)) };
}

/** M/M/1 : GD/K/∞ (ekibin mm1k() fonksiyonunun TS karşılığı). */
export function mm1k(lam: number, mu: number, K: number) {
  const rho = lam / mu;
  const P0 = Math.abs(rho - 1) < 1e-9 ? 1 / (K + 1) : (1 - rho) / (1 - rho ** (K + 1));
  let L = 0;
  for (let n = 0; n <= K; n++) L += n * P0 * rho ** n;
  const PK = P0 * rho ** K;
  const lamEff = lam * (1 - PK);
  const Lq = L - (1 - P0);
  return { rho, P0, PK, lamEff, L, Lq, W: L / lamEff, Wq: Lq / lamEff };
}
