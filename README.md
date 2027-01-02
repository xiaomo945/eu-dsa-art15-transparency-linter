# EU DSA Art. 15 Transparency Report Linter (2024/2835)

> **Free Local Preflight** (files stay on disk) | **[Free Browser Score + Report Builder](https://tryouraitools.com/tools/eu-dsa-article-15-2024-2835-transparency-report-builder/?utm_source=github&utm_medium=readme_top&utm_campaign=eu_dsa_art15_2027)** | **[$9 30d Hosted MCP Solo (1,000 calls)](https://www.creem.io/product/prod_34dKCEf27Tx4xWTisGufUx)** · **[$49 90d Team Pass (5 devs, 15,000 calls)](https://www.creem.io/product/prod_1CENIyBiLdpYRZkObnGTce)** (one-time, zero auto-renew, shared across 5 Track B gateways; excludes `eu-trade-api.tryouraitools.com`) · **[Claim API Key](https://einvoice-api.tryouraitools.com/claim)**

![EU DSA Art. 15 Transparency Report Linter (2024/2835)](media/banner.png)

**[Install from Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=flyinghippo.eu-dsa-art15-transparency-linter)** · Quick Open: `ext install flyinghippo.eu-dsa-art15-transparency-linter`

```bash
code --install-extension flyinghippo.eu-dsa-art15-transparency-linter
```



Locally validate EU Digital Services Act (**DSA**) Article 15 transparency report JSON packages against **Commission Implementing Regulation (EU) 2024/2835** Annex I requirements ahead of the annual **February 28** publication deadline (covering Jan 1 to Dec 31).

## Local Checks ($0, Zero Upload)
- `DSA-001`: verifies `regulationRef` references `2024/2835`.
- `DSA-002` / `DSA-003`: validates calendar-year reporting period and flags publication lag > 2 months (past Feb 28).
- `DSA-004` to `DSA-006`: checks Annex I quantitative tables (`memberStateOrders`, `art16Notices` incl. `trustedFlaggers`, `ownInitiativeModeration` incl. `automatedToolsUsed`, `internalComplaints`).
- `DSA-007` / `DSA-008`: checks Annex I qualitative narratives (automated safeguards, HR & training).
- `DSA-009`: checks machine-readable dataset format (`csv`, `xlsx`, or `json`).
- Exports SARIF 2.1.0 for CI/CD checks.

> Disclaimer: Technical JSON preflight only; not legal advice or EU regulatory certification. Check micro/small enterprise exemptions under the DSA separately.

## Companion Web Tool & Optional Hosted Compliance Suite
- Interactive Web Builder: [EU DSA Art. 15 Transparency Report Builder](https://tryouraitools.com/tools/eu-dsa-article-15-2024-2835-transparency-report-builder/?utm_source=github&utm_medium=readme&utm_campaign=eu_dsa_art15_2027)
- Optional Hosted MCP API Passes (Creem instant PDF/VAT receipt, zero auto-renew, shared across 5 compliance gateways):
  - **30-Day Solo Pass ($9 one-time, zero auto-renew)**: [Get $9 30d Solo Pass](https://www.creem.io/product/prod_34dKCEf27Tx4xWTisGufUx)
  - **90-Day Team Pass ($49 one-time, up to 5 devs, 15,000 calls, zero auto-renew)**: [Get $49 90d Team Pass](https://www.creem.io/product/prod_1CENIyBiLdpYRZkObnGTce)
  - **Claim Key & mcp.json**: [einvoice-api.tryouraitools.com/claim](https://einvoice-api.tryouraitools.com/claim)

## Feedback & Reviews

Found a real issue caught before CI or production? Please [leave a quick review on VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=flyinghippo.eu-dsa-art15-transparency-linter&ssr=false#review-details) (or open a GitHub issue) so we can prioritize new checks.
