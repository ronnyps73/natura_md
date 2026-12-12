export type ApiId = number | string;
export type DateTimeString = string;

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  error: {
    code: string;
    details: unknown;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ProductPaginatedResponse<T> {
  items: T[];
  total: number;
  totalPages: number;
  page: number;
}

export interface ApiEndpointContract<Body, Query, Params, Data> {
  request: {
    body?: Body;
    query?: Query;
    params?: Params;
  };
  response: ApiSuccessResponse<Data> | void;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
}
