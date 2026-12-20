import { Page } from '@playwright/test';
import { QuickTaskPage } from './QuickTaskPage';

export class POManager {
  readonly quickTaskPage: QuickTaskPage;

  constructor(page: Page) {
    this.quickTaskPage = new QuickTaskPage(page);
  }

  getQuickTaskPage(): QuickTaskPage {
    return this.quickTaskPage;
  }
}
