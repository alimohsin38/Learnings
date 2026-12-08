export type ApiErrorPayload = {
  success: false;
  message: string;
  details?: Record<string, unknown>;
};

export type ApiSuccessPayload<T> = {
  success: true;
  data: T;
  message?: string;
};

export type ApiResponse<T> = ApiSuccessPayload<T> | ApiErrorPayload;
