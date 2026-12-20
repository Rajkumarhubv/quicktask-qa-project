import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export type TaskPriority = 'Low' | 'Medium' | 'High';
export type TaskFilter = 'all' | 'pending' | 'completed';

export class QuickTaskPage extends BasePage {
  readonly titleInput: Locator;
  readonly prioritySelect: Locator;
  readonly addButton: Locator;
  readonly errorMessage: Locator;
  readonly taskList: Locator;
  readonly taskItems: Locator;
  readonly emptyState: Locator;
  readonly filterAll: Locator;
  readonly filterPending: Locator;
  readonly filterCompleted: Locator;

  constructor(page: Page) {
    super(page);
    this.titleInput = page.getByTestId('task-input');
    this.prioritySelect = page.getByTestId('priority-select');
    this.addButton = page.getByTestId('add-button');
    this.errorMessage = page.getByTestId('task-error');
    this.taskList = page.locator('#task-list');
    this.taskItems = page.getByTestId('task-item');
    this.emptyState = page.getByTestId('empty-state');
    this.filterAll = page.getByTestId('filter-all');
    this.filterPending = page.getByTestId('filter-pending');
    this.filterCompleted = page.getByTestId('filter-completed');
  }

  async open(): Promise<void> {
    await this.navigateTo('');
  }

  async addTask(title: string, priority: TaskPriority = 'Medium'): Promise<void> {
    await this.fillInput(this.titleInput, title);
    await this.prioritySelect.selectOption(priority);
    await this.clickElement(this.addButton);
  }

  taskByTitle(title: string): Locator {
    return this.taskItems.filter({ has: this.page.getByText(title, { exact: true }) });
  }

  async toggleTaskStatus(title: string): Promise<void> {
    await this.clickElement(this.taskByTitle(title).getByTestId('task-checkbox'));
  }

  async deleteTask(title: string): Promise<void> {
    await this.clickElement(this.taskByTitle(title).getByTestId('delete-button'));
  }

  async filterTasks(filter: TaskFilter): Promise<void> {
    const filterLocators: Record<TaskFilter, Locator> = {
      all: this.filterAll,
      pending: this.filterPending,
      completed: this.filterCompleted,
    };
    await this.clickElement(filterLocators[filter]);
  }

  async getTaskCount(): Promise<number> {
    return this.taskItems.count();
  }

  async getErrorMessage(): Promise<string> {
    return this.getElementText(this.errorMessage);
  }

  async getTaskStatus(title: string): Promise<string> {
    return this.getElementText(this.taskByTitle(title).locator('.task-status'));
  }

  async getTaskPriority(title: string): Promise<string> {
    return this.getElementText(this.taskByTitle(title).locator('.priority-badge'));
  }

  async verifyTaskVisible(title: string): Promise<void> {
    await this.verifyVisible(this.taskByTitle(title));
  }

  async verifyTaskHidden(title: string): Promise<void> {
    await expect(this.taskByTitle(title)).toHaveCount(0);
  }
}
