// Audit one route: scroll every section, exercise controls, capture screenshots,
// console errors, layout overflow, and clipped interactive elements.
// Usage: node scripts/audit-page.mjs --route /math53/gradient --port 9301 \
//          --origin http://127.0.0.1:3999 --outdir /tmp/audit/gradient --viewport 1280x900
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { once } from "node:events";
import { setTimeout as wait } from "node:timers/promises";

const args = Object.fromEntries(
  process.argv.slice(2).join(" ").split("--").filter(Boolean)
    .map((part) => part.trim().split(/\s+/)).map(([key, ...rest]) => [key, rest.join(" ")]),
);
const route = args.route ?? "/";
const origin = args.origin ?? "http://127.0.0.1:3999";
const port = Number(args.port ?? 9310);
const outdir = args.outdir ?? "/tmp/audit";
const [width, height] = (args.viewport ?? "1280x900").split("x").map(Number);
// Static export serves /math53/gradient as gradient.html
const url = `${origin}${route === "/" ? "/index.html" : `${route}.html`}`;

mkdirSync(outdir, { recursive: true });

const chromePath = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
].filter(Boolean).find((candidate) => existsSync(candidate));
if (!chromePath) throw new Error("Chrome not found");

const chrome = spawn(chromePath, [
  "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  `--remote-debugging-port=${port}`, `--user-data-dir=/tmp/audit-chrome-${port}`,
  `--window-size=${width},${height}`, "about:blank",
], { stdio: "ignore" });
process.on("exit", () => chrome.kill());

let version;
for (let i = 0; i < 50 && !version; i += 1) {
  version = await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(500) })
    .then((r) => (r.ok ? r.json() : undefined)).catch(() => undefined);
  if (!version) await wait(300);
}
if (!version) throw new Error("Chrome CDP did not come up");

const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await once(ws, "open");

let id = 0;
const pending = new Map();
const consoleErrors = [];
let loaded;
const loadedPromise = new Promise((resolve) => { loaded = resolve; });

ws.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message);
    pending.delete(message.id);
    return;
  }
  if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
    consoleErrors.push(message.params.args.map((a) => ("value" in a ? String(a.value) : a.description || a.type)).join(" "));
  }
  if (message.method === "Runtime.exceptionThrown") {
    consoleErrors.push(message.params.exceptionDetails.text + " " + (message.params.exceptionDetails.exception?.description ?? ""));
  }
  if (message.method === "Log.entryAdded" && ["error", "severe"].includes(message.params.entry.level)) {
    consoleErrors.push(message.params.entry.text);
  }
  if (message.method === "Page.loadEventFired") loaded();
});

const send = (method, params = {}) => new Promise((resolve) => {
  const nextId = ++id;
  pending.set(nextId, resolve);
  ws.send(JSON.stringify({ id: nextId, method, params }));
});
const evaluate = async (expression) =>
  (await send("Runtime.evaluate", { awaitPromise: true, returnByValue: true, expression })).result?.result?.value;
let shotIndex = 0;
const screenshot = async (name) => {
  const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 70 });
  const file = `${outdir}/${String(++shotIndex).padStart(2, "0")}-${name}.jpg`;
  writeFileSync(file, Buffer.from(shot.result.data, "base64"));
  return file;
};

await send("Page.enable");
await send("Runtime.enable");
await send("Log.enable");
await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 500 });
await send("Page.navigate", { url });
await Promise.race([loadedPromise, wait(10000)]);
await wait(1500);

