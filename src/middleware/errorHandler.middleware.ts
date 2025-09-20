import { Request, Response, NextFunction } from 'express';
import { AppError } from '../error/AppError';

/**
 * Global error handling middleware
 * Catches all errors and formats consistent responses
 * @param err - Error object
 * @param req - Express request
 * @param res - Express response
 * @param next - Express next function
 */
export const errorHandler = (
    err: Error | AppError,
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    /**
     * Determine if error is AppError or native Error
     */
    let error = err as AppError;
    let statusCode = 500;
    let message = 'Internal Server Error';
    let isOperational = true;
    let errorCode = 'INTERNAL_SERVER_ERROR';

    if (err instanceof AppError) {
        /**
         * Use AppError properties directly
         */
        statusCode = error.statusCode;
        message = error.message;
        isOperational = error.isOperational;
        errorCode = error.code || 'APP_ERROR';
    } else {
        /**
         * Handle native Error objects
         */
        error = {
            statusCode: 500,
            message: err.message || 'Internal Server Error',
            isOperational: false,
            code: 'UNEXPECTED_ERROR'
        } as AppError;
    }

    /**
     * Development vs Production error responses
     */
    const environment = process.env.NODE_ENV || 'development';

    if (environment === 'development') {
        /**
         * Development: Include stack trace and full error details
         */
        res.status(statusCode).json({
            success: false,
            error: {
                message,
                ...(errorCode && { code: errorCode }),
                ...(isOperational !== undefined && { isOperational }),
                ...(err instanceof Error && { stack: err.stack }),
                ...(err instanceof AppError && {
                    statusCode: error.statusCode,
                    ...(error.code && { code: error.code })
                })
            },
            request: {
                method: req.method,
                url: req.originalUrl,
                ip: req.ip,
                userAgent: req.get('User-Agent')
            },
            timestamp: new Date().toISOString()
        });
    } else {
        /**
         * Production: Hide sensitive details, show only necessary info
         */
        if (!isOperational) {
            /**
             * Log unexpected errors but don't expose details
             */
            console.error('🚨 UNEXPECTED ERROR:', {
                message: err.message,
                stack: err.stack,
                url: req.originalUrl,
                method: req.method,
                timestamp: new Date().toISOString()
            });

            message = 'Something went wrong! Please try again later.';
        }

        res.status(statusCode).json({
            success: false,
            error: {
                message,
                ...(errorCode && { code: errorCode })
            },
            timestamp: new Date().toISOString()
        });
    }
};