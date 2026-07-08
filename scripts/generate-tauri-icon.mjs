import { spawn } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { once } from "node:events";
import { setTimeout as wait } from "node:timers/promises";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outputPath = resolve(repoRoot, "src-tauri/icon-source.png");
const cdpPort = 9333;
let chrome;

process.on("exit", () => chrome?.kill());

try {
  const cdp = await ensureCdp();
  const target = await newTarget(cdp.port);
  try {
    await renderIcon(target.webSocketDebuggerUrl);
  } finally {
    await closeTarget(cdp.port, target.id);
  }
  console.log(`Wrote ${outputPath}`);
} finally {
  chrome?.kill();
}

async function ensureCdp() {
  const existing = await getCdpVersion(cdpPort);
  if (existing) {
    return existing;
  }
  const chromePath = findChrome();
  if (!chromePath) {
    throw new Error("Could not find Chrome for icon generation.");
  }
  chrome = spawn(chromePath, [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    `--remote-debugging-port=${cdpPort}`,
    "about:blank",
  ], { stdio: "ignore" });

  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    const version = await getCdpVersion(cdpPort);
    if (version) {
      return version;
    }
    await wait(300);
  }
  throw new Error("Timed out waiting for Chrome CDP.");
}

async function getCdpVersion(port) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/json/version`, {
      signal: AbortSignal.timeout(500),
    });
    if (!response.ok) {
      return undefined;
    }
    return { port, ...(await response.json()) };
  } catch {
    return undefined;
  }
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  return candidates.find((candidate) => existsSync(candidate));
}

async function newTarget(port) {
  const response = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" });
  if (!response.ok) {
    throw new Error(`Could not create CDP target: HTTP ${response.status}`);
  }
  return response.json();
}

async function closeTarget(port, id) {
  await fetch(`http://127.0.0.1:${port}/json/close/${id}`).catch(() => undefined);
}

async function renderIcon(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await once(ws, "open");

  let id = 0;
  const pending = new Map();
  let loaded;
  const loadedPromise = new Promise((resolveLoaded) => {
    loaded = resolveLoaded;
  });

  ws.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      pending.get(message.id)(message);
      pending.delete(message.id);
      return;
    }
    if (message.method === "Page.loadEventFired") {
      loaded();
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolveSend) => {
      const nextId = ++id;
      pending.set(nextId, resolveSend);
      ws.send(JSON.stringify({ id: nextId, method, params }));
    });

  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1024,
    height: 1024,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.navigate", { url: iconDataUrl() });
  await Promise.race([loadedPromise, wait(5000)]);
  await wait(300);
  const screenshot = await send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    clip: { x: 0, y: 0, width: 1024, height: 1024, scale: 1 },
  });
  ws.close();
  writeFileSync(outputPath, Buffer.from(screenshot.result.data, "base64"));
}

function iconDataUrl() {
  const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8">
    <style>
      html, body { margin: 0; width: 1024px; height: 1024px; background: transparent; overflow: hidden; }
      canvas { display: block; width: 1024px; height: 1024px; }
    </style>
  </head>
  <body>
    <canvas width="1024" height="1024"></canvas>
    <script>
      const canvas = document.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#333333";
      roundRect(ctx, 64, 64, 896, 896, 190);
      ctx.fill();

      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.strokeStyle = "#DDDDDD";
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.moveTo(512, 760);
      ctx.lineTo(512, 244);
      ctx.stroke();

      ctx.strokeStyle = "#777777";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(390, 512);
      ctx.lineTo(634, 512);
      ctx.stroke();

      ctx.strokeStyle = "#58C4DD";
      ctx.lineWidth = 36;
      ctx.beginPath();
      ctx.moveTo(270, 676);
      ctx.bezierCurveTo(380, 610, 430, 466, 512, 512);
      ctx.bezierCurveTo(622, 574, 672, 380, 754, 326);
      ctx.stroke();

      ctx.fillStyle = "#FFFF00";
      ctx.beginPath();
      ctx.arc(606, 522, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#333333";
      ctx.lineWidth = 10;
      ctx.stroke();

      function roundRect(context, x, y, width, height, radius) {
        context.beginPath();
        context.moveTo(x + radius, y);
        context.arcTo(x + width, y, x + width, y + height, radius);
        context.arcTo(x + width, y + height, x, y + height, radius);
        context.arcTo(x, y + height, x, y, radius);
        context.arcTo(x, y, x + width, y, radius);
        context.closePath();
      }
    </script>
  </body>
</html>`;
  return `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;
}
