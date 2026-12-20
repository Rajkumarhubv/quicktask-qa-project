import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const cwd = process.cwd();
const resultsPath = path.join(cwd, 'test-results', 'results.json');
const contextPath = path.join(cwd, 'pages', 'QuickTaskPage.ts');
const reportPath = path.join(cwd, 'test-results', 'ai-failure-report.md');

const validCategories = new Set([
  'LOCATOR_ISSUE',
  'TIMEOUT_OR_FLAKINESS',
  'ASSERTION_OR_APP_BUG',
  'TEST_CODE_OR_SYNTAX_ERROR',
]);

function collectFailures(node, failedTests = []) {
  if (!node || typeof node !== 'object') {
    return failedTests;
  }

  if (Array.isArray(node.specs)) {
    for (const spec of node.specs) {
      if (!Array.isArray(spec.tests)) continue;

      for (const test of spec.tests) {
        if (!Array.isArray(test.results)) continue;

        for (const result of test.results) {
          if (!['failed', 'timedOut'].includes(result.status)) continue;

          const error = result.error ?? result.errors?.[0] ?? {};
          const errorMessage =
            typeof error.message === 'string'
              ? error.message.trim()
              : typeof result.error?.message === 'string'
                ? result.error.message.trim()
                : 'No error message provided';
          const stackTrace =
            typeof error.stack === 'string'
              ? error.stack.trim()
              : typeof result.error?.stack === 'string'
                ? result.error.stack.trim()
                : 'No stack trace provided';

          failedTests.push({
            testTitle: spec.title || test.title || 'Untitled test',
            file: spec.file || test.location?.file || 'Unknown file',
            status: result.status,
            duration: Number(result.duration) || 0,
            errorMessage,
            stackTrace,
          });
        }
      }
    }
  }

  if (Array.isArray(node.suites)) {
    for (const suite of node.suites) {
      collectFailures(suite, failedTests);
    }
  }

  return failedTests;
}

function stripJsonFence(text) {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();
}

function markdownTableCell(value) {
  return String(value)
    .replace(/\r?\n/g, '<br>')
    .replace(/\|/g, '\\|')
    .replace(/\s+/g, ' ')
    .trim();
}

async function classifyFailure(apiKey, locatorContext, failure) {
  const prompt = `You are a senior Playwright TypeScript automation engineer.

Classify the failure into exactly one category:
- LOCATOR_ISSUE
- TIMEOUT_OR_FLAKINESS
- ASSERTION_OR_APP_BUG
- TEST_CODE_OR_SYNTAX_ERROR

Use the QuickTaskPage locator context below as evidence:
${locatorContext}

Analyze this Playwright failure:
Test title: ${failure.testTitle}
File: ${failure.file}
Status: ${failure.status}
Duration: ${failure.duration} ms
Error message:
${failure.errorMessage}
Stack trace:
${failure.stackTrace}

Return only a concise JSON object with exactly these keys:
{
  "testTitle": "${failure.testTitle.replaceAll('"', '\\"')}",
  "category": "one category from the list",
  "confidence": "number between 0 and 1",
  "rootCause": "brief root-cause explanation",
  "suggestedFix": "brief actionable fix"
}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json',
        },
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`Gemini API returned HTTP ${response.status}: ${await response.text()}`);
  }

  const payload = await response.json();
  const text = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini API returned an empty response');
  }

  const parsed = JSON.parse(stripJsonFence(text));
  if (!validCategories.has(parsed.category)) {
    throw new Error(`Gemini API returned invalid category: ${parsed.category}`);
  }

  return {
    testTitle: String(parsed.testTitle || failure.testTitle),
    category: parsed.category,
    confidence: Number(parsed.confidence) || 0,
    rootCause: String(parsed.rootCause || 'No root cause provided'),
    suggestedFix: String(parsed.suggestedFix || 'No suggested fix provided'),
  };
}

async function main() {
  let resultsText;
  try {
    resultsText = await readFile(resultsPath, 'utf8');
  } catch (error) {
    if (error?.code === 'ENOENT') {
      console.log(`No Playwright JSON results found at ${resultsPath}; skipping AI failure triage.`);
      return;
    }
    console.warn(`Could not read Playwright results JSON: ${error.message}`);
    return;
  }

  let results;
  try {
    results = JSON.parse(resultsText);
  } catch (error) {
    console.warn(`Could not parse Playwright results JSON: ${error.message}`);
    return;
  }

  const failures = collectFailures(results);
  if (failures.length === 0) {
    console.log('No failed or timedOut Playwright tests found; AI failure triage skipped.');
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn(
      'GEMINI_API_KEY is not set. Skipping AI failure triage; Playwright tests are not affected.',
    );
    return;
  }

  let locatorContext;
  try {
    locatorContext = await readFile(contextPath, 'utf8');
  } catch (error) {
    console.warn(`Could not read locator context at ${contextPath}: ${error.message}`);
    locatorContext = 'QuickTaskPage.ts was unavailable.';
  }

  const triagedFailures = [];
  for (const failure of failures) {
    try {
      triagedFailures.push(await classifyFailure(apiKey, locatorContext, failure));
    } catch (error) {
      console.warn(`AI triage warning for "${failure.testTitle}": ${error.message}`);
      triagedFailures.push({
        testTitle: failure.testTitle,
        category: 'TEST_CODE_OR_SYNTAX_ERROR',
        confidence: 0,
        rootCause: `AI triage could not complete: ${error.message}`,
        suggestedFix: 'Review the Playwright error details manually and retry AI triage.',
      });
    }
  }

  let report = '# AI Failure Triage Report\n\n';
  report += '| Test | File | Status | Duration | Category | Confidence | Root Cause | Suggested Fix |\n';
  report += '|---|---|---|---:|---|---:|---|---|\n';

  for (let index = 0; index < failures.length; index += 1) {
    const failure = failures[index];
    const triage = triagedFailures[index];
    report += `| ${markdownTableCell(triage.testTitle)} | ${markdownTableCell(failure.file)} | ${markdownTableCell(failure.status)} | ${failure.duration} ms | ${markdownTableCell(triage.category)} | ${markdownTableCell(triage.confidence)} | ${markdownTableCell(triage.rootCause)} | ${markdownTableCell(triage.suggestedFix)} |\n`;
  }

  await mkdir(path.dirname(reportPath), { recursive: true });
  await writeFile(reportPath, report, 'utf8');
  console.log(`AI failure triage report written to ${reportPath}`);

  if (process.env.GITHUB_STEP_SUMMARY) {
    await appendFile(process.env.GITHUB_STEP_SUMMARY, `\n${report}\n`, 'utf8');
  }
}

await main();
