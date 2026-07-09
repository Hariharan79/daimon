import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { once } from "node:events";
import { setTimeout as wait } from "node:timers/promises";

const origin = process.env.ORIGIN ?? "http://localhost:3000";
const port = Number(process.env.CDP_PORT ?? 9444);
const outdir = process.env.OUTDIR ?? "/private/tmp/phase-g1-verify";
mkdirSync(outdir, { recursive: true });

const chromePath = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean).find((candidate) => existsSync(candidate));
if (!chromePath) throw new Error("Chrome not found");

const chrome = spawn(chromePath, [
  "--headless=new",
  "--no-first-run",
  "--no-default-browser-check",
  `--remote-debugging-port=${port}`,
  `--user-data-dir=/tmp/phase-g1-chrome-${port}`,
  "about:blank",
], { stdio: "ignore" });
process.on("exit", () => chrome.kill());

let version;
for (let i = 0; i < 60 && !version; i += 1) {
  version = await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(500) })
    .then((response) => (response.ok ? response.json() : undefined))
    .catch(() => undefined);
  if (!version) await wait(250);
}
if (!version) throw new Error("Chrome CDP did not come up");

const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await once(ws, "open");

let id = 0;
const pending = new Map();
const consoleErrors = [];
let loaded;
let loadedPromise = new Promise((resolve) => {
  loaded = resolve;
});

ws.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message);
    pending.delete(message.id);
    return;
  }
  if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
    consoleErrors.push(message.params.args.map((arg) => ("value" in arg ? String(arg.value) : arg.description || arg.type)).join(" "));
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

async function evaluate(expression) {
  const response = await send("Runtime.evaluate", { awaitPromise: true, returnByValue: true, expression });
  if (response.result?.exceptionDetails) {
    throw new Error(response.result.exceptionDetails.exception?.description ?? response.result.exceptionDetails.text);
  }
  return response.result?.result?.value;
}

async function viewport(width, height, mobile = false) {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
}

async function navigate(path) {
  loadedPromise = new Promise((resolve) => {
    loaded = resolve;
  });
  consoleErrors.length = 0;
  await send("Page.navigate", { url: `${origin}${path}` });
  await Promise.race([loadedPromise, wait(10000)]);
  await wait(900);
}

async function screenshot(name) {
  const shot = await send("Page.captureScreenshot", { format: "png" });
  const file = `${outdir}/${name}.png`;
  writeFileSync(file, Buffer.from(shot.result.data, "base64"));
  return file;
}

function realErrors() {
  return consoleErrors.filter((message) => !message.includes("_next/webpack-hmr") && !message.includes("WebSocket connection"));
}

async function scrollToSection(id) {
  await evaluate(`(() => {
    const el = document.querySelector('[data-section-id="${id}"]');
    if (!el) return;
    const top = el.getBoundingClientRect().top + scrollY - innerHeight * 0.42;
    scrollTo({ top, behavior: "instant" });
  })()`);
  await wait(900);
}

