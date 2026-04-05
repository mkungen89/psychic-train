import { Type } from "@sinclair/typebox";
import type { AnyAgentTool } from "openclaw/plugin-sdk/plugin-entry";
import type { ResolvedHomeAssistantPluginConfig } from "./config.js";
import {
  callHaService,
  fetchAllEntityStates,
  fetchEntityStatesByDomain,
  type HaEntityState,
} from "./ha-client.js";

function textResult(text: string) {
  return { text, data: undefined };
}

function formatEntitySummary(entity: HaEntityState): string {
  const name =
    typeof entity.attributes.friendly_name === "string"
      ? entity.attributes.friendly_name
      : entity.entity_id;
  return `${name} (${entity.entity_id}): ${entity.state}`;
}

function groupByDomain(entities: HaEntityState[]): Record<string, HaEntityState[]> {
  const groups: Record<string, HaEntityState[]> = {};
  for (const entity of entities) {
    const domain = entity.entity_id.split(".")[0] ?? "unknown";
    (groups[domain] ??= []).push(entity);
  }
  return groups;
}

export function createHaGetStatusTool(cfg: ResolvedHomeAssistantPluginConfig): AnyAgentTool {
  return {
    name: "ha_get_status",
    label: "Home Status",
    description:
      "Get the current state of Home Assistant entities. Returns entity ids, states, and friendly names grouped by domain. Use the domain parameter to filter to a specific domain such as light, switch, sensor, or climate.",
    parameters: Type.Object(
      {
        domain: Type.Optional(
          Type.String({
            description:
              "Filter to a specific entity domain, e.g. light, switch, sensor, climate, lock.",
          }),
        ),
      },
      { additionalProperties: false },
    ),
    execute: async (_toolCallId: string, rawParams: Record<string, unknown>) => {
      const domain = typeof rawParams.domain === "string" ? rawParams.domain.trim() : undefined;

      const entities = domain
        ? await fetchEntityStatesByDomain({ url: cfg.url, token: cfg.token }, domain)
        : await fetchAllEntityStates({ url: cfg.url, token: cfg.token });

      if (entities.length === 0) {
        return textResult(domain ? `No entities found for domain: ${domain}` : "No entities found.");
      }

      const groups = domain ? { [domain]: entities } : groupByDomain(entities);
      const lines: string[] = [];
      for (const [groupDomain, groupEntities] of Object.entries(groups).sort()) {
        lines.push(`## ${groupDomain} (${groupEntities.length})`);
        for (const entity of groupEntities) {
          lines.push(`  ${formatEntitySummary(entity)}`);
        }
      }

      return textResult(lines.join("\n"));
    },
  } as AnyAgentTool;
}

export function createHaCallServiceTool(cfg: ResolvedHomeAssistantPluginConfig): AnyAgentTool {
  return {
    name: "ha_call_service",
    label: "Home Assistant Service",
    description: `Call a Home Assistant service to control devices or trigger automations. Only domains in the allowed list may be used. Allowed domains: ${cfg.allowedDomains.join(", ")}.`,
    ownerOnly: true,
    parameters: Type.Object(
      {
        domain: Type.String({
          description: `Service domain to call, e.g. light, switch, scene. Must be one of: ${cfg.allowedDomains.join(", ")}.`,
        }),
        service: Type.String({
          description:
            "Service name within the domain, e.g. turn_on, turn_off, toggle, activate.",
        }),
        entity_id: Type.Optional(
          Type.String({
            description:
              "Target entity ID, e.g. light.living_room. Required for most domain/service combinations.",
          }),
        ),
        service_data: Type.Optional(
          Type.String({
            description:
              "Additional service data as a JSON object string, e.g. {\"brightness\": 128}. Optional.",
          }),
        ),
      },
      { additionalProperties: false },
    ),
    execute: async (_toolCallId: string, rawParams: Record<string, unknown>) => {
      if (cfg.readOnly) {
        return textResult("Home Assistant is configured in read-only mode. Service calls are disabled.");
      }

      const domain = typeof rawParams.domain === "string" ? rawParams.domain.trim() : "";
      const service = typeof rawParams.service === "string" ? rawParams.service.trim() : "";
      const entityId = typeof rawParams.entity_id === "string" ? rawParams.entity_id.trim() : undefined;
      const serviceDataRaw = typeof rawParams.service_data === "string" ? rawParams.service_data.trim() : undefined;

      if (!domain) {
        return textResult("Error: domain is required.");
      }
      if (!service) {
        return textResult("Error: service is required.");
      }

      if (!cfg.allowedDomains.includes(domain)) {
        return textResult(
          `Error: domain "${domain}" is not in the allowed list. Allowed domains: ${cfg.allowedDomains.join(", ")}.`,
        );
      }

      let extraData: Record<string, unknown> = {};
      if (serviceDataRaw) {
        try {
          const parsed = JSON.parse(serviceDataRaw);
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            extraData = parsed as Record<string, unknown>;
          } else {
            return textResult("Error: service_data must be a JSON object string.");
          }
        } catch {
          return textResult("Error: service_data is not valid JSON.");
        }
      }

      const serviceData: Record<string, unknown> = {
        ...(entityId ? { entity_id: entityId } : {}),
        ...extraData,
      };

      const result = await callHaService(
        { url: cfg.url, token: cfg.token },
        domain,
        service,
        serviceData,
      );

      if (!result || result.length === 0) {
        return textResult(`Called ${domain}.${service} successfully.`);
      }

      const summary = result
        .map((r) => `${r.entity_id ?? "unknown"}: ${r.state ?? "unknown"}`)
        .join("\n");
      return textResult(`Called ${domain}.${service}.\n${summary}`);
    },
  } as AnyAgentTool;
}
