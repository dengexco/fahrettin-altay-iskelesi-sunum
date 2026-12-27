/**
 * Ekibin queue_project.py programının TypeScript karşılığı (canlı gösterim için).
 * Fonksiyonlar ve çağrı sırası Python ile birebir aynıdır; aynı tohumla aynı sayıları üretir.
 *
 *   Python                      TypeScript
 *   reset_random()              rng.reset()
 *   random_u()                  rng.u()
 *   exponential(avg)            rng.exponential(avg)
 *   from_data(values)           rng.fromData(values)
 *   simulate_once(...)          simulateOnce(...)
 *   simulate(...)               simulate(...)
 *   scenario_analysis(...)      scenarioAnalysis(...)
 */

export const SEED = 12345;
export const LONG_RUN = 10000;
export const REPS = 30;
export const T_VALUE = 2.045;
export const MULTIPLIER = 16807;
export const MODULUS = 2147483647;

/** Doğrusal eşlik üreteci (Lehmer / MINSTD). 16807·Z < 2⁵³ olduğu için JS sayılarıyla tam sonuç verir. */
export class Lcg {
  state: number;
  /** Üretilen sayı adedi (gösterim için) */
  count = 0;
  private seed: number;
  constructor(seed = SEED) {
    this.seed = seed;
    this.state = seed;
  }
  reset() {
    this.state = this.seed;
    this.count = 0;
  }
  u() {
    this.state = (MULTIPLIER * this.state) % MODULUS;
    this.count++;
    return this.state / MODULUS;
  }
  exponential(avg: number) {
    return -avg * Math.log(1 - this.u());
  }
  fromData(values: number[]) {
    return values[Math.floor(this.u() * values.length)];
  }
}

export const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
export function stdDev(v: number[]) {
  const m = mean(v);
  return Math.sqrt(v.reduce((a, x) => a + (x - m) ** 2, 0) / (v.length - 1));
}

export function simulateOnce(nextInterarrival: () => number, nextService: () => number, nCustomers: number, servers = 1) {
  let arrival = 0;
  const freeAt = new Array<number>(servers).fill(0);
  let totalWait = 0;
  let totalSystem = 0;
  for (let c = 0; c < nCustomers; c++) {
    arrival += nextInterarrival();
    const service = nextService();
    const k = freeAt.indexOf(Math.min(...freeAt));
    const start = Math.max(arrival, freeAt[k]);
    const wait = start - arrival;
    freeAt[k] = start + service;
    totalWait += wait;
    totalSystem += wait + service;
  }
  return [totalWait / nCustomers, totalSystem / nCustomers] as const;
}

export interface SimResult {
  wq: number;
  half: number;
  w: number;
  /** Her tekrarın Wq değeri */
  waits: number[];
}

export function simulate(nextInterarrival: () => number, nextService: () => number, nCustomers: number, servers = 1, reps = REPS, t = T_VALUE): SimResult {
  const waits: number[] = [];
  const durations: number[] = [];
  for (let r = 0; r < reps; r++) {
    const [wq, w] = simulateOnce(nextInterarrival, nextService, nCustomers, servers);
    waits.push(wq);
    durations.push(w);
  }
  return { wq: mean(waits), half: (t * stdDev(waits)) / Math.sqrt(reps), w: mean(durations), waits };
}

export const SCENARIOS = [
  { label: "S0", demand: 1.0, speed: 1.0, servers: 1 },
  { label: "S1", demand: 1.0, speed: 0.8, servers: 1 },
  { label: "S2", demand: 1.0, speed: 1.0, servers: 2 },
  { label: "S3", demand: 1.2, speed: 1.0, servers: 1 },
] as const;

export interface FullRun {
  "3a": SimResult;
  "3b": SimResult;
  "3c": SimResult;
  scenarios: { label: string; rho: number; long: SimResult; short: SimResult; change: number }[];
  /** Kullanılan toplam rassal sayı */
  uCount: number;
  ms: number;
}

