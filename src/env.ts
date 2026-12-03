import { defineEnvVars } from "@sveltejs/kit/env";

// Values are provided at runtime by the adapter (process env), so they are optional at build time
const optional = (value: string | undefined) => value;

export const variables = defineEnvVars({
	DATABASE_URL: { schema: optional },
	AUTH_SECRET: { schema: optional },
	VATSIM_CLIENT_ID: { schema: optional },
	VATSIM_CLIENT_SECRET: { schema: optional },
	VATSIM_AUTH_URL: { schema: optional }
});
