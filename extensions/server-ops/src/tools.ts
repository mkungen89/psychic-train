import { Type } from "@sinclair/typebox";
import type { AnyAgentTool } from "openclaw/plugin-sdk/plugin-entry";
import type { ResolvedServerEntry, ResolvedServerOpsPluginConfig } from "./config.js";
import { runSshCommand, STATUS_COMMAND } from "./ssh-runner.js";

function textResult(text: string) {
  return { text, data: undefined };
}

function formatServerLine(s: ResolvedServerEntry): string {
  const userPart = s.user ? `${s.user}@` : "";
  const portPart = s.port !== 22 ? `:${s.port}` : "";
  return `${s.id} — ${s.label} (${userPart}${s.host}${portPart})`;
}

function findServer(
  cfg: ResolvedServerOpsPluginConfig,
  serverId: string,
): ResolvedServerEntry | undefined {
  return cfg.servers.find((s) => s.id === serverId);
}

export function createServerListTool(cfg: ResolvedServerOpsPluginConfig): AnyAgentTool {
  return {
    name: "server_list",
    label: "Server List",
    description: "List all configured servers in the server inventory.",
    parameters: Type.Object({}, { additionalProperties: false }),
    execute: async () => {
      if (cfg.servers.length === 0) {
        return textResult("No servers configured.");
      }
      const lines = cfg.servers.map((s) => `- ${formatServerLine(s)}`);
      return textResult(`Configured servers (${cfg.servers.length}):\n${lines.join("\n")}`);
    },
  } as AnyAgentTool;
}

export function createServerStatusTool(cfg: ResolvedServerOpsPluginConfig): AnyAgentTool {
  const serverIds = cfg.servers.map((s) => s.id).join(", ");
  return {
    name: "server_status",
    label: "Server Status",
    description: `Get an observability snapshot of a server: uptime, disk usage, memory, kernel, and hostname. Available servers: ${serverIds}.`,
    parameters: Type.Object(
      {
        server_id: Type.String({
          description: `ID of the server to check. Available: ${serverIds}.`,
        }),
      },
      { additionalProperties: false },
    ),
    execute: async (_toolCallId: string, rawParams: Record<string, unknown>) => {
      const serverId = typeof rawParams.server_id === "string" ? rawParams.server_id.trim() : "";
      if (!serverId) {
        return textResult("Error: server_id is required.");
      }

      const server = findServer(cfg, serverId);
      if (!server) {
        return textResult(
          `Error: unknown server "${serverId}". Available: ${cfg.servers.map((s) => s.id).join(", ")}.`,
        );
      }

      const result = await runSshCommand(server, STATUS_COMMAND, cfg.sshTimeoutMs);

      if (result.exitCode !== 0) {
        const detail = result.stderr.trim() || `exit code ${result.exitCode}`;
        return textResult(`SSH to ${server.label} failed: ${detail}`);
      }

      const header = `=== ${server.label} (${server.host}) ===`;
      return textResult(`${header}\n${result.stdout.trim()}`);
    },
  } as AnyAgentTool;
}

export function createServerRunTool(cfg: ResolvedServerOpsPluginConfig): AnyAgentTool {
  const serverIds = cfg.servers.map((s) => s.id).join(", ");
  const commandList = cfg.allowedCommands.map((c) => `  - ${c}`).join("\n");

  return {
    name: "server_run",
    label: "Server Run Command",
    description: `Run a command on a server over SSH. Restricted to the configured allowed command list.\n\nAvailable servers: ${serverIds}.\nAllowed commands:\n${commandList}`,
    ownerOnly: true,
    parameters: Type.Object(
      {
        server_id: Type.String({
          description: `ID of the target server. Available: ${serverIds}.`,
        }),
        command: Type.String({
          description: "Command to run. Must exactly match one of the allowed commands.",
        }),
      },
      { additionalProperties: false },
    ),
    execute: async (_toolCallId: string, rawParams: Record<string, unknown>) => {
      const serverId = typeof rawParams.server_id === "string" ? rawParams.server_id.trim() : "";
      const command = typeof rawParams.command === "string" ? rawParams.command.trim() : "";

      if (!serverId) return textResult("Error: server_id is required.");
      if (!command) return textResult("Error: command is required.");

      const server = findServer(cfg, serverId);
      if (!server) {
        return textResult(
          `Error: unknown server "${serverId}". Available: ${cfg.servers.map((s) => s.id).join(", ")}.`,
        );
      }

      if (!cfg.allowedCommands.includes(command)) {
        return textResult(
          `Error: command not in allowed list.\n\nAllowed commands:\n${cfg.allowedCommands.map((c) => `  - ${c}`).join("\n")}`,
        );
      }

      const result = await runSshCommand(server, command, cfg.sshTimeoutMs);

      const header = `[${server.label}] $ ${command}`;
      if (result.exitCode !== 0) {
        const detail = (result.stderr.trim() || result.stdout.trim() || `exit code ${result.exitCode}`);
        return textResult(`${header}\nFailed: ${detail}`);
      }

      const output = result.stdout.trim() || "(no output)";
      return textResult(`${header}\n${output}`);
    },
  } as AnyAgentTool;
}
