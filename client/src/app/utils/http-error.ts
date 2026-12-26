import { HttpErrorResponse } from '@angular/common/http';

/**
 * The API answers with { status, message, stack }. This pulls the human
 * readable message out of an HttpErrorResponse (or any thrown value) so the
 * pages can show it instead of the raw error object.
 */
const STATUS_FALLBACK: Record<number, string> = {
  0: 'cannot reach the server, check your connection and try again',
  400: 'the request was rejected, check the details and try again',
  401: 'incorrect email or password',
  403: 'you are not allowed to do that',
  404: 'we could not find what you asked for',
  409: 'that already exists',
  422: 'check the details and try again',
  429: 'too many attempts, wait a moment and try again'
};

export function errorMessage(error: unknown): string {
  const fallback = 'something went wrong, please try again';

  if (error instanceof HttpErrorResponse) {
    const body: unknown = error.error;

    if (typeof body === 'string' && body.trim()) {
      return body.trim();
    }

    if (body && typeof body === 'object') {
      const message = (body as { message?: unknown }).message;
      if (typeof message === 'string' && message.trim()) {
        return message.trim();
      }
    }

    if (error.status >= 500) {
      return 'the server had a problem, try again in a moment';
    }

    const known = STATUS_FALLBACK[error.status];
    if (known) return known;

    if (typeof error.message === 'string' && error.message.trim()) {
      return error.message;
    }

    return fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (typeof error === 'string' && error.trim()) {
    return error.trim();
  }

  return fallback;
}
