import { Download, Locator, Page } from '@playwright/test';

export class FileOperationsComponent {
  constructor(private readonly page: Page, private readonly root: Locator = page.locator('body')) {}

  async uploadByLabel(label: string, filePath: string | string[]): Promise<void> {
    await this.root.getByLabel(label).setInputFiles(filePath);
  }

  async uploadByInput(selector: string, filePath: string | string[]): Promise<void> {
    await this.root.locator(selector).setInputFiles(filePath);
  }

  async downloadFrom(trigger: () => Promise<void>): Promise<Download> {
    const downloadPromise = this.page.waitForEvent('download');
    await trigger();
    return downloadPromise;
  }

  async dragDropUpload(dropZone: Locator, fileChooserTrigger: () => Promise<void>, filePath: string): Promise<void> {
    const chooserPromise = this.page.waitForEvent('filechooser');
    await fileChooserTrigger();
    const chooser = await chooserPromise;
    await chooser.setFiles(filePath);
    await dropZone.waitFor({ state: 'visible' });
  }
}
