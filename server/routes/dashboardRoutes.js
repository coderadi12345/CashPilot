import express from 'express';
import { getDashboardStats, getReports } from '../controllers/dashboardController.js';
import { protect } from '../middleware/auth.js';
import { adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/stats', getDashboardStats);
router.get('/reports', adminOnly, getReports);

export default router;
