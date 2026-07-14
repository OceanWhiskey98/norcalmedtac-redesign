import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const baseline = Object.freeze({ low: 2, moderate: 16, high: 5, critical: 0, total: 23 });

// These are the exact npm advisory records currently inherited through the
// Sanity/Studio, Next.js build, and related tooling trees. Reductions pass;
// additions or replacements require an explicit review and baseline update.
const acceptedAdvisorySources = new Set([
  1112714, 1117015, 1119441,
  1120258, 1120311, 1120680, 1120743, 1120782, 1120785, 1120790, 1120793,
  1120800, 1120801, 1120802, 1120803, 1120805, 1120812, 1120813, 1120820,
  1121187, 1121192, 1121241, 1121242, 1121244, 1121245, 1121247, 1121249,
  1121250, 1121254, 1121255, 1121428, 1121797, 1121859, 1121860,
]);

function readAudit() {
  const inputPath = process.argv[2];
  if (inputPath) return JSON.parse(readFileSync(inputPath, "utf8").replace(/^\uFEFF/, ""));

  const npmCli = process.env.npm_execpath;
  const npmCommand = npmCli ? process.execPath : process.platform === "win32" ? "npm.cmd" : "npm";
  const npmArguments = npmCli
    ? [npmCli, "audit", "--omit=dev", "--json"]
    : ["audit", "--omit=dev", "--json"];
  const result = spawnSync(npmCommand, npmArguments, {
    encoding: "utf8",
    shell: false,
  });

  if (!result.stdout) {
    throw new Error(`npm audit did not return JSON: ${result.stderr || "unknown error"}`);
  }

  return JSON.parse(result.stdout);
}

const audit = readAudit();
const counts = audit.metadata?.vulnerabilities;
const vulnerabilities = Object.entries(audit.vulnerabilities ?? {});
const failures = [];
const observedSources = new Set();

if (!counts) failures.push("npm audit JSON did not contain vulnerability counts");

for (const [name, vulnerability] of vulnerabilities) {
  const advisoryRecords = vulnerability.via.filter((entry) => typeof entry === "object");

  for (const advisory of advisoryRecords) {
    observedSources.add(advisory.source);
    if (!acceptedAdvisorySources.has(advisory.source)) {
      failures.push(`new advisory ${advisory.source} (${advisory.url}) through ${name}`);
    }
  }

  if (vulnerability.isDirect && ["high", "critical"].includes(vulnerability.severity)) {
    failures.push(`direct ${vulnerability.severity} vulnerability in ${name}`);
  }

  if (name === "next" && advisoryRecords.length > 0) {
    failures.push("Next.js has a direct advisory instead of only an inherited dependency finding");
  }
}

if (counts) {
  for (const severity of ["low", "moderate", "high", "critical", "total"]) {
    if (counts[severity] > baseline[severity]) {
      failures.push(`${severity} count increased from ${baseline[severity]} to ${counts[severity]}`);
    }
  }
}

const staleSources = [...acceptedAdvisorySources].filter((source) => !observedSources.has(source));

console.log(
  `Production audit: ${counts?.total ?? "?"} total, ${counts?.high ?? "?"} high, ` +
    `${counts?.moderate ?? "?"} moderate, ${counts?.low ?? "?"} low, ${counts?.critical ?? "?"} critical.`,
);
if (staleSources.length > 0) {
  console.log(`Resolved baseline advisory IDs (safe to remove after review): ${staleSources.join(", ")}`);
}

if (failures.length > 0) {
  console.error("Production dependency audit gate failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("Production dependency audit matches or improves on the reviewed advisory baseline.");
