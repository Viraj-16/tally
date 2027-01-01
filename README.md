# Tally

A local Canadian investment planner. Open [Tally.html](Tally.html) in Chrome from a local checkout. The planner works offline without a build step. Live market lookups use an optional loopback-only helper.

- **Compare** projects after-tax values for TFSA, RRSP, FHSA and taxable accounts under 2027 planning assumptions.
- **Decisions** records the choice and lets you replay it with realized returns.
- **Accounts** imports local holdings and estimates annual and average monthly dividend income in CAD. The four example CSVs contain fictional data.
- **Asset location** compares selling now with directing monthly contributions to preferred accounts.

Use the example portfolio to explore the planner. Check personal contribution room, tax inputs and security eligibility before acting. Estimates use simplified tax assumptions.

## Ticker lookup

On macOS, double-click **Start Tally.command** in Finder. On other systems, run `node quotes.cjs` with Node 20+ and open Tally.html in Chrome. Keep the helper window open during lookups. Stop it with Control-C. No API key or brokerage login is needed.

- **Compare** accepts a symbol followed by Enter or **Look up ticker**. Try AAPL, SCHD, VFV.TO or RY.TO. Bare U.S. symbols and selected Canadian fund aliases work. Use .TO for Toronto and .V for TSX Venture. Disambiguate cross-listed shares explicitly.
- **Accounts** supports **Fetch prices, yields and tax profiles** on preview. A two-column file works, for example `Symbol,Quantity` followed by `VFV.TO,10`. That mode reprices holdings in their trading currency and looks up USD/CAD if needed. Review the preview before committing. Reimport to refresh. Offline imports stay unchanged.
- The reference price is the latest regular-market price returned by Yahoo Finance’s unofficial chart feed. The trailing payout yield sums reported cash distributions over 365 days divided by price. This can include special distributions. A missing series or less than one year of history is flagged for review. Prices more than seven days old are rejected. The helper caches results in memory for 15 minutes and accepts up to 80 listings per import. Availability, accuracy and continued access are not guaranteed. Verify market data licensing before commercial use.
- Tax profiles use a curated symbol list. Canadian bank dividends, direct U.S. ordinary dividends and selected Canadian U.S.-equity funds are modelled separately. The latter use a simplified pre-withholding estimate of reported yield divided by 0.85. For unsupported profiles, consult issuer information and tax slips. Do not infer tax treatment from the exchange alone. Existing manual income assumptions take priority on import. The total return forecast and taxable cost basis remain user inputs.

