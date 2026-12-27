"use client";

import { Binary, Calculator, Dice5, FileText, FlaskConical, GitBranch, Play, Repeat, Sigma, TestTube2 } from "lucide-react";
import { CodeWalkthrough, type WalkStep } from "@/components/code/CodeWalkthrough";
import type { SlideDef } from "@/components/deck/types";
import { FlowCanvas, NodeCard } from "@/components/diagrams/FlowCanvas";
import { SlideShell } from "@/components/ui/SlideShell";
import code from "@/data/code.json";

const M = ({ children }: { children: React.ReactNode }) => <code className="rounded bg-veil/[0.08] px-1.5 py-0.5 font-mono text-[16px] text-sky">{children}</code>;

export const codeMap: SlideDef = {
  id: "kod-yapisi",
  title: "Programın yapısı",
  section: "Kod",
  steps: 3,
  render: ({ step }) => (
    <SlideShell section="Kod" title={<>queue_project.py: <span className="text-gradient">fonksiyonlar nasıl bağlanıyor?</span></>} lead={`${code.lines.length} satır · yalnızca Python standart kütüphanesi (csv, math, pathlib) · rapor Ek B ile aynı dosya`}>
      <div className="flex h-full items-center justify-center">
        <FlowCanvas
          width={1690}
          height={560}
          step={step}
          nodes={[
            { id: "main", x: 0, y: 228, w: 220, h: 100, at: 0, content: <NodeCard icon={Play} title="__main__" sub="yaya + araç" tone="sky" /> },
            { id: "an", x: 290, y: 228, w: 230, h: 100, at: 0, content: <NodeCard icon={GitBranch} title="analyze()" sub="bir sistemin tüm analizi" core /> },
            { id: "rd", x: 610, y: 0, w: 326, h: 92, at: 1, content: <NodeCard icon={FileText} title="read_data()" sub="to_seconds()" /> },
            { id: "ks", x: 610, y: 116, w: 326, h: 92, at: 1, content: <NodeCard icon={TestTube2} title="ks_test()" sub="mean(), std_dev()" /> },
            { id: "an1", x: 610, y: 232, w: 326, h: 92, at: 1, content: <NodeCard icon={Calculator} title="mm1() · mm1k()" sub="Model 1 · Model 2" /> },
            { id: "sim", x: 610, y: 348, w: 326, h: 92, at: 2, content: <NodeCard icon={Repeat} title="simulate()" sub="30 tekrar + GA" tone="lilac" /> },
            { id: "sc", x: 610, y: 464, w: 326, h: 92, at: 2, content: <NodeCard icon={FlaskConical} title="scenario_analysis()" sub="S0–S3" tone="amber" /> },
            { id: "once", x: 996, y: 348, w: 288, h: 92, at: 2, content: <NodeCard icon={Sigma} title="simulate_once()" sub="tek tekrar, N müşteri" tone="lilac" /> },
            { id: "exp", x: 1340, y: 256, w: 250, h: 92, at: 3, content: <NodeCard icon={Dice5} title="exponential()" sub="−m·ln(1−U)" /> },
            { id: "fd", x: 1340, y: 440, w: 250, h: 92, at: 3, content: <NodeCard icon={Dice5} title="from_data()" sub="⌊U·n⌋" /> },
            { id: "u", x: 1340, y: 72, w: 250, h: 92, at: 3, content: <NodeCard icon={Binary} title="random_u()" sub="LCG · reset_random()" tone="sky" /> },
          ]}
          edges={[
            { from: "main", to: "an", at: 0, tone: "sky" },
            { from: "an", to: "rd", at: 1, fromSide: "r", toSide: "l", fromOffset: -36, orth: true, bend: 565 },
            { from: "an", to: "ks", at: 1, fromSide: "r", toSide: "l", fromOffset: -18, orth: true, bend: 565 },
            { from: "an", to: "an1", at: 1, fromSide: "r", toSide: "l", fromOffset: 0, orth: true, bend: 565 },
            { from: "an", to: "sim", at: 2, fromSide: "r", toSide: "l", fromOffset: 18, orth: true, bend: 565, tone: "lilac" },
            { from: "an", to: "sc", at: 2, fromSide: "r", toSide: "l", fromOffset: 36, orth: true, bend: 565, tone: "amber" },
            { from: "sc", to: "sim", at: 2, fromSide: "t", toSide: "b", tone: "amber", flow: false },
            { from: "sim", to: "once", at: 2, tone: "lilac" },
            { from: "once", to: "exp", at: 3, fromSide: "r", toSide: "l" },
            { from: "once", to: "fd", at: 3, fromSide: "r", toSide: "l" },
            { from: "exp", to: "u", at: 3, fromSide: "t", toSide: "b", tone: "sky" },
            { from: "fd", to: "u", at: 3, fromSide: "r", toSide: "r", orth: true, bend: 1648, tone: "sky", label: "U(0,1)", labelAt: 0.5 },
          ]}
        />
      </div>
    </SlideShell>
  ),
};

