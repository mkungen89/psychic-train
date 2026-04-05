import { buildPluginConfigSchema, type OpenClawPluginConfigSchema } from "openclaw/plugin-sdk/core";
import { z } from "openclaw/plugin-sdk/zod";

export const SAFE_DEFAULT_DOMAINS = [
  "cover",
  "fan",
  "input_boolean",
  "light",
  "scene",
  "script",
  "switch",
] as const;

export type HomeAssistantPluginConfig = {
  url: string;
  token: string;
  allowedDomains?: string[];
  readOnly?: boolean;
};

export type ResolvedHomeAssistantPluginConfig = {
  url: string;
  token: string;
  allowedDomains: string[];
  readOnly: boolean;
};

const nonEmptyString = (label: string) =>
  z.string({ error: `${label} must be a non-empty string` }).trim().min(1, {
    error: `${label} must be a non-empty string`,
  });

const HomeAssistantPluginConfigSchema = z.strictObject({
  url: nonEmptyString("url"),
  token: nonEmptyString("token"),
  allowedDomains: z
    .array(
      z.string({ error: "allowedDomains must be an array of strings" }).trim().min(1, {
        error: "allowedDomains must be an array of strings",
      }),
      { error: "allowedDomains must be an array of strings" },
    )
    .optional(),
  readOnly: z.boolean({ error: "readOnly must be a boolean" }).optional(),
});

function formatIssue(issue: z.ZodIssue | undefined): string {
  if (!issue) {
    return "invalid config";
  }
  if (issue.code === "unrecognized_keys" && issue.keys.length > 0) {
    return `unknown config key: ${issue.keys[0]}`;
  }
  if (issue.code === "invalid_type" && issue.path.length === 0) {
    return "expected config object";
  }
  return issue.message;
}

export function createHomeAssistantPluginConfigSchema(): OpenClawPluginConfigSchema {
  return buildPluginConfigSchema(HomeAssistantPluginConfigSchema, {
    safeParse(value) {
      if (value === undefined) {
        return {
          success: false,
          error: { issues: [{ path: [], message: "home-assistant plugin requires url and token" }] },
        };
      }
      const parsed = HomeAssistantPluginConfigSchema.safeParse(value);
      if (parsed.success) {
        return { success: true, data: parsed.data };
      }
      return {
        success: false,
        error: {
          issues: parsed.error.issues.map((issue) => ({
            path: issue.path.filter(
              (segment): segment is string | number =>
                typeof segment === "string" || typeof segment === "number",
            ),
            message: formatIssue(issue),
          })),
        },
      };
    },
  });
}

export function resolveHomeAssistantPluginConfig(
  value: unknown,
): ResolvedHomeAssistantPluginConfig {
  const parsed = HomeAssistantPluginConfigSchema.safeParse(value);
  if (!parsed.success) {
    const message = formatIssue(parsed.error.issues[0]);
    throw new Error(`Invalid home-assistant plugin config: ${message}`);
  }
  const cfg = parsed.data as HomeAssistantPluginConfig;
  return {
    url: cfg.url.replace(/\/+$/, ""),
    token: cfg.token,
    allowedDomains: cfg.allowedDomains ?? [...SAFE_DEFAULT_DOMAINS],
    readOnly: cfg.readOnly ?? false,
  };
}
