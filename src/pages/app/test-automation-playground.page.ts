import { expect, Locator, Page } from '@playwright/test';
import path from 'path';
import { BasePage } from '../common/base.page';
import { BrowserDialogsComponent } from '@components/browser-dialogs.component';
import { DynamicContentComponent } from '@components/dynamic-content.component';
import { FileOperationsComponent } from '@components/file-operations.component';
import { FormControlsComponent } from '@components/form-controls.component';
import { FramesWindowsComponent } from '@components/frames-windows.component';
import { InteractionsComponent } from '@components/interactions.component';
import { ShadowDomComponent } from '@components/shadow-dom.component';
import { TableComponent } from '@components/table.component';
import { WidgetsComponent } from '@components/widgets.component';

export type PlaygroundArea =
  | 'home'
  | 'forms'
  | 'interactions'
  | 'widgets'
  | 'tables'
  | 'alerts'
  | 'windows'
  | 'files'
  | 'dynamic'
  | 'broken';

const areaRoutes: Record<PlaygroundArea, string> = {
  home: '/',
  forms: '/pages/forms.html',
  interactions: '/pages/interactions.html',
  widgets: '/pages/widgets.html',
  tables: '/pages/tables.html',
  alerts: '/pages/alerts.html',
  windows: '/pages/windows.html',
  files: '/pages/files.html',
  dynamic: '/pages/dynamic.html',
  broken: '/pages/broken.html'
};

export class TestAutomationPlaygroundPage extends BasePage {
  readonly forms: FormControlsComponent;
  readonly interactions: InteractionsComponent;
  readonly widgets: WidgetsComponent;
  readonly dialogs: BrowserDialogsComponent;
  readonly framesWindows: FramesWindowsComponent;
  readonly files: FileOperationsComponent;
  readonly dynamicContent: DynamicContentComponent;
  readonly shadowDom: ShadowDomComponent;

  constructor(page: Page) {
    super(page);
    this.forms = new FormControlsComponent(page);
    this.interactions = new InteractionsComponent(page);
    this.widgets = new WidgetsComponent(page);
    this.dialogs = new BrowserDialogsComponent(page);
    this.framesWindows = new FramesWindowsComponent(page);
    this.files = new FileOperationsComponent(page);
    this.dynamicContent = new DynamicContentComponent(page);
    this.shadowDom = new ShadowDomComponent(page);
  }

