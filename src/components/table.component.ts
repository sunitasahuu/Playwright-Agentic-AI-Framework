import { Locator, Page } from '@playwright/test';

export class TableComponent {
  constructor(private readonly page: Page, private readonly root: Locator) {}

  header(name: string | RegExp): Locator {
    return this.root.getByRole('columnheader', { name });
  }

  rowContaining(text: string): Locator {
    return this.root.getByRole('row').filter({ hasText: text });
  }

  cell(rowText: string, cellText: string | RegExp): Locator {
    return this.rowContaining(rowText).getByRole('cell', { name: cellText });
  }

  async sortByColumn(name: string | RegExp): Promise<void> {
    await this.header(name).click();
  }

  async search(value: string): Promise<void> {
    await this.page.getByRole('searchbox').fill(value);
  }

  async nextPage(): Promise<void> {
    await this.page.getByRole('button', { name: /next/i }).click();
  }

  async previousPage(): Promise<void> {
    await this.page.getByRole('button', { name: /previous|prev/i }).click();
  }

  async clickActionInRow(rowText: string, buttonName: string): Promise<void> {
    await this.rowContaining(rowText).getByRole('button', { name: buttonName }).click();
  }
}
