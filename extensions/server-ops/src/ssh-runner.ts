import { execFile } from "node:child_process";
import os from "node:os";
import path from "node:path";
import type { ResolvedServerEntry } from "./config.js";

export type SshRunResult = {
  stdout: string;
  stderr: string;
  exitCode: number;
};

function expandTilde(filePath: string): string {
  if (filePath.startsWith("~/") || filePath === "~") {
    return path.join(os.homedir(), filePath.slice(1));
  }
  return filePath;
}

function buildSshArgv(server: ResolvedServerEntry, remoteCommand: string): string[] {
  const argv: string[] = [
    // Disable interactive prompts so we fail fast rather than hang.
    "-o", "BatchMode=yes",
    // Accept new host keys on first connect; do not prompt.
    "-o", "StrictHostKeyChecking=accept-new",
    // Suppress non-error output.
    "-o", "LogLevel=ERROR",
    "-p", String(server.port),
  ];

  if (server.identityFile) {
    argv.push("-i", expandTilde(server.identityFile));
  }

  const target = server.user ? `${server.user}@${server.host}` : server.host;
  argv.push(target);

  // The remote command is passed as a single argument to ssh, which forwards
  // it to the remote shell. Since we only accept commands from our own
  // allowlist or hardcoded status commands, this is safe.
  argv.push(remoteCommand);

  return argv;
}

export async function runSshCommand(
  server: ResolvedServerEntry,
  remoteCommand: string,
  timeoutMs: number,
): Promise<SshRunResult> {
  const argv = buildSshArgv(server, remoteCommand);

  return new Promise((resolve) => {
    const child = execFile("ssh", argv, { timeout: timeoutMs }, (error, stdout, stderr) => {
      const exitCode = error?.code != null && typeof error.code === "number" ? error.code : 0;
      if (error && typeof error.code !== "number") {
        // Spawn error (ssh binary not found, timeout, etc.)
        resolve({
          stdout: "",
          stderr: error.message,
          exitCode: -1,
        });
        return;
      }
      resolve({
        stdout,
        stderr,
        exitCode,
      });
    });

    // Detach stdin so ssh does not wait for input.
    child.stdin?.end();
  });
}

// Hardcoded health check command — always safe, no user input involved.
export const STATUS_COMMAND =
  "printf '=== uptime ===\\n' && uptime && " +
  "printf '\\n=== disk ===\\n' && df -h && " +
  "printf '\\n=== memory ===\\n' && free -h 2>/dev/null || vm_stat && " +
  "printf '\\n=== load ===\\n' && uname -r && hostname";
