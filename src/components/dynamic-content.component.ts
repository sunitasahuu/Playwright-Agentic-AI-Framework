import { expect, Locator, Page } from '@playwright/test';

export class DynamicContentComponent {
  constructor(private readonly page: Page, private readonly root: Locator = page.locator('body')) {}

  async waitForSpinnerToFinish(selector = '[data-testid="spinner"], .spinner, [aria-busy="true"]'): Promise<void> {
    await expect(this.root.locator(selector)).toHaveCount(0);
  }

  async expectDelayedText(text: string | RegExp): Promise<void> {
    await expect(this.root.getByText(text)).toBeVisible();
  }

  async triggerAjax(buttonName: string | RegExp): Promise<void> {
    await Promise.all([
      this.page.waitForLoadState('networkidle'),
      this.root.getByRole('button', { name: buttonName }).click()
    ]);
  }

  async scrollUntilVisible(target: Locator, maxScrolls = 10): Promise<void> {
    for (let attempt = 0; attempt < maxScrolls; attempt += 1) {
      if (await target.isVisible()) return;
      await this.page.mouse.wheel(0, 900);
    }
    await expect(target).toBeVisible();
  }
}
