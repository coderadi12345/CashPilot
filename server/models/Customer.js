import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true },
    invoiceNumber: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    paymentDate: { type: Date, required: true },
    status: { type: String, enum: ['Paid', 'Pending'], default: 'Pending' },
  },
  { timestamps: true }
);

const Customer = mongoose.model('Customer', customerSchema);
export default Customer;
