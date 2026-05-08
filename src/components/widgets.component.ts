import { expect, Locator, Page } from '@playwright/test';

export class WidgetsComponent {
  constructor(private readonly page: Page, private readonly root: Locator = page.locator('body')) {}

  async openAccordion(name: string | RegExp): Promise<void> {
    await this.root.getByRole('button', { name }).click();
  }

  async selectTab(name: string | RegExp): Promise<void> {
    await this.root.getByRole('tab', { name }).click();
  }

  async openModal(name: string | RegExp): Promise<void> {
    await this.root.getByRole('button', { name }).click();
    await expect(this.root.getByRole('dialog')).toBeVisible();
  }

  async closeModal(name = /close|dismiss|cancel/i): Promise<void> {
    await this.root.getByRole('button', { name }).click();
    await expect(this.root.getByRole('dialog')).toBeHidden();
  }

  async hoverTooltipTrigger(nameOrText: string | RegExp): Promise<void> {
    await this.root.getByText(nameOrText).hover();
  }

  async fillAutocomplete(label: string, value: string, option: string | RegExp): Promise<void> {
    await this.root.getByLabel(label).fill(value);
    await this.root.getByRole('option', { name: option }).click();
  }

  progressBar(name?: string | RegExp): Locator {
    return name ? this.root.getByRole('progressbar', { name }) : this.root.getByRole('progressbar');
  }
}
