import express from 'express';
import multer from 'multer';
import path from 'path';
import {
  getExpenses,
  getExpense,
  createExpense,
  updateExpense,
  deleteExpense,
  approveExpense,
  rejectExpense,
} from '../controllers/expenseController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  },
});

const router = express.Router();

router.use(protect);

router.get('/', getExpenses);
router.get('/:id', getExpense);
router.post('/', upload.single('receiptImage'), createExpense);
router.put('/:id', upload.single('receiptImage'), updateExpense);
router.delete('/:id', deleteExpense);
router.put('/:id/approve', adminOnly, approveExpense);
router.put('/:id/reject', adminOnly, rejectExpense);

export default router;