Reference material includes [CRA foreign income](https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/personal-income/line-12100-interest-other-investment-income.html), [Vanguard Canada withholding guidance](https://www.vanguard.ca/en/tools-and-resources/faqs), [RBC share information](https://www.rbc.com/investor-relations/share-information.html), [Schwab SCHD](https://www.schwabassetmanagement.com/products/schd) and [BlackRock XEQT](https://www.blackrock.com/ca/investors/en/literature/fact-sheet/xeqt-ishares-core-equity-etf-portfolio-fund-fact-sheet-en-ca.pdf).

## Dividend income

Open **Accounts** and import a holdings snapshot per account. Use online pricing or supply `IncomeType` and `YieldPct`. Expand each income row to see individual holdings. **Review income types and gross yields** works offline, even for one account. Update income, then save the encrypted vault to keep changes. Changes are shared with Asset location. Replacing a snapshot replaces its assumptions.

The report multiplies each snapshot’s CAD value by its annual gross dividend yield. It shows annual gross, foreign tax withheld, income after withholding, estimated Canadian tax after credits, and estimated net income. Monthly figures average the annual net over 12 months. Actual payments may be uneven. Estimates assume unchanged holdings, payouts and exchange rates. They exclude reinvestment, sales and withdrawal taxes. An RRSP balance is still subject to withdrawal tax.

Compare supplies the marginal rate. Asset location supplies the effective Canadian dividend rate and usable foreign credit percentage. Check the displayed assumptions. The same account treatment applies to both reports. Missing income types or yields make estimates partial. Interest and growth-only positions are excluded. No adjusted cost base or growth forecast is needed for this report.

## Contribution limits

Open **Accounts → Contribution limits** or **Compare → Track contribution limits**. Enter personal opening room in CAD for each calendar year. Keep unknowns blank. The tracker combines transactions across all accounts of the same type, previews remaining room, detects possible duplicate entries and allows corrections. Record completed transactions even if they caused an excess. Save the encrypted vault to retain changes. No transfers or deposits are executed.

- [TFSA withdrawals](https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/tax-free-savings-account/withdraw.html) are shown separately for next year. Confirm they are reflected in the next opening balance. No automatic rollover.
- Use available RRSP room after unused contributions and reconcile early-year deposits with assessment records. The tracker does not calculate the [RRSP deduction limit](https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans/contributing-a-rrsp-prpp/contributions-affect-your-rrsp-prpp-deduction-limit.html).
- [FHSA participation](https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account/contributing-your-fhsa.html) counts contributions and RRSP transfers. Enter prior lifetime usage to apply the standard $40,000 cap. Special cases such as re-participation room, corrections, changes in residency and penalty calculations require separate review.

The 2027 copy action updates known Compare inputs once. Recopy after deposits. Confirm eligibility and deductibility separately. Plans, trades, dividend payments and imports do not consume tracker room automatically.

## Dividend calendar

Open **Accounts → Dividend calendar** for 12 months starting with the full current month. Expand a month for estimated pay dates and CAD cash by listing and account, after withholding and before Canadian personal taxes. Confirm eligibility, issuer dates and reinvestment instructions. The figures assume unchanged units and FX. They can differ from the annual after-tax income report.

Recurring dates are historical projections from [Apple](https://investor.apple.com/dividend-history/default.aspx), [Verizon](https://www.verizon.com/about/investors/financial-reporting/dividend-history), [BlackRock](https://www.blackrock.com/ca/individual/en/literature/tax-information/distribution-schedule-en-ca.pdf) and [Vanguard](https://www.vanguard.ca/content/dam/intl/americas/canada/en/documents/income-dis-funds-final-rates-vic-press-release-en-12302026.pdf). VEQT uses the announced January 7, 2027 amount for that payment. No live calendar feed. Enter or override a recurring schedule per listing across accounts. Month ends clamp to the last valid day. A supplied cash amount replaces the yield calculation. For Canadian funds enter cash after internal withholding. Schedule edits persist in the encrypted vault across imports.

## Before you buy

In Compare, enter a ticker such as VZ and press Enter with the quote helper running. The panel updates as you change inputs, select the account to record or replace account snapshots. Typing alone never sends a network request. These are screening prompts, not predictions.

- **Dividend sustainability** flags yields of 5% or more and lower aggregate payments in the latest 365 days versus the prior 365. Quotes use five years of chart history to cover both windows. Missing history and recent reported splits suppress the comparison. Payment timing and specials can distort it. For stocks, optionally enter annual earnings and free cash flow payout percentages. The screen flags nonpositive coverage, ratios of at least 80% and payouts above 100%. Fundamentals are manual and these ratios may be inappropriate for banks or REITs.
- **Currency** estimates one purchase conversion on top of the CAD-equivalent order, separately from account rankings. Replace the illustrative 1.5% fee with your broker’s rate or choose matching funding currency. No exit or distribution conversion is included.
- **Tax efficiency** compares the selected plan against the highest modelled after-tax outcome. For direct U.S. dividends the fee comparison uses first-year withholding avoided on available RRSP room versus TFSA/FHSA. The comparison assumes constant yield and does not imply switching accounts eliminates FX fees.
- **Concentration** assumes new cash. It flags a listing reaching 10% or a mapped sector reaching 25% across imported CAD values. The limited sector map excludes indirect ETF exposures and treats separate listings independently. Unmapped positions remain in the denominator. Check snapshot dates and include all accounts.

The extra check settings are session-only and excluded from saved decisions. Refresh quotes after unlocking the vault. No personal holdings or coverage inputs go to the quote provider.

## ETF holdings and income

Type **XEQT** or **VEQT** in Compare. Canadian .TO listings work too. The offline analysis uses issuer data from November 30, 2026 for geographic exposure and underlying funds, plus December 31, 2026 closing prices. Enter requests an updated reference price when the quote helper is running. Holdings and tax factors are dated snapshots and require a data update when revised. CSV imports classify these two CAD funds automatically unless an explicit income type overrides them.

The starting gross income yield divides 2025 Canadian dividends plus foreign income per unit by the reference price. The model scales foreign tax paid and both income categories with the gross yield. It does not apply a blanket U.S. rate to international holdings or add withholding to a payout already reduced by tax. Use expected total returns before withholding.

All four accounts bear the reported fund-level foreign withholding. Only taxable accounts model a potential credit, limited to the selected percentage and estimated Canadian tax on foreign income. A single effective Canadian dividend rate approximates eligible and non-eligible dividends. The model excludes unreported lower-tier withholding, distributed gains and return of capital from recurring income. Use actual slips and adjusted cost base for filing.

- [XEQT geographic exposure](https://www.blackrock.com/ca/investors/en/literature/fact-sheet/xeqt-ishares-core-equity-etf-portfolio-fund-fact-sheet-en-ca.pdf#page=2), [XEQT distribution factors](https://www.blackrock.com/ca/investors/en/literature/tax-information/distribution-characteristics-2025-q4-en-ca.pdf#page=11) and [closing price](https://www.blackrock.com/ca/investors/en/products/309480/)
- [VEQT market allocation, price and annual distributions](https://www.vanguard.ca/en/product/etf/asset-allocation/9692/vanguard-all-equity-etf-portfolio)
- [Vanguard withholding guide](https://www.vanguard.ca/content/dam/intl/americas/canada/en/documents/WithholdingTax_Guide-final.pdf) and [CRA T3 guidance](https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/tax-slips/understand-your-tax-slips/t3-statement-trust-income-allocations-designations-slip-information-individuals.html)

## Privacy

Git stores the application and synthetic examples only. Keep brokerage exports, tax records and credentials outside this directory. See [Security.md](Security.md). Save changes to your personal data explicitly in the encrypted browser vault. Git does not back it up. Moving the HTML file or changing browser profiles can make the vault inaccessible.

## Development

Use this repository as the Codex project. The source is the standalone HTML file. After editing embedded JavaScript, refresh the script hash with `node tests/refresh-csp.cjs`. Review the script before updating its hash.

With Node.js and Google Chrome installed, run the following from the repository root.

```sh
npm ci --ignore-scripts
npm test
```

The tests use temporary Chrome profiles and synthetic data. They cover tax calculations, imports, encrypted storage, location decisions and monthly budgets.

For each feature, start a branch from the current main branch, implement and test the change, inspect the staged diff, then commit and push the branch. Merge reviewed changes through GitHub.

## Pull request checks

GitHub Actions runs **Tally tests** on pull requests and merge queue entries. It uses Node.js 24, the locked Playwright dependency and Chrome on Ubuntu. The check verifies the embedded script hash, then runs the core, portfolio, monthly planning, ticker, ETF, pre-purchase, dividend income, calendar and contribution tracker suites with fictional data.

Open the pull request’s Checks tab for failure details. Reproduce failures locally with the commands above. Push fixes to the same branch to rerun the check. Wait for a passing check on the latest commit before merging.
