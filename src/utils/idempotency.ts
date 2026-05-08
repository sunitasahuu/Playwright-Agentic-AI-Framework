export interface IdempotentResource {
  externalId: string;
  cleanupStrategy: 'api-delete' | 'none' | 'worker-cleanup';
}

export function buildIdempotentExternalId(prefix: string): string {
  return `${prefix}-${new Date().toISOString().replace(/[:.]/g, '-')}`;
}
