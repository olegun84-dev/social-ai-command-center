export interface ApiResult<T = unknown> {
  success: boolean;
  data: T | null;
  error: string | null;
  message: string;
}

export function ok<T>(data: T, message = 'OK'): ApiResult<T> {
  return { success: true, data, error: null, message };
}
export function fail<T = null>(error: string, message?: string): ApiResult<T> {
  return { success: false, data: null, error, message: message ?? error };
}