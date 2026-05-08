import { expect, FrameLocator, Page } from '@playwright/test';

export class FramesWindowsComponent {
  constructor(private readonly page: Page) {}

  frameBySelector(selector: string): FrameLocator {
    return this.page.frameLocator(selector);
  }

  frameByTitle(title: string): FrameLocator {
    return this.page.frameLocator(`iframe[title="${title}"]`);
  }

  async expectFrameText(selector: string, text: string | RegExp): Promise<void> {
    await expect(this.frameBySelector(selector).getByText(text)).toBeVisible();
  }

  async waitForNewTab(trigger: () => Promise<void>): Promise<Page> {
    const pagePromise = this.page.context().waitForEvent('page');
    await trigger();
    const newPage = await pagePromise;
    await newPage.waitForLoadState('domcontentloaded');
    return newPage;
  }

  async waitForPopup(trigger: () => Promise<void>): Promise<Page> {
    const popupPromise = this.page.waitForEvent('popup');
    await trigger();
    const popup = await popupPromise;
    await popup.waitForLoadState('domcontentloaded');
    return popup;
  }
}