/** analyze() fonksiyonunun benzetim kısmını Python ile aynı sırayla çalıştırır. */
export function runLikePython(interarrivals: number[], services: number[], nObserved: number): FullRun {
  const t0 = performance.now();
  const rng = new Lcg();
  let used = 0;
  rng.reset();
  const mI = mean(interarrivals);
  const mS = mean(services);
  const r3a = simulate(() => rng.exponential(mI), () => rng.exponential(mS), LONG_RUN);
  const r3b = simulate(() => rng.fromData(interarrivals), () => rng.fromData(services), LONG_RUN);
  const r3c = simulate(() => rng.fromData(interarrivals), () => rng.fromData(services), nObserved);
  used += rng.count;

  const rhoBase = mS / mI;
  let base: number | null = null;
  const scenarios = SCENARIOS.map((s) => {
    rng.reset();
    const interval = () => rng.fromData(interarrivals) / s.demand;
    const service = () => rng.fromData(services) * s.speed;
    const long = simulate(interval, service, LONG_RUN, s.servers);
    const short = simulate(interval, service, nObserved, s.servers);
    used += rng.count;
    if (base === null) base = long.wq;
    return { label: s.label, rho: (rhoBase * s.demand * s.speed) / s.servers, long, short, change: ((long.wq - base) / base) * 100 };
  });
  return { "3a": r3a, "3b": r3b, "3c": r3c, scenarios, uCount: used, ms: performance.now() - t0 };
}

export interface CustomConfig {
  input: "exp" | "data";
  demand: number;
  speed: number;
  servers: number;
  customers: number;
  reps: number;
  seed: number;
}

/** Serbest deney: tohum sıfırlanır, tek bir benzetim çalışır. */
export function runCustom(interarrivals: number[], services: number[], c: CustomConfig) {
  const t0 = performance.now();
  const rng = new Lcg(c.seed);
  const mI = mean(interarrivals);
  const mS = mean(services);
  const ia = c.input === "exp" ? () => rng.exponential(mI) / c.demand : () => rng.fromData(interarrivals) / c.demand;
  const sv = c.input === "exp" ? () => rng.exponential(mS) * c.speed : () => rng.fromData(services) * c.speed;
  const res = simulate(ia, sv, c.customers, c.servers, c.reps, tValue(c.reps - 1));
  return { ...res, rho: ((mS / mI) * c.demand * c.speed) / c.servers, uCount: rng.count, ms: performance.now() - t0 };
}

/** t(0,025; df) – yaygın serbestlik dereceleri için tablo, arada doğrusal yaklaşım. */
export function tValue(df: number) {
  const table: [number, number][] = [
    [4, 2.776], [9, 2.262], [14, 2.145], [19, 2.093], [24, 2.064], [29, 2.045], [39, 2.023], [49, 2.01], [99, 1.984], [199, 1.972],
  ];
  if (df <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    const [d1, t1] = table[i];
    const [d0, t0] = table[i - 1];
    if (df <= d1) return t0 + ((t1 - t0) * (df - d0)) / (d1 - d0);
  }
  return 1.96;
}

export interface HandRow {
  i: number;
  u1: number;
  ia: number;
  iaIdx: number | null;
  arrival: number;
  u2: number;
  service: number;
  svIdx: number | null;
  freeBefore: number;
  start: number;
  wait: number;
  finish: number;
}

/** Elle benzetim tablosu: simulate_once'ın ilk n müşterisi, her ara değeriyle. */
export function handSimulation(interarrivals: number[], services: number[], n: number, input: "exp" | "data"): HandRow[] {
  const rng = new Lcg();
  const mI = mean(interarrivals);
  const mS = mean(services);
  let arrival = 0;
  let freeAt = 0;
  const rows: HandRow[] = [];
  for (let i = 1; i <= n; i++) {
    const u1 = rng.u();
    const iaIdx = input === "data" ? Math.floor(u1 * interarrivals.length) : null;
    const ia = input === "data" ? interarrivals[iaIdx!] : -mI * Math.log(1 - u1);
    arrival += ia;
    const u2 = rng.u();
    const svIdx = input === "data" ? Math.floor(u2 * services.length) : null;
    const service = input === "data" ? services[svIdx!] : -mS * Math.log(1 - u2);
    const start = Math.max(arrival, freeAt);
    const wait = start - arrival;
    const row: HandRow = { i, u1, ia, iaIdx, arrival, u2, service, svIdx, freeBefore: freeAt, start, wait, finish: start + service };
    freeAt = row.finish;
    rows.push(row);
  }
  return rows;
}
