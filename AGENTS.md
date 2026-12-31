# Tally development

## Standing workflow for every feature

1. Fetch the latest `origin/main` and create a separate, descriptive branch for each feature. Preserve unrelated local work.
2. Implement the feature and add or update relevant tests. Keep `Tally.html` self-contained and preserve vault compatibility. After editing embedded JavaScript, review it and run `node tests/refresh-csp.cjs`.
3. Run `npm test` before committing. If npm is unavailable, run the equivalent commands in the test script in `package.json`. Fix failures and rerun the tests.
4. Stage only relevant files. Inspect the staged diff and file list for privacy issues, then commit the tested changes.
5. Push the feature branch to `origin` and open a GitHub pull request against `main`. Include a summary and test results. Check the GitHub Actions result on the latest commit, address failures and return the PR link and check status to the user. Leave merging to the user unless explicitly asked.
6. If a step is blocked, report the blocker and what remains. Never push directly to `main` to bypass the workflow.

## Privacy and tax rules

- Never commit personal financial data or credentials, even in a private repository. Keep real brokerage exports, holdings, income, tax documents, vault data, browser profiles, passwords, API keys, tokens and other secrets out of Git, tests, logs and pull requests.
- Use fictional data for examples and tests. Check staged content even when ignore rules are in place.
- Verify tax-rule changes against current official sources and document assumptions in the app.
