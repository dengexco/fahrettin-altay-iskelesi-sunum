"""OR 3 veri.xlsx -> veri/pedestrian.csv, veri/vehicle.csv (programın okuduğu biçim: mm:ss).
Rapor Tablo 2.2'deki temizleme kararları uygulanır:
  - Yaya 63–91: tek grup olarak kaydedildi -> dışarıda
  - Yaya 11: yaya 10'dan önce ayrıldı, hizmet süresi yok -> hizmet '-'
  - Araç 14: 00:00 başlangıç referansı -> geliş sayılmaz
Kullanım: .venv/bin/python xlsx_to_csv.py   (openpyxl gerekir)"""
import csv
from pathlib import Path

import openpyxl

HERE = Path(__file__).resolve().parent
wb = openpyxl.load_workbook(HERE.parent / "OR 3 veri.xlsx", data_only=True)
ws = wb.worksheets[0]


def norm(v):
    if v is None or v == "-":
        return "-"
    p = str(v).split(":")
    return f"{p[0]}:{p[1]}" if len(p) == 3 else str(v)


ped, veh = [], []
for row in ws.iter_rows(values_only=True):
    if isinstance(row[0], int):
        service = "-" if row[0] == 11 else norm(row[4])
        ped.append((row[0], norm(row[1]), norm(row[2]), service))
    if isinstance(row[6], int):
        veh.append((row[6], "-" if row[6] == 14 else norm(row[7]), norm(row[8]), norm(row[10])))

(HERE / "veri").mkdir(exist_ok=True)
for name, rows in (("pedestrian.csv", ped), ("vehicle.csv", veh)):
    with open(HERE / "veri" / name, "w", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["id", "arrival", "departure", "service"])
        w.writerows(rows)
    print(name, len(rows), "kayıt")
