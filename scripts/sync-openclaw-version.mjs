// Keeps package.json#openclaw.build.openclawVersion equal to the pinned openclaw
// devDependency. Dependabot bumps only the devDependency, so the autofix workflow
// runs this on every pull request and commits the result.
// Usage: node scripts/sync-openclaw-version.mjs [--check]
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const packagePath = join(root, "package.json");
const pkg = JSON.parse(readFileSync(packagePath, "utf8"));

const pinned = pkg.devDependencies?.openclaw;
if (!/^\d+\.\d+\.\d+$/.test(pinned ?? "")) {
  console.error(
    `devDependencies.openclaw must be an exact version, got ${JSON.stringify(pinned)}.`,
  );
  process.exit(1);
}
if (pkg.openclaw?.build?.openclawVersion === pinned) {
  process.exit(0);
}

if (process.argv.includes("--check")) {
  console.error(
    `openclaw.build.openclawVersion is ${pkg.openclaw?.build?.openclawVersion}, expected ${pinned}; run \`npm run openclaw-version:sync\`.`,
  );
  process.exit(1);
}
pkg.openclaw = { ...pkg.openclaw, build: { ...pkg.openclaw?.build, openclawVersion: pinned } };
writeFileSync(packagePath, `${JSON.stringify(pkg, null, 2)}\n`);
console.log(`Set openclaw.build.openclawVersion to ${pinned}.`);