function codeSlide(opts: {
  id: string;
  title: string;
  heading: React.ReactNode;
  from: string;
  to: string;
  fontSize?: number;
  /** Kod panelinin genişliği (uzun satırlar için) */
  codeWidth?: number;
  steps: WalkStep[];
}): SlideDef {
  return {
    id: opts.id,
    title: opts.title,
    section: "Kod açıklaması",
    steps: opts.steps.length - 1,
    render: ({ step }) => (
      <SlideShell section="Kod açıklaması" title={opts.heading}>
        <CodeWalkthrough from={opts.from} to={opts.to} steps={opts.steps} step={step} fontSize={opts.fontSize ?? 17} codeWidth={opts.codeWidth} />
      </SlideShell>
    ),
  };
}

export const code1 = codeSlide({
  id: "kod-1-ayarlar",
  title: "Kod 1 · Ayarlar ve zaman dönüşümü",
  heading: <>Ayarlar ve <span className="text-gradient">dk:sn → saniye</span></>,
  from: "import csv",
  to: "return int(minutes) * 60",
  fontSize: 17,
  steps: [
    { from: "import csv", to: "from pathlib", title: "Yalnızca standart kütüphane", body: <>Ek paket yok: <M>csv</M> veri okuma, <M>math</M> log/exp/sqrt, <M>pathlib</M> dosya yolu.</> },
    { from: "SEED = 12345", to: "REPS = 30", title: "Benzetim ayarları", body: <><M>SEED</M> LCG tohumu Z₀; <M>LONG_RUN</M> uzun dönem tekrar başına 10 000 müşteri; <M>REPS</M> 30 bağımsız tekrar.</> },
    { from: "T_VALUE", to: "K_VEH", title: "t değeri ve kapasiteler", body: <><M>T_VALUE</M> = t(0,025; 29) = 2,045 → %95 GA. <M>K_PED</M>=10, <M>K_VEH</M>=5: Model 2 kapasiteleri.</> },
    { from: "DATA_DIR", title: "Veri klasörü", body: <>Program dosyasından iki üst klasördeki <M>veri/</M> klasörü: pedestrian.csv ve vehicle.csv buradan okunur.</> },
    { from: "def to_seconds", to: "return int(minutes)", title: "to_seconds(): zaman dönüşümü", body: <>Eksik kayıt <M>&quot;-&quot;</M> → <M>None</M>. &quot;dk:sn&quot; ikiye bölünür: dakika×60 + saniye. Ham Excel değişmeden kalır.</> },
  ],
});

