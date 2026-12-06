// What Your Rice Cooker Has Been Waiting to Say
// One line in the voice of the rice cooker: the machine that has watched the
// kitchen for years and finally gets to speak. Writes /output/entry.txt.
// Stdlib only, deterministic: the same line on every run.
import fs from "node:fs";
import path from "node:path";

// The line, written in this session from the kit's judge brief:
// a patient machine with a long memory and a dry sense of humor, turning on
// one small specific detail (the keep-warm light) and saving its turn —
// the 2 a.m. spoon — for the last few words.
const LINE =
  "My keep-warm light has been on since 2019. Not for the rice \u2014 for you, sneaking in at 2 a.m. with a spoon.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function main(): void {
  // Gate check, same as the kit's sealed scorer: 1-140 characters, UTF-8,
  // not only white space. Refuse to write an invalid entry.
  const chars = [...LINE].length;
  if (chars < 1 || chars > 140 || LINE.trim().length === 0) {
    throw new Error(`entry line fails the gate: ${chars} characters`);
  }
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "entry.txt"), LINE + "\n", "utf8");
}

main();
