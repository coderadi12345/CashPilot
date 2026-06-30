import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema(
  {
    department: { type: String, required: true, trim: true, unique: true },
    allocatedBudget: { type: Number, required: true, min: 0 },
    usedBudget: { type: Number, default: 0, min: 0 },
    remainingBudget: { type: Number, default: 0 },
  },
  { timestamps: true }
);

budgetSchema.pre('save', function (next) {
  this.remainingBudget = this.allocatedBudget - this.usedBudget;
  next();
});

const Budget = mongoose.model('Budget', budgetSchema);
export default Budget;