export const code2 = codeSlide({
  id: "kod-2-veri",
  title: "Kod 2 · Veri okuma ve istatistik",
  heading: <>Veri okuma ve <span className="text-gradient">temel istatistik</span></>,
  from: "def read_data",
  to: "return math.sqrt",
  fontSize: 19,
  steps: [
    { from: "def read_data", to: "arrival, departure, service = [], [], []", title: "Üç liste", body: <>Her müşteri için geliş, ayrılış ve hizmet süresi ayrı listelerde tutulur.</> },
    { from: "with (DATA_DIR", to: "service.append", title: "CSV satır satır okunur", body: <><M>csv.DictReader</M> sütun adlarıyla okur; her değer <M>to_seconds()</M> ile saniyeye çevrilir.</> },
    { from: "return arrival, departure, service", title: "Ham listeler döner", body: <>Eksik değerler <M>None</M> olarak kalır; temizleme <M>analyze()</M> içinde yapılır.</> },
    { from: "def mean", to: "return sum(values)", title: "mean(): aritmetik ortalama", body: <>x̄ = Σx / n. λ = 1/x̄(gelişler arası), μ = 1/x̄(hizmet) için kullanılır.</> },
    { from: "def std_dev", to: "return math.sqrt", title: "std_dev(): örneklem std. sapması", body: <>s = √[Σ(x − x̄)² / (n − 1)]. Hem veri özetinde hem güven aralığında kullanılır.</> },
  ],
});

export const code3 = codeSlide({
  id: "kod-3-lcg",
  title: "Kod 3 · LCG rassal sayı üreteci",
  heading: <>Rassal sayı üreteci: <span className="text-gradient">LCG</span></>,
  from: "MULTIPLIER = 16807",
  to: "return state / MODULUS",
  fontSize: 20,
  steps: [
    { from: "MULTIPLIER", to: "state = SEED", title: "Parametreler", body: <>a = 16807, m = 2³¹ − 1 (Lehmer / MINSTD). <M>state</M> = Zᵢ, başlangıçta tohum 12345.</> },
    { from: "def reset_random", to: "state = SEED", title: "reset_random(): ortak rassal sayılar", body: <>Her sistem ve her senaryo aynı tohumla başlar. Senaryolar arasındaki fark şanstan değil, yapılan değişiklikten gelir.</> },
    { from: "def random_u", to: "state = (MULTIPLIER", title: "Zᵢ = a·Zᵢ₋₁ mod m", body: <>Her çağrıda durum güncellenir. İlk değerler: 207 482 415 → 1 790 989 824 → 2 035 175 616.</> },
    { from: "return state / MODULUS", title: "Uᵢ = Zᵢ / m ∈ (0,1)", body: <>Düzgün dağılımlı sayı: 0,0966 · 0,8340 · 0,9477 … Tüm rassal girdiler buradan türetilir.</> },
  ],
});

export const code4 = codeSlide({
  id: "kod-4-ters-donusum",
  title: "Kod 4 · Ters dönüşüm ve K-S testi",
  heading: <>Ters dönüşüm ve <span className="text-gradient">K-S testi</span></>,
  from: "def exponential",
  to: "return D, critical",
  fontSize: 18,
  steps: [
    { from: "def exponential", to: "return -avg", title: "exponential(avg): sürekli ters dönüşüm", body: <>U = F(x) = 1 − e^(−x/m) çözülür: <M>x = −m·ln(1 − U)</M>. <M>avg</M> = ortalama süre m.</> },
    { from: "def from_data", to: "return values[index]", title: "from_data(values): ayrık ters dönüşüm", body: <>Her gözlem 1/n olasılıklı. <M>int(U·n)</M> 0 tabanlı sıra → ⌊U·n⌋+1. gözlem seçilir.</> },
    { from: "def ks_test", to: "avg = mean(data)", title: "K-S: hazırlık", body: <>Veri sıralanır; üstel dağılımın parametresi örneklem ortalamasından tahmin edilir.</> },
    { from: "for i, value", to: "D = max", title: "En büyük fark D", body: <>Her noktada F(x) ile ampirik dağılımın i/n ve (i+1)/n basamakları karşılaştırılır; en büyük mutlak fark D.</> },
    { from: "critical = 1.36", to: "return D, critical", title: "Kritik değer", body: <>α = 0,05 için 1,36/√n. D &lt; kritik → H₀ (üstel) kabul edilir.</> },
  ],
});

