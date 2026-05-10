# 🛰️ NetProbe — TCP Port Scanner

[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![HTML](https://img.shields.io/badge/Built%20With-HTML%2FJS%2FCSS-6366f1)](index.html)
[![Status](https://img.shields.io/badge/Status-Active-brightgreen)]()
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/Hamsa24-am/NetProbe/pulls)

> **NetProbe** is a browser-based TCP port scanner that simulates multi-threaded port scanning with real-time statistics, service fingerprinting, live terminal output, and open port discovery — all in a single HTML file with no dependencies.

![Demo](assets/demo.gif)

---

## ✨ Features

- 🚀 **3 Scan Modes** — Quick (Top 100 ports), Deep (1–65535), Custom range
- 📊 **Live Stats Dashboard** — Scanned, Open, Closed, Timeout, Speed, Elapsed
- 🟢 **Open Port Chips** — Visual badges appear live for every open port discovered
- 📡 **Service Fingerprinting** — Identifies 60+ services by port number (SSH, HTTP, MySQL, Redis…)
- 🥷 **Stealth Mode** — Random scan delays to simulate low-noise scanning
- 💻 **Live Terminal Output** — Color-coded results with typing animation
- 📁 **Export Results** — Download full scan data as JSON or CSV
- 🕐 **Live Clock** — Real-time timestamp in the header
- 📱 **Responsive Design** — Works on desktop and mobile browsers

---

## 🚀 How to Run

**No installation. No dependencies. Just open the file.**

```bash
# Option 1 — Double click
Open index.html in any browser (Chrome, Firefox, Edge)

# Option 2 — Clone and run
git clone https://github.com/Hamsa24-am/NetProbe.git
cd NetProbe
# Open index.html in your browser
```

**OR use the live version:**
🌐 **[https://Hamsa24-am.github.io/NetProbe](https://Hamsa24-am.github.io/NetProbe)**

---

## 🗂️ Project Structure

```
NetProbe/
│
├── index.html          # Main HTML — structure and layout
├── style.css           # Glassmorphism dark theme styling
├── script.js           # Scan engine, service map, export logic
│
├── assets/
│   └── demo.gif        # Demo recording
│
├── sample_output/
│   ├── scan_result.json   # Example JSON export
│   └── scan_result.csv    # Example CSV export
│
├── DISCLAIMER.md
├── LICENSE
└── README.md
```

---

## 📖 How It Works

```
User enters Target Host/IP
        ↓
Port list is built based on Scan Mode
        ↓
Simulated TCP connect attempts run concurrently across all ports
        ↓
Each port returns: OPEN / CLOSED / TIMEOUT + latency (ms)
        ↓
Service name matched from built-in 60+ port database
        ↓
Banner grabbed from open ports (reveals software/version)
        ↓
Results shown live in terminal + stats dashboard + port chips
        ↓
Export as JSON or CSV
```

---

## ⚙️ Scan Modes

| Mode | Ports Scanned | Best For |
|---|---|---|
| **Quick Scan** | Top 100 common ports | Fast overview in seconds |
| **Deep Scan** | All 65,535 ports | Complete network recon |
| **Custom Range** | Your chosen range | Targeted specific scanning |

---

## 📊 Understanding Results

| Status | Color | Meaning |
|---|---|---|
| `OPEN` | 🟢 Green | Port is accepting TCP connections |
| `CLOSED` | 🔴 Red | Port exists but refused connection |
| `TIMEOUT` | 🟡 Yellow | No response — likely blocked by firewall |

The **BANNER** column shows raw service response (e.g. `SSH-2.0-OpenSSH_8.4`, `HTTP/1.1 200 OK`) which reveals the running software and version.

---

## 📤 Export Formats

### JSON
```json
{
  "tool": "NetProbe v2.0.1",
  "host": "scanme.nmap.org",
  "timestamp": "2026-05-10T10:32:00.000Z",
  "total": 44,
  "open": 3,
  "results": [
    {
      "port": 22,
      "status": "open",
      "service": "SSH",
      "latency": 12.3,
      "banner": "SSH-2.0-OpenSSH_8.4p1 Ubuntu"
    },
    {
      "port": 80,
      "status": "open",
      "service": "HTTP",
      "latency": 8.1,
      "banner": "HTTP/1.1 200 OK  Server: Apache/2.4.51"
    }
  ]
}
```

### CSV
```
port,status,service,latency_ms,banner
22,open,SSH,12.3,SSH-2.0-OpenSSH_8.4p1 Ubuntu
80,open,HTTP,8.1,HTTP/1.1 200 OK
443,timeout,HTTPS,1200.0,
21,closed,FTP,0.8,
```

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **HTML5** | Structure and layout |
| **CSS3** | Glassmorphism dark theme, animations |
| **Vanilla JavaScript** | Scan engine, service fingerprinting, export |
| **No frameworks** | Zero dependencies — runs anywhere |

---

## 📚 Concepts Covered

- TCP/IP port scanning fundamentals
- Service fingerprinting and banner grabbing
- Simulated multi-threaded concurrency in JavaScript
- Real-time DOM updates and animation
- JSON and CSV data export
- Responsive UI design

---

## ⚠️ Disclaimer

This tool is intended **only for educational purposes**.
Only scan hosts you **own** or have **explicit written permission** to test.
Unauthorized port scanning may violate laws in your country.
See [DISCLAIMER.md](DISCLAIMER.md) for full legal notice.

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first.

1. Fork the repository
2. Create your branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add: your feature"`
4. Push: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

```
⭐ Star this repo if you found it useful!
```
