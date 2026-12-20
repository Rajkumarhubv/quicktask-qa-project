```markdown
# QuickTask – End-to-End QA Automation & AI Failure Triage

An end-to-end SDLC & STLC showcase project built from scratch: **BRD → Web App Development → Live Deployment → Test Design (Excel) → Playwright POM Framework → CI/CD → AI-Powered Failure Triage**.

🔗 **Live App:** https://rajkumarhubv.github.io/quicktask-qa-project/

---

## Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (`localStorage` persistence)
- **Hosting:** GitHub Pages (deployed via GitHub Actions)
- **Test Design:** Markdown Scenarios & Data-Driven Excel Workbook (`xlsx`)
- **Automation Framework:** Playwright + TypeScript
- **Design Pattern:** Page Object Model (POM) with centralized `POManager` & reusable `BasePage`
- **CI/CD:** GitHub Actions (automated execution, HTML report & artifacts)
- **AI Failure Triage:** Node.js (`scripts/triage-failures.mjs`) + Google Gemini API (`gemini-3.5-flash-lite`)

---

## Project Structure
```text
quicktask-qa-project/
├── .github/workflows/
│   ├── deploy-pages.yml            # Auto-deploys ./app to GitHub Pages
│   └── playwright.yml              # Runs Playwright tests + AI triage on failure
├── app/                            # QuickTask web application
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── docs/
│   └── BRD.md                      # Business Requirements Document (FR-01 to FR-06, NFR-01 to NFR-02)
├── test-cases/
│   ├── test-scenarios.md           # High-level test scenarios
│   └── QuickTask_TestCases.xlsx    # Structured Excel test cases
├── pages/
│   ├── BasePage.ts                 # Reusable wait, click, fill & assertion helpers
│   ├── QuickTaskPage.ts            # Page Object with data-testid locators & actions
│   └── POManager.ts                # Centralized Page Object Manager
├── utils/
│   └── ExcelReader.ts              # Reads test data from QuickTask_TestCases.xlsx
├── scripts/
│   └── triage-failures.mjs         # AI failure analyzer (Gemini API → Markdown report)
├── tests/
│   └── quicktask.spec.ts           # End-to-end Playwright test suite
├── playwright.config.ts            # List, HTML & JSON reporters + trace/video/screenshots
└── README.md
```

---

## Key Features
- **Requirement-to-Test Traceability:** Every automated spec maps back to `docs/BRD.md` and `test-cases/QuickTask_TestCases.xlsx`.
- **Scalable POM Architecture:** Clean separation of locators, reusable actions, test data, and specs.
- **Automated AI Failure Triage:** When a test fails, `scripts/triage-failures.mjs` parses `test-results/results.json` along with `pages/QuickTaskPage.ts` and calls the Gemini API to classify failures into:
  - `LOCATOR_ISSUE`
  - `TIMEOUT_OR_FLAKINESS`
  - `ASSERTION_OR_APP_BUG`
  - `TEST_CODE_OR_SYNTAX_ERROR`
  
  It generates a clean Markdown summary at `test-results/ai-failure-report.md` and publishes it to the GitHub Actions job summary.

---

## How to Run Locally

```bash
# 1. Install dependencies & browsers
npm install
npx playwright install chromium

# 2. Run all tests
npx playwright test

# 3. Open the HTML report
npx playwright show-report
```

### Run AI Failure Triage Locally (Optional)
In Windows **cmd**:
```cmd
set GEMINI_API_KEY=your_gemini_api_key
npx playwright test
node scripts/triage-failures.mjs
```
Then open `test-results/ai-failure-report.md` (press `Ctrl + Shift + V` in VS Code for preview).

*(In GitHub Actions, store your key as a repository secret named `GEMINI_API_KEY` under **Settings → Secrets and variables → Actions**.)*

---

## Acknowledgements
A heartfelt thank you to **Rahul Shetty** and **Pavan Kumar** for their clear, patient teaching and practical guidance on Playwright and Page Object Model framework design. Their lessons made building a clean, modular automation framework genuinely enjoyable.
```