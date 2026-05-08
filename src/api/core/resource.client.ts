import { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseApiClient } from './base-api.client';
import { PageQuery, QueryParams } from './api.types';

export abstract class ResourceClient extends BaseApiClient {
  protected constructor(protected readonly resourcePath: string, requestContext: APIRequestContext) {
    super(requestContext);
  }

  list(query: PageQuery = {}): Promise<APIResponse> {
    return this.get(this.resourcePath, { ...query });
  }

  search(query: QueryParams): Promise<APIResponse> {
    return this.get(`${this.resourcePath}/search`, query);
  }

  getById(id: number): Promise<APIResponse> {
    return this.get(`${this.resourcePath}/${id}`);
  }

  create(payload: Record<string, unknown>): Promise<APIResponse> {
    return this.post(`${this.resourcePath}/add`, payload);
  }

  update(id: number, payload: Record<string, unknown>): Promise<APIResponse> {
    return this.put(`${this.resourcePath}/${id}`, payload);
  }

  patchById(id: number, payload: Record<string, unknown>): Promise<APIResponse> {
    return this.patch(`${this.resourcePath}/${id}`, payload);
  }

  deleteById(id: number): Promise<APIResponse> {
    return this.deleteRequest(`${this.resourcePath}/${id}`);
  }
}
