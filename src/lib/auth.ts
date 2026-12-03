import { skipCSRFCheck } from "@auth/core";
import type { AuthConfig } from "@auth/core";
import { AUTH_SECRET, VATSIM_AUTH_URL, VATSIM_CLIENT_ID, VATSIM_CLIENT_SECRET } from "$app/env/private";

export const authConfig: AuthConfig = {
	basePath: "/auth",
	trustHost: true,
	skipCSRFCheck,
	providers: [
		{
			id: "vatsim",
			name: "VATSIM Connect",
			type: "oauth",
			authorization: {
				url: `${VATSIM_AUTH_URL}/oauth/authorize?response_type=code`,
				params: {
					scope: "full_name"
				}
			},
			clientId: VATSIM_CLIENT_ID,
			clientSecret: VATSIM_CLIENT_SECRET,
			token: {
				url: `${VATSIM_AUTH_URL}/oauth/token`
			},
			userinfo: `${VATSIM_AUTH_URL}/api/user`,
			async profile(profile) {
				return {
					cid: Number.parseInt(profile.data.cid),
					name_first: profile.data.personal.name_first,
					name_last: profile.data.personal.name_last,
					name: profile.data.personal.name_full
				};
			}
		}
	],
	callbacks: {
		async session({ session, token }) {
			if (session && token) {
				const u = token.user as Record<string, unknown>;
				delete u["tokens"];

				session.user = u as unknown as typeof session.user;
			}

			return session;
		},
		async jwt({ token, user, account }) {
			if (token && user) {
				(token as Record<string, unknown>).user = user;

				if (account) {
					(token as Record<string, unknown>).account = account;
					(token as Record<string, unknown>).accessToken = account.access_token;
					(token as Record<string, unknown>).refreshToken = account.refresh_token;
				}
			}

			return token;
		}
	},
	session: {
		strategy: "jwt",
		maxAge: 30 * 24 * 60 * 60 // 30 days
	},
	secret: AUTH_SECRET
};
