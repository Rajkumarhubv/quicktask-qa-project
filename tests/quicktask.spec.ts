import { test, expect, Page } from '@playwright/test';
import { POManager } from '../pages/POManager';
import { ExcelReader } from '../utils/ExcelReader';

const testCases = ExcelReader.readTestCases();

function testCase(testCaseId: string) {
  const row = testCases.find((item) => item['Test Case ID'] === testCaseId);
  if (!row) {
    throw new Error(`Test case ${testCaseId} was not found in the Excel workbook.`);
  }
  return row;
}

async function clearLocalStorage(page: Page): Promise<void> {
  await page.goto('');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
}

test.describe('QuickTask - Mini Task Manager', () => {
  test.beforeEach(async ({ page }) => {
    await clearLocalStorage(page);
  });

  test('TC_001 - creates a Low priority task', async ({ page }) => {
    test.info().annotations.push(
      { type: 'TC', description: testCase('TC_001')['Test Case ID'] },
      { type: 'Requirement', description: testCase('TC_001')['Requirement ID'] },
      { type: 'tag', description: '@smoke @regression' },
    );
    const po = new POManager(page);
    const quickTask = po.getQuickTaskPage();

    await quickTask.addTask('Buy oat milk', 'Low');

    await quickTask.verifyTaskVisible('Buy oat milk');
    await expect(await quickTask.getTaskPriority('Buy oat milk')).toBe('Low');
    await expect(await quickTask.getTaskStatus('Buy oat milk')).toBe('Pending');
  });

  test('TC_002 - creates a task with the Medium default', async ({ page }) => {
    test.info().annotations.push(
      { type: 'TC', description: 'TC_002' },
      { type: 'Requirement', description: 'FR-01' },
      { type: 'tag', description: '@smoke @regression' },
    );
    const quickTask = new POManager(page).getQuickTaskPage();

    await quickTask.addTask('Review notes');

    await quickTask.verifyTaskVisible('Review notes');
    await expect(await quickTask.getTaskPriority('Review notes')).toBe('Medium');
  });

  test('TC_003 - creates a High priority task', async ({ page }) => {
    test.info().annotations.push(
      { type: 'TC', description: 'TC_003' },
      { type: 'Requirement', description: 'FR-01' },
      { type: 'tag', description: '@regression' },
    );
    const quickTask = new POManager(page).getQuickTaskPage();

    await quickTask.addTask('Submit report', 'High');

    await expect(await quickTask.getTaskPriority('Submit report')).toBe('High');
  });

  test('TC_004 - enforces the 60-character title boundary', async ({ page }) => {
    test.info().annotations.push(
      { type: 'TC', description: 'TC_004' },
      { type: 'Requirement', description: 'FR-01' },
      { type: 'tag', description: '@boundary @regression' },
    );
    const quickTask = new POManager(page).getQuickTaskPage();
    const sixtyCharacters = 'A'.repeat(60);

    await quickTask.addTask(sixtyCharacters);
    await quickTask.verifyTaskVisible(sixtyCharacters);
    await expect(quickTask.titleInput).toHaveAttribute('maxlength', '60');

    await quickTask.fillInput(quickTask.titleInput, 'B'.repeat(61));
    await expect(quickTask.titleInput).toHaveValue('B'.repeat(60));
  });

  test('TC_005 - shows inline errors for empty and whitespace titles', async ({ page }) => {
    test.info().annotations.push(
      { type: 'TC', description: 'TC_005' },
      { type: 'Requirement', description: 'FR-02' },
      { type: 'tag', description: '@negative @smoke @regression' },
    );
    const quickTask = new POManager(page).getQuickTaskPage();

    await quickTask.clickElement(quickTask.addButton);
    await quickTask.verifyVisible(quickTask.errorMessage);
    await expect(await quickTask.getErrorMessage()).toBe('Please enter a task title.');
    await expect(await quickTask.getTaskCount()).toBe(0);

    await quickTask.fillInput(quickTask.titleInput, '   ');
    await quickTask.clickElement(quickTask.addButton);
    await expect(await quickTask.getErrorMessage()).toBe('Please enter a task title.');
    await expect(await quickTask.getTaskCount()).toBe(0);
  });

  test('TC_006 - displays task title, priority, status, and actions', async ({ page }) => {
    test.info().annotations.push(
      { type: 'TC', description: 'TC_006' },
      { type: 'Requirement', description: 'FR-03' },
      { type: 'tag', description: '@smoke @regression' },
    );
    const quickTask = new POManager(page).getQuickTaskPage();

    await quickTask.addTask('Buy oat milk', 'Low');
    const task = quickTask.taskByTitle('Buy oat milk');

    await expect(task.locator('.task-title')).toHaveText('Buy oat milk');
    await expect(task.locator('.priority-badge')).toHaveText('Low');
    await expect(task.locator('.task-status')).toHaveText('Pending');
    await expect(task.getByTestId('task-checkbox')).toBeVisible();
    await expect(task.getByTestId('delete-button')).toBeVisible();
  });

  test('TC_007 and TC_008 - toggle status in both directions', async ({ page }) => {
    test.info().annotations.push(
      { type: 'TC', description: 'TC_007, TC_008' },
      { type: 'Requirement', description: 'FR-04' },
      { type: 'tag', description: '@smoke @regression' },
    );
    const quickTask = new POManager(page).getQuickTaskPage();

    await quickTask.addTask('Review notes');
    await quickTask.toggleTaskStatus('Review notes');
    await expect(await quickTask.getTaskStatus('Review notes')).toBe('Completed');

    await quickTask.toggleTaskStatus('Review notes');
    await expect(await quickTask.getTaskStatus('Review notes')).toBe('Pending');
  });

  test('TC_009 through TC_011 - filters All, Pending, and Completed', async ({ page }) => {
    test.info().annotations.push(
      { type: 'TC', description: 'TC_009, TC_010, TC_011' },
      { type: 'Requirement', description: 'FR-05' },
      { type: 'tag', description: '@smoke @regression' },
    );
    const quickTask = new POManager(page).getQuickTaskPage();

    await quickTask.addTask('Pending task');
    await quickTask.addTask('Completed task');
    await quickTask.toggleTaskStatus('Completed task');

    await quickTask.filterTasks('all');
    await expect(await quickTask.getTaskCount()).toBe(2);
    await quickTask.verifyTaskVisible('Pending task');
    await quickTask.verifyTaskVisible('Completed task');

    await quickTask.filterTasks('pending');
    await expect(await quickTask.getTaskCount()).toBe(1);
    await quickTask.verifyTaskVisible('Pending task');
    await quickTask.verifyTaskHidden('Completed task');

    await quickTask.filterTasks('completed');
    await expect(await quickTask.getTaskCount()).toBe(1);
    await quickTask.verifyTaskVisible('Completed task');
    await quickTask.verifyTaskHidden('Pending task');
  });

  test('TC_012 - deletes a task', async ({ page }) => {
    test.info().annotations.push(
      { type: 'TC', description: 'TC_012' },
      { type: 'Requirement', description: 'FR-06' },
      { type: 'tag', description: '@smoke @regression' },
    );
    const quickTask = new POManager(page).getQuickTaskPage();

    await quickTask.addTask('Buy oat milk', 'Low');
    await quickTask.deleteTask('Buy oat milk');

    await quickTask.verifyTaskHidden('Buy oat milk');
    await expect(await quickTask.getTaskCount()).toBe(0);
  });

  test('TC_013 - persists task title, priority, and status after reload', async ({ page }) => {
    test.info().annotations.push(
      { type: 'TC', description: 'TC_013' },
      { type: 'Requirement', description: 'NFR-01' },
      { type: 'tag', description: '@persistence @regression' },
    );
    const quickTask = new POManager(page).getQuickTaskPage();

    await quickTask.addTask('Review notes');
    await quickTask.toggleTaskStatus('Review notes');
    await page.reload();

    await quickTask.verifyTaskVisible('Review notes');
    await expect(await quickTask.getTaskPriority('Review notes')).toBe('Medium');
    await expect(await quickTask.getTaskStatus('Review notes')).toBe('Completed');
  });

  test('TC_014 - remains usable in mobile layout', async ({ page }) => {
    test.info().annotations.push(
      { type: 'TC', description: 'TC_014' },
      { type: 'Requirement', description: 'NFR-02' },
      { type: 'tag', description: '@responsive @regression' },
    );
    await page.setViewportSize({ width: 375, height: 812 });
    const quickTask = new POManager(page).getQuickTaskPage();

    await quickTask.addTask('Mobile task', 'High');

    await quickTask.verifyTaskVisible('Mobile task');
    await expect.poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
    ).toBe(true);
  });

  test('TC_015 - clears validation after a valid title is entered', async ({ page }) => {
    test.info().annotations.push(
      { type: 'TC', description: 'TC_015' },
      { type: 'Requirement', description: 'FR-02' },
      { type: 'tag', description: '@negative @regression' },
    );
    const quickTask = new POManager(page).getQuickTaskPage();

    await quickTask.clickElement(quickTask.addButton);
    await quickTask.verifyVisible(quickTask.errorMessage);
    await quickTask.addTask('Call dentist');

    await expect(quickTask.errorMessage).toBeHidden();
    await quickTask.verifyTaskVisible('Call dentist');
  });
});
