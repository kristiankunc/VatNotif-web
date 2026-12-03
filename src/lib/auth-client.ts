interface SignInOptions {
	redirect?: boolean;
	redirectTo?: string;
	callbackUrl?: string;
	[key: string]: unknown;
}

interface SignInResult {
	error?: string;
	code?: string;
	status: number;
	ok: boolean;
	url: string | null;
}

export async function signIn(provider: string, options?: SignInOptions, authorizationParams?: Record<string, string>): Promise<void | SignInResult> {
	const { callbackUrl, ...rest } = options ?? {};
	const { redirect = true, redirectTo = callbackUrl ?? window.location.href, ...signInParams } = rest;

	const res = await fetch(`/auth/${provider === "credentials" ? "callback" : "signin"}/${provider}?${new URLSearchParams(authorizationParams)}`, {
		method: "post",
		headers: {
			"Content-Type": "application/x-www-form-urlencoded",
			"X-Auth-Return-Redirect": "1"
		},
		body: new URLSearchParams({
			...signInParams,
			callbackUrl: redirectTo
		})
	});

	const data = await res.json();

	if (redirect) {
		const url = data.url ?? redirectTo;
		window.location.href = url;
		// A hash-only change does not reload the page
		if (url.includes("#")) window.location.reload();
		return;
	}

	const error = new URL(data.url).searchParams.get("error") ?? undefined;
	const code = new URL(data.url).searchParams.get("code") ?? undefined;

	return {
		error,
		code,
		status: res.status,
		ok: res.ok,
		url: error ? null : data.url
	};
}

export async function signOut(options?: { redirect?: boolean; redirectTo?: string; callbackUrl?: string }) {
	const { redirect = true, redirectTo = options?.callbackUrl ?? window.location.href } = options ?? {};

	const res = await fetch("/auth/signout", {
		method: "post",
		headers: {
			"Content-Type": "application/x-www-form-urlencoded",
			"X-Auth-Return-Redirect": "1"
		},
		body: new URLSearchParams({
			callbackUrl: redirectTo
		})
	});

	const data = await res.json();

	if (redirect) {
		const url = data.url ?? redirectTo;
		window.location.href = url;
		if (url.includes("#")) window.location.reload();
		return;
	}

	return data;
}
