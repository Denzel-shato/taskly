// Compares an exported copy of the DEPLOYED Firestore rules with the copy in
// the README (tests/rules/firestore.readme-copy.rules), clause by clause.
//   npm run rules:diff -- path/to/exported-firestore.rules
// Whitespace and comments are normalised so only real differences remain.
import { readFileSync } from "node:fs";

const [, , exported] = process.argv;
if (!exported) {
  console.error("usage: npm run rules:diff -- <exported-firestore.rules>");
  process.exit(2);
}

function clauses(path) {
  const text = readFileSync(path, "utf8")
    .replace(/\/\/.*$/gm, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ");
  // Split on statement boundaries so a diff names the clause that changed.
  return text
    .split(/(?<=[;{}])/)
    .map((c) => c.trim())
    .filter((c) => c && !c.startsWith("rules_version"));
}

const readme = clauses(new URL("../tests/rules/firestore.readme-copy.rules", import.meta.url).pathname);
const live = clauses(exported);
const inReadme = new Set(readme);
const inLive = new Set(live);

const onlyLive = live.filter((c) => !inReadme.has(c));
const onlyReadme = readme.filter((c) => !inLive.has(c));

if (!onlyLive.length && !onlyReadme.length) {
  console.log("IDENTICAL: the exported rules match the README copy clause for clause.");
  process.exit(0);
}
console.log(`DIFFERENT: ${onlyLive.length} clause(s) only in the exported rules, ${onlyReadme.length} only in the README copy.\n`);
onlyLive.forEach((c) => console.log("+ deployed only:", c, "\n"));
onlyReadme.forEach((c) => console.log("- README only:  ", c, "\n"));
process.exit(1);
