import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import katex from "katex";

const files = execSync("git ls-files src", { encoding: "utf8" })
  .trim()
  .split("\n")
  .filter((file) => file.endsWith(".tsx") || file.endsWith(".ts"));

const expressions = [];
const texProp = /\btex="([^"]*)"/g;

for (const file of files) {
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(texProp)) {
    expressions.push({ file, tex: match[1] });
  }
}

// In JSX attribute strings backslashes are literal, so `\\theta` reaches KaTeX as a
// line break followed by the plain letters "theta" — valid TeX, wrong output.
const doubledCommand =
  /\\\\(theta|lambda|omega|alpha|beta|gamma|delta|epsilon|phi|rho|mu|tau|sigma|pi|infty|nabla|partial|cos|sin|tan|ln|log|exp|frac|sqrt|mathbf|mathrm|int|sum|approx|cdot|times|det|left|right|langle|rangle)\b/;

const failures = [];
for (const { file, tex } of expressions) {
  try {
    katex.renderToString(tex, { throwOnError: true, strict: "ignore" });
  } catch (error) {
    failures.push(`${file}: ${tex}\n  ${error.message}`);
  }
  const doubled = tex.match(doubledCommand);
  if (doubled) {
    failures.push(`${file}: ${tex}\n  suspicious "\\\\${doubled[1]}" — JSX attributes take single backslashes (\\${doubled[1]})`);
  }
}

if (failures.length) {
  console.error(`KaTeX parse failures (${failures.length}/${expressions.length}):`);
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`Checked ${expressions.length} KaTeX tex props.`);
