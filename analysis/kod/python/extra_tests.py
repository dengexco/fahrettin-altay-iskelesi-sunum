"""Sorulan ek testler: ki-kare uyum testi ve 30 müşteri x 100 tekrar denemesi.

queue_project.py değişmeden kullanılır; yalnızca Python standart kütüphanesi gerekir.
    python3 extra_tests.py          tabloyu yazar
    python3 extra_tests.py --json   sunumun okuduğu src/data/extra.json içeriğini yazar
"""
import json
import math
import sys

import queue_project as qp

# Ki-kare dağılımının 0,05 kritik değerleri (serbestlik derecesi -> değer)
CHI2_05 = {1: 3.841, 2: 5.991, 3: 7.815, 4: 9.488, 5: 11.070, 6: 12.592, 7: 14.067, 8: 15.507, 9: 16.919, 10: 18.307, 19: 30.144}
CUSTOMERS, REPEATS, T_99 = 30, 100, 1.984


def chi_square(data, avg, classes, estimated):
    """Eşit olasılıklı sınıflarla ki-kare uyum testi. H0: veri, ortalaması avg olan üstel dağılımdan gelir."""
    observed = [0] * classes
    for x in data:
        u = 1 - math.exp(-x / avg)
        observed[min(int(u * classes), classes - 1)] += 1
    expected = len(data) / classes
    value = sum((o - expected) ** 2 / expected for o in observed)
    df = classes - 1 - (1 if estimated else 0)  # ortalama veriden tahmin edildiyse bir derece daha düşer
    limits = [-avg * math.log(1 - i / classes) for i in range(1, classes)]
    return {"n": len(data), "k": classes, "expected": expected, "observed": observed, "limits": limits, "chi2": value, "df": df, "critical": CHI2_05[df], "accept": value < CHI2_05[df]}


def classes_for(n):
    """Her sınıfta beklenen sayı en az 5 olsun, sınıf sayısı 10'u geçmesin."""
    return min(10, n // 5)


def load(file_name):
    arrival, departure, service = qp.read_data(file_name)
    arrivals = [a for a in arrival if a is not None]
    return [b - a for a, b in zip(arrivals, arrivals[1:])], [s for s in service if s is not None]


def experiment(next_interval, next_service):
    """30 müşterilik gün 100 kez tekrarlanır: toplam 3000 müşteri."""
    qp.reset_random()
    waits = [qp.simulate_once(next_interval, next_service, CUSTOMERS)[0] for _ in range(REPEATS)]
    return {"wq": qp.mean(waits), "half": T_99 * qp.std_dev(waits) / math.sqrt(REPEATS), "min": min(waits), "max": max(waits)}


def analyze(file_name):
    intervals, services = load(file_name)
    result = {}
    for key, data in (("interarrival", intervals), ("service", services)):
        avg = qp.mean(data)
        d, critical = qp.ks_test(data)
        result[key] = {"mean": avg, "ks": {"D": d, "critical": critical, "accept": d < critical}, **chi_square(data, avg, classes_for(len(data)), True)}

    drawn = {"interarrival": [], "service": []}

    def draw(key, avg):
        x = qp.exponential(avg)
        drawn[key].append(x)
        return x

    m_a, m_s = result["interarrival"]["mean"], result["service"]["mean"]
    result["exponential"] = experiment(lambda: draw("interarrival", m_a), lambda: draw("service", m_s))
    # Üretilen 3000 sayı gerçekten üstel mi? Ortalama önceden bilindiği için df = k - 1
    result["generated"] = {k: {"mean": qp.mean(drawn[k]), **chi_square(drawn[k], avg, 20, False)} for k, avg in (("interarrival", m_a), ("service", m_s))}
    result["observedData"] = experiment(lambda: qp.from_data(intervals), lambda: qp.from_data(services))
    return result


if __name__ == "__main__":
    out = {"customers": CUSTOMERS, "repeats": REPEATS, "t": T_99, "ped": analyze("pedestrian.csv"), "veh": analyze("vehicle.csv")}
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False, indent=1))
    else:
        for name, r in (("YAYA", out["ped"]), ("ARAÇ", out["veh"])):
            print(f"\n{name}")
            for key, label in (("interarrival", "Gelişler arası"), ("service", "Hizmet")):
                c = r[key]
                print(f"  {label:<15} n={c['n']:<3} k={c['k']:<3} ki-kare={c['chi2']:7.2f}  kritik={c['critical']:.3f} (df={c['df']})  {'kabul' if c['accept'] else 'ret'}   K-S {'kabul' if c['ks']['accept'] else 'ret'}   gözlenen={c['observed']}")
            for key, label in (("exponential", "Üstel girdi"), ("observedData", "Gerçek veri")):
                e = r[key]
                print(f"  30x100 {label}: Wq = {e['wq']:.2f} ± {e['half']:.2f} s   (tekrarlar {e['min']:.1f} ile {e['max']:.1f} arası)")
            for key, g in r["generated"].items():
                print(f"  Üretilen 3000 {key}: ort={g['mean']:.2f}  ki-kare={g['chi2']:.2f}  kritik={g['critical']} (df={g['df']})  {'kabul' if g['accept'] else 'ret'}")
