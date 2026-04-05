import { buildPluginConfigSchema, type OpenClawPluginConfigSchema } from "openclaw/plugin-sdk/core";
import { z } from "openclaw/plugin-sdk/zod";

export const DEFAULT_ALLOWED_COMMANDS = [
  "df -h",
  "free -h",
  "hostname",
  "journalctl -n 50 --no-pager",
  "last -n 20",
  "ps aux --sort=-%cpu | head -20",
  "ss -tulpn",
  "systemctl list-units --failed --no-pager",
  "uname -r",
  "uptime",
  "who",
] as const;

export const DEFAULT_SSH_TIMEOUT_MS = 30_000;

export type ServerEntry = {
  id: string;
  label?: string;
  host: string;
  user?: string;
  port?: number;
  identityFile?: string;
};

export type ResolvedServerEntry = {
  id: string;
  label: string;
  host: string;
  user?: string;
  port: number;
  identityFile?: string;
};

export type ServerOpsPluginConfig = {
  servers: ServerEntry[];
  allowedCommands?: string[];
  sshTimeoutSeconds?: number;
};

export type ResolvedServerOpsPluginConfig = {
  servers: ResolvedServerEntry[];
  allowedCommands: string[];
  sshTimeoutMs: number;
};

const nonEmptyString = (label: string) =>
  z.string({ error: `${label} must be a non-empty string` }).trim().min(1, {
    error: `${label} must be a non-empty string`,
  });

const ServerEntrySchema = z.strictObject({
  id: nonEmptyString("server id"),
  label: nonEmptyString("server label").optional(),
  host: nonEmptyString("server host"),
  user: nonEmptyString("server user").optional(),
  port: z
    .number({ error: "port must be a number between 1 and 65535" })
    .int({ error: "port must be an integer" })
    .min(1, { error: "port must be between 1 and 65535" })
    .max(65535, { error: "port must be between 1 and 65535" })
    .optional(),
  identityFile: nonEmptyString("identityFile").optional(),
});

const ServerOpsPluginConfigSchema = z.strictObject({
  servers: z
    .array(ServerEntrySchema, { error: "servers must be an array" })
    .min(1, { error: "servers must contain at least one entry" }),
  allowedCommands: z
    .array(
      z.string({ error: "allowedCommands must be an array of strings" }).trim().min(1, {
        error: "allowedCommands must be an array of non-empty strings",
      }),
      { error: "allowedCommands must be an array of strings" },
    )
    .optional(),
  sshTimeoutSeconds: z
    .number({ error: "sshTimeoutSeconds must be a number >= 1" })
    .min(1, { error: "sshTimeoutSeconds must be >= 1" })
    .optional(),
});

function formatIssue(issue: z.ZodIssue | undefined): string {
  if (!issue) return "invalid config";
  if (issue.code === "unrecognized_keys" && issue.keys.length > 0) {
    return `unknown config key: ${issue.keys[0]}`;
  }
  if (issue.code === "invalid_type" && issue.path.length === 0) {
    return "expected config object";
  }
  return issue.message;
}

export function createServerOpsPluginConfigSchema(): OpenClawPluginConfigSchema {
  return buildPluginConfigSchema(ServerOpsPluginConfigSchema, {
    safeParse(value) {
      if (value === undefined) {
        return {
          success: false,
          error: { issues: [{ path: [], message: "server-ops plugin requires at least one server entry" }] },
        };
      }
      const parsed = ServerOpsPluginConfigSchema.safeParse(value);
      if (parsed.success) {
        return { success: true, data: parsed.data };
      }
      return {
        success: false,
        error: {
          issues: parsed.error.issues.map((issue) => ({
            path: issue.path.filter(
              (s): s is string | number => typeof s === "string" || typeof s === "number",
            ),
            message: formatIssue(issue),
          })),
        },
      };
    },
  });
}

export function resolveServerOpsPluginConfig(value: unknown): ResolvedServerOpsPluginConfig {
  const parsed = ServerOpsPluginConfigSchema.safeParse(value);
  if (!parsed.success) {
    const message = formatIssue(parsed.error.issues[0]);
    throw new Error(`Invalid server-ops plugin config: ${message}`);
  }
  const cfg = parsed.data as ServerOpsPluginConfig;

  const servers: ResolvedServerEntry[] = cfg.servers.map((s) => ({
    id: s.id,
    label: s.label ?? s.host,
    host: s.host,
    user: s.user,
    port: s.port ?? 22,
    identityFile: s.identityFile,
  }));

  const ids = servers.map((s) => s.id);
  const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (duplicates.length > 0) {
    throw new Error(`Duplicate server id: ${duplicates[0]}`);
  }

  return {
    servers,
    allowedCommands: cfg.allowedCommands ?? [...DEFAULT_ALLOWED_COMMANDS],
    sshTimeoutMs:
      typeof cfg.sshTimeoutSeconds === "number"
        ? Math.floor(cfg.sshTimeoutSeconds * 1000)
        : DEFAULT_SSH_TIMEOUT_MS,
  };
}
