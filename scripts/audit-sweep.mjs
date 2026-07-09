// Run audit-page.mjs across every route at both viewports with bounded concurrency,
// then aggregate all report.json issues. Usage: node scripts/audit-sweep.mjs <outRoot>
import { spawn } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";

const outRoot = process.argv[2] ?? "/tmp/reaudit";
const routes = [
  "/", "/math53", "/math3d", "/settings", "/demo",
  ...["parametric-curves", "dot-cross", "partial-derivatives", "gradient", "lagrange", "jacobian", "line-integrals", "curl-divergence", "unifying-theorems"].map((s) => `/math53/${s}`),
  ...["slope-fields", "integrating-factor", "phase-line", "characteristic-equation", "springs", "resonance", "eigen-portraits", "laplace", "series-solutions"].map((s) => `/math3d/${s}`),
];
const jobs = routes.flatMap((route) => ["1280x900", "390x844"].map((viewport) => ({ route, viewport })));

let nextPort = 9400;
const failures = [];
async function runJob({ route, viewport }) {
  const slug = route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
  const port = nextPort++;
  const outdir = `${outRoot}/${slug}-${viewport}`;
  await new Promise((resolve) => {
    const child = spawn("node", ["scripts/audit-page.mjs", "--route", route, "--viewport", viewport, "--outdir", outdir, "--port", String(port)], { stdio: "ignore" });
    const timer = setTimeout(() => { child.kill("SIGKILL"); failures.push(`${slug}-${viewport}: timeout`); resolve(); }, 240000);
    child.on("exit", (code) => { clearTimeout(timer); if (code !== 0) failures.push(`${slug}-${viewport}: exit ${code}`); resolve(); });
  });
}

const queue = [...jobs];
await Promise.all(Array.from({ length: 6 }, async () => {
  while (queue.length) await runJob(queue.shift());
}));

let totalIssues = 0;
let totalErrors = 0;
let runs = 0;
for (const dir of readdirSync(outRoot)) {
  const reportPath = `${outRoot}/${dir}/report.json`;
  if (!existsSync(reportPath)) continue;
  runs += 1;
  const report = JSON.parse(readFileSync(reportPath, "utf8"));
  if (report.issues.length || report.consoleErrors.length) {
    totalIssues += report.issues.length;
    totalErrors += report.consoleErrors.length;
    console.log(`\n### ${dir}`);
    for (const issue of report.issues.slice(0, 12)) console.log("  ", JSON.stringify(issue));
    for (const error of report.consoleErrors.slice(0, 4)) console.log("  CONSOLE:", error.slice(0, 140));
  }
}
if (failures.length) console.log("\nRUN FAILURES:", failures.join(", "));
console.log(`\nRUNS: ${runs}/${jobs.length}  ISSUES: ${totalIssues}  CONSOLE ERRORS: ${totalErrors}`);
