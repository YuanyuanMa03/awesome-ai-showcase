// Only the upstream deployment should attach the gallery's custom domain.
// Ordinary `cf deploy ./dist` builds keep the CLI defaults for forks.
export default ({ mode }: { mode?: string }) =>
  mode === "showcase"
    ? {
        worker: {
          name: "ai-creative-atlas",
          compatibilityDate: "2026-12-08",
          workersDev: true,
          domains: ["showcase.mayuanyuan.top"],
        },
      }
    : {};
