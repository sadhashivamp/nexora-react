import axios from 'axios'

// Every failed request becomes this one shape, whatever went wrong.
// Components check error.code or error.status instead of digging through axios internals.
export class ApiError extends Error {
  constructor({ message, status = null, code = 'UNKNOWN', details = null, cause }) {
    super(message, { cause })
    this.name = 'ApiError'
    this.status = status // HTTP status, or null when no response arrived
    this.code = code // stable machine-readable code for UI logic
    this.details = details // server payload, e.g. field validation errors
  }
}

const STATUS_CODES = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  422: 'VALIDATION_ERROR',
  429: 'RATE_LIMITED',
}

const FRIENDLY_MESSAGES = {
  UNAUTHORIZED: 'Your session has expired. Please sign in again.',
  FORBIDDEN: "You don't have permission to do this.",
  NOT_FOUND: "We couldn't find what you were looking for.",
  RATE_LIMITED: 'Too many requests. Please wait a moment and try again.',
  SERVER_ERROR: 'Something went wrong on our side. Please try again.',
  NETWORK_ERROR: 'Network error. Check your internet connection.',
  TIMEOUT: 'The server took too long to respond. Please try again.',
  CANCELED: 'The request was cancelled.',
}

export function toApiError(error) {
  if (error instanceof ApiError) return error

  // Aborted via AbortController (e.g. the user left the page or typed a new search).
  if (axios.isCancel(error)) {
    return new ApiError({ message: FRIENDLY_MESSAGES.CANCELED, code: 'CANCELED', cause: error })
  }

  if (error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT') {
    return new ApiError({ message: FRIENDLY_MESSAGES.TIMEOUT, code: 'TIMEOUT', cause: error })
  }

  // The server answered with a non-2xx status.
  if (error?.response) {
    const { status, data } = error.response
    const code = STATUS_CODES[status] ?? (status >= 500 ? 'SERVER_ERROR' : 'HTTP_ERROR')
    const message =
      FRIENDLY_MESSAGES[code] ??
      (typeof data?.message === 'string' ? data.message : `Request failed (${status})`)
    return new ApiError({ message, status, code, details: data ?? null, cause: error })
  }

  // The request was sent but no response came back (offline, DNS, CORS, server down).
  if (error?.request) {
    return new ApiError({
      message: FRIENDLY_MESSAGES.NETWORK_ERROR,
      code: 'NETWORK_ERROR',
      cause: error,
    })
  }

  return new ApiError({ message: error?.message ?? 'Unexpected error', cause: error })
}
