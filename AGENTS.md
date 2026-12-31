# Tally development

- Keep Tally.html local and self-contained. Preserve existing vault compatibility.
- Keep real portfolio data, tax documents, user data, secrets and browser profiles out of Git and test fixtures.
- Use fictional inputs in tests. Verify tax-rule changes against current official sources and document assumptions in the app.
- After editing embedded JavaScript, review it and run node tests/refresh-csp.cjs. Run npm test before reporting a feature complete.
- Work on a feature branch for new features. Stage only relevant files and inspect the diff. Follow the user's instructions about commits, pushes and pull requests.
