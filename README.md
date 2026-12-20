# QuickTask QA Automation Project

A recruiter-friendly quality engineering project demonstrating an end-to-end lifecycle: **BRD → Development → Deployment → Test Design → Automation → CI/CD**.

QuickTask is a lightweight Mini Task Manager web application used to practice requirements analysis, test scenario design, Playwright test automation, data-driven testing, and GitHub Pages deployment.

## Live Application

**[Open QuickTask](https://rajkumarhubv.github.io/quicktask-qa-project/)**

## Project Highlights

- Requirement-based test coverage from the QuickTask Business Requirements Document
- Page Object Model framework with centralized page-object management
- Positive, negative, boundary, filter, delete, persistence, and responsive UI tests
- Excel data-driven test-case reference using `xlsx`
- HTML and list Playwright reporting
- Failure screenshots, retained videos, and retry traces
- Automated deployment to GitHub Pages through GitHub Actions

## Tech Stack

| Area | Technology |
|---|---|
| Web Application | HTML, CSS, Vanilla JavaScript |
| Browser Automation | Playwright |
| Automation Language | TypeScript |
| Framework Pattern | Page Object Model (POM) |
| Test Data | Microsoft Excel / `xlsx` package |
| Deployment | GitHub Pages |
| CI/CD | GitHub Actions |

## Repository Structure

```text
quicktask-qa-project/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml
├── app/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── docs/
│   └── BRD.md
├── pages/
│   ├── BasePage.ts
│   ├── QuickTaskPage.ts
│   └── POManager.ts
├── test-cases/
│   ├── test-scenarios.md
│   └── QuickTask_TestCases.xlsx
├── tests/
│   └── quicktask.spec.ts
├── utils/
│   └── ExcelReader.ts
├── playwright.config.ts
├── package.json
└── README.md
```

## SDLC and STLC Overview

1. **Requirements:** QuickTask functionality and quality expectations are documented in `docs/BRD.md`.
2. **Development:** The application is implemented in plain HTML, CSS, and JavaScript under `app/`.
3. **Deployment:** GitHub Actions deploys the `app/` directory to GitHub Pages whenever changes are pushed to `main`.
4. **Test Design:** High-level scenarios and detailed test cases map to FR-01–FR-06 and NFR-01–NFR-02.
5. **Automation:** Playwright and TypeScript tests use POM classes and Excel test metadata.
6. **CI/CD:** The workflow uploads the application artifact and deploys it using official GitHub Pages actions.

## Running Tests Locally

### 1. Install dependencies

```bash
npm install
```

### 2. Install a Playwright browser

```bash
npx playwright install chromium
```

### 3. Run the test suite

```bash
npx playwright test
```

Useful project scripts:

```bash
npm run test:smoke
npm run test:chromium
```

### 4. View the HTML report

```bash
npx playwright show-report
```

## Test Design and Automation

- Detailed test cases are maintained in `test-cases/QuickTask_TestCases.xlsx`.
- The Excel sheet is read through `utils/ExcelReader.ts`.
- Browser interactions are encapsulated in `pages/QuickTaskPage.ts`.
- Shared navigation, filling, clicking, text, and visibility operations live in `pages/BasePage.ts`.
- `pages/POManager.ts` provides centralized page-object initialization.
- Tests are organized with `test.describe`, lifecycle setup, annotations, tags, and Playwright assertions.

## Acknowledgements

Sincerely thank you to **Rahul Shetty** and **Pavan Kumar SDET** for your patient teaching, clear explanations, and guidance on Playwright, test automation architecture, and Page Object Model framework design. Your educational content has been a meaningful foundation for this project.
