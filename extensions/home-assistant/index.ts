import { definePluginEntry, type OpenClawPluginApi } from "./runtime-api.js";
import {
  createHomeAssistantPluginConfigSchema,
  resolveHomeAssistantPluginConfig,
} from "./src/config.js";
import { createHaCallServiceTool, createHaGetStatusTool } from "./src/tools.js";

export default definePluginEntry({
  id: "home-assistant",
  name: "Home Assistant",
  description: "Home status summaries and safe automations via a local Home Assistant instance.",
  configSchema: createHomeAssistantPluginConfigSchema(),
  register(api: OpenClawPluginApi) {
    if (api.registrationMode !== "full") {
      return;
    }

    const cfg = resolveHomeAssistantPluginConfig(api.pluginConfig);

    api.registerTool(createHaGetStatusTool(cfg));
    api.registerTool(createHaCallServiceTool(cfg));
  },
});
