import { spawn } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { once } from "node:events";
import { setTimeout as wait } from "node:timers/promises";

const port = Number(process.env.PORT || 3210);
const origin = process.env.CHECK_ROUTES_ORIGIN || `http://127.0.0.1:${port}`;
const routes = collectRoutes();

let server;
let chrome;

process.on("exit", () => {
  server?.kill();
  chrome?.kill();
});

try {
  if (!(await isServerReady(origin))) {
    if (!existsSync("out/index.html")) {
      throw new Error("out/index.html not found — run `pnpm build` (static export) first.");
    }
    server = serveStatic("out", port);
    await waitForServer(origin);
  }

  await checkHttp(routes);
  const cdp = await ensureCdp();
  await checkConsole(cdp, routes.filter((route) => route.split("/").filter(Boolean).length === 2));
  await checkScrollConvergence(cdp, ["/math3d/eigen-portraits", "/math53/gradient"]);
  await checkEquationCompletion(cdp, ["/math53/parametric-curves", "/math3d/eigen-portraits"]);
  console.log(`Checked ${routes.length} routes, lesson console output, scene scroll convergence, and equation write-on completion.`);
} finally {
  server?.kill();
  chrome?.kill();
}

function collectRoutes() {
  const courseDirs = ["math53", "math3d"];
  const result = ["/", "/settings", "/demo", ...courseDirs.map((course) => `/${course}`)];
  for (const course of courseDirs) {
    const dir = `src/content/${course}`;
    for (const file of readdirSync(dir).filter((name) => name.endsWith(".tsx"))) {
      const source = readFileSync(`${dir}/${file}`, "utf8");
      const slug = source.match(/\bslug:\s*"([^"]+)"/)?.[1];
      if (slug) {
        result.push(`/${course}/${slug}`);
      }
    }
  }
  return result;
}

async function checkHttp(paths) {
  const failures = [];
  for (const path of paths) {
    const response = await fetch(`${origin}${path}`);
    if (response.status !== 200) {
      failures.push(`${path}: HTTP ${response.status}`);
    }
  }
  if (failures.length) {
    throw new Error(`Route status failures:\n${failures.join("\n")}`);
  }
}

async function isServerReady(baseUrl) {
  try {
    const response = await fetch(baseUrl, { signal: AbortSignal.timeout(500) });
    return response.ok;
  } catch {
    return false;
  }
}

async function waitForServer(baseUrl) {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    if (await isServerReady(baseUrl)) {
      return;
    }
    await wait(500);
  }
  throw new Error(`Timed out waiting for ${baseUrl}`);
}

function serveStatic(root, listenPort) {
  const MIME = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json",
    ".txt": "text/plain; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
  };
  const httpServer = createServer((request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
    const candidates = path === "/"
      ? [join(root, "index.html")]
      : [join(root, path), join(root, `${path}.html`), join(root, path, "index.html")];
    const file = candidates.find((candidate) => existsSync(candidate) && !readdirSyncSafe(candidate));
    if (!file) {
      response.writeHead(404).end("not found");
      return;
    }
    response.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream" });
    response.end(readFileSync(file));
  });
  httpServer.listen(listenPort, "127.0.0.1");
  return { kill: () => httpServer.close() };
}

function readdirSyncSafe(path) {
  try {
    readdirSync(path);
    return true;
  } catch {
    return false;
  }
}

async function ensureCdp() {
  const existing = await getCdpVersion(9222);
  if (existing) {
    return existing;
  }
  const chromePath = findChrome();
  if (!chromePath) {
    throw new Error("Could not find Chrome for CDP console checks.");
  }
  chrome = spawn(chromePath, [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--remote-debugging-port=9222",
    "about:blank",
  ], { stdio: "ignore" });
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    const version = await getCdpVersion(9222);
    if (version) {
      return version;
    }
    await wait(300);
  }
  throw new Error("Timed out waiting for Chrome CDP on port 9222.");
}

