import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inputDir: string = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const expectedCloser: Record<string, string> = {
  "(": ")",
  "[": "]",
  "{": "}",
};

function isBalanced(line: string): boolean {
  // Store the closer each opener expects, so a closer is a direct compare.
  const stack: string[] = [];
  for (const ch of line) {
    const closer: string | undefined = expectedCloser[ch];
    if (closer !== undefined) {
      stack.push(closer);
    } else if (ch === ")" || ch === "]" || ch === "}") {
      if (stack.pop() !== ch) {
        return false;
      }
    }
    // All other characters are ignored.
  }
  return stack.length === 0;
}

function verdictsFor(content: string): string[] {
  if (content.length === 0) {
    return [];
  }
  const lines: string[] = content.split("\n");
  // A trailing newline terminates the last line; it does not add a new one.
  if (content.endsWith("\n")) {
    lines.pop();
  }
  return lines.map((line: string): string => {
    const clean: string = line.endsWith("\r") ? line.slice(0, -1) : line;
    return isBalanced(clean) ? "true" : "false";
  });
}

function main(): void {
  mkdirSync(outputDir, { recursive: true });
  let inputs: string[] = [];
  try {
    inputs = readdirSync(inputDir, { withFileTypes: true })
      .filter((entry): boolean => entry.isFile() && entry.name.endsWith(".in"))
      .map((entry): string => entry.name)
      .sort();
  } catch {
    return;
  }
  for (const name of inputs) {
    const id: string = name.slice(0, -".in".length);
    const content: string = readFileSync(join(inputDir, name), "utf8");
    const verdicts: string[] = verdictsFor(content);
    const output: string = verdicts.length === 0 ? "" : verdicts.join("\n") + "\n";
    writeFileSync(join(outputDir, `${id}.out`), output, "utf8");
  }
}

main();
