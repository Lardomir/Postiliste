const { spawnSync } = require("node:child_process");
const { randomBytes } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const supported = new Set([
  "--dry-run",
  "--no-docker",
  "--with-jenkins",
  "--help",
]);
const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const noDocker = args.has("--no-docker");
const withJenkins = args.has("--with-jenkins");

function run(command, arguments_) {
  console.log(`> ${command} ${arguments_.join(" ")}`);
  if (dryRun) return;
  // npm is a .cmd shim on Windows; all arguments here are fixed literals.
  const shell = process.platform === "win32" && command === "npm";
  const result = spawnSync(command, arguments_, {
    cwd: root,
    stdio: "inherit",
    shell,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${command} failed (${result.status ?? result.signal}).`);
  }
}

function ensureEnv() {
  const filename = path.join(root, ".env");
  if (fs.existsSync(filename)) {
    console.log("Kept the existing .env file.");
    return;
  }
  if (dryRun) {
    console.log("Would create .env with generated local credentials.");
    return;
  }

  const ignored = spawnSync("git", ["check-ignore", "-q", "--", ".env"], {
    cwd: root,
    stdio: "ignore",
  });
  if (ignored.status !== 0) {
    throw new Error(
      "Refusing to create .env because Git does not ignore it. Check .gitignore.",
    );
  }

  const secret = () => randomBytes(24).toString("hex");
  fs.writeFileSync(
    filename,
    [
      "# Local development only. Never commit this file.",
      "ADMIN_USERNAME=admin",
      `POSTGRES_PASSWORD=${secret()}`,
      `ADMIN_PASSWORD=${secret()}`,
      `SESSION_SECRET=${secret()}`,
      "",
    ].join("\n"),
    { flag: "wx", mode: 0o600 },
  );
  console.log("Created .env. Read ADMIN_PASSWORD there for the local login.");
}

function setup() {
  const unknown = [...args].filter((arg) => !supported.has(arg));
  if (unknown.length) throw new Error(`Unknown option: ${unknown.join(", ")}`);
  if (args.has("--help")) {
    console.log(
      "npm run dev-setup -- [--dry-run] [--no-docker | --with-jenkins]",
    );
    return;
  }
  if (noDocker && withJenkins) {
    throw new Error("--with-jenkins requires Docker.");
  }
  if (Number(process.versions.node.split(".")[0]) !== 24) {
    throw new Error("Use Node.js 24 (see .nvmrc).");
  }
  if (!noDocker) run("docker", ["compose", "version"]);
  ensureEnv();
  run("npm", ["ci"]);
  if (!noDocker) {
    run("docker", ["compose", "up", "-d", "--build", "--wait"]);
  }
  if (withJenkins) {
    run("docker", [
      "compose",
      "-f",
      "docker-compose.jenkins.yml",
      "up",
      "-d",
      "--build",
    ]);
  }
}

try {
  setup();
} catch (error) {
  console.error(`Setup failed: ${error.message}`);
  process.exitCode = 1;
}
