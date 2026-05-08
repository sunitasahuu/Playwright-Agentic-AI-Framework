import { APIRequestContext, APIResponse } from '@playwright/test';
import { PageQuery } from '@api/core/api.types';
import { ResourceClient } from '@api/core/resource.client';

export class UsersClient extends ResourceClient {
  constructor(request: APIRequestContext) {
    super('/users', request);
  }

  async list(query: PageQuery | number = { limit: 10 }): Promise<APIResponse> {
    return typeof query === 'number' ? super.list({ limit: query }) : super.list(query);
  }

  async getById(id: number): Promise<APIResponse> {
    return super.getById(id);
  }

  async create(payload: Record<string, unknown>): Promise<APIResponse> {
    return super.create(payload);
  }

  async update(id: number, payload: Record<string, unknown>): Promise<APIResponse> {
    return super.update(id, payload);
  }

  async delete(id: number): Promise<APIResponse> {
    return super.deleteById(id);
  }
}
