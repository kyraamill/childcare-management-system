// Regenerates database/schema.sql and database/seed.sql from your local MySQL database.
//
//   npm run db:export
//
// Connection details come from db.properties (the same file the Java backend uses).
// Make your changes in MySQL Workbench first, then run this and commit both files.
//
// Options:
//   --out-dir=path   write the two files somewhere else instead of database/
// Environment:
//   MYSQLDUMP=path   full path to mysqldump if it isn't found automatically

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function fail(message) {
	console.error(`db:export: ${message}`);
	process.exit(1);
}

// ---- read db.properties ----
const configPath = path.join(projectDir, "db.properties");
if (!existsSync(configPath)) fail("db.properties not found. Copy db.properties.example to db.properties and fill it in.");

const config = {};
for (const line of readFileSync(configPath, "utf8").split(/\r?\n/)) {
	const trimmed = line.trim();
	if (!trimmed || trimmed.startsWith("#")) continue;
	const eq = trimmed.indexOf("=");
	if (eq > 0) config[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
}

// jdbc:mysql://HOST:PORT/SCHEMA?options
const urlMatch = /^jdbc:mysql:\/\/([^:/?]+)(?::(\d+))?\/([^?]+)/.exec(config["db.url"] ?? "");
if (!urlMatch) fail(`could not read db.url in db.properties (got "${config["db.url"] ?? ""}")`);
const [, host, port = "3306", database] = urlMatch;

// ---- find mysqldump ----
function findMysqldump() {
	if (process.env.MYSQLDUMP) return process.env.MYSQLDUMP;
	const exe = process.platform === "win32" ? "mysqldump.exe" : "mysqldump";
	const candidates = [];
	if (process.platform === "win32") {
		for (const version of ["9.1", "9.0", "8.4", "8.0"]) {
			candidates.push(`C:\\Program Files\\MySQL\\MySQL Server ${version}\\bin\\${exe}`);
		}
	} else {
		candidates.push("/usr/local/mysql/bin/mysqldump", "/opt/homebrew/bin/mysqldump", "/usr/local/bin/mysqldump");
	}
	const found = candidates.find((candidate) => existsSync(candidate));
	return found ?? exe; // fall back to whatever is on PATH
}
const mysqldump = findMysqldump();

// ---- output location ----
const outArg = process.argv.find((arg) => arg.startsWith("--out-dir="));
const outDir = outArg ? path.resolve(outArg.slice("--out-dir=".length)) : path.join(projectDir, "database");

// The password goes in a temporary options file so it never appears on the command line.
const tempDir = mkdtempSync(path.join(tmpdir(), "db-export-"));
const optionsFile = path.join(tempDir, "client.cnf");
const quote = (value) => `"${String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
writeFileSync(optionsFile,
	`[client]\nhost=${quote(host)}\nport=${port}\nuser=${quote(config["db.user"] ?? "root")}\npassword=${quote(config["db.password"] ?? "")}\n`,
	{ mode: 0o600 });

// Flags shared by both exports:
//   --skip-dump-date      no timestamp, so an unchanged database gives an unchanged file
//   --set-gtid-purged=OFF no server-specific GTID lines that fail when teammates import
//   --no-tablespaces      avoids needing the PROCESS privilege
//   --result-file         writes UTF-8 directly (PowerShell's > would write UTF-16)
const common = ["--skip-dump-date", "--set-gtid-purged=OFF", "--no-tablespaces"];

const exports = [
	{
		file: "schema.sql",
		description: "table structure",
		args: ["--no-data"],
	},
	{
		file: "seed.sql",
		description: "data",
		// --complete-insert: each INSERT names its columns; --skip-extended-insert: one row per line
		args: ["--no-create-info", "--complete-insert", "--skip-extended-insert"],
	},
];

try {
	for (const { file, description, args } of exports) {
		const target = path.join(outDir, file);
		const result = spawnSync(mysqldump,
			[`--defaults-extra-file=${optionsFile}`, ...common, ...args, `--result-file=${target}`, database],
			{ encoding: "utf8" });

		if (result.error?.code === "ENOENT") {
			fail(`mysqldump not found (tried "${mysqldump}"). Set MYSQLDUMP to its full path.`);
		}
		if (result.status !== 0) {
			fail(`exporting ${description} failed:\n${(result.stderr || "").trim()}`);
		}
		console.log(`Wrote ${path.relative(process.cwd(), target) || target} (${description} of "${database}")`);
	}
	console.log("Done. Review the changes with `git diff database/` and commit both files.");
} finally {
	rmSync(tempDir, { recursive: true, force: true });
}
