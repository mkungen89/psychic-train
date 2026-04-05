export type HaEntityState = {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
  last_changed: string;
  last_updated: string;
};

export type HaServiceCallResult = {
  entity_id?: string;
  state?: string;
  attributes?: Record<string, unknown>;
};

type HaClientParams = {
  url: string;
  token: string;
};

async function haFetch<T>(
  params: HaClientParams,
  path: string,
  init?: RequestInit,
): Promise<T> {
  const endpoint = `${params.url}${path}`;
  const response = await fetch(endpoint, {
    ...init,
    headers: {
      Authorization: `Bearer ${params.token}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`Home Assistant API error ${response.status}: ${body || response.statusText}`);
  }

  return response.json() as Promise<T>;
}

export async function fetchAllEntityStates(params: HaClientParams): Promise<HaEntityState[]> {
  return haFetch<HaEntityState[]>(params, "/api/states");
}

export async function fetchEntityStatesByDomain(
  params: HaClientParams,
  domain: string,
): Promise<HaEntityState[]> {
  const all = await fetchAllEntityStates(params);
  return all.filter((e) => e.entity_id.startsWith(`${domain}.`));
}

export async function callHaService(
  params: HaClientParams,
  domain: string,
  service: string,
  serviceData: Record<string, unknown>,
): Promise<HaServiceCallResult[]> {
  return haFetch<HaServiceCallResult[]>(params, `/api/services/${domain}/${service}`, {
    method: "POST",
    body: JSON.stringify(serviceData),
  });
}

export async function checkHaConnection(params: HaClientParams): Promise<{ message: string }> {
  return haFetch<{ message: string }>(params, "/api/");
}
