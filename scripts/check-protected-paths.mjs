import { execFileSync } from "node:child_process";

const baseRef = process.env.PROTECTED_PATHS_BASE;
if (!baseRef) {
  console.error("PROTECTED_PATHS_BASE must name the branch this work is based on.");
  process.exit(1);
}

const remoteBase = baseRef.startsWith("origin/") ? baseRef : `origin/${baseRef}`;

try {
  execFileSync("git", ["rev-parse", "--verify", `${remoteBase}^{commit}`], {
    stdio: "ignore",
  });
} catch {
  console.error(`Could not resolve ${remoteBase}. Fetch the base branch before running this guard.`);
  process.exit(1);
}

const changedPaths = execFileSync(
  "git",
  ["diff", "--name-only", `${remoteBase}...HEAD`],
  { encoding: "utf8" },
)
  .split("\n")
  .map((path) => path.trim())
  .filter(Boolean);

const protectedDirectory = /(^|\/)(lib|services|types|hooks)\//;
const protectedFilename =
  /(^|\/)([^/]*-mutations|get-[^/]+|derive[^/]*)\.(ts|tsx)$/;

// The Firebase environment switch is the single infrastructure exception
// explicitly approved in the Taskly Phase 0/1 audit and Phase 2 handoff.
const approvedInfrastructureFiles = new Set([
  "app/lib/firebase/client.ts",
]);

const blocked = changedPaths.filter((path) => {
  if (approvedInfrastructureFiles.has(path)) return false;
  return protectedDirectory.test(path) || protectedFilename.test(path);
});

if (blocked.length > 0) {
  console.error("Redesign changes touched protected business-logic paths:");
  for (const path of blocked) console.error(` - ${path}`);
  process.exit(1);
}

console.log(
  `Protected-path guard passed for ${changedPaths.length} changed file(s). Firebase client configuration is the only approved exception.`,
);
