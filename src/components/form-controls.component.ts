import { expect, Locator, Page } from '@playwright/test';

type FillableRole = 'textbox' | 'spinbutton' | 'combobox';

export class FormControlsComponent {
  constructor(private readonly page: Page, private readonly root: Locator = page.locator('body')) {}

  textInput(label: string): Locator {
    return this.root.getByLabel(label);
  }

  async fillByLabel(label: string, value: string): Promise<void> {
    await this.textInput(label).fill(value);
  }

  async fillByPlaceholder(placeholder: string, value: string): Promise<void> {
    await this.root.getByPlaceholder(placeholder).fill(value);
  }

  async fillByRole(role: FillableRole, name: string, value: string): Promise<void> {
    await this.root.getByRole(role, { name }).fill(value);
  }

  async chooseCheckbox(label: string, checked = true): Promise<void> {
    await this.root.getByLabel(label).setChecked(checked);
  }

  async chooseRadio(label: string): Promise<void> {
    await this.root.getByLabel(label).check();
  }

  async selectByLabel(label: string, valueOrLabel: string): Promise<void> {
    await this.root.getByLabel(label).selectOption({ label: valueOrLabel });
  }

  async setDate(label: string, isoDate: string): Promise<void> {
    await this.root.getByLabel(label).fill(isoDate);
  }

  async setSlider(label: string, value: string): Promise<void> {
    await this.root.getByLabel(label).fill(value);
  }

  async uploadFile(label: string, filePath: string | string[]): Promise<void> {
    await this.root.getByLabel(label).setInputFiles(filePath);
  }

  async submit(name = /submit/i): Promise<void> {
    await this.root.getByRole('button', { name }).click();
  }

  async expectValidationMessage(text: string | RegExp): Promise<void> {
    await expect(this.root.getByText(text)).toBeVisible();
  }
}
