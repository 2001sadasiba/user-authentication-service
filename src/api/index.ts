import { Router } from 'express';
import UserRoutes from './users.api';

const router = Router();

// Base route: /api/v1/customers
router.use('/users', UserRoutes);

export default router;