export const code5 = codeSlide({
  id: "kod-5-mm1",
  title: "Kod 5 · Model 1: mm1()",
  heading: <>Model 1: <span className="text-gradient">mm1(lam, mu)</span></>,
  from: "def mm1(lam, mu)",
  to: '"Wq": lam / (mu * (mu - lam))',
  fontSize: 22,
  steps: [
    { from: "rho = lam / mu", title: "Kullanım oranı ρ = λ/μ", body: <>Kararlılık koşulu ρ &lt; 1. <M>analyze()</M> ρ ≥ 1 ise modelleri hiç hesaplamaz.</> },
    { from: '"P0": 1 - rho', title: "P₀ = 1 − ρ", body: <>Sistemin boş olma olasılığı. Yaya: 0,092 · Araç: 0,546.</> },
    { from: '"L": rho', to: '"Lq": rho', title: "L ve Lq", body: <>L = ρ/(1−ρ) sistemdeki, Lq = ρ²/(1−ρ) kuyruktaki ortalama müşteri.</> },
    { from: '"W": 1 / (mu - lam)', to: '"Wq": lam', title: "W ve Wq", body: <>W = 1/(μ−λ), Wq = λ/[μ(μ−λ)]. λ ve μ saniye başına olduğundan sonuç saniyedir.</> },
  ],
});

export const code6 = codeSlide({
  id: "kod-6-mm1k",
  title: "Kod 6 · Model 2: mm1k()",
  heading: <>Model 2: <span className="text-gradient">mm1k(lam, mu, K)</span></>,
  from: "def mm1k",
  to: '"Wq": Lq / lam_eff',
  fontSize: 18,
  steps: [
    { from: "rho = lam / mu", to: "P0 = (1 - rho)", title: "P₀ (sınırlı kapasite)", body: <>P₀ = (1 − ρ) / (1 − ρ^(K+1)). ρ ≥ 1 olsa bile tanımlıdır (ρ = 1 hariç).</> },
    { from: "L = 0", to: "L += n * P0", title: "L = Σ n·Pₙ", body: <>Pₙ = P₀·ρⁿ, n = 0…K. Sistemdeki ortalama müşteri doğrudan toplamla bulunur.</> },
    { from: "PK = P0", to: "lam_eff", title: "Engellenme ve etkin geliş", body: <>P_K: sistem doluyken gelenin giremem olasılığı. λ_eff = λ(1 − P_K): sisteme gerçekten giren akış.</> },
    { from: "Lq = L - (1 - P0)", title: "Lq = L − (1 − P₀)", body: <>Hizmetteki ortalama müşteri sayısı (1 − P₀) düşülür.</> },
    { from: "return {", to: '"Wq": Lq / lam_eff', title: "Little yasası λ_eff ile", body: <>W = L/λ_eff, Wq = Lq/λ_eff. Yaya: Wq = 62,95 s (gözlenen 53,10 s’ye en yakın model).</> },
  ],
});

export const code7 = codeSlide({
  id: "kod-7-simulate-once",
  title: "Kod 7 · Bir tekrar: simulate_once()",
  heading: <>Bir tekrar: <span className="text-gradient">simulate_once()</span></>,
  from: "def simulate_once",
  to: "return total_wait / n_customers",
  fontSize: 18,
  steps: [
    { from: "def simulate_once", to: "# goes to the server", title: "Girdi fonksiyonları", body: <><M>next_interarrival</M> ve <M>next_service</M> parametre olarak gelir: aynı kod hem üstel hem gerçek veriyle çalışır. <M>servers</M> S2 için 2 olur.</> },
    { from: "arrival = 0", to: "total_system = 0", title: "Başlangıç durumu", body: <><M>free_at</M>: her hizmet noktasının boşalacağı an (başta hepsi 0). Toplamlar sıfırlanır.</> },
    { from: "for _ in range", to: "service = next_service()", title: "Geliş ve hizmet süresi", body: <>Geliş saati = önceki geliş + yeni gelişler arası süre. Hizmet süresi müşteriye atanır.</> },
    { from: "k = free_at.index", to: "start = max", title: "En erken boşalan nokta", body: <>Sıradaki müşteri en erken boşalan noktaya gider (FIFO). Başlangıç = max(geliş, o noktanın boşalma anı).</> },
    { from: "wait = start - arrival", to: "free_at[k] = start + service", title: "Bekleme ve bitiş", body: <>Bekleme = başlangıç − geliş. Nokta, başlangıç + hizmet anına kadar dolu.</> },
    { from: "total_wait += wait", to: "return total_wait", title: "Ortalamalar", body: <>Wq = Σbekleme / N, W = Σ(bekleme + hizmet) / N. Tek tekrarın sonucu döner.</> },
  ],
});

