import { Locator, Page } from '@playwright/test';

export class ShadowDomComponent {
  constructor(private readonly page: Page) {}

  host(selector: string): Locator {
    return this.page.locator(selector);
  }

  element(hostSelector: string, innerSelector: string): Locator {
    return this.page.locator(hostSelector).locator(innerSelector);
  }

  async click(hostSelector: string, innerSelector: string): Promise<void> {
    await this.element(hostSelector, innerSelector).click();
  }

  async fill(hostSelector: string, innerSelector: string, value: string): Promise<void> {
    await this.element(hostSelector, innerSelector).fill(value);
  }
}
