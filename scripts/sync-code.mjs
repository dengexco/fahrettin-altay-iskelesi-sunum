// Ekibin benzetim programını (analysis/kod/python/queue_project.py) satır satır
// src/data/code.json dosyasına yazar. Kod açıklama slaytları buradan okur;
// slayttaki kod ile rapordaki Ek B her zaman aynı dosyadan gelir.
import { readFileSync, writeFileSync } from "node:fs";

const file = "analysis/kod/python/queue_project.py";
const src = readFileSync(new URL(`../${file}`, import.meta.url), "utf8").replace(/\r/g, "");
const lines = src.replace(/\n+$/, "").split("\n");
writeFileSync(new URL("../src/data/code.json", import.meta.url), JSON.stringify({ file: "queue_project.py", lines }, null, 1));
console.log(`code.json: ${lines.length} satır`);
