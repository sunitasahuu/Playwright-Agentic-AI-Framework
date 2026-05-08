import { APIRequestContext, APIResponse } from '@playwright/test';
import { ResourceClient } from '@api/core/resource.client';

export class CartsClient extends ResourceClient {
  constructor(request: APIRequestContext) {
    super('/carts', request);
  }

  byUser(userId: number): Promise<APIResponse> {
    return this.get(`/carts/user/${userId}`);
  }
}