async function getCdpVersion(cdpPort) {
  try {
    const response = await fetch(`http://127.0.0.1:${cdpPort}/json/version`, { signal: AbortSignal.timeout(500) });
    if (!response.ok) {
      return undefined;
    }
    return { port: cdpPort, ...(await response.json()) };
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

async function checkConsole(cdp, lessonRoutes) {
  const failures = [];
  for (const route of lessonRoutes) {
    const target = await newTarget(cdp.port);
    const messages = await inspectRoute(target.webSocketDebuggerUrl, `${origin}${route}`);
    await closeTarget(cdp.port, target.id);
    if (messages.length) {
      failures.push(`${route}\n${messages.map((message) => `  ${message}`).join("\n")}`);
    }
  }
  if (failures.length) {
    throw new Error(`Console errors found:\n${failures.join("\n")}`);
  }
}

async function newTarget(cdpPort) {
  const response = await fetch(`http://127.0.0.1:${cdpPort}/json/new?about:blank`, { method: "PUT" });
  if (!response.ok) {
    throw new Error(`Could not create CDP target: HTTP ${response.status}`);
  }
  return response.json();
}

async function closeTarget(cdpPort, id) {
  await fetch(`http://127.0.0.1:${cdpPort}/json/close/${id}`).catch(() => undefined);
}

async function inspectRoute(wsUrl, url) {
  const ws = new WebSocket(wsUrl);
  await once(ws, "open");
  let id = 0;
  const pending = new Map();
  const messages = [];
  let loaded;
  const loadedPromise = new Promise((resolve) => {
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
      messages.push(message.params.args.map(formatRemoteValue).join(" "));
    }
    if (message.method === "Runtime.exceptionThrown") {
      messages.push(message.params.exceptionDetails.text);
    }
    if (message.method === "Log.entryAdded" && ["error", "severe"].includes(message.params.entry.level)) {
      messages.push(message.params.entry.text);
    }
    if (message.method === "Page.loadEventFired") {
      loaded();
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const nextId = ++id;
      pending.set(nextId, resolve);
      ws.send(JSON.stringify({ id: nextId, method, params }));
    });

  await send("Runtime.enable");
  await send("Log.enable");
  await send("Page.enable");
  await send("Page.navigate", { url });
  await Promise.race([loadedPromise, wait(8000)]);
  await wait(1200);
  ws.close();
  return messages;
}

async function checkScrollConvergence(cdp, paths) {
  const failures = [];
  for (const route of paths) {
    const target = await newTarget(cdp.port);
    const routeFailures = await inspectSceneScroll(target.webSocketDebuggerUrl, `${origin}${route}`);
    await closeTarget(cdp.port, target.id);
    if (routeFailures.length) {
      failures.push(`${route}\n${routeFailures.map((failure) => `  ${failure}`).join("\n")}`);
    }
  }
  if (failures.length) {
    throw new Error(`Scene scroll convergence failures:\n${failures.join("\n")}`);
  }
}

async function inspectSceneScroll(wsUrl, url) {
  const ws = new WebSocket(wsUrl);
  await once(ws, "open");
  let id = 0;
  const pending = new Map();
  let loaded;
  const loadedPromise = new Promise((resolve) => {
    loaded = resolve;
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
    new Promise((resolve) => {
      const nextId = ++id;
      pending.set(nextId, resolve);
      ws.send(JSON.stringify({ id: nextId, method, params }));
    });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.navigate", { url });
  await Promise.race([loadedPromise, wait(8000)]);
  await wait(600);
  const evaluation = await send("Runtime.evaluate", {
    awaitPromise: true,
    returnByValue: true,
    expression: `new Promise(async (resolve) => {
      const wait = (ms) => new Promise((done) => setTimeout(done, ms));
      const sections = Array.from(document.querySelectorAll("[data-section-scene-id]"))
        .filter((section) => section.dataset.sectionSceneId);
      const failures = [];
      for (const section of sections) {
        section.scrollIntoView({ block: "center" });
        await wait(460);
        const expected = section.dataset.sectionSceneId;
        const scenes = Array.from(document.querySelectorAll("[data-sticky-scene-id]"));
        if (scenes.length !== 1) {
          failures.push(section.dataset.sectionId + ": expected one mounted sticky scene, saw " + scenes.length);
          continue;
        }
        const active = { id: scenes[0].dataset.stickySceneId, opacity: Number.parseFloat(getComputedStyle(scenes[0]).opacity) || 0 };
        if (!active || active.id !== expected || active.opacity < 0.85) {
          failures.push(section.dataset.sectionId + ": expected " + expected + ", saw " + (active ? active.id + "@" + active.opacity.toFixed(2) : "none"));
        }
      }
      resolve(failures);
    })`,
  });
  ws.close();
  return evaluation.result.result.value ?? [];
}

async function checkEquationCompletion(cdp, paths) {
  const failures = [];
  for (const route of paths) {
    const target = await newTarget(cdp.port);
    const result = await evaluateOnRoute(target.webSocketDebuggerUrl, `${origin}${route}`, `new Promise(async (resolve) => {
      const wait = (ms) => new Promise((done) => setTimeout(done, ms));
      for (const equation of document.querySelectorAll(".katex")) {
        equation.scrollIntoView({ block: "center" });
        await wait(120);
      }
      await wait(4000);
      const spans = Array.from(document.querySelectorAll(".katex-html > .base > span"));
      const hidden = spans.filter((span) => Number.parseFloat(span.style.opacity || "1") < 0.99).length;
      resolve({ total: spans.length, hidden });
    })`);
    await closeTarget(cdp.port, target.id);
    if (!result || result.hidden > 0) {
      failures.push(`${route}: ${result ? `${result.hidden}/${result.total}` : "?"} equation chunks never fully revealed`);
    }
  }
  if (failures.length) {
    throw new Error(`Equation write-on failures:\n${failures.join("\n")}`);
  }
}

async function evaluateOnRoute(wsUrl, url, expression) {
  const ws = new WebSocket(wsUrl);
  await once(ws, "open");
  let id = 0;
  const pending = new Map();
  let loaded;
  const loadedPromise = new Promise((resolve) => {
    loaded = resolve;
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
    new Promise((resolve) => {
      const nextId = ++id;
      pending.set(nextId, resolve);
      ws.send(JSON.stringify({ id: nextId, method, params }));
    });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Page.navigate", { url });
  await Promise.race([loadedPromise, wait(8000)]);
  await wait(600);
  const evaluation = await send("Runtime.evaluate", { awaitPromise: true, returnByValue: true, expression });
  ws.close();
  return evaluation.result?.result?.value;
}

function formatRemoteValue(value) {
  if ("value" in value) {
    return String(value.value);
  }
  return value.description || value.type;
}
