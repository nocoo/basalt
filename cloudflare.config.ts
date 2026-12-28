import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "theme-basalt",
		compatibilityDate: "2026-03-08",
		entrypoint: "./worker/index.ts",
		domains: ["basaltui.com", "www.basaltui.com"],
		workersDev: false,
		previewUrls: false,
		assets: {
			notFoundHandling: "none",
			htmlHandling: "auto-trailing-slash",
			runWorkerFirst: ["/*", "!/live.json", "!/api/live"],
		},
		env: {
			ASSETS: bindings.assets(),
		},
	},
});
