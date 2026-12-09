interface ImportMetaEnv {
	readonly PUBLIC_POSTHOG_KEY?: string;
	/** Set at build time in astro.config.mjs: true only for production deploys. */
	readonly ANALYTICS_ENABLED: boolean;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}
