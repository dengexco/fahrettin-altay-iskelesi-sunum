// Sunumu bu bilgisayarda çalıştırır. Windows, macOS ve Linux'ta aynıdır:
//   npm run sunum      (Windows'ta SUNUM-BASLAT.bat dosyasına çift tıklamak yeterli)
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { networkInterfaces } from "node:os";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const machine = `${process.platform}-${process.arch}`;
const stop = (msg) => {
  console.error(`\n${msg}`);
  process.exit(1);
};

const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 20 || (major === 20 && minor < 9)) stop(`Node.js ${process.versions.node} eski. https://nodejs.org adresinden LTS sürümünü kurun.`);

const run = (cmd, fail) => {
  if (spawnSync(cmd, { stdio: "inherit", shell: true }).status !== 0) stop(fail);
};

// 1) Paketler: başka bilgisayardan kopyalanan node_modules burada çalışmaz
const next = "node_modules/@next";
if (!existsSync(next) || !readdirSync(next).some((d) => d.startsWith(`swc-${machine}`))) {
  console.log("Paketler bu bilgisayar için kuruluyor (internet gerekir)…");
  run("npm ci --no-audit --no-fund", "Paketler kurulamadı. İnternet bağlantısını kontrol edip yeniden deneyin.");
}

// 2) Derleme: yoksa, başka bilgisayarda yapıldıysa ya da kaynaklar değiştiyse yenilenir
const newest = (p) => {
  const s = statSync(p);
  return s.isDirectory() ? Math.max(0, ...readdirSync(p).map((f) => newest(path.join(p, f)))) : s.mtimeMs;
};
const MARK = ".next/sunum-derleme";
const built = existsSync(MARK) && existsSync(".next/BUILD_ID") && readFileSync(MARK, "utf8") === machine;
const sources = ["src", "next.config.ts", "package.json"].filter((p) => existsSync(p));
if (!built || Math.max(...sources.map(newest)) > statSync(MARK).mtimeMs) {
  console.log("Sunum derleniyor (internet gerekir)…");
  run("npm run build", "Derleme tamamlanamadı. Yukarıdaki hataya bakın.");
  writeFileSync(MARK, machine);
}

// 3) Kodlar: sunum.env; yoksa bir kez sorulur
const file = existsSync("sunum.env") ? readFileSync("sunum.env", "utf8") : "";
const settings = Object.fromEntries(
  file
    .split(/\r?\n/)
    .map((l) => l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/))
    .filter(Boolean)
    .map((m) => [m[1], m[2].replace(/^(["'])(.*)\1$/, "$2")]),
);
const env = { ...settings, ...process.env };
if ((env.EKIP_KODU ?? "").trim().length < 8) {
  if (!process.stdin.isTTY) stop("EKIP_KODU en az 8 karakter olmalı (sunum.env).");
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  let code = "";
  while (code.length < 8 || /["'\s]/.test(code)) code = (await rl.question("Ekip kodu belirleyin (en az 8 karakter, boşluk ve tırnak olmadan): ")).trim();
  rl.close();
  const rest = file.split(/\r?\n/).filter((l) => l && !/^\s*EKIP_KODU\s*=/.test(l));
  writeFileSync("sunum.env", [...rest, `EKIP_KODU=${code}`, ""].join("\n"), { mode: 0o600 });
  env.EKIP_KODU = code;
  console.log("Kod sunum.env dosyasına yazıldı, bir daha sorulmaz.");
}

// 4) Boş port
const free = (port) =>
  new Promise((resolve) => {
    const s = createServer();
    s.once("error", () => resolve(false));
    s.listen(port, () => s.close(() => resolve(true)));
  });
let port = Number(env.PORT) || 3000;
for (let i = 0; i < 20 && !(await free(port)); i++) port++;

const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { stdio: ["ignore", "ignore", "inherit"], env });
server.on("exit", (code) => process.exit(code ?? 0));
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => server.kill());

const home = `http://localhost:${port}`;
for (let i = 0; i < 100; i++) {
  if (await fetch(home).then((r) => r.ok, () => false)) break;
  await new Promise((r) => setTimeout(r, 200));
}
// Sanal ağ kartları (Docker, WSL, VirtualBox, VPN) telefonlardan ulaşılamaz
const virtual = /^(bridge|br-|docker|veth|vmnet|vboxnet|vnic|utun|tun|tap|llw|awdl)|vEthernet|VirtualBox|VMware|WSL|Hyper-V|Loopback/i;
const cards = Object.entries(networkInterfaces()).flatMap(([name, list]) => (list ?? []).filter((a) => a.family === "IPv4" && !a.internal).map((a) => ({ name, url: `http://${a.address}:${port}` })));
const real = cards.filter((c) => !virtual.test(c.name));
const lan = (real.length ? real : cards).map((c) => c.url);
console.log(`
Sunum çalışıyor. Bu pencereyi kapatmayın.

  Bu bilgisayar : ${home}
  Telefon, hoca : ${lan.length ? lan.join("  ya da  ") : "ağ bağlantısı yok"}
                  (aynı ağda olmalı)

Durdurmak için Ctrl+C.`);
if (env.SUNUM_TARAYICI !== "0") {
  const opener = { win32: `start "" "${home}"`, darwin: `open "${home}"` }[process.platform] ?? `xdg-open "${home}"`;
  spawn(opener, { shell: true, stdio: "ignore" }).on("error", () => {});
}