async function canvasStats() {
  return evaluate(`(() => {
    const canvases = Array.from(document.querySelectorAll("canvas")).filter((canvas) => {
      const r = canvas.getBoundingClientRect();
      return r.width > 20 && r.height > 20 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
    });
    return canvases.map((canvas) => {
      const ctx = canvas.getContext("2d");
      const w = Math.max(1, canvas.width);
      const h = Math.max(1, canvas.height);
      const sampleW = Math.min(80, w);
      const sampleH = Math.min(80, h);
      const data = ctx.getImageData(Math.floor((w - sampleW) / 2), Math.floor((h - sampleH) / 2), sampleW, sampleH).data;
      let colored = 0;
      let sum = 0;
      let sumSq = 0;
      for (let i = 0; i < data.length; i += 16) {
        const value = data[i] + data[i + 1] + data[i + 2];
        if (Math.abs(data[i] - 51) + Math.abs(data[i + 1] - 51) + Math.abs(data[i + 2] - 51) > 12) colored += 1;
        sum += value;
        sumSq += value * value;
      }
      const count = data.length / 16;
      const mean = sum / count;
      return { width: canvas.clientWidth, height: canvas.clientHeight, colored, stddev: Math.sqrt(Math.max(0, sumSq / count - mean * mean)) };
    });
  })()`);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

await send("Page.enable");
await send("Runtime.enable");
await send("Log.enable");

const results = [];

await viewport(1280, 900);
await navigate("/math3d/eigen-portraits");
await scrollToSection("play");
await evaluate(`(() => {
  const panel = Array.from(document.querySelectorAll(".lesson-scene-frame")).find((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.left > innerWidth / 2;
  });
  Array.from(panel.querySelectorAll("button")).find((button) => button.textContent.trim() === "saddle")?.click();
})()`);
await wait(250);
await evaluate(`(() => {
  const panel = Array.from(document.querySelectorAll(".lesson-scene-frame")).find((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.left > innerWidth / 2;
  });
  Array.from(panel.querySelectorAll("button")).find((button) => button.textContent.trim() === "spiral")?.click();
})()`);
await wait(300);
const eigen = await evaluate(`(() => {
  const panel = Array.from(document.querySelectorAll(".lesson-scene-frame")).find((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.left > innerWidth / 2;
  });
  const controls = Array.from(panel.querySelectorAll("button,input"));
  const clipped = controls.filter((el) => {
    const r = el.getBoundingClientRect();
    return r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth;
  }).map((el) => el.textContent.trim() || el.getAttribute("aria-label") || el.tagName);
  const values = Array.from(panel.querySelectorAll('input[type="range"]')).map((input) => Number(input.value));
  const matrix = { a: values[0], b: values[1], c: values[2], d: values[3] };
  const trace = matrix.a + matrix.d;
  const det = matrix.a * matrix.d - matrix.b * matrix.c;
  const disc = trace * trace - 4 * det;
  const label = disc < 0 && trace < 0 ? "stable spiral" : "other";
  return { stickyScenes: document.querySelectorAll("[data-sticky-scene-id]").length, stickyId: document.querySelector("[data-sticky-scene-id]")?.dataset.stickySceneId, activeSection: Array.from(document.querySelectorAll("[data-section-id]")).map((el) => ({ id: el.dataset.sectionId, top: Math.round(el.getBoundingClientRect().top) })).filter((item) => item.top > 250 && item.top < 550)[0]?.id, clipped, matrix, label };
})()`);
assert(eigen.stickyScenes === 1, "eigen desktop should mount one sticky scene");
assert(eigen.clipped.length === 0, `eigen controls clipped: ${eigen.clipped.join(", ")}`);
assert(eigen.label === "stable spiral", `eigen preset did not produce stable spiral: ${JSON.stringify(eigen)}`);
await screenshot("eigen-desktop");
results.push({ eigen });

await navigate("/math3d/series-solutions");
await scrollToSection("play");
const series = await evaluate(`(() => {
  const panel = Array.from(document.querySelectorAll(".lesson-scene-frame")).find((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.left > innerWidth / 2;
  });
  const values = Array.from(panel.querySelectorAll('input[type="range"]')).map((input) => Number(input.value));
  return { stickyScenes: document.querySelectorAll("[data-sticky-scene-id]").length, values };
})()`);
const seriesStats = await canvasStats();
assert(series.stickyScenes === 1, "series desktop should mount one sticky scene");
assert(Math.abs(series.values[0] - 1) < 0.001 && Math.abs(series.values[1] - 0.35) < 0.001, `series coefficients frozen: ${series.values.join(",")}`);
assert(seriesStats.some((stat) => stat.colored > 80 && stat.stddev > 8), `series canvas looked blank: ${JSON.stringify(seriesStats)}`);
await screenshot("series-desktop");
results.push({ series, seriesStats });

await navigate("/math53/line-integrals");
for (const section of ["hook", "play", "why", "formalize", "independence", "recap"]) {
  await scrollToSection(section);
  await evaluate(`(() => {
    for (const button of document.querySelectorAll("button")) {
      const r = button.getBoundingClientRect();
      if (r.top >= 0 && r.bottom <= innerHeight && !/mark lesson/i.test(button.textContent)) button.click();
    }
  })()`);
  await wait(250);
}
assert(realErrors().length === 0, `line-integrals console errors: ${realErrors().join("\\n")}`);
results.push({ lineDesktopErrors: realErrors() });

await viewport(390, 844, true);
await navigate("/math53/line-integrals");
const mobilePaint = {};
for (const section of ["play", "why", "formalize"]) {
  await scrollToSection(section);
  const stats = await canvasStats();
  mobilePaint[section] = stats;
  assert(stats.some((stat) => stat.colored > 70 && stat.stddev > 6), `line-integrals mobile ${section} canvas looked blank: ${JSON.stringify(stats)}`);
  await screenshot(`line-mobile-${section}`);
}
results.push({ mobilePaint });

await viewport(1280, 900);
await navigate("/math3d/resonance");
await scrollToSection("tacoma");
let resonanceSection = await evaluate(`document.querySelector('[data-section-id="tacoma"]') ? "tacoma" : Array.from(document.querySelectorAll("[data-section-id]")).map((el) => el.dataset.sectionId).join(",")`);
if (resonanceSection !== "tacoma") {
  await scrollToSection("play");
}
const resonanceChecks = [];
for (const [omega, c] of [[0.4, 0], [2, 0], [3.6, 0], [1.35, 0.18]]) {
  await evaluate(`(() => {
    const panel = Array.from(document.querySelectorAll(".lesson-scene-frame")).find((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.left > innerWidth / 2;
    });
    const ranges = Array.from(panel.querySelectorAll('input[type="range"]'));
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    setter.call(ranges[0], "${omega}");
    ranges[0].dispatchEvent(new Event("input", { bubbles: true }));
    ranges[0].dispatchEvent(new Event("change", { bubbles: true }));
    setter.call(ranges[1], "${c}");
    ranges[1].dispatchEvent(new Event("input", { bubbles: true }));
    ranges[1].dispatchEvent(new Event("change", { bubbles: true }));
  })()`);
  await wait(300);
  const stats = await canvasStats();
  resonanceChecks.push({ omega, c, stats });
  assert(stats.some((stat) => stat.colored > 70 && stat.stddev > 6), `resonance blanked at omega=${omega}, c=${c}: ${JSON.stringify(stats)}`);
}
await screenshot("resonance-desktop");
results.push({ resonanceChecks });

await viewport(390, 844, true);
await navigate("/math53/jacobian");
await scrollToSection("formalize");
const jacobian = await evaluate(`(() => {
  const root = document.scrollingElement;
  const equation = Array.from(document.querySelectorAll("[aria-label]")).find((el) => el.getAttribute("aria-label").includes("\\\\iint_R"));
  const wrapper = equation?.closest(".overflow-x-auto");
  return {
    overflow: root.scrollWidth - root.clientWidth,
    equationWidth: equation?.getBoundingClientRect().width ?? 0,
    wrapperClient: wrapper?.clientWidth ?? 0,
    wrapperScroll: wrapper?.scrollWidth ?? 0,
    wrapperOverflowX: wrapper ? getComputedStyle(wrapper).overflowX : "",
  };
})()`);
assert(jacobian.overflow <= 1, `jacobian page overflow ${jacobian.overflow}px`);
assert(jacobian.wrapperScroll > jacobian.wrapperClient && /auto/.test(jacobian.wrapperOverflowX), `jacobian equation not locally scrollable: ${JSON.stringify(jacobian)}`);
await screenshot("jacobian-mobile-formalize");
results.push({ jacobian });

const themes = ["3b1b-dark", "midnight", "light", "high-contrast"];
const contrast = {};
for (const theme of themes) {
  await viewport(1280, 900);
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `localStorage.setItem("why-axis-settings", JSON.stringify({ state: { theme: "${theme}", accent: "blue", speed: 1, reducedMotion: "auto", fontScale: 1, detailLevel: "intuition", angleUnits: "rad" }, version: 0 }));`,
  });
  await navigate("/");
  contrast[theme] = await evaluate(`(() => {
    const h1 = document.querySelector("h1");
    const p = document.querySelector("section p");
    return { h1: getComputedStyle(h1).color, subtitle: getComputedStyle(p).color, bgScene: getComputedStyle(document.documentElement).getPropertyValue("--bg-scene").trim() };
  })()`);
  await screenshot(`home-${theme}`);
  assert(/245, 245, 245/.test(contrast[theme].h1) && /221, 221, 221/.test(contrast[theme].subtitle), `hero text is not fixed light colors for ${theme}: ${JSON.stringify(contrast[theme])}`);
}
results.push({ contrast });

