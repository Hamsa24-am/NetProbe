// NetProbe — script.js
// Richer simulation: service names, banners, stop scan, export JSON/CSV, open port chips

// ── DOM refs ────────────────────────────────────────────────────────────
const scanBtn      = document.getElementById("scanBtn");
const stopBtn      = document.getElementById("stopBtn");
const exportJson   = document.getElementById("exportJson");
const exportCsv    = document.getElementById("exportCsv");
const output       = document.getElementById("output");
const openPortsList= document.getElementById("openPortsList");
const scanSummary  = document.getElementById("scanSummary");

const scannedEl    = document.getElementById("scanned");
const openEl       = document.getElementById("open");
const closedEl     = document.getElementById("closed");
const timeoutEl    = document.getElementById("timeoutStat");
const speedEl      = document.getElementById("speed");
const elapsedEl    = document.getElementById("elapsed");
const progress     = document.getElementById("progress");
const progressLabel= document.getElementById("progressLabel");

// ── State ────────────────────────────────────────────────────────────────
let scanInterval = null;
let scanRunning  = false;
let scanResults  = [];

// ── Service map ──────────────────────────────────────────────────────────
const SERVICE_MAP = {
  21:"FTP", 22:"SSH", 23:"Telnet", 25:"SMTP", 53:"DNS",
  80:"HTTP", 110:"POP3", 111:"RPC", 135:"MSRPC", 139:"NetBIOS",
  143:"IMAP", 443:"HTTPS", 445:"SMB", 993:"IMAPS", 995:"POP3S",
  1433:"MSSQL", 1723:"PPTP", 3306:"MySQL", 3389:"RDP",
  5432:"PostgreSQL", 5900:"VNC", 6379:"Redis", 8080:"HTTP-Alt",
  8443:"HTTPS-Alt", 8888:"Dev-HTTP", 9200:"Elasticsearch",
  27017:"MongoDB", 5672:"AMQP", 15672:"RabbitMQ", 2222:"SSH-Alt",
  4444:"Meterpreter", 5601:"Kibana", 2375:"Docker",
};

// Simulated banners for well-known ports
const BANNERS = {
  22:   "SSH-2.0-OpenSSH_8.4p1 Ubuntu",
  80:   "HTTP/1.1 200 OK  Server: Apache/2.4.51",
  443:  "TLSv1.3  nginx/1.21.4",
  3306: "5.7.36-MySQL Community Server",
  21:   "220 ProFTPD 1.3.6 Server ready.",
  25:   "220 Postfix ESMTP NetProbe",
  6379: "Redis 6.2.6 running",
  5432: "PostgreSQL 13.4",
};

// Top 100 ports
const TOP_PORTS = [
  21,22,23,25,53,80,110,111,135,139,143,443,445,993,995,
  1723,3306,3389,5900,8080,8443,8888,27017,5432,6379,
  1433,2181,9200,11211,4848,7001,4444,9090,8009,2222,
  4000,5000,5601,8161,61616,15672,5672,6443,2379,2375,
  20,69,79,88,109,113,119,123,137,138,161,179,194,
  389,636,989,990,1080,1194,1521,2049,2376,3000,3268,
  4443,5985,5986,6667,7001,7002,8000,8008,8081,8888,
  9000,9090,9300,10000,27018,50000,50070,8161,9042,5984,7474
];

// ── Clock badge ──────────────────────────────────────────────────────────
function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  const s = String(now.getSeconds()).padStart(2, "0");
  document.getElementById("clockBadge").textContent = `${h}:${m}:${s}`;
}
setInterval(updateClock, 1000);
updateClock();

// ── Toggle custom range ──────────────────────────────────────────────────
function toggleCustomRange() {
  const mode = document.getElementById("mode").value;
  document.getElementById("customRange").style.display =
    mode === "custom" ? "flex" : "none";
}

// ── Typing effect ────────────────────────────────────────────────────────
function typeLine(text, cls = "") {
  const line = document.createElement("div");
  line.className = cls;
  output.appendChild(line);

  let index = 0;
  const typer = setInterval(() => {
    line.textContent += text[index] || "";
    index++;
    if (index > text.length) {
      clearInterval(typer);
      output.scrollTop = output.scrollHeight;
    }
  }, 18);
}

