import { test, expect } from '@fixtures/base.fixture';
import { expectJsonArrayProperty, expectJsonResponse } from '@utils/assertions';

test.describe('@api @smoke dummyjson resources', () => {
  test('products, posts, and carts expose list endpoints', async ({ productsClient, postsClient, cartsClient }) => {
    const products = await productsClient.list({ limit: 5 });
    const productsBody = await expectJsonArrayProperty(products, 'products', 1);
    expect(productsBody.total).toBeGreaterThan(0);

    const posts = await postsClient.list({ limit: 5 });
    const postsBody = await expectJsonArrayProperty(posts, 'posts', 1);
    expect(postsBody.total).toBeGreaterThan(0);

    const carts = await cartsClient.list({ limit: 5 });
    const cartsBody = await expectJsonArrayProperty(carts, 'carts', 1);
    expect(cartsBody.total).toBeGreaterThan(0);
  });

  test('products support categories and search', async ({ productsClient }) => {
    const categories = await productsClient.categories();
    await expectJsonResponse(categories, 200);
    const categoryBody = await categories.json();
    expect(Array.isArray(categoryBody)).toBe(true);
    expect(categoryBody.length).toBeGreaterThan(0);

    const search = await productsClient.search({ q: 'phone', limit: 5 });
    await expectJsonArrayProperty(search, 'products', 1);
  });
});
