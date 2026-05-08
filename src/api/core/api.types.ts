export type QueryValue = string | number | boolean;
export type QueryParams = Record<string, QueryValue | undefined>;

export interface PageQuery {
  limit?: number;
  skip?: number;
}

export interface SearchQuery extends PageQuery {
  q: string;
}

export interface ListResponse<T> {
  total: number;
  skip: number;
  limit: number;
  [key: string]: T[] | number;
}
