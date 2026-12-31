# Tally

A local Canadian investment planner. Open [Tally.html](Tally.html) in Chrome from a local checkout. The app has no build step or server.

- **Compare** projects after-tax values for TFSA, RRSP, FHSA and taxable accounts under 2027 planning assumptions.
- **Decisions** records the choice and lets you replay it with realized returns.
- **Accounts** imports local holdings. The four example CSVs contain fictional data.
- **Asset location** compares selling now with directing monthly contributions to preferred accounts.

Use the example portfolio to explore the planner. Check personal contribution room, tax inputs and security eligibility before acting. Estimates use simplified tax assumptions.

## Privacy

Git stores the application and synthetic examples only. Keep brokerage exports, tax records and credentials outside this directory. See [Security.md](Security.md). Save changes to your personal data explicitly in the encrypted browser vault. Git does not back it up. Moving the HTML file or changing browser profiles can make the vault inaccessible.

## Development

Use this repository as the Codex project. The source is the standalone HTML file. After editing embedded JavaScript, refresh the script hash with `node tests/refresh-csp.cjs`. Review the script before updating its hash.

With Node.js and Google Chrome installed, run the following from the repository root.

```sh
npm install
npm test
```

The tests use temporary Chrome profiles and synthetic data. They cover tax calculations, imports, encrypted storage, location decisions and monthly budgets.

For each feature, start a branch from the current main branch, implement and test the change, inspect the staged diff, then commit and push the branch. Merge reviewed changes through GitHub.
