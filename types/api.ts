export interface ApiResponse<T = any> {
  status: boolean | string;
  data: T;
  message?: string;
}

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";