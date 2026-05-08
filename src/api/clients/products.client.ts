import { APIRequestContext, APIResponse } from '@playwright/test';
import { ResourceClient } from '@api/core/resource.client';

export class ProductsClient extends ResourceClient {
  constructor(request: APIRequestContext) {
    super('/products', request);
  }

  categories(): Promise<APIResponse> {
    return this.get('/products/categories');
  }

  byCategory(category: string): Promise<APIResponse> {
    return this.get(`/products/category/${category}`);
  }
}
