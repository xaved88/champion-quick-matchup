// Reads data.js without running it: everything after "const DATA=" has to be plain JSON.
import { readFileSync } from "node:fs";
export const DATA_FILE = new URL("../../../../data.js", import.meta.url);
export function readData() {
  const text = readFileSync(DATA_FILE, "utf8").replace(/\r\n/g, "\n");
  const m = /^((?:\/\/[^\n]*\n)*)const DATA=(\{[\s\S]*\});\n$/.exec(text);
  if (!m) throw new Error('data.js must be comment lines, then "const DATA={...};" and nothing else.');
  return { text, data: JSON.parse(m[2]) };
}
