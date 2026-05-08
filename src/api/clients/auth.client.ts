import { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseApiClient } from '@api/core/base-api.client';
import { AuthTokenResponse } from '../models/auth';

export class AuthClient extends BaseApiClient {
  constructor(request: APIRequestContext) {
    super(request);
  }

  async login(username: string, password: string): Promise<AuthTokenResponse> {
    const response = await this.post('/auth/login', { username, password, expiresInMins: 30 });

    if (!response.ok()) {
      throw new Error(`Login failed with status ${response.status()}`);
    }

    return (await response.json()) as AuthTokenResponse;
  }

  async me(accessToken: string): Promise<APIResponse> {
    return this.get('/auth/me', undefined, this.bearer(accessToken));
  }

  async refresh(refreshToken: string): Promise<APIResponse> {
    return this.post('/auth/refresh', { refreshToken, expiresInMins: 30 });
  }
}
