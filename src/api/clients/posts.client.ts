import { APIRequestContext, APIResponse } from '@playwright/test';
import { ResourceClient } from '@api/core/resource.client';

export class PostsClient extends ResourceClient {
  constructor(request: APIRequestContext) {
    super('/posts', request);
  }

  comments(postId: number): Promise<APIResponse> {
    return this.get(`/posts/${postId}/comments`);
  }
}