await viewport(1280, 900);
await navigate("/math3d/slope-fields");
await scrollToSection("field");
await screenshot("slope-fields-desktop");

await navigate("/math3d/integrating-factor");
await scrollToSection("why");
await evaluate(`(() => {
  const range = document.querySelector(".lesson-scene-frame input[type='range']");
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  setter.call(range, "1");
  range.dispatchEvent(new Event("input", { bubbles: true }));
  range.dispatchEvent(new Event("change", { bubbles: true }));
})()`);
await wait(300);
await screenshot("integrating-factor-why");

await navigate("/math3d/characteristic-equation");
await scrollToSection("formalize");
await evaluate(`(() => {
  const range = document.querySelector(".lesson-scene-frame input[type='range']");
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  setter.call(range, "1");
  range.dispatchEvent(new Event("input", { bubbles: true }));
  range.dispatchEvent(new Event("change", { bubbles: true }));
})()`);
await wait(300);
await screenshot("characteristic-formalize");

await viewport(390, 844, true);
await navigate("/math53/dot-cross");
await scrollToSection("play-cross");
await screenshot("dot-cross-mobile");

await navigate("/math3d/springs");
await scrollToSection("play");
await screenshot("springs-mobile");

await viewport(1280, 900);
await navigate("/math3d/laplace");
await scrollToSection("convolution");
await screenshot("laplace-convolution");

writeFileSync(`${outdir}/result.json`, JSON.stringify(results, null, 2));
console.log(JSON.stringify({ ok: true, outdir, results }, null, 2));
ws.close();
chrome.kill();
