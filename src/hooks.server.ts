import { Auth, isAuthAction } from "@auth/core";
import type { Session } from "@auth/core/types";
import type { Handle } from "@sveltejs/kit/hooks";
import type { RequestEvent } from "@sveltejs/kit";
import { building } from "$app/env";
import { parse } from "set-cookie-parser";
import { authConfig } from "#lib/auth.js";

const basePath = authConfig.basePath ?? "/auth";

async function getSession(event: RequestEvent): Promise<Session | null> {
	if (building) return null;

	const response = await Auth(
		new Request(new URL(`${basePath}/session`, event.url.origin), {
			headers: { cookie: event.request.headers.get("cookie") ?? "" }
		}),
		authConfig
	);

	for (const { name, value, ...options } of parse(response.headers.getSetCookie())) {
		// set-cookie-parser types are wider than SvelteKit's cookie options
		event.cookies.set(name, value, { path: "/", ...options } as Parameters<typeof event.cookies.set>[2]);
	}

	const data = await response.json();

	if (!data || !Object.keys(data).length) return null;
	if (response.status === 200) return data as Session;

	throw new Error(data.message);
}

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.auth = () => getSession(event);

	const { url, request } = event;
	const action = url.pathname.slice(basePath.length + 1).split("/")[0];

	if (isAuthAction(action) && url.pathname.startsWith(`${basePath}/`)) {
		return Auth(request, authConfig);
	}

	return resolve(event);
};
