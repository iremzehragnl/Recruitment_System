import { spawn } from "node:child_process";

const isWindows = process.platform === "win32";
const npmCmd = isWindows ? "npm.cmd" : "npm";

const runNpm = (args, options = {}) =>
  isWindows
    ? spawn([npmCmd, ...args].join(" "), {
        stdio: "inherit",
        shell: true,
        ...options,
      })
    : spawn(npmCmd, args, {
        stdio: "inherit",
        shell: false,
        ...options,
      });

const children = [
  runNpm(["run", "dev:frontend"]),
  runNpm(["run", "dev"], {
    cwd: "backend",
  }),
];

const shutdown = (signal) => {
  for (const child of children) {
    if (!child.killed) child.kill(signal);
  }
};

process.on("SIGINT", () => {
  shutdown("SIGINT");
  process.exit(130);
});

process.on("SIGTERM", () => {
  shutdown("SIGTERM");
  process.exit(143);
});

for (const child of children) {
  child.on("exit", (code, signal) => {
    if (code === 0 || signal) return;
    shutdown("SIGTERM");
    process.exit(code ?? 1);
  });
}
