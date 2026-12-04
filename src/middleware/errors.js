// Converts unmatched routes and application errors into a consistent JSON response.

export function notFound(req, res) {
    return res.status(404).json({
        success: false,
        message: 'Route not found',
        code: 'NOT_FOUND',
    });
}

export function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    const requestedStatus = err?.status ?? err?.statusCode;
    const isMulterError = err?.name === 'MulterError';
    const isValidationError =
        err?.name === 'ValidationError' ||
        err?.name === 'ZodError' ||
        err?.name === 'validationError';
    const status =
        Number.isInteger(requestedStatus) && requestedStatus >= 400 && requestedStatus <= 599
            ? requestedStatus
            : isMulterError
              ? ['LIMIT_FILE_SIZE', 'LIMIT_FILE_COUNT', 'LIMIT_PART_COUNT'].includes(err.code)
                  ? 413
                  : 400
            : isValidationError
              ? 400
              : 500;

    const code =
        isMulterError
            ? err.code === 'LIMIT_FILE_SIZE'
                ? 'FILE_TOO_LARGE'
                : err.code === 'LIMIT_FILE_COUNT'
                  ? 'TOO_MANY_FILES'
                  : 'INVALID_UPLOAD'
            : typeof err?.code === 'string'
            ? err.code
            : status === 400
              ? 'VALIDATION_ERROR'
              : status === 401
                ? 'UNAUTHORIZED'
                : status === 403
                  ? 'FORBIDDEN'
                  : status === 404
                    ? 'NOT_FOUND'
                    : status === 409
                      ? 'CONFLICT'
                      : status === 429
                        ? 'TOO_MANY_REQUESTS'
                        : status >= 500
                          ? 'SERVER_ERROR'
                          : 'REQUEST_ERROR';

    if (status >= 500) {
        console.error(err);
    }

    const response = {
        success: false,
        message:
            status >= 500 && process.env.NODE_ENV === 'production'
                ? 'An unexpected error occurred'
                : err?.message || 'An unexpected error occurred',
        code,
    };

    if (isValidationError) {
        if (Array.isArray(err.issues)) {
            response.details = err.issues;
        } else if (err.errors) {
            response.details = err.errors;
        }
    }

    return res.status(status).json(response);
}

// Backward-compatible export for existing imports that use the old spelling.
export const errorhandler = errorHandler;