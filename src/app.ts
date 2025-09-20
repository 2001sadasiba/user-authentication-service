import express from "express";
import cors from "cors";
import { corsConfig, Database } from "./config";
import apiRoutes from './api';

const app = express();

/**
 * Apply CORS
 */
app.use(cors({
  origin: corsConfig.cors.origin,
  methods: corsConfig.cors.methods.split(","),
  allowedHeaders: corsConfig.cors.headers.split(",")
}));


/**
 * Mounting the API base path
 */
app.use('/api/v1', apiRoutes);


/**
 * Middlewares
 */
app.use(express.json());


/**
 * Database connection
 */
const db = Database.getInstance();
db.connect().catch((err) => {
    console.error("Database connection failed:", err);
    process.exit(1);
});



/**
 * Sample route
 */
app.get("/", (req, res) => {
  res.send("Smart Food Delivery APP API is running");
});



export default app;
