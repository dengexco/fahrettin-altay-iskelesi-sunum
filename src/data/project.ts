/**
 * SUNUMUN VERİ KATMANI
 *
 *   OR 3 veri.xlsx ──xlsx_to_csv.py──▶ analysis/veri/*.csv
 *        ──kod/python/queue_project.py (ekibin programı, değiştirilmedi)
 *        ──export_results.py──▶ src/data/results.json  ──▶ slaytlar
 *
 * Tüm hattı yeniden çalıştırmak için:  npm run analiz
 */
import results from "./results.json";

export { results };

export const project = {
  university: "Manisa Celal Bayar Üniversitesi",
  faculty: "Mühendislik Fakültesi · Endüstri Mühendisliği",
  course: "IND 3205 Stokastik Süreçler",
  title: "Fahrettin Altay İskelesi'nde Yaya ve Araç Akışlarının Kuyruk Analizi",
  instructor: "Dr. Öğr. Üyesi Murat Şahin",
  date: "19.12.2026",
  team: ["Doğukan Ercan", "Haniye Housseini", "Mahmut Furkan Çiçek"],
};

export const observation = {
  place: "Fahrettin Altay (Üçkuyular) Feribot İskelesi, İzmir",
  route: "Üçkuyular ⇄ Bostanlı feribot hattı",
  date: "15 Aralık 2026, Salı",
  window: "16:16 – 16:41",
  weather: "Açık, güneşli, soğuk (~10 °C), rüzgârlı; yağış yok",
  method: "Kronometre ve video kaydı; zamanlar dk:sn biçiminde elle kaydedildi",
  format: "Ham Excel dosyası değiştirilmedi; saniyeye dönüşüm programın içinde yapılır",
};

export const photos = [
  { src: "/evidence/01-saha-genel.jpg", caption: "Sahanın genel görünümü", time: "16:16", w: 1600, h: 900 },
  { src: "/evidence/02-arac-kuyruk-alani.jpg", caption: "Araç kuyruk alanı ve dubalarla ayrılmış şeritler", time: "16:16", w: 1600, h: 894 },
  { src: "/evidence/03-yaya-giris-turnikesi.jpg", caption: "Üçkuyular yaya giriş kapısı", time: "16:38", w: 901, h: 1600 },
  { src: "/evidence/04-yaya-kuyrugu.jpg", caption: "Turnike girişinde oluşan yaya kuyruğu", time: "16:38", w: 899, h: 1600 },
  { src: "/evidence/05-binis-akisi.jpg", caption: "Rampada yaya biniş akışı ve bekleyen araçlar", time: "16:41", w: 1600, h: 899 },
  { src: "/evidence/06-gozlem-noktasi.jpg", caption: "Gözlem noktası", time: "16:16", w: 900, h: 1600 },
];

export type SystemKey = "ped" | "veh";
export type SystemData = (typeof results.systems)["ped"];
export const systems = results.systems as Record<SystemKey, SystemData>;
export const ped = systems.ped;
export const veh = systems.veh;
export const settings = results.settings;

export const SYS_COLOR: Record<SystemKey, string> = { ped: "#0891b2", veh: "#7a1fa2" };

/** Aynı renklerin yazıda kullanılan tonu (beyazda ≥ 4,5:1 kontrast) */
export const SYS_TEXT: Record<SystemKey, string> = { ped: "#0e7490", veh: "#7a1fa2" };

export const scenarioMeaning = [
  { id: "S0", name: "Mevcut sistem", change: "Değişiklik yok", meaning: "Referans durum" },
  { id: "S1", name: "Hizmet süresi −%20", change: "Hizmet süreleri × 0,8", meaning: "Daha hızlı kontrol işlemi" },
  { id: "S2", name: "İkinci hizmet noktası", change: "2 hizmet noktası", meaning: "Yoğun saatte ek personel / ikinci kapı" },
  { id: "S3", name: "Talep +%20", change: "Gelişler arası süreler ÷ 1,2", meaning: "Yoğun saat stres testi" },
];

export const weights = [
  { key: "data", label: "Gerçek veri toplama ve belgeleme", pct: 20 },
  { key: "model", label: "Kuyruk modelinin kurulması", pct: 20 },
  { key: "sim", label: "Benzetimin geliştirilmesi ve uygulanması", pct: 25 },
  { key: "scen", label: "Senaryo analizi", pct: 20 },
  { key: "report", label: "Rapor ve sunum", pct: 15 },
] as const;

/** Saniye biçimlendirici: 53.1 → "53,10 s" */
export const sec = (x: number, d = 2) =>
  `${x.toLocaleString("tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d })} s`;
export const num = (x: number, d = 2) =>
  Number.isFinite(x) ? x.toLocaleString("tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d }) : "∞";
export const pct = (x: number, d = 1) =>
  `%${Math.abs(x).toLocaleString("tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d })}`;
/** dk:sn biçimi */
export const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.round(s % 60)).padStart(2, "0")}`;
