export function getBoundedAdminError(
  error: unknown,
  fallback: string,
  operation: string,
) {
  return {
    diagnostic: {
      errorMessage:
        error instanceof Error ? error.message.slice(0, 500) : "Unknown error",
      errorName: error instanceof Error ? error.name : "UnknownError",
      operation,
    },
    publicMessage: fallback,
  };
}
