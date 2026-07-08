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

const failures = [];
for (const { file, tex } of expressions) {
  try {
    katex.renderToString(tex, { throwOnError: true, strict: "ignore" });
  } catch (error) {
    failures.push(`${file}: ${tex}\n  ${error.message}`);
  }
}

if (failures.length) {
  console.error(`KaTeX parse failures (${failures.length}/${expressions.length}):`);
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`Checked ${expressions.length} KaTeX tex props.`);
