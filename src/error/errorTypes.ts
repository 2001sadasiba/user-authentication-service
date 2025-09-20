/**
 * HTTP status code constants
 */
export const HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    METHOD_NOT_ALLOWED: 405,
    CONFLICT: 409,
    UNPROCESSABLE_ENTITY: 422,
    INTERNAL_SERVER_ERROR: 500,
    NOT_IMPLEMENTED: 501,
    SERVICE_UNAVAILABLE: 503
} as const;

/**
 * Common error codes for consistent error categorization
 */
export const ERROR_CODES = {
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
    AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
    NOT_FOUND: 'NOT_FOUND',
    CONFLICT: 'CONFLICT',
    BAD_REQUEST: 'BAD_REQUEST',
    INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
    DATABASE_ERROR: 'DATABASE_ERROR',
    UPLOAD_ERROR: 'UPLOAD_ERROR',
    PAYMENT_ERROR: 'PAYMENT_ERROR',
    RATE_LIMIT_ERROR: 'RATE_LIMIT_ERROR',
    VERSION_CONFLICT: 'VERSION_CONFLICT'
} as const;

/**
 * Error message templates for consistent messaging
 */
export const ERROR_MESSAGES = {
    VALIDATION_ERROR: 'Validation failed',
    EMAIL_REQUIRED: 'Email is required',
    PASSWORD_REQUIRED: 'Password is required',
    USER_NOT_FOUND: 'User not found',
    EMAIL_ALREADY_EXISTS: 'User with this email already exists',
    INVALID_PASSWORD: 'Invalid password',
    ADDRESS_NOT_FOUND: 'Address not found',
    VERSION_CONFLICT: 'Document was modified by another user. Please refresh and try again',
    ADMIN_EXISTS: 'Only one admin is allowed',
    INVALID_ROLE: 'Invalid role specified',
    INVALID_STATUS: 'Invalid status specified',
    INSUFFICIENT_PERMISSIONS: 'Insufficient permissions to perform this action'
} as const;