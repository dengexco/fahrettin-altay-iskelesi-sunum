import csv
import math
from pathlib import Path


SEED = 12345
LONG_RUN = 10000
REPS = 30
T_VALUE = 2.045
K_PED = 10
K_VEH = 5


DATA_DIR = Path(__file__).resolve().parents[2] / "veri"


def to_seconds(text):

    if text == "-":
        return None
    minutes, seconds = text.split(":")
    return int(minutes) * 60 + float(seconds)


def read_data(file_name):
    arrival, departure, service = [], [], []
    with (DATA_DIR / file_name).open(newline="") as f:
        for row in csv.DictReader(f):
            arrival.append(to_seconds(row["arrival"]))
            departure.append(to_seconds(row["departure"]))
            service.append(to_seconds(row["service"]))
    return arrival, departure, service


def mean(values):
    return sum(values) / len(values)


def std_dev(values):
    m = mean(values)
    return math.sqrt(sum((x - m) ** 2 for x in values) / (len(values) - 1))


MULTIPLIER = 16807
MODULUS = 2147483647
state = SEED


def random_u():
    global state
    state = (MULTIPLIER * state) % MODULUS
    return state / MODULUS


def exponential(avg):

    return -avg * math.log(1 - random_u())


def from_data(values):

    index = int(random_u() * len(values))
    return values[index]


def ks_test(data):
    data = sorted(data)
    n = len(data)
    avg = mean(data)
    D = 0
    for i, value in enumerate(data):
        F = 1 - math.exp(-value / avg)
        D = max(D, abs((i + 1) / n - F), abs(F - i / n))
    critical = 1.36 / math.sqrt(n)
    return D, critical


def mm1(lam, mu):
    rho = lam / mu
    return {
        "rho": rho,
        "P0": 1 - rho,
        "L": rho / (1 - rho),
        "Lq": rho ** 2 / (1 - rho),
        "W": 1 / (mu - lam),
        "Wq": lam / (mu * (mu - lam)),
    }


def mm1k(lam, mu, K):
    rho = lam / mu
    P0 = (1 - rho) / (1 - rho ** (K + 1))
    L = 0
    for n in range(K + 1):
        L += n * P0 * rho ** n
    PK = P0 * rho ** K
    lam_eff = lam * (1 - PK)
    Lq = L - (1 - P0)
    return {
        "rho": rho,
        "P0": P0,
        "PK": PK,
        "lam_eff": lam_eff,
        "L": L,
        "Lq": Lq,
        "W": L / lam_eff,
        "Wq": Lq / lam_eff,
    }


def simulate_once(next_interarrival, next_service, n_customers):
    arrival = 0
    prev_finish = 0
    total_wait = 0
    total_system = 0
    for _ in range(n_customers):
        arrival += next_interarrival()
        service = next_service()
        start = max(arrival, prev_finish)
        wait = start - arrival
        prev_finish = start + service
        total_wait += wait
        total_system += wait + service
    return total_wait / n_customers, total_system / n_customers


def simulate(next_interarrival, next_service, n_customers):

    waits, durations = [], []
    for _ in range(REPS):
        wq, w = simulate_once(next_interarrival, next_service, n_customers)
        waits.append(wq)
        durations.append(w)
    half_width = T_VALUE * std_dev(waits) / math.sqrt(REPS)
    return mean(waits), half_width, mean(durations)


def analyze(name, file_name, K):
    arrival, departure, service = read_data(file_name)

    arrivals = [a for a in arrival if a is not None]
    interarrivals = [end - start for start, end in zip(arrivals, arrivals[1:])]
    services = [s for s in service if s is not None]

    observed_wq, observed_w = [], []
    for a, d, s in zip(arrival, departure, service):
        if None in (a, d, s):
            continue
        if d - a >= s:
            observed_wq.append(d - a - s)
            observed_w.append(d - a)

    mean_interval = mean(interarrivals)
    mean_service = mean(services)
    lam = 1 / mean_interval
    mu = 1 / mean_service

    print("=" * 66)
    print(f"  {name} SYSTEM")
    print("=" * 66)
    print(f"Observed: {len(arrivals)} arrivals, {len(services)} service times")
    print(f"Mean interarrival time 1/lambda = {mean_interval:6.2f} s  (std = {std_dev(interarrivals):6.2f})")
    print(f"Mean service time      1/mu     = {mean_service:6.2f} s  (std = {std_dev(services):6.2f})")
    print(f"lambda = {lam * 60:.3f} /min   mu = {mu * 60:.3f} /min   rho = {lam / mu:.3f}")
    print("(For an exponential distribution std is close to the mean.)")

    print("\nK-S test  H0: data is exponential  (alpha = 0.05)")
    for label, data in (("Interarrival", interarrivals), ("Service     ", services)):
        D, critical = ks_test(data)
        result = "accept H0 -> exponential" if D < critical else "reject H0 -> NOT exponential"
        print(f"  {label}: D = {D:.3f}  critical = {critical:.3f}  => {result}")

    if lam >= mu:
        print("\nrho >= 1: no steady state, the queue keeps growing.")
        return

    unlimited = mm1(lam, mu)
    limited = mm1k(lam, mu, K)
    print(f"\nModel 1  M/M/1:GD/inf/inf -> P0 = {unlimited['P0']:.3f}  L = {unlimited['L']:.2f}  Lq = {unlimited['Lq']:.2f}")
    print(f"Model 2  M/M/1:GD/{K}/inf   -> P0 = {limited['P0']:.3f}  PK = {limited['PK']:.3f}  "
          f"lambda_eff = {limited['lam_eff'] * 60:.3f}/min  L = {limited['L']:.2f}  Lq = {limited['Lq']:.2f}")


    def sample_interval():
        return from_data(interarrivals)

    def sample_service():
        return from_data(services)

    estimates = [
        ("Model 3a Sim - exponential, long run",
         simulate(lambda: exponential(mean_interval), lambda: exponential(mean_service), LONG_RUN)),
        ("Model 3b Sim - real data, long run", simulate(sample_interval, sample_service, LONG_RUN)),
        ("Model 3c Sim - real data, short run", simulate(sample_interval, sample_service, len(arrivals))),
    ]

    print(f"\n{'Method':<40}{'Wq (s)':>12}{'W (s)':>10}")
    print("-" * 62)
    print(f"{'OBSERVED':<40}{mean(observed_wq):>12.2f}{mean(observed_w):>10.2f}")
    print(f"{'Model 1  M/M/1 (formula)':<40}{unlimited['Wq']:>12.2f}{unlimited['W']:>10.2f}")
    print(f"{'Model 2  M/M/1/K (formula)':<40}{limited['Wq']:>12.2f}{limited['W']:>10.2f}")
    for label, (wait, margin, duration) in estimates:
        print(f"{label:<40}{wait:>7.2f}±{margin:<4.1f}{duration:>10.2f}")
    print(f"(±: 95% confidence interval half width, {REPS} replications)\n")


if __name__ == "__main__":
    analyze("PEDESTRIAN", "pedestrian.csv", K_PED)
    analyze("VEHICLE", "vehicle.csv", K_VEH)
