export type AppErrorCode = 'invalid_url' | 'invalid_slug' | 'reserved_slug' | 'slug_taken';

// Carries a machine-readable code; turning that code into an HTTP status is the transport's job.
export class AppError extends Error {
  constructor(
    readonly code: AppErrorCode,
    message: string,
  ) {
    super(message);
  }
}