  async open(): Promise<void> {
    await this.page.goto('/', { waitUntil: 'commit' });
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page.locator('body')).toBeVisible();
  }

  areaLink(area: PlaygroundArea): Locator {
    return this.page
      .getByRole('link')
      .filter({ hasText: new RegExp(area.replace(/-/g, '[ -]'), 'i') })
      .first();
  }

  async openArea(area: PlaygroundArea): Promise<void> {
    await this.page.goto(areaRoutes[area], { waitUntil: 'commit' });
    await this.expectLoaded();
  }

  async expectAreaTitle(title: string | RegExp): Promise<void> {
    await expect(this.page.getByRole('heading', { name: title })).toBeVisible();
  }

  table(root: Locator = this.page.getByRole('table').first()): TableComponent {
    return new TableComponent(this.page, root);
  }

  async verifyForms(): Promise<void> {
    await this.openArea('forms');
    await this.expectAreaTitle('Forms Testing');

    await this.page.locator('#text-input').fill('agentic playwright');
    await this.page.locator('#email-input').fill('qa@example.com');
    await this.page.locator('#password-input').fill('Password123!');
    await this.page.locator('#number-input').fill('42');
    await this.page.locator('#phone-input').fill('+1 234 567 890');
    await this.page.locator('#textarea').fill('Reusable component wrapper validation');
    await this.page.locator('#checkbox-1').setChecked(true);
    await this.page.locator('#radio-2').check();
    await this.page.locator('#dropdown').selectOption('option2');
    await this.page.locator('#date-picker').fill('2026-05-08');
    await this.page.locator('#time-picker').fill('10:30');
    await this.page.locator('#range-slider').fill('75');
    await this.page.locator('#full-name').fill('Ada Lovelace');
    await this.page.locator('#submit-email').fill('ada@example.com');
    await this.page.locator('#submit-message').fill('Form submission through wrapper');
    await this.page.locator('#agree-terms').setChecked(true);

    await expect(this.page.locator('#text-input')).toHaveValue('agentic playwright');
    await expect(this.page.locator('#dropdown')).toHaveValue('option2');
    await expect(this.page.locator('#agree-terms')).toBeChecked();
  }

  async verifyInteractions(): Promise<void> {
    await this.openArea('interactions');
    await this.expectAreaTitle('Interactions Testing');

    await this.page.locator('#single-click-btn').click();
    await expect(this.page.locator('#single-click-output')).not.toBeEmpty();

    await this.page.locator('#double-click-area').dblclick();
    await expect(this.page.locator('#double-click-output')).not.toBeEmpty();

    await this.page.locator('#hover-target').hover();
    await expect(this.page.locator('#hover-output')).not.toBeEmpty();

    await this.page.locator('#keyboard-input').click();
    await this.page.keyboard.press('A');
    await expect(this.page.locator('#key-output')).not.toBeEmpty();

    await this.page.locator('#interactive-slider').fill('70');
    await expect(this.page.locator('#interactive-slider-value')).toHaveText('70');
  }

  async verifyWidgets(): Promise<void> {
    await this.openArea('widgets');
    await this.expectAreaTitle('Widgets Testing');

    await this.page.locator('#accordion-header-1').click();
    await expect(this.page.locator('#accordion-item-1')).toHaveClass(/active/);

    await this.page.locator('#tab-btn-2').click();
    await expect(this.page.locator('#tab-2')).toHaveClass(/active/);

    await this.page.locator('#modal-trigger').click();
    await expect(this.page.locator('#modal-1')).toBeVisible();
    await this.page.locator('#modal-1 button').first().click();
    await expect(this.page.locator('#modal-1')).toBeHidden();

    await this.page.locator('#tooltip-btn').hover();
    await expect(this.page.locator('#tooltip')).not.toBeEmpty();

    await this.page.locator('#autocomplete').fill('Java');
    await expect(this.page.locator('#autocomplete-list')).toContainText(/Java/i);
  }

  async verifyTables(): Promise<void> {
    await this.openArea('tables');
    await this.expectAreaTitle('Tables Testing');

    await this.table(this.page.locator('table').first()).rowContaining('John Doe').waitFor();
    await this.page.locator('#table-search').fill('Laptop');
    await expect(this.page.locator('#searchable-table')).toContainText('Laptop');

    await this.page.getByRole('button', { name: 'Next' }).click();
    await expect(this.page.locator('#paginated-table')).toContainText(/Item/);
  }

  async verifyAlerts(): Promise<void> {
    await this.openArea('alerts');
    await this.expectAreaTitle('Alerts Testing');

    const alertMessage = await this.dialogs.acceptAlert(async () => {
      await this.page.locator('#alert-btn').click({ noWaitAfter: true });
    });
    expect(alertMessage.length).toBeGreaterThan(0);
    await expect(this.page.locator('#alert-output')).not.toBeEmpty();

    await this.page.locator('#toast-success-btn').click();
    await expect(this.page.locator('#toast-container')).toContainText(/success/i);
  }

  async verifyWindows(): Promise<void> {
    await this.openArea('windows');
    await this.expectAreaTitle('Windows Testing');

    await expect(this.page.locator('#test-iframe')).toBeVisible();
    await expect(this.page.frameLocator('#test-iframe').locator('body')).toContainText(/iframe/i);

    await this.page.locator('#bottom-element').scrollIntoViewIfNeeded();
    await expect(this.page.locator('#bottom-element')).toBeVisible();
  }

  async verifyFiles(): Promise<void> {
    await this.openArea('files');
    await this.expectAreaTitle('File Operations Testing');

    const sampleFile = path.resolve('src/data/files/sample-upload.txt');
    await this.files.uploadByInput('#file-upload', sampleFile);
    await expect
      .poll(async () =>
        this.page.locator('#file-upload').evaluate(input => (input as HTMLInputElement).files?.[0]?.name ?? '')
      )
      .toBe('sample-upload.txt');

    const download = await this.files.downloadFrom(async () => {
      await this.page.locator('#download-txt').click();
    });
    expect(download.suggestedFilename()).toContain('.txt');
  }

  async verifyDynamicContent(): Promise<void> {
    await this.openArea('dynamic');
    await this.expectAreaTitle('Dynamic Content Testing');

    await this.page.locator('#toggle-btn').click();
    await expect(this.page.locator('#hidden-element')).toBeVisible();

    await this.page.locator('#new-item-input').fill('Agent generated item');
    await this.page.locator('#add-item-btn').click();
    await expect(this.page.locator('#dynamic-list')).toContainText('Agent generated item');

    await this.page.locator('#generate-random-btn').click();
    await expect(this.page.locator('#random-output')).not.toBeEmpty();
  }

  async verifyBrokenElements(): Promise<void> {
    await this.openArea('broken');
    await this.expectAreaTitle('Broken Elements Testing');

    await expect(this.page.locator('#valid-img')).toBeVisible();
    await expect(this.page.locator('#broken-img')).toBeVisible();
    await expect(this.page.locator('#broken-link')).toHaveAttribute('href', /nonexistent-page/);

    await this.page.locator('#status-404-btn').click();
    await expect(this.page.locator('#status-output')).toContainText(/404|not found/i);
  }
}
