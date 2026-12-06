// Tests for the rice-cooker one-liner entry (kit: entry.txt 1-140 chars, UTF-8).
// Run: node test.mjs  (from this directory; uses MAKEFUN_OUTPUT_DIR or ./output)
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const dir = path.dirname(new URL(import.meta.url).pathname);
const outDir = process.env.MAKEFUN_OUTPUT_DIR || path.join(dir, "output");
const entryPath = path.join(outDir, "entry.txt");

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`);
  if (!ok) failures++;
}

// 1. main.ts exists and is stdlib-only (no third-party imports).
const main = fs.readFileSync(path.join(dir, "main.ts"), "utf8");
check("main.ts exists", main.length > 0);
const imports = [...main.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
const requires = [...main.matchAll(/require\(\s*["']([^"']+)["']\s*\)/g)].map((m) => m[1]);
const bad = [...imports, ...requires].filter((m) => !m.startsWith("node:"));
check("stdlib-only imports", bad.length === 0, bad.join(", ") || "only node: imports");

// 2. Run main.ts twice; outputs must be byte-identical (determinism).
function runOnce() {
  execFileSync(process.execPath, ["main.ts"], { cwd: dir, stdio: "pipe", env: { ...process.env, MAKEFUN_OUTPUT_DIR: outDir } });
  return fs.readFileSync(entryPath);
}
const first = runOnce();
const second = runOnce();
check("deterministic (two runs byte-identical)", first.equals(second), `${first.length} bytes`);

// 3. Gate: entry.txt is UTF-8, 1-140 characters, not only whitespace.
const text = first.toString("utf8");
const chars = [...text].length;
check("entry 1-140 chars", chars >= 1 && chars <= 140, `${chars} chars`);
check("entry not only whitespace", text.trim().length > 0);
check("entry is a single line", !text.trim().includes("\n"));
check("entry has no trailing spaces", text === text.trimEnd() + "\n" || text === text.trim());

console.log(`sha256(entry.txt): ${createHash("sha256").update(first).digest("hex")}`);
console.log(`entry (${chars} chars): ${JSON.stringify(text)}`);

if (failures > 0) {
  console.log(`${failures} test(s) failed`);
  process.exit(1);
}
console.log("all tests green");