// Helpers injected once: clipped-interactive-element detector + overflow check.
await evaluate(`window.__audit = {
  overflow() {
    const el = document.scrollingElement;
    return el.scrollWidth > el.clientWidth + 1 ? el.scrollWidth - el.clientWidth : 0;
  },
  clipped() {
    const results = [];
    for (const el of document.querySelectorAll("button, input, select, [role=slider], a")) {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if (rect.bottom < 0 || rect.top > innerHeight) continue; // offscreen (not scrolled to)
      let ancestor = el.parentElement;
      while (ancestor && ancestor !== document.body) {
        const style = getComputedStyle(ancestor);
        if (/(hidden|clip|auto|scroll)/.test(style.overflow + style.overflowX + style.overflowY)) {
          const box = ancestor.getBoundingClientRect();
          const visibleH = Math.min(rect.bottom, box.bottom) - Math.max(rect.top, box.top);
          const visibleW = Math.min(rect.right, box.right) - Math.max(rect.left, box.left);
          const fraction = Math.max(0, visibleH) * Math.max(0, visibleW) / (rect.height * rect.width);
          if (fraction < 0.9) {
            results.push({
              label: (el.textContent || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 40),
              fraction: Number(fraction.toFixed(2)),
              clipper: ancestor.className.toString().slice(0, 60),
            });
            break;
          }
        }
        ancestor = ancestor.parentElement;
      }
    }
    return results;
  },
};`);

const report = { route, url, viewport: `${width}x${height}`, sections: [], consoleErrors, issues: [] };
const pushIssue = (issue) => report.issues.push(issue);

const sectionCount = await evaluate(`document.querySelectorAll("main section[data-section-id], main [data-section-scene-id]").length`)
  ?? 0;
const steps = Math.max(1, sectionCount || Math.ceil((await evaluate("document.body.scrollHeight")) / height));

for (let index = 0; index < steps; index += 1) {
  const sectionInfo = await evaluate(`(() => {
    const sections = Array.from(document.querySelectorAll("main section[data-section-id], main [data-section-scene-id]"));
    const target = sections[${index}];
    if (target) { target.scrollIntoView({ block: "center" }); return target.dataset.sectionId || "section-${index}"; }
    window.scrollTo(0, ${index} * ${height});
    return "viewport-${index}";
  })()`);
  await wait(4800); // write-on animations complete
  const shot = await screenshot(`${sectionInfo}`);
  const overflow = await evaluate("window.__audit.overflow()");
  const clipped = (await evaluate("window.__audit.clipped()")) ?? [];
  if (overflow) pushIssue({ type: "horizontal-overflow", where: sectionInfo, px: overflow });
  for (const clip of clipped) pushIssue({ type: "clipped-control", where: sectionInfo, ...clip });
  const hiddenEquationChunks = await evaluate(`(() => {
    const spans = Array.from(document.querySelectorAll(".katex-html > .base > span"));
    return spans.filter((s) => { const r = s.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return false;
      return Number.parseFloat(s.style.opacity || "1") < 0.99; }).length;
  })()`);
  if (hiddenEquationChunks) pushIssue({ type: "equation-incomplete", where: sectionInfo, chunks: hiddenEquationChunks });
  report.sections.push({ section: sectionInfo, screenshot: shot, overflow, clipped: clipped.length });

  // Exercise visible controls in this section: click buttons, sweep sliders.
  const interacted = await evaluate(`(async () => {
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    let actions = 0;
    const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.top >= -40 && r.bottom <= innerHeight + 40; };
    for (const button of document.querySelectorAll("main button")) {
      if (!visible(button) || actions >= 8) continue;
      const label = (button.textContent || "").trim();
      if (/mark lesson complete|reset/i.test(label)) continue;
      button.click(); actions += 1; await wait(150);
    }
    for (const range of document.querySelectorAll("main input[type=range]")) {
      if (!visible(range)) continue;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      for (const value of [range.min, range.max, String((Number(range.min) + Number(range.max)) / 2)]) {
        setter.call(range, value);
        range.dispatchEvent(new Event("input", { bubbles: true }));
        actions += 1; await wait(120);
      }
    }
    return actions;
  })()`);
  if (interacted) {
    await wait(900);
    await screenshot(`${sectionInfo}-after-interact`);
  }
}

report.consoleErrors = consoleErrors;
writeFileSync(`${outdir}/report.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ route, viewport: report.viewport, sections: report.sections.length, issues: report.issues, consoleErrors: consoleErrors.slice(0, 10) }, null, 2));
ws.close();
chrome.kill();
