import { Dialog, expect, Locator, Page } from '@playwright/test';

export class BrowserDialogsComponent {
  constructor(private readonly page: Page, private readonly root: Locator = page.locator('body')) {}

  async acceptAlert(trigger: () => Promise<void>): Promise<string> {
    const dialogPromise = this.page.waitForEvent('dialog');
    const triggerPromise = trigger();
    const dialog = await dialogPromise;
    const message = dialog.message();
    await dialog.accept();
    await triggerPromise;
    return message;
  }

  async dismissConfirm(trigger: () => Promise<void>): Promise<string> {
    const dialogPromise = this.page.waitForEvent('dialog');
    const triggerPromise = trigger();
    const dialog = await dialogPromise;
    const message = dialog.message();
    await dialog.dismiss();
    await triggerPromise;
    return message;
  }

  async acceptPrompt(trigger: () => Promise<void>, value: string): Promise<Dialog> {
    const dialogPromise = this.page.waitForEvent('dialog');
    const triggerPromise = trigger();
    const dialog = await dialogPromise;
    await dialog.accept(value);
    await triggerPromise;
    return dialog;
  }

  async expectToast(text: string | RegExp): Promise<void> {
    await expect(this.root.getByText(text)).toBeVisible();
  }
}
