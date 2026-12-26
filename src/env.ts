import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_SITE_URL: { public: true, static: true },
	PUBLIC_GA_MEASUREMENT_ID: {
		public: true,
		static: true,
		schema: (value) => value || undefined
	}
});
