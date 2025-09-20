import { Router } from 'express';
import { UserController } from '../controllers';
import { authMiddleware, checkRole } from '../middleware';
import { sanitizeUserData } from '../middleware';

const router = Router();
const userController = UserController.getInstance();

/**
 * Public Routes
 */
router.post('/register', sanitizeUserData, userController.createUser.bind(userController));
router.post('/login', userController.loginUser.bind(userController));


/**
 * Protected routes
 */
router.get('/auth-check', authMiddleware, userController.checkAuth.bind(userController));

/**
 * For Admin and User
 */
router.get('/me', authMiddleware, userController.getUsersDetails.bind(userController));
router.put('/me', authMiddleware, sanitizeUserData, userController.updateMyProfile.bind(userController));
router.post('/logout', authMiddleware, userController.logoutUser.bind(userController));

/**
 * For admin only
 */
router.get('/:id', authMiddleware, checkRole(['admin']), userController.getUsersDetails.bind(userController));


export default router;
