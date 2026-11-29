export interface ErrorLike {
  name?: unknown;
  message?: unknown;
  code?: unknown;
  isAxiosError?: unknown;
  response?: { data?: { message?: unknown; error?: unknown } };
}
