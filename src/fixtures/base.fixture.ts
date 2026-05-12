import { test as base, expect, request, APIRequestContext } from '@playwright/test';
import { loadRuntimeConfig, RuntimeConfig } from '@config/env';
import { AuthClient } from '@api/clients/auth.client';
import { CartsClient } from '@api/clients/carts.client';
import { PostsClient } from '@api/clients/posts.client';
import { ProductsClient } from '@api/clients/products.client';
import { UsersClient } from '@api/clients/users.client';
import { TestAutomationPlaygroundPage } from '@pages/app/test-automation-playground.page';
import { TestDataManager } from '@utils/test-data-manager';

type FrameworkFixtures = {
  runtime: RuntimeConfig;
  apiContext: APIRequestContext;
  authClient: AuthClient;
  usersClient: UsersClient;
  productsClient: ProductsClient;
  cartsClient: CartsClient;
  postsClient: PostsClient;
  playgroundPage: TestAutomationPlaygroundPage;
  testData: TestDataManager;
};

export const test = base.extend<FrameworkFixtures>({
  runtime: async ({}, use) => {
    await use(loadRuntimeConfig());
  },

  apiContext: async ({ runtime }, use) => {
    const apiContext = await request.newContext({
      baseURL: runtime.apiBaseUrl,
      timeout: runtime.requestTimeoutMs,
      extraHTTPHeaders: {
        'Content-Type': 'application/json'
      }
    });
    await use(apiContext);
    await apiContext.dispose();
  },

  authClient: async ({ apiContext }, use) => {
    await use(new AuthClient(apiContext));
  },

  usersClient: async ({ apiContext }, use) => {
    await use(new UsersClient(apiContext));
  },

  productsClient: async ({ apiContext }, use) => {
    await use(new ProductsClient(apiContext));
  },

  cartsClient: async ({ apiContext }, use) => {
    await use(new CartsClient(apiContext));
  },

  postsClient: async ({ apiContext }, use) => {
    await use(new PostsClient(apiContext));
  },

  playgroundPage: async ({ page }, use) => {
    await use(new TestAutomationPlaygroundPage(page));
  },

  testData: async ({}, use) => {
    const manager = new TestDataManager();
    await use(manager);
    await manager.cleanup();
  }
});

export { expect };
