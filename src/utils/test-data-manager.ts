type CleanupTask = {
  name: string;
  run: () => Promise<void>;
};

export class TestDataManager {
  private readonly cleanupTasks: CleanupTask[] = [];

  registerCleanup(name: string, run: () => Promise<void>): void {
    this.cleanupTasks.push({ name, run });
  }

  async cleanup(): Promise<void> {
    const errors: Error[] = [];

    for (const task of [...this.cleanupTasks].reverse()) {
      try {
        await task.run();
      } catch (error) {
        errors.push(error instanceof Error ? error : new Error(String(error)));
      }
    }

    if (errors.length > 0) {
      throw new AggregateError(errors, 'One or more test data cleanup tasks failed.');
    }
  }
}
