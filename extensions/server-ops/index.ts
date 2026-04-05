import { definePluginEntry, type OpenClawPluginApi } from "./runtime-api.js";
import {
  createServerOpsPluginConfigSchema,
  resolveServerOpsPluginConfig,
} from "./src/config.js";
import {
  createServerListTool,
  createServerRunTool,
  createServerStatusTool,
} from "./src/tools.js";

export default definePluginEntry({
  id: "server-ops",
  name: "Server Ops",
  description: "Server inventory, health checks, and safe SSH commands for observability-first server management.",
  configSchema: createServerOpsPluginConfigSchema(),
  register(api: OpenClawPluginApi) {
    if (api.registrationMode !== "full") {
      return;
    }

    const cfg = resolveServerOpsPluginConfig(api.pluginConfig);

    api.registerTool(createServerListTool(cfg));
    api.registerTool(createServerStatusTool(cfg));
    api.registerTool(createServerRunTool(cfg));
  },
});
