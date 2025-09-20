/**
 * Custom application error class for consistent error handling
 * Extends native Error with HTTP status codes and operational flags
 */
export class AppError extends Error {
    /**
     * HTTP status code for the error
     */
    public readonly statusCode: number;

    /**
     * Flag indicating if error is operational (expected) vs programming (unexpected)
     */
    public readonly isOperational: boolean;

    /**
     * Optional error code for specific error types
     */
    public readonly code?: string;

    /**
     * Constructor for AppError instances
     * @param message - Error message
     * @param statusCode - HTTP status code (default: 500)
     * @param code - Optional error code for categorization
     * @param isOperational - Whether this is an expected error (default: true)
     */
    constructor(
        message: string,
        statusCode: number = 500,
        code?: string,
        isOperational: boolean = true
    ) {
        super(message);

        this.statusCode = statusCode;
        this.isOperational = isOperational;
        this.code = code;

        // Ensure proper stack trace for subclasses
        Error.captureStackTrace(this, this.constructor);

        // Ensure prototype chain is correct
        Object.setPrototypeOf(this, AppError.prototype);
    }

    /**
     * Static method to create validation errors
     * @param message - Validation error message
     * @returns AppError with 400 status
     */
    static validationError(message: string): AppError {
        return new AppError(message, 400, 'VALIDATION_ERROR');
    }

    /**
     * Static method to create authentication errors
     * @param message - Authentication error message
     * @returns AppError with 401 status
     */
    static authenticationError(message: string = 'Authentication failed'): AppError {
        return new AppError(message, 401, 'AUTHENTICATION_ERROR');
    }

    /**
     * Static method to create authorization errors
     * @param message - Authorization error message
     * @returns AppError with 403 status
     */
    static authorizationError(message: string = 'Access denied'): AppError {
        return new AppError(message, 403, 'AUTHORIZATION_ERROR');
    }

    /**
     * Static method to create not found errors
     * @param message - Not found error message
     * @returns AppError with 404 status
     */
    static notFoundError(message: string = 'Resource not found'): AppError {
        return new AppError(message, 404, 'NOT_FOUND');
    }

    /**
     * Static method to create conflict errors
     * @param message - Conflict error message
     * @returns AppError with 409 status
     */
    static conflictError(message: string = 'Resource conflict'): AppError {
        return new AppError(message, 409, 'CONFLICT');
    }

    /**
     * Static method to create bad request errors
     * @param message - Bad request error message
     * @returns AppError with 400 status
     */
    static badRequestError(message: string = 'Bad request'): AppError {
        return new AppError(message, 400, 'BAD_REQUEST');
    }

    /**
     * Static method to create internal server errors
     * @param message - Internal server error message
     * @returns AppError with 500 status
     */
    static internalServerError(message: string = 'Internal server error'): AppError {
        return new AppError(message, 500, 'INTERNAL_SERVER_ERROR', false);
    }
}