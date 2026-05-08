import { Locator, Page } from '@playwright/test';

export class InteractionsComponent {
  constructor(private readonly page: Page, private readonly root: Locator = page.locator('body')) {}

  draggable(nameOrText: string | RegExp): Locator {
    return this.root.getByText(nameOrText);
  }

  dropTarget(nameOrText: string | RegExp): Locator {
    return this.root.getByText(nameOrText);
  }

  async dragTextToTarget(sourceText: string | RegExp, targetText: string | RegExp): Promise<void> {
    await this.draggable(sourceText).dragTo(this.dropTarget(targetText));
  }

  async dragLocatorToTarget(source: Locator, target: Locator): Promise<void> {
    await source.dragTo(target);
  }

  async hoverText(text: string | RegExp): Promise<void> {
    await this.root.getByText(text).hover();
  }

  async clickByRole(name: string | RegExp): Promise<void> {
    await this.root.getByRole('button', { name }).click();
  }

  async sortItemBefore(item: Locator, beforeItem: Locator): Promise<void> {
    const beforeBox = await beforeItem.boundingBox();
    if (!beforeBox) throw new Error('Cannot sort item because target item is not visible.');
    await item.dragTo(beforeItem, {
      targetPosition: {
        x: beforeBox.width / 2,
        y: 2
      }
    });
  }
}
