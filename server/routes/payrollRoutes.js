import express from 'express';
import { getPayrolls, getPayroll, createPayroll, deletePayroll } from '../controllers/payrollController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getPayrolls);
router.get('/:id', getPayroll);
router.post('/', adminOnly, createPayroll);
router.delete('/:id', adminOnly, deletePayroll);

export default router;
