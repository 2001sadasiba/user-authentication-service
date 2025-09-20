import { config } from './env.config';
import dotenv from "dotenv";
dotenv.config();

export const corsConfig = {
    server: {
        port: config.server.port,
    },
    cors: {
        origin: process.env.CORS_ORIGIN || "*",
        methods: process.env.CORS_METHODS || "GET,POST,PUT,DELETE",
        headers: process.env.CORS_HEADERS || "Content-Type,Authorization",
    },
};