export const code8 = codeSlide({
  id: "kod-8-simulate",
  title: "Kod 8 · Tekrarlar ve senaryo tanımları",
  heading: <>30 tekrar, güven aralığı ve <span className="text-gradient">senaryolar</span></>,
  from: "def simulate(next_interarrival",
  to: '("S3 Demand +20% (peak)"',
  fontSize: 18,
  steps: [
    { from: "waits, durations", to: "durations.append(w)", title: "REPS = 30 bağımsız tekrar", body: <>RNG durumu tekrarlar arasında sürer: her tekrar farklı rassal sayı dizisi kullanır, bu yüzden bağımsızdır.</> },
    { from: "half_width", title: "%95 GA yarı genişliği", body: <>h = t(0,025; 29)·s/√30 = 2,045·s/√30. Sonuç: ortalama Wq ± h.</> },
    { from: "return mean(waits)", title: "Dönen değerler", body: <>(ortalama Wq, yarı genişlik, ortalama W).</> },
    { from: "SCENARIOS = [", to: '("S3 Demand', title: "Senaryo tablosu", body: <>(ad, talep çarpanı, hizmet çarpanı, nokta sayısı). S1: hizmet × 0,8 · S2: 2 nokta · S3: gelişler arası ÷ 1,2.</> },
  ],
});

export const code9 = codeSlide({
  id: "kod-9-senaryo",
  title: "Kod 9 · scenario_analysis()",
  heading: <>Senaryo analizi: <span className="text-gradient">scenario_analysis()</span></>,
  from: "def scenario_analysis",
  to: "print()",
  fontSize: 16,
  codeWidth: 1140,
  steps: [
    { from: "rho_base", title: "Temel kullanım oranı", body: <>ρ = ortalama hizmet / ortalama gelişler arası = λ/μ.</> },
    { from: "for label, demand", to: "reset_random()", title: "Her senaryo için ρ ve ortak tohum", body: <>ρ = ρ₀ · talep · hizmet çarpanı / nokta sayısı. <M>reset_random()</M> → her senaryo aynı rassal sayılarla.</> },
    { from: "def interval", to: "return from_data(services) * speed", title: "Değiştirilmiş girdiler", body: <>Gelişler arası süre ÷ talep (S3: daha sık geliş). Hizmet süresi × hız (S1: %20 daha kısa).</> },
    { from: "long_wait, long_margin", to: "short_wait", title: "Uzun ve kısa dönem", body: <>Uzun: 10 000 müşteri (kararlı durum). Kısa: gözlemdeki müşteri sayısı (58 / 25).</> },
    { from: "if base_wait is None", to: 'flag = "', title: "Değişim yüzdesi ve kararsızlık", body: <>Değişim = (Wq − Wq_S0)/Wq_S0 · 100. ρ ≥ 1 ise satır &quot;unstable&quot; olarak işaretlenir.</> },
  ],
});

