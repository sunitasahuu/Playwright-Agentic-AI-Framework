import { APIRequestContext, APIResponse } from '@playwright/test';
import { QueryParams } from './api.types';

export abstract class BaseApiClient {
  protected constructor(protected readonly request: APIRequestContext) {}

  protected get(path: string, params?: QueryParams, headers?: Record<string, string>): Promise<APIResponse> {
    return this.request.get(path, { params: this.cleanParams(params), headers });
  }

  protected post(path: string, data?: unknown, headers?: Record<string, string>): Promise<APIResponse> {
    return this.request.post(path, { data, headers });
  }

  protected put(path: string, data?: unknown, headers?: Record<string, string>): Promise<APIResponse> {
    return this.request.put(path, { data, headers });
  }

  protected patch(path: string, data?: unknown, headers?: Record<string, string>): Promise<APIResponse> {
    return this.request.patch(path, { data, headers });
  }

  protected deleteRequest(path: string, headers?: Record<string, string>): Promise<APIResponse> {
    return this.request.delete(path, { headers });
  }

  protected bearer(accessToken: string): Record<string, string> {
    return { Authorization: `Bearer ${accessToken}` };
  }

  private cleanParams(params?: QueryParams): Record<string, string | number | boolean> | undefined {
    if (!params) return undefined;
    return Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined)) as Record<
      string,
      string | number | boolean
    >;
  }
}
