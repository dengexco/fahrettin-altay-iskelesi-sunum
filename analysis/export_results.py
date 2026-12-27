"""
Sunum için dışa aktarma yardımcısı (projenin parçası DEĞİL).

Ekibin programını (kod/python/queue_project.py) hiç değiştirmeden içe aktarır,
fonksiyonlarını raporla AYNI sırada çağırır ve tüm sonuçları
src/data/results.json dosyasına yazar. Böylece slaytlardaki her sayı,
rapordaki Ek C çıktısıyla birebir aynıdır.

Çalıştırma:  .venv/bin/python export_results.py
"""
import importlib.util
import json
import math
import statistics
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("qp", HERE / "kod" / "python" / "queue_project.py")
qp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(qp)

OUT = HERE.parent / "src" / "data" / "results.json"


def describe(x):
    s = sorted(x)
    q = statistics.quantiles(s, n=4, method="inclusive")
    m = qp.mean(s)
    sd = qp.std_dev(s)
    return {"n": len(s), "mean": m, "std": sd, "cv": sd / m, "min": s[0], "max": s[-1],
            "median": statistics.median(s), "q1": q[0], "q3": q[2]}


def system(key, name, file_name, K):
    # --- analyze() ile aynı sıra ---
    qp.reset_random()
    arrival, departure, service = qp.read_data(file_name)
    arrivals = [a for a in arrival if a is not None]
    ia = [e - s for s, e in zip(arrivals, arrivals[1:])]
    services = [s for s in service if s is not None]

    obs_wq, obs_w, records = [], [], []
    for a, d, s in zip(arrival, departure, service):
        rec = {"arrival": a, "departure": d, "service": s, "wq": None}
        if None not in (a, d, s) and d - a >= s:
            obs_wq.append(d - a - s)
            obs_w.append(d - a)
            rec["wq"] = d - a - s
        records.append(rec)

    mi, ms = qp.mean(ia), qp.mean(services)
    lam, mu = 1 / mi, 1 / ms
    ks = {}
    for label, data in (("inter_arrival", ia), ("service", services)):
        D, crit = qp.ks_test(data)
        ks[label] = {"D": D, "critical": crit, "accepted": D < crit}

    m1, m2 = qp.mm1(lam, mu), qp.mm1k(lam, mu, K)

    def si():
        return qp.from_data(ia)

    def ss():
        return qp.from_data(services)

    sim3a = qp.simulate(lambda: qp.exponential(mi), lambda: qp.exponential(ms), qp.LONG_RUN)
    sim3b = qp.simulate(si, ss, qp.LONG_RUN)
    sim3c = qp.simulate(si, ss, len(arrivals))

    # --- scenario_analysis() ile aynı sıra ---
    rho_base = ms / mi
    scen, base = [], None
    for label, demand, speed, servers in qp.SCENARIOS:
        rho = rho_base * demand * speed / servers
        qp.reset_random()

        def interval():
            return qp.from_data(ia) / demand

        def serv():
            return qp.from_data(services) * speed

        lw, lm, lW = qp.simulate(interval, serv, qp.LONG_RUN, servers)
        sw, sm, _ = qp.simulate(interval, serv, len(arrivals), servers)
        base = lw if base is None else base
        scen.append({"label": label, "demand": demand, "speed": speed, "servers": servers, "rho": rho,
                     "wq_long": [lw, lm], "wq_short": [sw, sm], "w_long": lW,
                     "change": (lw - base) / base * 100, "unstable": rho >= 1})

    # Model 3a'nın tekrar bazında Wq değerleri (yalnızca grafik için; simulate() ile aynı akış)
    qp.reset_random()
    reps = [qp.simulate_once(lambda: qp.exponential(mi), lambda: qp.exponential(ms), qp.LONG_RUN)[0]
            for _ in range(qp.REPS)]

    def sim(t):
        return {"wq": t[0], "half": t[1], "w": t[2]}

    return key, {
        "name": name, "file": file_name, "K": K,
        "n_arrivals": len(arrivals), "n_services": len(services),
        "span": arrivals[-1] - arrivals[0] if arrivals else 0,
        "inter_arrival": ia, "service": services, "observed_wq_values": obs_wq,
        "records": records,
        "describe": {"inter_arrival": describe(ia), "service": describe(services),
                     "wq": describe(obs_wq), "w": describe(obs_w)},
        "lambda": lam, "mu": mu, "rho": lam / mu, "ks": ks,
        "mm1": m1, "mm1k": m2,
        "observed": {"wq": qp.mean(obs_wq), "w": qp.mean(obs_w)},
        "sim": {"3a": sim(sim3a), "3b": sim(sim3b), "3c": sim(sim3c)},
        "reps_3a": reps,
        "scenarios": scen,
    }


def lcg_first(n=3):
    qp.reset_random()
    out = []
    for _ in range(n):
        u = qp.random_u()
        out.append({"z": qp.state, "u": u})
    qp.reset_random()
    return out


result = {
    "settings": {"seed": qp.SEED, "long_run": qp.LONG_RUN, "reps": qp.REPS, "t": qp.T_VALUE,
                 "multiplier": qp.MULTIPLIER, "modulus": qp.MODULUS},
    "lcg": lcg_first(),
    "systems": dict([system("ped", "Yaya", "pedestrian.csv", qp.K_PED),
                     system("veh", "Araç", "vehicle.csv", qp.K_VEH)]),
}
OUT.write_text(json.dumps(result, ensure_ascii=False, indent=1))
for k, s in result["systems"].items():
    print(k, f"rho={s['rho']:.3f}", f"obsWq={s['observed']['wq']:.2f}", f"3a={s['sim']['3a']['wq']:.2f}",
          f"S0={s['scenarios'][0]['wq_long'][0]:.2f}", f"S3={s['scenarios'][3]['wq_long'][0]:.2f}")
print("->", OUT)
