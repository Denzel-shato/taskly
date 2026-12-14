import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const baseline = JSON.parse(
  readFileSync(new URL("./lint-baseline.json", import.meta.url), "utf8"),
);

const result = spawnSync("npx", ["eslint", ".", "--format", "json"], {
  encoding: "utf8",
  maxBuffer: 20 * 1024 * 1024,
});

if (result.error) {
  throw result.error;
}

if (!result.stdout?.trim()) {
  console.error(result.stderr || "ESLint returned no JSON report.");
  process.exit(1);
}

let reports;
try {
  reports = JSON.parse(result.stdout);
} catch {
  console.error("Could not parse ESLint's JSON report.");
  console.error(result.stderr);
  process.exit(1);
}

const errors = reports.reduce((total, file) => total + file.errorCount, 0);
const warnings = reports.reduce((total, file) => total + file.warningCount, 0);
const fatalErrors = reports.reduce(
  (total, file) => total + file.fatalErrorCount,
  0,
);

console.log(
  `ESLint baseline: ${errors} errors / ${baseline.errors} allowed; ${warnings} warnings / ${baseline.warnings} allowed (audit baseline: ${baseline.source}).`,
);


if (
  fatalErrors > 0 ||
  errors > baseline.errors ||
  warnings > baseline.warnings
) {
  console.error("Lint debt increased beyond the recorded pre-redesign baseline.");
  for (const file of reports.filter((entry) => entry.errorCount > 0)) {
    console.error(`\\n${file.filePath}`);
    for (const message of file.messages.filter((entry) => entry.severity === 2)) {
      console.error(`  ${message.line ?? 0}:${message.column ?? 0} ${message.ruleId ?? "fatal"} — ${message.message}`);
    }
  }
  process.exit(1);
}

if (result.status !== 0) {
  console.log("ESLint reported legacy findings, but the recorded baseline was not exceeded.");
}