function instantLine(text, cls = "") {
  const line = document.createElement("div");
  line.className = cls;
  line.textContent = text;
  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

function clearTerminal() {
  output.innerHTML = "";
}

// ── Reset stats ──────────────────────────────────────────────────────────
function resetStats() {
  scannedEl.textContent = "0";
  openEl.textContent    = "0";
  closedEl.textContent  = "0";
  timeoutEl.textContent = "0";
  speedEl.textContent   = "0/s";
  elapsedEl.textContent = "0s";
  progress.style.width  = "0%";
  progressLabel.textContent = "0%";
  openPortsList.innerHTML = '<span class="no-ports">No open ports yet...</span>';
  scanResults = [];
}

// ── Add open port chip ────────────────────────────────────────────────────
function addPortChip(port, service) {
  const noports = openPortsList.querySelector(".no-ports");
  if (noports) noports.remove();

  const chip = document.createElement("div");
  chip.className = "port-chip";
  chip.title = service;
  chip.innerHTML = `${port}<span>${service}</span>`;
  openPortsList.appendChild(chip);
}

// ── Build port list ───────────────────────────────────────────────────────
function buildPortList() {
  const mode = document.getElementById("mode").value;
  if (mode === "top100") return [...TOP_PORTS];
  if (mode === "full") {
    // simulate full scan with sample
    const all = [];
    for (let i = 0; i < 300; i++) all.push(Math.floor(Math.random() * 65535) + 1);
    return [...new Set([...TOP_PORTS, ...all])];
  }
  // custom
  const from = parseInt(document.getElementById("portFrom").value) || 1;
  const to   = parseInt(document.getElementById("portTo").value)   || 1024;
  const ports = [];
  for (let p = from; p <= to && ports.length < 500; p++) ports.push(p);
  return ports;
}

// ── Main scan ─────────────────────────────────────────────────────────────
scanBtn.addEventListener("click", () => {
  if (scanRunning) return;

  const target = document.getElementById("target").value.trim();
  if (!target) {
    typeLine(">>> ERROR: No target specified.", "line-closed");
    document.getElementById("target").focus();
    return;
  }

  // Flash effect
  document.body.style.transition = "transform 0.2s ease, filter 0.2s ease";
  document.body.style.transform  = "scale(1.01)";
  document.body.style.filter     = "brightness(1.1)";
  setTimeout(() => {
    document.body.style.transform = "scale(1)";
    document.body.style.filter    = "brightness(1)";
  }, 200);

  const ports      = buildPortList();
  const total      = ports.length;
  const stealth    = document.getElementById("stealth").checked;
  const showClosed = document.getElementById("showClosed").checked;
  const threads    = document.getElementById("threads").value;
  const timeout    = document.getElementById("timeout").value;

  resetStats();
  clearTerminal();
  scanRunning = true;
  scanBtn.disabled  = true;
  stopBtn.disabled  = false;
  exportJson.disabled = true;
  exportCsv.disabled  = true;
  scanSummary.textContent = "Scanning...";

  typeLine(`>>> Initializing NetProbe engine v2.0.1...`);
  setTimeout(() => typeLine(`>>> Target: ${target}`, "line-info"), 300);
  setTimeout(() => typeLine(`>>> Mode: ${document.getElementById("mode").options[document.getElementById("mode").selectedIndex].text}`, "line-info"), 500);
  setTimeout(() => typeLine(`>>> Threads: ${threads}  Timeout: ${timeout}ms  Stealth: ${stealth ? "ON" : "OFF"}`, "line-dim"), 700);
  setTimeout(() => typeLine(`>>> Resolving host...`), 900);
  setTimeout(() => typeLine(`>>> Host resolved. Starting TCP connect scan on ${total} ports...\n`), 1200);

  let scanned = 0, open = 0, closed = 0, timeoutCount = 0;
  const start       = Date.now();
  const intervalMs  = stealth ? 110 : 50;
  let idx           = 0;

  scanInterval = setInterval(() => {
    if (!scanRunning || idx >= total) {
      clearInterval(scanInterval);
      finishScan(target, total, open, start);
      return;
    }

    const port    = ports[idx++];
    const rand    = Math.random();
    const service = SERVICE_MAP[port] || `port-${port}`;
    const banner  = BANNERS[port] || "";

    let status, logCls, latency;

    if (rand > 0.78) {
      status   = "OPEN";
      logCls   = "line-open";
      latency  = (Math.random() * 200 + 5).toFixed(1);
      open++;
      addPortChip(port, service);
      scanResults.push({ port, status:"open", service, latency:parseFloat(latency), banner });
      instantLine(
        `[OPEN]    Port ${String(port).padEnd(6)} ${service.padEnd(14)} ${latency}ms${banner ? "  " + banner : ""}`,
        logCls
      );
    } else if (rand > 0.38) {
      status  = "CLOSED";
      logCls  = "line-closed";
      latency = (Math.random() * 8 + 0.4).toFixed(1);
      closed++;
      scanResults.push({ port, status:"closed", service, latency:parseFloat(latency), banner:"" });
      if (showClosed) instantLine(`[CLOSED]  Port ${String(port).padEnd(6)} ${service.padEnd(14)} ${latency}ms`, logCls);
    } else {
      status       = "TIMEOUT";
      logCls       = "line-timeout";
      latency      = parseFloat(timeout).toFixed(1);
      timeoutCount++;
      scanResults.push({ port, status:"timeout", service, latency:parseFloat(latency), banner:"" });
      if (showClosed) instantLine(`[TIMEOUT] Port ${String(port).padEnd(6)} ${service.padEnd(14)} ${latency}ms`, logCls);
    }

    scanned++;
    const elapsed    = (Date.now() - start) / 1000;
    const pct        = Math.round(scanned / total * 100);
    const spd        = elapsed > 0 ? Math.round(scanned / elapsed) : 0;

    scannedEl.textContent     = scanned;
    openEl.textContent        = open;
    closedEl.textContent      = closed;
    timeoutEl.textContent     = timeoutCount;
    speedEl.textContent       = spd + "/s";
    elapsedEl.textContent     = elapsed.toFixed(1) + "s";
    progress.style.width      = pct + "%";
    progressLabel.textContent = pct + "%";

  }, intervalMs);
});

// ── Stop scan ─────────────────────────────────────────────────────────────
stopBtn.addEventListener("click", () => {
  if (!scanRunning) return;
  clearInterval(scanInterval);
  scanRunning = false;
  scanBtn.disabled  = false;
  stopBtn.disabled  = true;
  instantLine("\n>>> Scan aborted by user.", "line-closed");
  scanSummary.textContent = "Scan aborted.";
  if (scanResults.length > 0) enableExport();
});

// ── Finish scan ───────────────────────────────────────────────────────────
function finishScan(target, total, open, start) {
  scanRunning       = false;
  scanBtn.disabled  = false;
  stopBtn.disabled  = true;
  const elapsed = ((Date.now() - start) / 1000).toFixed(2);
  instantLine(`\n>>> Scan Complete ✓  —  ${total} ports scanned in ${elapsed}s  —  ${open} open found`, "line-open");
  scanSummary.textContent = `${open} open / ${total} ports / ${elapsed}s`;
  enableExport();
}

function enableExport() {
  exportJson.disabled = false;
  exportCsv.disabled  = false;
}

// ── Export JSON ───────────────────────────────────────────────────────────
exportJson.addEventListener("click", () => {
  const payload = {
    tool:      "NetProbe v2.0.1",
    host:      document.getElementById("target").value,
    timestamp: new Date().toISOString(),
    total:     scanResults.length,
    open:      scanResults.filter(r => r.status === "open").length,
    results:   scanResults,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type:"application/json" });
  triggerDownload(blob, `netprobe_scan_${Date.now()}.json`);
  instantLine(">>> Results exported as JSON ✓", "line-info");
});

// ── Export CSV ────────────────────────────────────────────────────────────
exportCsv.addEventListener("click", () => {
  const header = "port,status,service,latency_ms,banner\n";
  const rows   = scanResults.map(r =>
    `${r.port},${r.status},${r.service},${r.latency},"${r.banner}"`
  ).join("\n");
  const blob = new Blob([header + rows], { type:"text/csv" });
  triggerDownload(blob, `netprobe_scan_${Date.now()}.csv`);
  instantLine(">>> Results exported as CSV ✓", "line-info");
});

function triggerDownload(blob, filename) {
  const a = document.createElement("a");
  a.href  = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
