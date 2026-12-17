# Portfolio development

See [README.md](README.md) for current build, review, content and deployment guidance. Use a local Git checkout with a responsive filesystem. Inspect worktree status, fetch the current remote branch and preserve unrelated changes before starting. GitHub defaults to `master`. Confirm the production branch in Vercel separately. With the December 2026 settings, the merged `master` deployment is a preview and requires an explicit promotion to publish.

Keep the résumé, chart and assistant grounded in public records. The [guide documentation](docs/ai-guide-knowledge.md) covers offline tests, citations and the explicit opt-in for a single paid sample. The Calendly link and embedded widget both read `site.calendlyUrl` from `src/lib/content.ts`.

Keep application-only contact information and account credentials outside the repository. Use the mock provider and local contact tests for routine verification.