export const code10 = codeSlide({
  id: "kod-10-analyze-veri",
  title: "Kod 10 · analyze(): veri hazırlama",
  heading: <>analyze(): <span className="text-gradient">veriden parametreye</span></>,
  from: "def analyze",
  to: "mu = 1 / mean_service",
  fontSize: 18,
  steps: [
    { from: "reset_random()", to: "arrival, departure, service = read_data", title: "Ortak tohum ve okuma", body: <>Her sistem aynı tohumla başlar; CSV okunur.</> },
    { from: "arrivals = [a for a", title: "Geçerli gelişler", body: <>Geliş zamanı olmayan kayıtlar (ör. araç 14 referansı) çıkarılır.</> },
    { from: "interarrivals = [", title: "Gelişler arası süreler", body: <>Ardışık gelişlerin farkı: Aᵢ = tᵢ − tᵢ₋₁. n geliş → n − 1 süre.</> },
    { from: "services = [s for s", title: "Geçerli hizmet süreleri", body: <>Eksik hizmet kayıtları çıkarılır (ör. yaya 11). Yaya 51, araç 25 süre.</> },
    { from: "observed_wq, observed_w", to: "observed_w.append(d - a)", title: "Gözlenen bekleme", body: <>Üç değeri de olan kayıtlarda: Wq = ayrılış − geliş − hizmet, W = ayrılış − geliş. Negatif çıkanlar (tutarsız kayıt) atılır.</> },
    { from: "mean_interval = mean", to: "mu = 1 / mean_service", title: "Parametre tahmini", body: <>λ = 1/ortalama gelişler arası, μ = 1/ortalama hizmet (saniye başına).</> },
  ],
});

export const code11 = codeSlide({
  id: "kod-11-analyze-model",
  title: "Kod 11 · analyze(): test ve modeller",
  heading: <>analyze(): <span className="text-gradient">özet, test ve modeller</span></>,
  from: 'print("=" * 66)',
  to: "lambda_eff = {limited",
  fontSize: 15,
  codeWidth: 1206,
  steps: [
    { from: 'print(f"Observed', to: 'print("(For an exponential', title: "Veri özeti", body: <>Geliş/hizmet sayısı, ortalama ve std. sapma, λ ve μ (/dk) ve ρ yazdırılır. Üstel dağılımda std ≈ ortalama hatırlatması.</> },
    { from: 'print("\\nK-S test', to: "print(f\"  {label}", title: "K-S testi her iki veri için", body: <>Gelişler arası ve hizmet süreleri için D ve kritik değer; D &lt; kritik → kabul.</> },
    { from: "if lam >= mu", to: "return", title: "Kararlılık kontrolü", body: <>ρ ≥ 1 ise kararlı durum yok: analitik model ve benzetim çalıştırılmaz.</> },
    { from: "unlimited = mm1", to: "lambda_eff = {limited", title: "Model 1 ve Model 2", body: <>Aynı λ ve μ ile iki analitik model; Model 2’de K sisteme göre 10 veya 5.</> },
  ],
});

export const code12 = codeSlide({
  id: "kod-12-deneyler",
  title: "Kod 12 · Deneyler ve çıktı",
  heading: <>Deneyler 3a · 3b · 3c ve <span className="text-gradient">çıktı tablosu</span></>,
  from: "def sample_interval",
  to: 'analyze("VEHICLE"',
  fontSize: 14.5,
  steps: [
    { from: "def sample_interval", to: "return from_data(services)", title: "Gerçek veriden örnekleme", body: <>Gözlenen gelişler arası ve hizmet süreleri <M>from_data()</M> ile yeniden örneklenir.</> },
    { from: '("Model 3a', to: "simulate(lambda: exponential", title: "3a · üstel, uzun dönem", body: <>Model 1 ile aynı varsayım: doğrulama deneyi.</> },
    { from: '("Model 3b', title: "3b · gerçek veri, uzun dönem", body: <>10 000 müşteri, gözlenen dağılımlar.</> },
    { from: '("Model 3c', title: "3c · gerçek veri, kısa dönem", body: <>Gözlemdeki müşteri sayısı kadar: gözlemle adil karşılaştırma.</> },
    { from: "print(f\"\\n{'Method'", to: 'print(f"(±: 95%', title: "Karşılaştırma tablosu", body: <>Gözlenen, Model 1, Model 2 ve üç benzetim için Wq ve W yan yana (rapor Tablo 5.1–5.2).</> },
    { from: "scenario_analysis(interarrivals", to: 'analyze("VEHICLE"', title: "Senaryolar ve program girişi", body: <>Her sistem için senaryo analizi; program yaya (K=10) ve araç (K=5) için çalışır.</> },
  ],
});
