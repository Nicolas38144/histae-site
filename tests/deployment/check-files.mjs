import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";

const directory = process.argv[2];
const files = directory
  ? readdirSync(directory, { recursive: true, withFileTypes: true })
      .filter(entry => !entry.isDirectory())
      .map(entry => path.relative(directory, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"))
  : execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean);

const sensitive = /(?:^|\/)\.env(?:\.|$)|\.(?:key|pem|p12|pfx)$/i;
const generated = /^(?:node_modules|\.next|\.generated|out|playwright-report|test-results)\//;
const privateSource = /(?:^|\/)\.|\.(?:map|ts|tsx|jsx)$/i;
const forbidden = files.filter(file => sensitive.test(file)
  || (directory ? privateSource.test(file) : generated.test(file)));

if (forbidden.length) {
  console.error("Unexpected files:\n" + forbidden.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Checked ${files.length} files in ${directory ?? "the Git index"}.`);
}
